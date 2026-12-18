const EXTERNAL_CLOUD_STATE_KEYS=['cv','articles','records','relations','coverage','retrospective','externalCandidates','externalSources','identityProfile','decisions','assistedPackage','schemaMap','audit','updates','queue','settings'];

cloudSnapshotPayload=function(){const payload={};for(const k of EXTERNAL_CLOUD_STATE_KEYS)payload[k]=state[k];return {schema:'lattes-assist.cloud-snapshot.v1.1',createdAt:new Date().toISOString(),appVersion:'1.7-beta-external',state:payload}};
restoreCloudState=function(payload){if(!payload?.state)throw new Error('Snapshot remoto inválido.');for(const k of EXTERNAL_CLOUD_STATE_KEYS){if(Object.prototype.hasOwnProperty.call(payload.state,k))state[k]=payload.state[k]}save();persistParsed();renderAll();if(typeof renderExternal==='function')renderExternal()};

sectionForOperation=function(op,title=''){const s=normalizeTitle(op+' '+title);if(/criar artigo|criar livro|criar capitulo|criar trabalho evento|criar outra producao bibliografica|criar texto jornal revista/.test(s))return 'Produções > Produção bibliográfica';if(/criar software|criar producao tecnica|criar relatorio pesquisa|criar patente|criar atividade tecnica/.test(s))return 'Produções > Produção técnica';if(/revisar formacao titulacao/.test(s))return 'Formação acadêmica / titulação';if(s.includes('banca'))return 'Bancas';if(s.includes('orienta'))return 'Orientações';if(s.includes('evento'))return 'Eventos';if(s.includes('projeto'))return 'Projetos';if(s.includes('formacao'))return 'Formação complementar';if(s.includes('premio'))return 'Prêmios e títulos';if(s.includes('institucional')||s.includes('gestao'))return 'Atuação profissional';if(s.includes('tecnica'))return 'Produções > Produção técnica';if(s.includes('artigo')||s.includes('livro')||s.includes('capitulo')||s.includes('producao'))return 'Produções > Produção bibliográfica';return 'Revisar categoria no Lattes'};
workflowFields=function(q){const p=q.patch||{},fields=[];const add=(label,val)=>{if(val!==undefined&&val!==null&&String(val).trim()!=='')fields.push({label,value:val})};add('Título',q.title);add('Ano',p.year);add('DOI',p.doi);add('Periódico/Editora/Veículo',p.venue);add('Tipo na fonte',p.type);if(Array.isArray(p.authors)&&p.authors.length)add('Autores',p.authors.join('; '));if(p.classification){if(typeof p.classification==='object'){add('Tipo reconhecido',p.classification.label);add('Categoria Lattes',p.classification.category);add('Elemento sugerido',p.classification.subtype);if(typeof p.classification.confidence==='number')add('Confiança da classificação',Math.round(p.classification.confidence*100)+'%');if(Array.isArray(p.classification.reasons)&&p.classification.reasons.length)add('Razões da classificação',p.classification.reasons.join('; '))}else add('Classificação',p.classification)}if(p.fields){Object.entries(p.fields).forEach(([k,v])=>{if(Array.isArray(v)&&v.length)add(k,v.join('; '));else add(k,v)})}return fields.slice(0,24)};

const buildDecisionsBeforeExternalTypes=buildDecisions;
buildDecisions=function(){const out=buildDecisionsBeforeExternalTypes();for(const d of out){if(d.sourceType!=='external')continue;const x=state.externalCandidates.find(c=>c.id===d.externalId);if(!x)continue;const cls=x.classification||inferExternalProductionType(x);d.category=cls.label;d.productionType=cls;if(x.reconciliation?.doiConflict){d.recommendation='MANUAL_REVIEW';d.confidence=0;d.rationale=['Os DOI divergem. Verifique a obra antes de alterar o XML.'];}d.rationale=[...(d.rationale||[])];if(cls.key!=='OUTRO')d.rationale.push(`tipo reconhecido: ${cls.label} (${Math.round(cls.confidence*100)}%)`)}return out};

