function collectRelations(xml,records){
  const out=[];
  const recordBySearch=records;
  const findParentId=(node)=>{
    let p=node.parentElement;
    while(p){
      const rec=recordBySearch.find(r=>r.xmlTag===p.tagName && r.searchText===recordSearchText(p));
      if(rec)return rec.id;
      p=p.parentElement;
    }
    return null;
  };
  const specs=[
    ['BANCA_PARTICIPANTE','PARTICIPANTE-BANCA'],
    ['PROJETO_INTEGRANTE','INTEGRANTES-DO-PROJETO'],
    ['PROJETO_FINANCIADOR','FINANCIADOR-DO-PROJETO'],
    ['EVENTO_PARTICIPANTE','PARTICIPANTE-DE-EVENTOS-CONGRESSOS'],
    ['PROJETO_PRODUCAO','PRODUCAO-CT-DO-PROJETO'],
    ['FORMACAO_INFO','INFORMACAO-ADICIONAL-CURSO'],
    ['INSTITUICAO_INFO','INFORMACAO-ADICIONAL-INSTITUICAO']
  ];
  for(const [kind,tag] of specs){
    xml.querySelectorAll(tag).forEach(node=>{
      const parentId=findParentId(node);
      out.push(relationEntity(kind,node,parentId));
    });
  }
  return out;
}
function computeCoverage(xml,records,relations){
  const specs=Object.fromEntries(RECORD_SPECS);
  const major={
    'Produção bibliográfica':specs.PRODUCAO_BIBLIOGRAFICA,
    'Produção técnica':specs.PRODUCAO_TECNICA,
    'Bancas':specs.BANCA,'Orientações':specs.ORIENTACAO,
    'Eventos':[...new Set([...specs.EVENTO,...[...xml.querySelectorAll('PARTICIPACAO-EM-EVENTOS-CONGRESSOS > *')].map(el=>el.tagName)])],
    'Projetos':specs.PROJETO,
    'Formação':['FORMACAO-ACADEMICA-TITULACAO > *','FORMACAO-COMPLEMENTAR > *'],
    'Gestão e distinções':[...specs.GESTAO,...specs.PREMIO]
  };
  const detail=[];
  let totalPresent=0,totalMapped=0;
  for(const [label,tags] of Object.entries(major)){
    const present=tags.reduce((n,t)=>n+xml.querySelectorAll(t).length,0);
    const mapped=records.filter(r=>{
      if(label==='Bancas')return r.category==='BANCA';
      if(label==='Orientações')return r.category==='ORIENTACAO';
      if(label==='Eventos')return r.category==='EVENTO';
      if(label==='Projetos')return r.category==='PROJETO';
      if(label==='Formação')return r.category==='FORMACAO';
      if(label==='Produção bibliográfica')return r.category==='PRODUCAO_BIBLIOGRAFICA';
      if(label==='Produção técnica')return r.category==='PRODUCAO_TECNICA';
      return ['GESTAO','PREMIO'].includes(r.category);
    }).length;
    totalPresent+=present; totalMapped+=Math.min(mapped,present);
    detail.push({label,present,mapped});
  }
  const pct=totalPresent?Math.round(totalMapped/totalPresent*100):100;
  return {pct,totalPresent,totalMapped,detail,relations:relations.length};
}
function renderCoverage(){
  const c=state.coverage;
  $('#mCoverage').textContent=c?c.pct+'%':'—';
  $('#mRelations').textContent=state.relations.length;
  if(!c){$('#coverageSummary').innerHTML='';$('#coverageDetails').textContent='Importe um XML para calcular a cobertura.';$('#coverageMeta').textContent='';return}
  $('#coverageMeta').textContent=`${c.totalMapped} de ${c.totalPresent} registros principais representados`;
  $('#coverageSummary').innerHTML=c.detail.map(x=>`<div class="card metric"><div class="n">${x.present?Math.round(Math.min(x.mapped,x.present)/x.present*100):100}%</div><div class="label">${esc(x.label)} · ${x.mapped}/${x.present}</div></div>`).join('');
  $('#coverageDetails').innerHTML=`Relações internas mapeadas: <strong>${state.relations.length}</strong>. A porcentagem mede cobertura estrutural das categorias presentes no XML, não qualidade nem completude acadêmica do currículo.`;
}

