// Critérios bibliográficos compartilhados pelas fontes externas e pelo XML.
function externalDoi(value){
  const doi=String(value??'').trim().toLowerCase().replace(/^doi\s*:\s*/,'').replace(/^https?:\/\/(?:dx\.)?doi\.org\//,'');
  return /^10\.\d{4,9}\/[^\s\u0000-\u001f]+$/i.test(doi)?doi:'';
}
function externalTitle(value){
  // Mantém números, palavras curtas e sistemas de escrita não latinos.
  return String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}+/gu,'')
    .replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function externalName(name){
  return externalTitle(name).split(' ').filter(t=>t&&!['de','da','do','das','dos','e'].includes(t)).sort().join(' ');
}
function incompatibleBibliography(a,b){
  const da=externalDoi(a?.doi),db=externalDoi(b?.doi);
  if(da&&db)return da!==db;
  const va=externalTitle(a?.venue),vb=externalTitle(b?.venue);
  if(va&&vb&&va!==vb)return true;
  const aa=(a?.authors||[]).map(externalName).filter(Boolean),bb=(b?.authors||[]).map(externalName).filter(Boolean);
  return !!(aa.length&&bb.length&&!aa.some(n=>bb.includes(n)));
}
function candidateSimilarity(c){
  const doi=externalDoi(c.doi);
  if(doi){
    const hit=state.records.find(r=>externalDoi(r.doi)===doi);
    if(hit)return {status:'matched',score:1,record:hit};
  }
  const title=externalTitle(c.title);
  let best=null;
  for(const r of state.records){
    if(r.category!=='PRODUCAO_BIBLIOGRAFICA'||!title)continue;
    const other=externalTitle(r.title);
    if(!other)continue;
    const sameYear=!!(c.year&&r.year&&String(c.year)===String(r.year));
    const terms=new Set(title.split(' ')),target=new Set(other.split(' '));
    const shared=[...terms].filter(t=>target.has(t)).length;
    const score=Math.min(1,shared/(terms.size+target.size-shared)+(sameYear?.08:0));
    if(score<.5&&best)continue;
    const differentNumbers=(title.match(/\d+/g)||[]).join('/')!==(other.match(/\d+/g)||[]).join('/');
    const conflict=!!(doi&&externalDoi(r.doi)&&doi!==externalDoi(r.doi));
    const ambiguous=conflict||differentNumbers||!!(r.year&&c.year&&!sameYear);
    const status=score<.5?'likely-new':score<.72||ambiguous?'uncertain':'matched';
    if(!best||(status==='matched'&&best.status!=='matched')||(best.status!=='matched' &&score>best.score)||(best.status===status&&score>best.score))
      best={status,score,record:r,doiConflict:conflict&&score>=.5};
  }
  return best||{status:'likely-new',score:0,record:null};
}
function addExternalCandidate(c){
  const key=[normalizeDoi(c.doi),normalizeTitle(c.title),String(c.year||'')].join('|');
  const existing=state.externalCandidates.find(x=>x.key===key);
  if(existing){
    existing.sources=[...new Set([...(existing.sources||[]),c.source])];
    if(!existing.doi&&c.doi)existing.doi=c.doi;
    return;
  }
  const rec={id:crypto.randomUUID?crypto.randomUUID():'ext-'+Date.now()+Math.random(),key,title:clean(c.title),year:String(c.year||''),doi:normalizeDoi(c.doi),venue:clean(c.venue),type:clean(c.type),authors:c.authors||[],sources:[c.source],raw:c.raw||null};
  rec.reconciliation=candidateSimilarity(rec);rec.identity=scoreIdentity(rec);
  state.externalCandidates.push(rec);
}
async function queryCrossrefExternal(name){
  const p=new URLSearchParams({'query.author':name,'rows':'50','select':'DOI,title,author,published-print,published-online,container-title,type'});
  if(state.settings.email)p.set('mailto',state.settings.email);
  const r=await fetch('https://api.crossref.org/works?'+p.toString());if(!r.ok)throw new Error('Crossref '+r.status);
  const j=await r.json();
  (j.message?.items||[]).forEach(x=>addExternalCandidate({source:'Crossref',title:(x.title||[])[0]||'',doi:x.DOI||'',year:x['published-print']?.['date-parts']?.[0]?.[0]||x['published-online']?.['date-parts']?.[0]?.[0]||'',venue:(x['container-title']||[])[0]||'',type:x.type||'',authors:(x.author||[]).map(a=>[a.given,a.family].filter(Boolean).join(' ')),raw:x}));
  state.externalSources.push('Crossref');
}
async function queryOpenAlexExternal(name,orcid){
  let url='https://api.openalex.org/works?per-page=50&';
  if(orcid)url+='filter=author.orcid:'+encodeURIComponent('https://orcid.org/'+orcid);
  else url+='search='+encodeURIComponent(name);
  const r=await fetch(url);if(!r.ok)throw new Error('OpenAlex '+r.status);const j=await r.json();
  (j.results||[]).forEach(x=>addExternalCandidate({source:'OpenAlex',title:x.display_name||x.title||'',doi:x.doi||'',year:x.publication_year||'',venue:x.primary_location?.source?.display_name||'',type:x.type||'',authors:(x.authorships||[]).map(a=>a.author?.display_name).filter(Boolean),raw:x}));
  state.externalSources.push('OpenAlex');
}
async function queryDataCiteExternal(name,orcid){
  const p=new URLSearchParams({'page[size]':'50'});
  if(orcid)p.set('query','creators.nameIdentifiers.nameIdentifier:'+orcid);
  else p.set('query',name);
  const r=await fetch('https://api.datacite.org/dois?'+p.toString());if(!r.ok)throw new Error('DataCite '+r.status);const j=await r.json();
  (j.data||[]).forEach(x=>{const a=x.attributes||{};addExternalCandidate({source:'DataCite',title:(a.titles||[])[0]?.title||'',doi:a.doi||x.id||'',year:a.publicationYear||'',venue:a.publisher||'',type:a.types?.resourceTypeGeneral||a.types?.resourceType||'',authors:(a.creators||[]).map(c=>c.name).filter(Boolean),raw:x})});
  state.externalSources.push('DataCite');
}
async function queryOrcidExternal(orcid){
  // Public endpoint may require CORS/credentials depending on deployment; best-effort only.
  const headers={'Accept':'application/json'};
  const r=await fetch(`https://pub.orcid.org/v3.0/${encodeURIComponent(orcid)}/works`,{headers});
  if(!r.ok)throw new Error('ORCID '+r.status);
  const j=await r.json();
  (j.group||[]).forEach(g=>{const s=(g['work-summary']||[])[0]||{};addExternalCandidate({source:'ORCID',title:s.title?.title?.value||'',doi:(s['external-ids']?.['external-id']||[]).find(e=>String(e['external-id-type']).toLowerCase()==='doi')?.['external-id-value']||'',year:s['publication-date']?.year?.value||'',venue:s['journal-title']?.value||'',type:s.type||'',authors:[],raw:s})});
  state.externalSources.push('ORCID');
}
async function scanExternal(){
  const name=clean($('#externalAuthorName').value)||state.cv?.name||'';
  const orcid=clean($('#externalOrcid').value)||state.settings.orcid||'';
  if(!name&&!orcid)return alert('Informe o nome ou ORCID para a prospecção.');
  state.externalCandidates=[];state.externalSources=[];
  const btn=$('#scanExternal');btn.disabled=true;btn.textContent='Prospectando…';
  const errors=[];
  if($('#useCrossref').checked&&name)try{await queryCrossrefExternal(name)}catch(e){errors.push(e.message)}
  if($('#useOpenAlex').checked)try{await queryOpenAlexExternal(name,orcid)}catch(e){errors.push(e.message)}
  if($('#useDataCite').checked)try{await queryDataCiteExternal(name,orcid)}catch(e){errors.push(e.message)}
  if($('#useOrcid').checked&&orcid)try{await queryOrcidExternal(orcid)}catch(e){errors.push(e.message)}
  buildIdentityProfile();state.externalCandidates.forEach(c=>{c.reconciliation=candidateSimilarity(c);c.identity=scoreIdentity(c)});
  renderExternal();
  btn.textContent='Prospectar produção';btn.disabled=!state.cv;
  if(errors.length)alert('Algumas fontes não responderam: '+errors.join(' | '));
}
function renderExternal(){
  const xs=state.externalCandidates;
  $('#xCandidates').textContent=xs.length;$('#xLikelyNew').textContent=xs.filter(x=>x.reconciliation?.status==='likely-new').length;$('#xMatched').textContent=xs.filter(x=>x.reconciliation?.status==='matched').length;$('#xSources').textContent=new Set(state.externalSources).size;$('#xHighIdentity').textContent=xs.filter(x=>(x.identity?.score||0)>=.72).length;
  $('#exportExternal').disabled=!xs.length;$('#externalMeta').textContent=xs.length?`${xs.length} candidato(s) · ${new Set(state.externalSources).size} fonte(s)`:'';$('#scanExternal').disabled=!state.cv;
  if(!xs.length){$('#externalList').innerHTML='<div class="empty">Nenhum candidato externo carregado.</div>';return}
  $('#externalList').innerHTML=xs.sort((a,b)=>(b.year||'').localeCompare(a.year||'')).map(x=>`<div class="source"><div><strong>${esc(x.title||'Sem título')}</strong><span class="small">${esc(x.year||'')} · ${esc(x.venue||'')} · ${esc((x.sources||[]).join(', '))}${x.doi?' · DOI '+esc(x.doi):''}</span><div style="margin-top:6px">${x.reconciliation?.status==='matched'?'<span class="badge ok">já correspondente</span>':x.reconciliation?.status==='uncertain'?'<span class="badge warn">correspondência incerta</span>':'<span class="badge bad">provável ausência</span>'} <span class="badge ${x.identity?.score>=.72?'ok':x.identity?.score>=.5?'warn':'neutral'}">${esc(x.identity?.label||'identidade não avaliada')} ${x.identity?.score?Math.round(x.identity.score*100)+'%':''}</span>${x.reconciliation?.record?.title?` <span class="small">mais próximo: ${esc(x.reconciliation.record.title)}</span>`:''}${x.identity?.signals?.length?`<div class="small" style="margin-top:5px">sinais: ${esc(x.identity.signals.join('; '))}</div>`:''}</div></div><div class="row">${x.reconciliation?.status==='likely-new'&&x.identity?.score>=.5?`<button class="btn primary" onclick="queueExternal('${x.id}')">Adicionar à fila</button>`:x.reconciliation?.status==='likely-new'?'<span class="badge neutral">identidade insuficiente</span>':''}</div></div>`).join('');
}
function queueExternal(id){
  const x=state.externalCandidates.find(c=>c.id===id);if(!x)return;if((x.identity?.score||0)<.5)return alert('A confiança de identidade é insuficiente para colocar este candidato na fila.');
  if(state.queue.some(q=>q.evidence?.externalCandidateId===id))return alert('Este candidato já está na fila.');
  state.assistedPackage=null;state.rebuiltXml=null;state.rebuildReport=null;state.diffReport=null;state.semanticDiff=[];state.stableIdentityReport=null;state.queue.push({id:crypto.randomUUID?crypto.randomUUID():'q'+Date.now(),operation:'REVISAR_PRODUCAO_EXTERNA',targetId:null,title:x.title,patch:{year:x.year,doi:x.doi,venue:x.venue,type:x.type,authors:x.authors},evidence:{source:(x.sources||[]).join(', '),externalCandidateId:id,retrievedAt:new Date().toISOString(),score:x.reconciliation?.score||0},approvedAt:new Date().toISOString(),status:'pending'});
  save();renderAll();
}
function exportExternal(){
  download('lattes-assist-candidatos-externos.json',JSON.stringify({schema:'lattes-assist.external.v1.6',generatedAt:new Date().toISOString(),cv:state.cv,sources:[...new Set(state.externalSources)],candidates:state.externalCandidates},null,2));
}


function decisionConfidence(parts){
  let s=0,w=0;
  for(const p of parts){if(typeof p.value==='number'){s+=p.value*p.weight;w+=p.weight}}
  return w?Math.max(0,Math.min(1,s/w)):0;
}