function updateSourceStatusCards(){const sources=$('#sources');if(!sources)return;const cards=[...sources.querySelectorAll('.source')];for(const card of cards){const strong=card.querySelector('strong');if(!strong)continue;const text=strong.textContent||'';const small=card.querySelector('.small');const badge=card.querySelector('.badge');if(text.includes('ORCID Public API')){if(small)small.textContent='Consulta de trabalhos públicos e peer reviews por conector autenticado no backend; requer credenciais ORCID Public API configuradas como secrets.';if(badge){badge.textContent='conector ativo';badge.className='badge warn'}}if(text.includes('Outras fontes')){if(small)small.textContent='OpenAlex e DataCite ativos na prospecção; Crossref complementa metadados bibliográficos. Zenodo direto permanece reservado a conector autenticado.';if(badge){badge.textContent='parcialmente ativo';badge.className='badge ok'}}}}
function autoEnableOrcid(){const input=$('#externalOrcid'),box=$('#useOrcid');if(!input||!box)return;const sync=()=>{const v=clean(input.value||state.settings.orcid||'').replace(/^https?:\/\/orcid\.org\//i,'');if(/^\d{4}-\d{4}-\d{4}-[\dX]{4}$/i.test(v))box.checked=true};sync();input.addEventListener('input',sync)}
function enhanceExternalProspectingUi(){updateSourceStatusCards();autoEnableOrcid();const config=document.querySelector('#external .section.card');if(config&&!document.getElementById('externalTypeLegend')){const note=document.createElement('div');note.id='externalTypeLegend';note.className='notice';note.style.marginTop='12px';note.innerHTML='<strong>Classificação automática:</strong> o tipo declarado pela fonte tem prioridade. Título e veículo funcionam apenas como sinais auxiliares. Tipos com confiança insuficiente permanecem em revisão manual.';config.appendChild(note)}}

enhanceExternalProspectingUi();
// O cache é do usuário autenticado e do titular atual. Não substitui o backup integral.
const EXTERNAL_CACHE_KEY='lattesAssist.external.v1';
let externalHydrated=false;
function externalOwner(){
  try{
    const user=typeof cloudSession!=='undefined'&&cloudSession?.user?.id;
    return user&&localStorage.getItem(LOCAL_OWNER_KEY)===user?user:'';
  }catch{return ''}
}
function externalContextToken(){
  const owner=externalOwner();
  return owner?JSON.stringify([owner,state.cv?.lattesId||'',externalTitle(state.cv?.name)]):'';
}
function requireExternalContext(token){
  if(!token||token!==externalContextToken())throw new Error('Sessão ou titular alterado. Consulte as fontes novamente.');
}
function clearExternalForOwnerChange(){
  state.externalCandidates=[];state.externalSources=[];
  delete state.settings.externalExclusions;delete state.settings.popInterop;
  state.settings.orcid='';
  for(const name of ['externalAuthorName','externalOrcid','orcidId','manualReferenceUrl','manualReferenceYear','manualReferenceQuery']){
    const input=document.getElementById(name);if(input)input.value='';
  }
  for(const name of ['popImportStatus','manualReferenceStatus','externalCacheNotice']){
    const message=document.getElementById(name);if(message)message.textContent='';
  }
  if(externalOwner()){
    localStorage.removeItem(EXTERNAL_CACHE_KEY);
    // A fila do novo currículo já está gravada. Não a substitua pela anterior.
    const key='lattesAssist.settings';
    try{localStorage.setItem(key,JSON.stringify(state.settings))}
    catch{localStorage.removeItem(key)}
  }
}
function externalCacheNotice(text){
  let note=document.getElementById('externalCacheNotice');
  if(!note&&text){
    note=document.createElement('p');note.id='externalCacheNotice';
    note.className='notice';note.setAttribute('role','status');
    document.querySelector('#external .section.card')?.appendChild(note);
  }
  if(note){note.textContent=text;note.hidden=!text}
}
function persistExternalForOwner(){
  const token=externalContextToken();
  if(!token||!externalHydrated)return;
  try{
    if(!state.externalCandidates.length){
      localStorage.removeItem(EXTERNAL_CACHE_KEY);externalCacheNotice('');return;
    }
    // A reconciliação e os índices são recalculados na leitura. Deixe espaço para a fila e a ficha.
    const candidates=state.externalCandidates.map(({identity,reconciliation,classification,...item})=>item);
    const entry={token,candidates,sources:state.externalSources};
    let serialized=JSON.stringify(entry);
    if(serialized.length>1200000){
      entry.candidates=candidates.map(({raw,rawBySource,...item})=>item);
      entry.compact=true;serialized=JSON.stringify(entry);
    }
    if(serialized.length>1200000)throw new Error('Dados excedem o limite do cache.');
    if(localStorage.getItem(EXTERNAL_CACHE_KEY)!==serialized)localStorage.setItem(EXTERNAL_CACHE_KEY,serialized);
    externalCacheNotice(entry.compact?'Os candidatos foram salvos sem as respostas brutas das fontes. Faça backup para guardar os dados integrais.':'');
  }catch{
    try{localStorage.removeItem(EXTERNAL_CACHE_KEY)}catch{}
    externalCacheNotice('O navegador não tem espaço para guardar os candidatos nesta sessão. Faça backup antes de sair.');
  }
}
function restoreExternalForOwner(){
  const token=externalContextToken();
  if(!token||externalHydrated)return;
  externalHydrated=true;
  if(state.externalCandidates.length)return;
  try{
    const entry=JSON.parse(localStorage.getItem(EXTERNAL_CACHE_KEY)||'null');
    if(!entry||entry.token!==token)return;
    if(!Array.isArray(entry.candidates)||!Array.isArray(entry.sources))throw new Error();
    const valid=entry.candidates.every(x=>x&&typeof x.id==='string'&&typeof x.title==='string'&&Array.isArray(x.sources)&&Array.isArray(x.authors));
    if(!valid)throw new Error();
    state.externalCandidates=entry.candidates.filter(c=>typeof externalCandidateIsExcluded!=='function'||!externalCandidateIsExcluded(c));
    state.externalSources=entry.sources;
    if(entry.compact)externalCacheNotice('O navegador recuperou os candidatos sem as respostas brutas das fontes.');
    renderExternal();
  }catch{
    externalCacheNotice('Falha ao ler o cache de candidatos. Reimporte os arquivos ou recupere um backup.');
  }
}
const saveWithCurriculum=save;
save=function(){
  saveWithCurriculum();
  persistExternalForOwner();
};
restoreExternalForOwner();