function categoryForDocument(type){return {BANCA:'BANCA',EVENTO:'EVENTO',ORIENTACAO:'ORIENTACAO',FORMACAO:'FORMACAO',PREMIO:'PREMIO',GESTAO:'GESTAO',PROJETO:'PROJETO',PRODUCAO_BIBLIOGRAFICA:'PRODUCAO_BIBLIOGRAFICA',PARECER:'PRODUCAO_TECNICA'}[type]||''}
function recordSimilarity(doc,rec){const f=doc.fields||{};let score=0;const title=f.title||'';if(f.doi&&rec.doi&&normalizeTitle(f.doi)===normalizeTitle(rec.doi))return 1;
 if(title){score=Math.max(score,jaccard(title,rec.title||''),jaccard(title,rec.searchText||'')*.92)}
 const years=f.years||[];if(years.length&&rec.year&&years.includes(String(rec.year)))score+=.12;
 const inst=(f.institutions||[]).join(' ');if(inst&&rec.institution)score+=Math.min(.1,jaccard(inst,rec.institution)*.14);
 if(f.beneficiary&&rec.person)score+=Math.min(.1,jaccard(f.beneficiary,rec.person)*.14);
 if(doc.classification?.type==='PARECER'&&/parecer|avaliador|revisor/i.test(rec.searchText||''))score+=.08;
 return Math.min(1,score)}

