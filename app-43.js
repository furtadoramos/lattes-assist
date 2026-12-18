// A sincronização tem ponteiro e pastas próprios. A cópia manual permanece independente.
(() => {
  'use strict';
  if (!$('#sources') || $('#deviceSyncCard')) return;
  const box = document.createElement('section');
  box.id = 'deviceSyncCard';
  box.className = 'section card';
  box.innerHTML = `
    <div class="section-head"><h3>Sincronizar dispositivos</h3><span class="badge" id="dsBadge">Desativada</span></div>
    <p class="small">Use a mesma conta e a mesma senha de sincronização no celular e no computador. O aplicativo cifra os dados antes de enviá-los e mantém as duas últimas versões publicadas. O cofre manual é independente.</p>
    <form id="dsForm" autocomplete="off">
      <div class="formgrid">
        <label>Senha de sincronização<input id="dsPassword" style="width:100%;min-width:0;font-size:16px" type="password" autocomplete="off" minlength="12" required placeholder="12 caracteres ou mais"></label>
        <label>Confirme a senha<input id="dsRepeat" style="width:100%;min-width:0;font-size:16px" type="password" autocomplete="off" minlength="12" required></label>
      </div>
      <p class="small">Guarde essa senha. Ela é independente da senha de acesso e não pode ser recuperada. A chave fica na memória somente durante esta sessão.</p>
      <label style="display:flex;align-items:flex-start;gap:10px;margin:14px 0"><input id="dsConsent" type="checkbox" required style="width:auto;min-width:20px;height:20px;margin:0">Autorizo sincronizar automaticamente meu currículo, arquivos originais, textos extraídos, configurações e fila de operações enquanto esta página estiver aberta e ativa.</label>
      <button type="submit" class="btn primary">Ativar nesta sessão</button>
    </form>
    <div id="dsState" class="notice" role="status" aria-live="polite" style="margin-top:12px;overflow-wrap:anywhere"></div>
    <div id="dsLive" hidden>
      <div class="row"><button id="dsNow" class="btn primary">Sincronizar agora</button><button id="dsPrevious" class="btn">Recuperar versão anterior</button><button id="dsStop" class="btn">Desativar</button></div>
    </div>
    <div id="dsChoice" hidden>
      <p class="small">As versões diferem. Exporte uma cópia de segurança antes de escolher. A substituição é integral, sem combinar as mudanças.</p>
      <div class="row"><button class="btn" id="dsPull">Usar dados da nuvem</button><button class="btn" id="dsPush">Usar dados deste aparelho</button></div>
    </div>`;
  const vault = $('#cloudAccountCard');
  if (vault) vault.before(box); else $('#sources').appendChild(box);
  const form = $('#dsForm'), pw = $('#dsPassword'), repeat = $('#dsRepeat');
  const status = $('#dsState'), choice = $('#dsChoice'), badge = $('#dsBadge');
  const initialText = 'As alterações ficam neste aparelho até você ativar a sincronização.';
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const schema = 'la.sync.v1', validId = /^sync-[0-9a-f]{32}$/;
  const bytes = value => encoder.encode(JSON.stringify(value));
  const parse = content => JSON.parse(decoder.decode(content));
  const identifier = () => 'sync-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), v=>v.toString(16).padStart(2,'0')).join('');
  let current = null, busy = false, applying = false;
  class UserNotice extends Error {}
  class PauseSync extends UserNotice {}
  const fail = message => {throw new UserNotice(message)};
  function available(ctx) {
    return current===ctx && canReadWorkspace() && ctx.uid===cloudSession?.user?.id &&
      ctx.uid===localStorage.getItem(LOCAL_OWNER_KEY) && ctx.client===cloudClient;
  }
  function guard(ctx) {
    if (!available(ctx)) fail('Sessão encerrada. Entre novamente.');
  }
  function draw() {
    const linked = !!current?.key, conflict = !!current?.choice;
    form.hidden = !!current;
    $('#dsLive').hidden = !current;
    choice.hidden = !conflict;
    $('#dsPrevious').hidden = !current?.head?.previous_id || conflict;
    $('#dsNow').hidden = conflict;
    box.querySelectorAll('button').forEach(b=>b.disabled=busy && (b.id!=='dsStop'||applying));
    badge.textContent = conflict?'Revisar versões':busy?'Verificando…':linked?'Ativa':'Desativada';
  }
  function stop(message=initialText) {
    if (current) {
      clearInterval(current.timer);
      current.key=null;current.firstKey=null;current.choice=null;
    }
    current = null;
    form.reset();
    status.textContent=message;
    draw();
  }
  const show = () => {
    if (!canReadWorkspace()) return;
    $('.nav button[data-panel="sources"]')?.click();
    box.scrollIntoView({block:'start'});
    if (!current) pw.focus({preventScroll:true});
  };
  window.LattesSync = Object.freeze({show,stop:()=>stop()});

  // Mudanças materiais. Excluímos relatórios gerados e carimbos de renderização.
  async function signature() {
    const fields = ['cv','articles','records','relations','queue','settings','updates','externalSources','externalCandidates','documents','xsdInfo'];
    const payload = fields.map(k=>state[k]);
    payload.push(state.runtime.rawXml,state.runtime.rawXsd,localStorage.getItem(SUSPENDED_KEY));
    return bytesToBase64(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(payload))));
  }
  function emptyLocal() {
    return !state.cv && !state.queue.length && !state.documents.length && !state.externalCandidates.length &&
      !state.settings.email && !state.settings.orcid && !state.runtime.rawXsd && !localStorage.getItem(SUSPENDED_KEY);
  }
  function messages(head) {
    if (!head) return 'Ainda não há versão sincronizada. Importe o currículo ou os comprovantes.';
    const date = new Date(head.updated_at);
    return 'Versão '+head.revision+(isNaN(date)?'':' de '+date.toLocaleString('pt-BR'))+'.';
  }
  function interactable() {
    const progress=$('#docProgressLabel')?.textContent;
    return !document.querySelector('dialog[open]') && !$('#xmlInput')?.files?.length &&
      (!$('#docProgress')?.classList.contains('on') || progress==='Concluído');
  }
  async function getHead(ctx) {
    guard(ctx);
    const {data,error}=await ctx.client.from('user_device_sync').select('revision,vault_id,previous_id,updated_at')
      .eq('user_id',ctx.uid).maybeSingle();
    guard(ctx);
    if (['PGRST205','42P01','42501'].includes(error?.code)) fail('A sincronização ainda não está disponível no servidor. O cofre manual continua independente.');
    if (error) throw error;
    if (data && (!validId.test(data.vault_id) || !Number.isSafeInteger(data.revision) || data.revision<1 ||
        data.previous_id && !validId.test(data.previous_id))) fail('Identificação de versão inválida. Os dados locais foram preservados.');
    return data;
  }
  const sameHead = (a,b) => a?.vault_id===b?.vault_id && a?.revision===b?.revision;
  function locationOf(ctx,id,name) {
    guard(ctx);
    if (!validId.test(id) || !/^(?:header|m-\d+|f\d+-\d+)\.bin$/.test(name)) fail('Caminho de sincronização inválido.');
    return ctx.uid+'/'+id+'/'+name;
  }
  async function removeOld(ctx,id) {
    if (!validId.test(id)) return;
    const prefix=ctx.uid+'/'+id, bucket=ctx.client.storage.from(RC3_CLOUD_BUCKET);
    for (;;) {
      guard(ctx);
      const {data,error}=await bucket.list(prefix,{limit:100});
      if (error) throw error;
      const keys=(data||[]).map(item=>locationOf(ctx,id,item.name));
      if (!keys.length) return;
      guard(ctx);
      const out=await bucket.remove(keys);
      if (out.error) throw out.error;
      if (keys.length<100) return;
    }
  }

  async function writeChunks(ctx,id,part,source) {
    const ivs=[];
    for (let off=0;off<source.size;off+=RC3_CHUNK_SIZE) {
      const buffer=await source.slice(off,off+RC3_CHUNK_SIZE).arrayBuffer();
      guard(ctx);
      const encrypted=await rc3EncryptBytes(new Uint8Array(buffer),ctx.key);
      await rc3UploadObject(ctx.client,locationOf(ctx,id,part+'-'+ivs.length+'.bin'),encrypted.bytes);
      ivs.push(bytesToBase64(encrypted.iv));
    }
    return {ivs,size:source.size};
  }
  async function readChunks(ctx,id,part,spec) {
    if (!Number.isSafeInteger(spec?.size) || spec.size<0 || !Array.isArray(spec.ivs) ||
      spec.ivs.length!==Math.ceil(spec.size/RC3_CHUNK_SIZE) || spec.ivs.length>512) fail('Referências de arquivo inválidas.');
    const parts=[];
    for (const encoded of spec.ivs) {
      const iv=base64ToBytes(encoded);
      if (iv.length!==12) fail('Bloco inválido.');
      const cipher=await rc3DownloadBytes(ctx.client,locationOf(ctx,id,part+'-'+parts.length+'.bin'));
      guard(ctx);
      if (cipher.length!==Math.min(RC3_CHUNK_SIZE,spec.size-parts.length*RC3_CHUNK_SIZE)+16) fail('A cópia remota está incompleta.');
      try {parts.push(await rc3DecryptBytes(cipher,ctx.key,iv))}
      catch {throw new PauseSync('Senha de sincronização incorreta ou conteúdo danificado. Os dados locais foram preservados.')}
    }
    return parts;
  }
  async function readManifest(ctx,head,password) {
    const id=head.vault_id;
    const header=parse(await rc3DownloadBytes(ctx.client,locationOf(ctx,id,'header.bin')));
    guard(ctx);
    if (header.schema!==schema || base64ToBytes(header.salt).length!==16) fail('Formato de sincronização desconhecido.');
    if (!ctx.key || ctx.firstKey && ctx.salt!==header.salt) {
      const salt=base64ToBytes(header.salt);
      const key=ctx.firstKey?await deriveInitial(ctx.firstKey,salt):await rc3DeriveKey(password,salt);
      guard(ctx);ctx.salt=header.salt;ctx.key=key;
    }
    if (header.salt!==ctx.salt) fail('A chave foi alterada. Desative e reative a sincronização.');
    const parts=await readChunks(ctx,id,'m',header);
    const m=parse(rc3ConcatBytes(parts,header.size));
    if (m.uid!==ctx.uid || m.id!==id || m.revision!==head.revision || m.schema!==RC3_CLOUD_PAYLOAD_SCHEMA ||
      m.localStorage?.[LOCAL_OWNER_KEY]!==ctx.uid || !m.state || !Array.isArray(m.indexedDB?.documents) ||
      !Array.isArray(m.indexedDB?.files) || m.indexedDB.files.length!==m.indexedDB.documents.length)
      fail('A cópia recebida não confere com a conta ou versão selecionada.');
    ctx.firstKey=null;
    return m;
  }
  function ask(ctx,head,manifest) {
    guard(ctx);
    ctx.choice={head,manifest};
    status.textContent=messages(head)+' A nuvem contém '+(manifest.state.cv?.name||'um espaço sem currículo')+
      ', '+manifest.indexedDB.documents.length+' documento(s) e '+(manifest.state.queue||[]).length+' operação(ões). Nenhuma versão foi substituída.';
    draw();
  }
  async function apply(ctx,head,manifest,stamp,previous=false) {
    guard(ctx);
    status.textContent='Conferindo documentos e descriptografando a cópia…';
    const prepared={documents:manifest.indexedDB.documents,files:[]};
    for (const file of manifest.indexedDB.files) {
      const n=prepared.files.length,d=prepared.documents[n];
      if (!d || file.id!==d.id) fail('O documento não corresponde ao original.');
      const parts=await readChunks(ctx,head.vault_id,'f'+n,file);
      const blob=new Blob(parts,{type:file.type||'application/octet-stream'});
      if (d.sha256 && d.sha256!==await sha256(blob)) fail('O arquivo recebido não corresponde ao comprovante.');
      prepared.files.push({id:d.id,blob});
    }
    validateCloudVaultPayloadRc7(manifest,prepared);
    if (!sameHead(await getHead(ctx),previous?ctx.head:head) || stamp!==await signature() || !interactable())
      fail('Os dados mudaram durante a consulta. Confira as duas versões e tente de novo.');
    guard(ctx);
    const app=$('.app');
    applying=true;draw();
    app.setAttribute('inert','');
    try {
      await applyCloudVaultPayloadRc7(manifest,prepared);
      guard(ctx);
      $('#crossrefMail').value=state.settings.email||'';
      $('#orcidId').value=state.settings.orcid||'';
      ctx.stamp=await signature();
      ctx.head=head;ctx.choice=null;
      if (previous) stop('A versão anterior foi recuperada apenas neste aparelho. Sincronização desativada. Reative para escolher qual manter.');
      else status.textContent='Dados recebidos. '+messages(head);
    } finally {
      applying=false;
      if (canReadWorkspace()) app.removeAttribute('inert');
    }
  }

  async function publish(ctx,head,stamp) {
    guard(ctx);
    if (emptyLocal() && head) fail('Envio vazio bloqueado. A versão da nuvem foi preservada.');
    const id=identifier(),revision=(head?.revision||0)+1;
    const docs=await dbAll();
    if (docs.length!==state.documents.length || docs.some(d=>!state.documents.some(x=>x.id===d.id)))
      fail('Os comprovantes ainda não estão prontos. Aguarde a leitura e tente novamente.');
    const files=[];
    const manifest={schema:RC3_CLOUD_PAYLOAD_SCHEMA,uid:ctx.uid,id,revision,stamp,
      state:cloneSerializableStateRc2(),localStorage:localStorageSnapshot(),
      session:{rawXml:state.runtime.rawXml||'',rawXsd:state.runtime.rawXsd||''},indexedDB:{documents:docs,files}};
    let submitted=false;
    try {
      status.textContent='Cifrando a versão '+revision+' e enviando os arquivos…';
      for (const doc of docs) {
        const blob=await dbGetBlob(doc.id);
        if (!blob || doc.sha256 && doc.sha256!==await sha256(blob)) fail('Não foi possível conferir um comprovante. O envio foi interrompido.');
        files.push({id:doc.id,type:blob.type,...await writeChunks(ctx,id,'f'+files.length,blob)});
      }
      const header={schema,salt:ctx.salt,...await writeChunks(ctx,id,'m',new Blob([bytes(manifest)]))};
      await rc3UploadObject(ctx.client,locationOf(ctx,id,'header.bin'),bytes(header));
      if (stamp!==await signature()) fail('Há novas edições. O próximo envio usará os dados mais recentes.');
      guard(ctx);
      // Se o transporte cair durante o RPC, a confirmação pode já ter ocorrido.
      // Não apagar o candidato nessa situação. O próximo ciclo compara o ponteiro.
      submitted=true;
      const uncertain=()=>new PauseSync('O servidor não confirmou o envio. Para proteger as versões, a sincronização foi desativada. Reconecte e reative para conferir os dados.');
      let result;
      try {
        result=await ctx.client.rpc('la_sync_publish',{
          expected_revision:revision-1,expected_vault:head?.vault_id||null,new_vault:id
        });
      } catch {throw uncertain()}
      guard(ctx);
      const {data,error}=result;
      if (error) {
        // Erros de validação SQL e de função ausente garantem ausência de commit.
        if (['22023','42501','PGRST202','42883'].includes(error.code)) submitted=false;
        throw uncertain();
      }
      if (data===0) {
        submitted=false;
        const actual=await getHead(ctx);
        if (actual) ask(ctx,actual,await readManifest(ctx,actual));
        else fail('A versão remota mudou. Reative a sincronização.');
        return;
      }
      if (data!==revision) throw uncertain();
      ctx.head={revision,vault_id:id,previous_id:head?.vault_id||null,updated_at:new Date().toISOString()};
      ctx.stamp=stamp;ctx.choice=null;ctx.firstKey=null;
      status.textContent='Envio confirmado. '+messages(ctx.head);
      if (head?.previous_id) {
        try {await removeOld(ctx,head.previous_id)}
        catch {if (available(ctx)) status.textContent+=' A limpeza dos arquivos antigos ficou pendente.'}
      }
    } finally {
      if (!submitted && available(ctx)) await removeOld(ctx,id).catch(()=>{});
    }
  }

  // Dois aparelhos podem ativar o vínculo antes da primeira publicação.
  // Até existir uma revisão, o sal definitivo será o de quem publicar primeiro.
  const deriveInitial = (base,salt) => crypto.subtle.deriveKey(
    {name:'PBKDF2',salt,iterations:RC3_KDF_ITERATIONS,hash:'SHA-256'},
    base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  async function cycle(ctx,mode,password) {
    guard(ctx);
    if (!navigator.onLine) fail('Sem internet. As alterações locais serão verificadas ao reconectar.');
    if (!interactable()) fail('Termine a edição ou a importação em andamento antes de sincronizar.');
    const stamp=await signature();
    guard(ctx);
    if (mode==='auto' && ctx.stamp===stamp && Date.now()-ctx.lastCheck<60000) return;
    const head=await getHead(ctx);
    ctx.lastCheck=Date.now();
    if (mode==='start') {
      if (head) {
        const manifest=await readManifest(ctx,head,password);
        guard(ctx);
        if (stamp===manifest.stamp) {
          ctx.stamp=stamp;ctx.head=head;status.textContent='Em dia. '+messages(head);
        } else if (emptyLocal() && stamp===await signature()) await apply(ctx,head,manifest,stamp);
        else ask(ctx,head,manifest);
      } else {
        const salt=crypto.getRandomValues(new Uint8Array(16));
        const base=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
        const key=await deriveInitial(base,salt);
        guard(ctx);
        ctx.firstKey=base;ctx.key=key;ctx.salt=bytesToBase64(salt);ctx.stamp=stamp;
        if (!emptyLocal()) await publish(ctx,null,stamp);
        else status.textContent=messages(null);
      }
      return;
    }
    if (mode==='previous' && sameHead(ctx.head,head) && head?.previous_id) {
      if (!confirm('Substituir os dados locais pela versão anterior? Exporte uma cópia de segurança antes de prosseguir. A sincronização será desativada e a nuvem continuará inalterada.')) return;
      const prev={vault_id:head.previous_id,revision:head.revision-1};
      await apply(ctx,prev,await readManifest(ctx,prev),stamp,true);
      return;
    }
    if (ctx.choice && sameHead(ctx.choice.head,head)) {
      if (mode==='pull' && confirm('Substituir os dados locais pela versão '+head.revision+' da nuvem? Esta ação inclui os documentos e a fila de operações.')) {
        await apply(ctx,head,ctx.choice.manifest,stamp);
      } else if (mode==='push' && confirm('Publicar a versão deste aparelho? Esta escolha substituirá a versão atual na nuvem e nos dispositivos sincronizados sem edições pendentes.')) {
        // Após uma recarga, o XML original só está na nuvem. Recupere-o
        // apenas se o titular e a revisão exata coincidirem.
        const remote=ctx.choice.manifest;
        const same=state.cv?.revision && state.cv.revision===remote.state.cv?.revision &&
          curriculumOwner(state.cv)===curriculumOwner(remote.state.cv);
        if (same && !state.runtime.rawXml && remote.session?.rawXml) {
          if (stamp!==await signature()) fail('A cópia local mudou. Repita a escolha.');
          guard(ctx);
          state.runtime.rawXml=remote.session.rawXml;
          renderAll();
          await publish(ctx,head,await signature());
        } else await publish(ctx,head,stamp);
      }
      return;
    }
    if (!sameHead(ctx.head,head) || ctx.choice) {
      if (!head) fail('A versão remota não está disponível. Reative a sincronização para conferir.');
      const manifest=await readManifest(ctx,head);
      guard(ctx);
      if (manifest.stamp===stamp) {
        ctx.choice=null;ctx.head=head;ctx.stamp=stamp;
        status.textContent='Em dia. '+messages(head);
      } else if (mode==='previous' || ctx.choice || stamp!==ctx.stamp ||
        (state.cv && curriculumOwner(state.cv)!==curriculumOwner(manifest.state.cv))) ask(ctx,head,manifest);
      else await apply(ctx,head,manifest,stamp);
    } else if (stamp!==ctx.stamp) {
      if (ctx.owner && ctx.owner!==curriculumOwner(state.cv) && head) {
        ask(ctx,head,await readManifest(ctx,head));
      } else await publish(ctx,head,stamp);
    } else status.textContent='Em dia. '+messages(head);
  }
  async function run(mode,password) {
    const ctx=current;
    if (!ctx || busy || mode==='auto' && (ctx.choice || document.hidden || !interactable() ||
      document.activeElement?.matches('input,textarea,[contenteditable]'))) return;
    if (!available(ctx)) return stop();
    busy=true;draw();
    try {
      if (navigator.locks?.request) {
        await navigator.locks.request('la-sync-v1',{ifAvailable:true},async lock=>{
          if (!lock) fail('A sincronização está em andamento em outra aba.');
          await cycle(ctx,mode,password);
        });
      } else await cycle(ctx,mode,password);
      if (available(ctx)) {
        ctx.owner=curriculumOwner(state.cv);
        if (mode==='start') ctx.timer=setInterval(()=>run('auto'),15000);
      }
    } catch(error) {
      if (current!==ctx) return;
      const message=error instanceof UserNotice ? error.message : 'Não foi possível concluir a sincronização. Confira sua conexão, o espaço disponível e a versão na nuvem antes de repetir.';
      if (mode==='start' || !available(ctx) || error instanceof PauseSync) stop(message);
      else status.textContent=message;
    } finally {busy=false;draw()}
  }
  form.addEventListener('submit',event=>{
    event.preventDefault();
    if (busy || current || !canReadWorkspace() || !form.reportValidity()) return;
    if (pw.value!==repeat.value) {
      status.textContent='As senhas de sincronização devem coincidir.';
      repeat.focus();return;
    }
    if (!navigator.onLine) {
      status.textContent='Conecte-se à internet para ativar a sincronização.';return;
    }
    current={client:cloudClient,uid:cloudSession.user.id,head:null};
    const password=pw.value;
    form.reset();
    status.textContent='Consultando a versão da nuvem…';
    run('start',password);
  });
  $('#dsStop').onclick=()=>stop('Sincronização desativada. As cópias locais e as versões publicadas permanecem disponíveis.');
  $('#dsNow').onclick=()=>run('manual');
  $('#dsPull').onclick=()=>run('pull');
  $('#dsPush').onclick=()=>run('push');
  $('#dsPrevious').onclick=()=>run('previous');
  window.addEventListener('pagehide',()=>stop());
  window.addEventListener('offline',()=>{if (current) status.textContent='Sem internet. As alterações serão verificadas quando a conexão voltar.'});
  window.addEventListener('online',()=>{if(current){current.lastCheck=0;run('auto')}});
  window.addEventListener('storage',event=>{
    if (current && (!event.key || event.key.startsWith('lattesAssist.'))) stop('Dados alterados em outra aba. Para proteger as versões, recarregue a página antes de reativar a sincronização.');
  });
  const gate=$('#authGate');
  if (gate) new MutationObserver(()=>{
    if (!gate.hidden || current && !available(current)) stop();
  }).observe(gate,{attributes:true,attributeFilter:['hidden']});
  stop();
})();
