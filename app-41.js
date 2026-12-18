// Password recovery uses the single auth listener registered at client creation.
const PASSWORD_RECOVERY_VERSION='2.0.0';
let recoveryOwner='',recoveryBusy=false,recoveryVerifying=false,recoveryTimer=0,recoveryEpoch=0;

function recoveryUrlHasIntent(href){
  try{
    const u=new URL(href,'https://furtadoramos.github.io/lattes-assist/');
    return u.searchParams.get('type')==='recovery'||new URLSearchParams(u.hash.slice(1)).get('type')==='recovery';
  }catch{return false}
}
function recoveryUrlHasError(href){
  try{
    const u=new URL(href,'https://furtadoramos.github.io/lattes-assist/');
    const h=new URLSearchParams(u.hash.slice(1));
    return ['error','error_code'].some(k=>u.searchParams.has(k)||h.has(k));
  }catch{return false}
}
function validateRecoveryPasswords(password,confirmation){
  if(String(password||'').length<8)return 'A nova senha deve ter pelo menos 8 caracteres.';
  if(password!==confirmation)return 'As duas senhas não coincidem.';
  return '';
}
function clearRecoveryUrl(){
  const u=new URL(location.href);
  for(const k of ['type','error','error_code','error_description','access_token','refresh_token','token_type','expires_in','expires_at','code','password-reset','recover','recovery'])u.searchParams.delete(k);
  history.replaceState(history.state,document.title,u.pathname+u.search);
}
function passwordRecoveryStatus(message,kind=''){
  const el=document.getElementById('passwordRecoveryStatus');
  el.textContent=message;el.dataset.kind=kind;
}
function ensurePasswordRecoveryDialog(){
  let dialog=document.getElementById('passwordRecoveryDialog');
  if(dialog)return dialog;
  const style=document.createElement('style');
  style.id='passwordRecoveryStyle';
  style.textContent=`
    dialog.la-recovery{width:min(460px,calc(100vw - 24px));min-width:0;max-width:none;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);margin:auto;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere;box-sizing:border-box;background:#fff;color:#182724;border:1px solid #d8d7cf;border-radius:20px;box-shadow:0 24px 80px rgba(24,39,36,.28);padding:clamp(16px,5vw,28px);font-family:system-ui,sans-serif}
    dialog.la-recovery::backdrop{background:rgba(16,28,25,.55);backdrop-filter:blur(3px)}
    .la-recovery h2{margin:0 0 8px;font-size:clamp(20px,6vw,24px)}
    .la-recovery p{line-height:1.5;color:#4c5855}
    .la-recovery label{display:block;font-size:14px;font-weight:700;margin:14px 0 6px}
    .la-recovery input{width:100%;min-width:0;padding:12px 13px;border:1px solid #929d97;border-radius:11px;font-size:16px}
    .la-recovery .recovery-actions{display:flex;gap:10px;justify-content:flex-end;margin-top:14px;flex-wrap:wrap}
    .la-recovery button{border:1px solid #aeb7b2;border-radius:11px;padding:11px 14px;background:#fff;min-height:44px;max-width:100%;font-weight:700;cursor:pointer}
    .la-recovery button.primary{background:#182724;color:#fff;border-color:#182724}
    .la-recovery button:disabled{opacity:.6;cursor:wait}
    .la-recovery [hidden]{display:none}
    .la-recovery [role=status]{min-height:20px;margin-top:12px;font-size:14px}
    .la-recovery [data-kind=error]{color:#9b342c}
    .la-recovery [data-kind=ok]{color:#23674f}
    #rc5AccountStrip #rc5RecoverPassword{grid-column:1/-1}
  `;
  document.head.appendChild(style);
  dialog=document.createElement('dialog');
  dialog.className='la-recovery';dialog.id='passwordRecoveryDialog';
  dialog.setAttribute('aria-labelledby','recoveryHeading');
  dialog.innerHTML=`<h2 id="recoveryHeading">Definir nova senha</h2>
    <p>Use uma senha exclusiva para o Lattes Assist. Esta alteração não modifica a senha da Plataforma Lattes/CNPq nem a senha do cofre.</p>
    <form id="recoveryUpdateForm" novalidate>
      <div id="recoveryFields">
        <label for="passwordRecoveryNew">Nova senha</label>
        <input id="passwordRecoveryNew" type="password" autocomplete="new-password" minlength="8" placeholder="mínimo de 8 caracteres" required>
        <label for="passwordRecoveryConfirm">Confirmar nova senha</label>
        <input id="passwordRecoveryConfirm" type="password" autocomplete="new-password" minlength="8" required>
      </div>
      <div id="passwordRecoveryStatus" role="status" aria-live="polite"></div>
      <div class="recovery-actions">
        <button type="button" id="passwordRecoveryCancel">Cancelar e sair</button>
        <button type="button" id="passwordRecoveryRetry" hidden>Solicitar outro link</button>
        <button type="button" id="passwordRecoveryContinue" hidden>Continuar</button>
        <button class="primary" type="submit" id="passwordRecoverySave">Atualizar senha</button>
      </div>
    </form>`;
  document.body.appendChild(dialog);
  dialog.addEventListener('cancel',event=>{event.preventDefault();leavePasswordRecovery(false)});
  document.getElementById('recoveryUpdateForm').addEventListener('submit',e=>{e.preventDefault();completePasswordRecovery()});
  document.getElementById('passwordRecoveryCancel').addEventListener('click',()=>leavePasswordRecovery(false));
  document.getElementById('passwordRecoveryRetry').addEventListener('click',()=>leavePasswordRecovery(true));
  document.getElementById('passwordRecoveryContinue').addEventListener('click',()=>leavePasswordRecovery(false));
  return dialog;
}
function clearPasswordRecovery(){
  recoveryEpoch++;
  clearTimeout(recoveryTimer);
  recoveryOwner='';recoveryBusy=false;recoveryVerifying=false;
  authRecoveryAccount='';authRecoveryHold=false;
  document.getElementById('recoveryUpdateForm')?.reset();
  document.getElementById('passwordRecoveryDialog')?.close();
  clearRecoveryUrl();
}
async function leavePasswordRecovery(anotherLink){
  const cancel=authRecoveryHold,email=cloudSession?.user?.email||'';
  clearPasswordRecovery();
  if(cancel&&cloudSession?.user){
    if(!await cloudSignOut())return;
  }else renderAuthState();
  if(anotherLink){
    document.getElementById('authGateEmail').value=email;
    openRecoveryRequestDialog();
  }
}
function showPasswordRecoveryDialog(owner){
  const dialog=ensurePasswordRecoveryDialog();
  if(dialog.open&&recoveryOwner===owner)return;
  document.getElementById('recoveryRequestDialog')?.close();
  document.getElementById('recoveryUpdateForm').reset();
  recoveryOwner=owner;
  for(const id of ['recoveryFields','passwordRecoveryCancel','passwordRecoverySave'])document.getElementById(id).hidden=false;
  for(const id of ['passwordRecoveryContinue','passwordRecoveryRetry'])document.getElementById(id).hidden=true;
  document.getElementById('passwordRecoverySave').disabled=false;
  passwordRecoveryStatus('Digite e confirme a nova senha.');
  if(!dialog.open)dialog.showModal();
  document.getElementById('passwordRecoveryNew').focus();
}
async function verifiedRecoveryClient(owner){
  if(!owner||owner!==authRecoveryAccount||!authRecoveryHold)throw new Error('Sessão de recuperação ausente.');
  const c=await loadSupabaseClient();
  const current=await c.auth.getSession();
  if(current.error||current.data?.session?.user?.id!==owner)throw new Error('Sessão de recuperação inválida.');
  // Validate with the provider before showing the form and again before saving.
  const verified=await c.auth.getUser();
  if(verified.error||verified.data?.user?.id!==owner||cloudSession?.user?.id!==owner||authRecoveryAccount!==owner||!authRecoveryHold)throw new Error('Não foi possível confirmar a conta.');
  return c;
}
function recoveryFailure(message){
  clearPasswordRecovery();
  renderAuthState();
  gateStatus(message,'error');
  if(cloudSession?.user&&typeof openRecoveryRequestDialog==='function'){
    openRecoveryRequestDialog();recoveryRequestStatus(message,'error');
  }
}
async function syncPasswordRecovery(){
  if(!authReady||localSignOutPending)return;
  if(authReturn.error){
    authReturn.error=false;
    recoveryFailure('O link expirou ou não pôde ser validado. Solicite um novo link.');
    return;
  }
  if(!authRecoveryHold)return;
  if(recoveryOwner&&cloudSession?.user?.id!==recoveryOwner){
    recoveryFailure('A sessão mudou. Solicite outro link para a conta correta.');return;
  }
  if(!authRecoveryAccount){
    // A URL flag by itself must never turn an existing login into a recovery.
    clearTimeout(recoveryTimer);
    recoveryTimer=setTimeout(()=>{
      if(authRecoveryHold&&!authRecoveryAccount)recoveryFailure('O link de recuperação não pôde ser validado. Solicite um novo link.');
    },600);
    return;
  }
  if(recoveryVerifying||recoveryBusy||recoveryOwner===authRecoveryAccount)return;
  const owner=authRecoveryAccount,epoch=recoveryEpoch;
  recoveryVerifying=true;
  renderAuthState();
  try{
    await verifiedRecoveryClient(owner);
    if(epoch!==recoveryEpoch)return;
    clearRecoveryUrl();
    showPasswordRecoveryDialog(owner);
  }catch{
    if(epoch!==recoveryEpoch)return;
    clearPasswordRecovery();
    if(cloudSession?.user?.id===owner&&!await cloudSignOut())return;
    renderAuthState();
    gateStatus('Não foi possível validar sua sessão. Solicite outro link de recuperação.','error');
  }finally{if(epoch===recoveryEpoch)recoveryVerifying=false}
}
async function completePasswordRecovery(){
  if(recoveryBusy||!recoveryOwner||!authRecoveryHold)return;
  const password=document.getElementById('passwordRecoveryNew').value;
  const confirmation=document.getElementById('passwordRecoveryConfirm').value;
  const validation=validateRecoveryPasswords(password,confirmation);
  if(validation)return passwordRecoveryStatus(validation,'error');
  const epoch=recoveryEpoch,owner=recoveryOwner,save=document.getElementById('passwordRecoverySave');
  recoveryBusy=true;save.disabled=true;
  passwordRecoveryStatus('Atualizando sua senha…');
  try{
    const c=await verifiedRecoveryClient(owner);
    if(epoch!==recoveryEpoch)return;
    const {data,error}=await c.auth.updateUser({password});
    if(epoch!==recoveryEpoch)return;
    if(error||data?.user?.id!==owner||cloudSession?.user?.id!==owner)throw new Error('A atualização não foi confirmada.');
    document.getElementById('recoveryUpdateForm').reset();
    authRecoveryAccount='';authRecoveryHold=false;recoveryOwner='';
    clearRecoveryUrl();
    passwordRecoveryStatus('Senha atualizada com sucesso. Você já pode continuar no Lattes Assist.','ok');
    for(const id of ['recoveryFields','passwordRecoveryCancel','passwordRecoveryRetry','passwordRecoverySave'])document.getElementById(id).hidden=true;
    const cont=document.getElementById('passwordRecoveryContinue');
    cont.hidden=false;cont.focus();
  }catch{
    if(epoch!==recoveryEpoch)return;
    passwordRecoveryStatus('Não foi possível atualizar a senha. Verifique a conexão, tente uma senha diferente ou solicite outro link.','error');
    document.getElementById('passwordRecoveryRetry').hidden=false;
    save.disabled=false;
  }finally{if(epoch===recoveryEpoch)recoveryBusy=false}
}
globalThis.LattesPasswordRecovery={recoveryUrlHasIntent,recoveryUrlHasError,validateRecoveryPasswords};
if(typeof document!=='undefined')ensurePasswordRecoveryDialog();