// A posição no arquivo não identifica por si só uma obra nem autoriza uma alteração.
function curriculumOwner(cv){
  if(!cv)return '';
  return cv.lattesId?'id:'+cv.lattesId:'nome:'+normalizeTitle(cv.name);
}
function articleIdentity(a){
  if(!a?.title)return '';
  return JSON.stringify([a.title,a.year,a.journal,a.issn,...(a.authors||[])].map(
    s=>clean(s).normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('pt-BR')
  ).concat([normalizeDoi(a.doi)]));
}
function readArticle(node,index){
  const b=node.querySelector('DADOS-BASICOS-DO-ARTIGO')||node;
  const d=node.querySelector('DETALHAMENTO-DO-ARTIGO')||node;
  const authors=[...node.querySelectorAll('AUTORES')].map(a=>attr(a,'NOME-COMPLETO-DO-AUTOR','NOME-PARA-CITACAO')).filter(Boolean);
  return {id:'art-'+index,title:attr(b,'TITULO-DO-ARTIGO'),year:attr(b,'ANO-DO-ARTIGO'),doi:attr(b,'DOI'),nature:attr(b,'NATUREZA'),journal:attr(d,'TITULO-DO-PERIODICO-OU-REVISTA'),issn:attr(d,'ISSN'),volume:attr(d,'VOLUME'),issue:attr(d,'FASCICULO'),pageStart:attr(d,'PAGINA-INICIAL'),pageEnd:attr(d,'PAGINA-FINAL'),authors,source:'Lattes XML'};
}
function markLegacyOperations(){
  for(const q of state.queue)if(!q.binding)q.binding={legacy:true};
}
function sameSource(q,cv){
  return Boolean(cv?.revision && q.binding?.revision===cv.revision && q.binding.owner===curriculumOwner(cv));
}
const SUSPENDED_KEY='lattesAssist.suspendedQueue.v1';
function readSuspendedQueue(){
  const arr=JSON.parse(localStorage.getItem(SUSPENDED_KEY)||'[]');
  if(!Array.isArray(arr))throw new Error('O arquivo de operações pendentes precisa de revisão.');
  return arr;
}
function renderSuspendedQueue(){
  const button=$('#downloadSuspended'),notice=$('#suspendedNotice');
  if(!button||!notice)return;
  let archive=[];
  try{archive=readSuspendedQueue()}catch{notice.hidden=false;return}
  const count=archive.reduce((s,a)=>s+a.operations.length,0);
  const legacy=state.queue.filter(q=>q.binding?.legacy).length;
  notice.hidden=!(legacy||count);
  button.hidden=!count;
  notice.querySelector('span').textContent=[
    legacy?'Há operações da versão anterior sem vínculo comprovado com o XML. Importe o arquivo para separá-las e refaça as aprovações.':'',
    count?count+' operação(ões) ficaram fora da fila atual por mudança de currículo ou falta de identificação inequívoca. Baixe o histórico para conferir antes de aprovar de novo.':''
  ].filter(Boolean).join(' ');
  button.onclick=()=>download('lattes-assist-operacoes-para-conferir.json',JSON.stringify(archive,null,2));
}
function planQueueForXml(next,articles){
  const keep=[],suspend=[];
  for(const q of state.queue){
    const src=q.binding;
    if(!src||src.legacy||src.owner!==curriculumOwner(next)){suspend.push(q);continue}
    if(q.operation!=='ATUALIZAR_ARTIGO'){
      (sameSource(q,next)?keep:suspend).push(q);continue;
    }
    if(!src.article||(!next.lattesId&&!sameSource(q,next))){suspend.push(q);continue}
    const matches=articles.filter(a=>articleIdentity(a)===src.article);
    const doi=normalizeDoi(q.patch?.doi);
    if(matches.length!==1 || !doi || matches[0].doi || articles.some(a=>normalizeDoi(a.doi)===doi)){
      suspend.push(q);continue;
    }
    const target=matches[0];
    keep.push({...q,targetId:target.id,title:target.title,binding:{...src,revision:next.revision}});
  }
  return {keep,suspend};
}
function parseLattes(text,sourceName='curriculo.xml',digest=''){
  const xml=new DOMParser().parseFromString(text,'application/xml');
  if(xml.querySelector('parsererror'))throw new Error('O arquivo não pôde ser interpretado como XML.');
  const root=xml.documentElement;
  const dg=[...root.children].find(el=>el.tagName==='DADOS-GERAIS');
  const name=attr(dg,'NOME-COMPLETO');
  if(root.tagName!=='CURRICULO-VITAE'||!dg||!name)
    throw new Error('Selecione um XML do Currículo Lattes com a identificação do titular. Os dados anteriores foram preservados.');
  const lattesId=attr(root,'NUMERO-IDENTIFICADOR');
  const revision=digest||(sourceName==='demonstracao.xml'&&text===demoXml?'demo-1.9.0':crypto.randomUUID());
  const cv={name,lattesId,updated:attr(root,'DATA-ATUALIZACAO'),sourceName,revision,importedAt:new Date().toISOString(),parserVersion:'1.9.0',
    orcid:attr(dg,'ORCID-ID','ORCID','ID-ORCID').replace(/^https?:\/\/orcid\.org\//i,'')};
  const articles=[...xml.querySelectorAll('ARTIGO-PUBLICADO')].map(readArticle).filter(a=>a.title);
  const records=parseIntegralRecords(xml),relations=collectRelations(xml,records);
  const coverage=computeCoverage(xml,records,relations);
  const changed=state.cv&&curriculumOwner(state.cv)!==curriculumOwner(cv);
  const {keep,suspend}=planQueueForXml(cv,articles);
  if(changed&&(state.documents.length||state.queue.length||state.externalCandidates.length)){
    if(!confirm('Este XML identifica outro titular. A fila anterior será arquivada para conferência e os candidatos externos sairão da tela. Os comprovantes continuam neste navegador e devem ser revisados. Para preservar todo o estado anterior, cancele e faça um backup antes de trocar. Deseja continuar?'))return false;
  }
  // Gravação da fila e da ficha em conjunto, antes de substituir a origem em memória.
  const stored={cv,articles,records,relations,coverage,schema:'lattes-assist.cv.v1.6'};
  const writes=[['lattesAssist.cv',JSON.stringify(stored)],['lattesAssist.queue',JSON.stringify(keep)]];
  if(suspend.length)writes.push([SUSPENDED_KEY,JSON.stringify([...readSuspendedQueue(),{
    cv:state.cv,operations:suspend,suspendedAt:new Date().toISOString()
  }])]);
  const previous=writes.map(([k])=>[k,localStorage.getItem(k)]);
  try{for(const [k,value] of writes)localStorage.setItem(k,value)}
  catch(err){
    for(const [k,value] of previous.reverse()){
      if(value===null)localStorage.removeItem(k);else localStorage.setItem(k,value);
    }
    throw new Error('Não há espaço para salvar a importação. O currículo anterior foi preservado. Exporte um backup e confira o armazenamento do navegador.');
  }
  if(changed&&typeof clearExternalForOwnerChange==='function')clearExternalForOwnerChange();
  Object.assign(state,{cv,articles,records,relations,coverage,queue:keep,updates:[]});
  state.runtime.rawXml=text;
  state.runtime.recordFilter='';state.runtime.timelineCategory='';state.runtime.decisionFilter='';state.runtime.retroFilter='';
  invalidateDerivedOutputs();
  for(const d of state.documents){
    d.queued=keep.some(q=>operationDocumentId(q)===d.id);
    d.reconciliation=reconcileDocument(d);
  }
  runAudit();renderAll();
  if(typeof rc5RenderAccountStrip==='function')rc5RenderAccountStrip();
  return true;
}
function persistParsed(){try{localStorage.setItem('lattesAssist.cv',JSON.stringify({cv:state.cv,articles:state.articles,records:state.records,relations:state.relations,coverage:state.coverage,schema:'lattes-assist.cv.v1.6'}));}catch{}}
function restoreParsed(){try{const x=JSON.parse(localStorage.getItem('lattesAssist.cv'));if(x?.cv){state.cv=x.cv;state.articles=x.articles||[];state.records=x.records||[];state.relations=x.relations||[];state.coverage=x.coverage||null;runAudit();}}catch{}}

function runAudit(){
  const findings=[]; const keyMap=new Map(); const doiMap=new Map();
  state.articles.forEach(a=>{if(!a.doi)findings.push({type:'missing-doi',severity:'warn',article:a,message:'DOI ausente'});if(!a.issn)findings.push({type:'missing-issn',severity:'warn',article:a,message:'ISSN ausente'});if(!a.journal)findings.push({type:'missing-journal',severity:'warn',article:a,message:'Periódico ausente'});const k=normalizeTitle(a.title)+'|'+a.year;if(keyMap.has(k))findings.push({type:'duplicate',severity:'bad',article:a,other:keyMap.get(k),message:'Possível duplicidade por título e ano'});else keyMap.set(k,a);const d=normalizeDoi(a.doi);if(d){if(doiMap.has(d))findings.push({type:'duplicate-doi',severity:'bad',article:a,other:doiMap.get(d),message:'DOI repetido em mais de um registro'});else doiMap.set(d,a)}});
  const rmap=new Map();state.records.filter(r=>r.category!=='PRODUCAO_BIBLIOGRAFICA'||r.subtype!=='ARTIGO-PUBLICADO').forEach(r=>{const k=[r.category,r.subtype,normalizeTitle(r.title),r.year].join('|');if(r.title&&rmap.has(k))findings.push({type:'duplicate-record',severity:'bad',record:r,otherRecord:rmap.get(k),message:`Possível duplicidade em ${r.categoryLabel}`});else rmap.set(k,r)});
  state.audit=findings;
}


