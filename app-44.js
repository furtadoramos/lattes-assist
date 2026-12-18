// Interface compartilhada pelo navegador e pelo app Android.
(() => {
  'use strict';
  const app = document.querySelector('.app');
  if (!app || document.getElementById('laDock')) return;
  const el = id => document.getElementById(id);
  const mobile = matchMedia('(max-width: 980px)');
  const sidebar = app.querySelector('.sidebar');
  const main = app.querySelector('main');
  const paths = {
    home:'M3 10 12 3l9 7v10h-6v-6H9v6H3z',
    docs:'M3 7V5a1 1 0 0 1 1-1h6l3 3h7a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M3 10h18',
    review:'M12 3a8 8 0 1 1-.1 0 M17.5 17.5 22 22 M8.5 11l2.5 2.5 4.5-5',
    queue:'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
    more:'M3 5H21M3 12H21M3 19H21',
    cancel:'M5 5 19 19M5 19 19 5',
    user:'M12 4a4 4 0 1 0 .01 0M4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1',
    sync:'M20 9a8.5 8.5 0 0 0-14-3L3 9M3 4v5h5M4 15a8.5 8.5 0 0 0 14 3l3-3M21 20v-5h-5',
    camera:'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1M12 10a3.5 3.5 0 1 0 .01 0',
    upload:'M5 19H3v-6m18 0v6H5 M12 14V3M7 8l5-5 5 5',
    paper:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h4',
    book:'M12 5C8 3 5 3 2 4v15q5-1.7 10 1 5-2.7 10-1V4q-5-1-10 1v15',
    link:'M10 13a4.5 4.5 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-3 3m3 5a4.5 4.5 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l3-3',
    copy:'M8 9h12v12H8zM16 6V3H4v13h1',
    check:'M20 5l-11 13-6-6',
    groups:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM6 16v-4h12v4M12 8v4',
    visibility:'M2 12q10-15 20 0-10 15-20 0M12 9a3 3 0 1 0 .01 0',
    lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    chart:'M4 20h16M5 16v-4m7 4V5m7 11V9',
    clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 3',
    search:'M11 3a8 8 0 1 1-.01 0M17 17l5 5'
  };
  const icon = (key, size=21) => '<svg width="'+size+'" height="'+size+'" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24"><path d="'+paths[key]+'"/></svg>';
  const mark = '<svg class="laMark" width="32" height="34" viewBox="0 0 32 34" aria-hidden="true"><path fill="#fff8e6" d="M4 2h14l7 7v20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"/><path fill="#a8cbbd" d="M17 2v8h8"/><path d="M7 10h6M7 15h12M7 20h6" stroke="#225342" stroke-width="1.9" stroke-linecap="round"/><circle cx="23" cy="24" r="8.5" fill="#e8bd68" stroke="#163c32" stroke-width="1.5"/><path d="m19 24 3 3 5-6" fill="none" stroke="#163c32" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const help = '<div class="laLegal"><a href="https://furtadoramos.github.io/lattes-assist/privacidade.html">Privacidade</a><a href="https://furtadoramos.github.io/lattes-assist/excluir-conta.html">Excluir conta</a></div>';
  const auth = el('authGate')?.querySelector('.auth-card');
  if (auth) {
    auth.insertAdjacentHTML('beforeend',help);
    const note=auth.querySelector('.auth-note');
    if(note)note.textContent='O Lattes Assist é independente do CNPq. Use uma senha própria para esta conta. As alterações no currículo não são enviadas automaticamente ao CNPq.';
    const brand=auth.querySelector('.auth-brand');
    brand?.querySelector('img')?.remove();
    brand?.insertAdjacentHTML('afterbegin',mark);
    const input=el('authGatePassword');
    if(input) {
      const wrap=document.createElement('div');
      wrap.className='laPassword';
      input.before(wrap);
      wrap.appendChild(input);
      wrap.insertAdjacentHTML('beforeend','<button type="button" id="laReveal" aria-label="Mostrar senha" aria-pressed="false" title="Mostrar senha">'+icon('visibility')+'</button>');
      function conceal(hide) {
        input.type = hide ? 'password' : 'text';
        el('laReveal').setAttribute('aria-pressed',String(!hide));
        const label = hide ? 'Mostrar senha' : 'Ocultar senha';
        el('laReveal').setAttribute('aria-label',label);
        el('laReveal').title=label;
      }
      el('laReveal').onclick=()=>conceal(input.type==='text');
      el('authGatePassword').addEventListener('keydown',e=>{if(e.key==='Enter')conceal(true)},true);
      document.addEventListener('visibilitychange',()=>{ if (document.hidden) conceal(true); });
      auth.querySelector('.auth-actions')?.addEventListener('click',()=>conceal(true),true);
    }
  }
  if(el('cloudAccountCard'))el('cloudAccountCard').insertAdjacentHTML('beforeend',help);
  else el('sources')?.insertAdjacentHTML('beforeend',help);
  const links=[
    ['dashboard','home','Início'],['documents','docs','Documentos'],
    ['audit','review','Auditoria'],['queue','queue','Fila'],['menu','more','Menu']
  ];
  sidebar.id ||= 'laSidebar';
  sidebar.querySelector('.brand').insertAdjacentHTML('beforeend','<button type="button" class="laCircle" id="laCloseMenu" aria-label="Fechar menu">'+icon('cancel')+'</button>');
  app.insertAdjacentHTML('afterbegin','<header class="laBar"><div class="laWordmark">'+mark+'<span>Lattes Assist</span></div><button type="button" class="laCircle" id="laDevice" aria-label="Sincronizar dispositivos" title="Sincronizar dispositivos">'+icon('sync')+'</button><button type="button" class="laCircle" id="laAccount" aria-label="Conta e backup" title="Conta e backup">'+icon('user')+'</button></header>');
  app.insertAdjacentHTML('beforeend','<nav id="laDock" aria-label="Navegação rápida">'+links.map(([panel,k,label])=>'<button type="button" data-destination="'+panel+'">'+icon(k,22)+'<span>'+label+'</span></button>').join('')+'</nav>');
  const menuButton=el('laDock').querySelector('[data-destination="menu"]');
  menuButton.setAttribute('aria-controls',sidebar.id);
  menuButton.setAttribute('aria-expanded','false');
  const bar=app.querySelector('.laBar');
  const current=()=>app.querySelector('main .panel.active')?.id||'dashboard';
  const menuOpen=()=>app.classList.contains('laOpen');
  function highlight() {
    const active=current();
    for(const button of el('laDock').children){
      const selected=button.dataset.destination===active || (button===menuButton && !links.some(x=>x[0]===active));
      if(selected)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
    for(const button of sidebar.querySelectorAll('.nav button')){
      if(button.dataset.panel===active)button.setAttribute('aria-current','page');
      else button.removeAttribute('aria-current');
    }
  }
  function toggleMenu(open,refocus=true){
    const shown=!!open && mobile.matches && !app.inert;
    const wasOpen=menuOpen();
    app.classList.toggle('laOpen',shown);
    document.documentElement.classList.toggle('laMenuOpen',shown);
    menuButton.setAttribute('aria-expanded',String(shown));
    for(const block of [main,bar,el('laDock')])block.inert=shown;
    if(shown){
      sidebar.scrollTop=0;
      el('laCloseMenu').focus({preventScroll:true});
    } else if (refocus && wasOpen) menuButton.focus({preventScroll:true});
  }
  function focusPanel() {
    toggleMenu(false,false);
    if(!mobile.matches)return;
    window.scrollTo(0,0);
    const heading=el(current())?.querySelector('h2');
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  }
  function go(id) {
    if(app.inert)return;
    const destination=sidebar.querySelector('.nav button[data-panel="'+id+'"]');
    if (destination) destination.click();
    else if(el(id)?.classList.contains('panel')){rc3ActivatePanel(id);focusPanel();}
  }
  const panelObserver=new MutationObserver(highlight);
  for(const section of main.querySelectorAll('.panel'))panelObserver.observe(section,{attributes:true,attributeFilter:['class']});
  new MutationObserver(()=>{if(app.inert)toggleMenu(false,false)}).observe(app,{attributes:true,attributeFilter:['inert']});
  function focusAccount() {
    const card=el('cloudAccountCard');
    if(!card)return;
    card.scrollIntoView({block:'start'});
    const heading=card.querySelector('h3');
    if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
  }
  sidebar.addEventListener('click',e=>{
    if(e.target.closest('.nav button[data-panel], #rc5OpenAccount'))focusPanel();
    if(e.target.closest('#rc5OpenAccount'))focusAccount();
  });
  el('laDock').addEventListener('click',e=>{
    const dest=e.target.closest('[data-destination]')?.dataset.destination;
    if(dest==='menu')toggleMenu(true);
    else if(dest)go(dest);
  });
  el('laCloseMenu').onclick=()=>toggleMenu(false);
  el('laAccount').onclick=()=>{go('sources');focusAccount()};
  el('laDevice').onclick=()=>window.LattesSync?.show ? window.LattesSync.show() : go('sources');
  if(!window.LattesSync?.show)el('laDevice').hidden=true;
  else {
    const actions=el('rc5AccountStrip')?.querySelector('.rc5-actions');
    if(actions){
      const button=document.createElement('button');
      button.type='button'; button.id='laMenuSync';
      button.textContent='Sincronizar dispositivos';
      button.onclick=()=>window.LattesSync.show();
      actions.appendChild(button);
    }
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menuOpen()&&!document.querySelector('dialog[open]')){e.preventDefault();toggleMenu(false)}
  });
  const onResize=()=>{if(!mobile.matches)toggleMenu(false,false)};
  if(mobile.addEventListener)mobile.addEventListener('change',onResize);
  else mobile.addListener(onResize);
  window.laNavigateBack=()=>{
    if (app.inert || document.querySelector('dialog[open]'))return false;
    if(menuOpen())toggleMenu(false);
    else if(current()!=='dashboard')go('dashboard');
    else return false;
    return true;
  };
  highlight();

  const start=el('xmlInput')?.parentElement;
  if (start) {
    start.insertAdjacentHTML('afterbegin',icon('upload',18));
    el('xmlInput').setAttribute('aria-label','Importar XML Lattes');
  }
  const attach=el('docInput')?.parentElement;
  if(attach){
    attach.insertAdjacentHTML('afterbegin',icon('docs',18));
    attach.insertAdjacentHTML('beforebegin','<label class="btn primary filebtn laCamera">'+icon('camera',19)+'Fotografar<input id="laCapture" type="file" accept="image/*" capture="environment" aria-label="Fotografar comprovante"></label>');
    el('laCapture').addEventListener('change',async e=>{
      const input=e.currentTarget;
      const files=Array.from(input.files||[]);
      input.value='';
      if(!files.length || !canReadWorkspace())return;
      input.disabled=true;
      try{await processFiles(files)}
      catch(err){window.alert('Não foi possível processar a foto. '+err.message)}
      finally{input.disabled=false}
    });
  }
  const docs=el('documents');
  if(docs){
    docs.querySelector('.eyebrow').textContent='Comprovantes';
    docs.querySelector('.topbar h2').textContent='Documentos e evidências';
    docs.querySelector('.topbar .sub').textContent='Adicione certificados, declarações, portarias e programas para conferir os registros do currículo.';
    docs.querySelector('.notice').textContent='O texto de imagens e PDFs digitalizados é reconhecido no dispositivo. Revise a leitura. O arquivo original é preservado.';
    el('docDemoBtn').textContent='Adicionar exemplos';
    el('docDemoBtn').title='Adicionar documentos de demonstração';
    el('docDemoBtn').setAttribute('aria-label','Adicionar documentos de demonstração');
  }
  // A data no Lattes normalmente vem em DDMMAAAA. Não alteramos o XML.
  function displayDate(){
    const raw=state.cv?.updated;
    if(!raw||!/^\d{8}$/.test(raw))return;
    const meta=el('cvMeta');
    const token='atualização Lattes: '+raw;
    const pos=meta.textContent.lastIndexOf(token);
    if(pos>=0)meta.textContent=meta.textContent.slice(0,pos)+'atualização em '+raw.slice(0,2)+'/'+raw.slice(2,4)+'/'+raw.slice(4)+meta.textContent.slice(pos+token.length);
  }
  const renderBefore=renderAll;
  renderAll=function(){const output=renderBefore.apply(this,arguments);displayDate();return output};
  displayDate();
  el('demoBtn').textContent='Demonstração';
  el('demoBtn').setAttribute('aria-label','Carregar demonstração');
  el('dashboard').querySelector('.section-head h3').textContent='Cobertura da leitura do XML';
  const metricIcons={
    mRecords:'paper',mArticles:'book',mDocs:'docs',mDoi:'link',mDup:'copy',mQueue:'queue',mCoverage:'check',mRelations:'groups',
    dTotal:'docs',dOcr:'paper',dReview:'review',dQueued:'queue',dMatched:'link',dMissing:'search',dUncertain:'clock',dBatch:'copy',dDupFiles:'copy',
    health:'check',aMissingDoi:'link',aMissingIssn:'book',aDup:'copy',aDocMissing:'search',aDocUncertain:'clock',
    tYears:'clock',tPeakYear:'chart',tEvidenceGap:'paper',tRecovered:'check'
  };
  Object.entries(metricIcons).forEach(([id,k])=>el(id)?.parentElement?.insertAdjacentHTML('beforeend','<span class="laStatIcon">'+icon(k,19)+'</span>'));
  for(const t of app.querySelectorAll('.table-wrap')){
    t.tabIndex=0;
    t.setAttribute('role','region');
    t.setAttribute('aria-label',(t.closest('.section')?.querySelector('h3')?.textContent||'Tabela')+' · deslize para ver mais colunas');
  }
  for(const field of app.querySelectorAll('select:not([aria-label])')){
    if(field.closest('label')||document.querySelector('label[for="'+field.id+'"]'))continue;
    const name=field.options[0]?.textContent;
    if(name)field.setAttribute('aria-label',name);
  }
  // Desenhar na largura efetiva do telefone e preservar os intervalos entre anos.
  const plots=new Map();
  function paint(canvas) {
    const data=plots.get(canvas);
    if(!data||!canvas.clientWidth||!canvas.clientHeight)return;
    const {series,keys,labels}=data;
    const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(3,window.devicePixelRatio||1);
    canvas.width=Math.round(dpr*w);
    canvas.height=Math.round(dpr*h);
    const g=canvas.getContext('2d');
    if(!g)return;
    g.scale(dpr,dpr);
    const colors=['#14614c','#ae482f','#6e5c97'];
    const describe={records:'registros',confirmed:'comprovados',probMissing:'prováveis ausências',noEvidence:'sem evidência',uncertain:'incertos',duplicates:'duplicidades'};
    const names=keys.map((key,i)=>describe[key]||labels[i]);
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label','Evolução anual de '+names.join(', ')+'. Consulte os valores na tabela Série anual.');
    g.font='12px system-ui, sans-serif';
    let x=6,y=16;
    names.forEach((name,i)=>{
      const size=17+g.measureText(name).width;
      if(x>6&&x+size>w-5){x=6;y+=19}
      g.fillStyle=colors[i];g.beginPath();g.arc(x+4,y-4,4,0,Math.PI*2);g.fill();
      g.fillStyle='#2c463a';g.fillText(name,x+14,y);x+=size+12;
    });
    if(!series.length){g.fillText('Sem registros para o período',6,y+44);return}
    const maxValue=Math.max(1,...series.flatMap(r=>keys.map(k=>r[k]||0)));
    const interval=Math.max(1,Math.ceil(maxValue/4));
    const divisions=Math.ceil(maxValue/interval);
    const ceiling=divisions*interval;
    const left=Math.ceil(g.measureText(String(ceiling)).width)+13,right=w-19;
    const top=y+26,bottom=h-32;
    const first=Number(series[0].year),last=Number(series[series.length-1].year);
    const xFor=r=>first===last?(left+right)/2:left+(right-left)*(Number(r.year)-first)/(last-first);
    const yFor=v=>bottom-(bottom-top)*v/ceiling;
    g.textAlign='right';
    for(let i=0;i<=divisions;i++){
      const at=yFor(i*interval);
      g.fillStyle='#51675e';g.fillText(String(i*interval),left-9,at+4);
      g.strokeStyle=i?'#dfe5dc':'#b0c7bc';g.beginPath();g.moveTo(left,at);g.lineTo(right,at);g.stroke();
    }
    g.textAlign='center';
    let previous=-100;
    for(const r of series){
      const px=xFor(r);
      if(px-previous<39||r!==series[series.length-1]&&right-px<39)continue;
      g.fillStyle='#51675e';g.fillText(String(r.year),px,bottom+22);previous=px;
    }
    keys.forEach((k,i)=>{
      g.beginPath();g.lineWidth=2;g.strokeStyle=colors[i];g.setLineDash(i===0?[]:i===1?[5,3]:[2,3]);
      series.forEach((r,j)=>{
        const x=xFor(r),y=yFor(r[k]||0);
        if(j)g.lineTo(x,y);else g.moveTo(x,y);
      });
      g.stroke();g.setLineDash([]);
      g.fillStyle=colors[i];
      for(const r of series){
        const px=xFor(r),py=yFor(r[k]||0);
        if(i===1)g.fillRect(px-3,py-3,6,6);
        else {g.beginPath();g.arc(px,py,i?2.5:3.5,0,Math.PI*2);g.fill()}
      }
    });
  }
  const responsivePlots=typeof ResizeObserver!=='undefined'?new ResizeObserver(items=>items.forEach(entry=>paint(entry.target))):null;
  if(responsivePlots){
    drawLineChart=function(canvas,series,keys,labels){
      if(!plots.has(canvas))responsivePlots.observe(canvas);
      plots.set(canvas,{series,keys,labels});paint(canvas);
    };
    renderTimeline();
  }
})();
