const xmlExportFiles=new WeakMap();
function installEncodingCompatibility(){
  const old=$('#xmlInput');
  if(old){
    const fresh=old.cloneNode(true);
    old.replaceWith(fresh);
    fresh.addEventListener('change',async e=>{
      const f=e.target.files?.[0];if(!f||!canReadWorkspace())return;
      const generation=++xmlReadGeneration, account=cloudSession.user.id, previous=state.cv;
      try{
        const [info,revision]=await Promise.all([decodeXmlFile(f),sha256(f)]);
        if(generation!==xmlReadGeneration||!canReadWorkspace()||account!==cloudSession.user.id||previous!==state.cv)return;
        if(!parseLattes(info.text,f.name,revision))return;
        if(state.cv&&revision&&state.cv.revision===revision)xmlExportFiles.set(state.cv,f);
        if(state.cv){state.cv.encoding=info.encoding;state.cv.encodingCorrected=info.corrected;state.cv.mojibakeBefore=info.mojibakeBefore;state.cv.mojibakeAfter=info.mojibakeAfter;persistParsed();renderAll();const meta=$('#cvMeta');if(meta)meta.textContent+=(meta.textContent?' · ':'')+encodingDiagnosticLabel(info)}
      }catch(err){alert(err.message)}
      finally{e.target.value=''}
    });
  }
}
async function requestDoi(id,silent){
  const a=state.articles.find(x=>x.id===id);
  if(!a||a.doi)return;
  const cv=state.cv;
  const newUpdate={articleId:id,source:'Crossref',status:'error',doi:'',score:0,candidates:[]};
  try{
    const params=new URLSearchParams({'query.bibliographic':crossrefQueryTitle(a.title),rows:'5',select:'DOI,title,author,published-print,published-online,container-title,ISSN,volume,issue,page,type'});
    if(state.settings.email)params.set('mailto',state.settings.email);
    const r=await fetch('https://api.crossref.org/works?'+params.toString());
    if(!r.ok)throw new Error('Crossref respondeu '+r.status);
    const j=await r.json();
    const candidates=(j.message?.items||[]).map(raw=>{
      const title=normalizeDisplayText(raw.title?.[0]||'');
      const year=String(raw['published-print']?.['date-parts']?.[0]?.[0]||raw['published-online']?.['date-parts']?.[0]?.[0]||'');
      const score=Math.min(1,jaccard(a.title,title)+(year&&year===a.year?0.08:0));
      return {raw,title,year,doi:normalizeDoi(raw.DOI),score};
    }).sort((x,y)=>y.score-x.score||Number(y.year===a.year)-Number(x.year===a.year));
    const best=candidates[0];
    const safe=best && /^10\.\d{4,9}\/\S+$/.test(best.doi) && best.score>=.68 &&
       !(a.year&&best.year&&best.year!==a.year) &&
       !state.articles.some(item=>normalizeDoi(item.doi)===best.doi);
    Object.assign(newUpdate,{status:safe?'found':'none',doi:safe?best.doi:'',score:best?.score||0,candidates:candidates.slice(0,3)});
  }catch(e){
    if(!silent&&cv===state.cv)alert('Não foi possível consultar o Crossref. '+e.message);
  }
  if(cv!==state.cv||!state.articles.includes(a))return;
  state.updates=state.updates.filter(x=>x.articleId!==id);
  state.updates.push({...newUpdate,checkedAt:new Date().toISOString()});
  renderUpdates();renderDecisions();
}
async function findDoi(id){return requestDoi(id,false)}
async function findDoiSilent(id){return requestDoi(id,true)}
installEncodingCompatibility();
