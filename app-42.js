// One request form shared by the login screen, account bar and vault.
let recoverySending=false;
function recoveryRequestStatus(message,kind=''){
  const el=document.getElementById('recoveryRequestStatus');
  el.textContent=message;el.dataset.kind=kind;
}
function ensureRecoveryRequestDialog(){
  let dialog=document.getElementById('recoveryRequestDialog');
  if(dialog)return dialog;
  dialog=document.createElement('dialog');
  dialog.className='la-recovery';dialog.id='recoveryRequestDialog';
  dialog.setAttribute('aria-labelledby','recoveryRequestHeading');
  dialog.innerHTML=`<h2 id="recoveryRequestHeading">Recuperar senha de acesso</h2>
    <p>Informe o e-mail cadastrado para receber um link de recuperação.</p>
    <form id="recoveryRequestForm" novalidate>
      <label for="recoveryRequestEmail">E-mail</label>
      <input id="recoveryRequestEmail" type="email" autocomplete="email" placeholder="nome@exemplo.com" required>
      <div id="recoveryRequestStatus" role="status" aria-live="polite"></div>
      <div class="recovery-actions">
        <button type="button" id="recoveryRequestClose">Cancelar</button>
        <button type="submit" class="primary" id="recoveryRequestSend">Enviar link de recuperação</button>
      </div>
    </form>
    <p style="font-size:13px">A senha do Lattes Assist é independente da senha da Plataforma Lattes/CNPq e da senha do cofre.</p>`;
  document.body.appendChild(dialog);
  document.getElementById('recoveryRequestClose').addEventListener('click',()=>dialog.close());
  document.getElementById('recoveryRequestForm').addEventListener('submit',e=>{e.preventDefault();sendRecoveryRequestDialog()});
  return dialog;
}
function openRecoveryRequestDialog(){
  const dialog=ensureRecoveryRequestDialog();
  if(dialog.open||document.getElementById('passwordRecoveryDialog')?.open)return;
  const input=document.getElementById('recoveryRequestEmail');
  if(!recoverySending){
    input.value=cloudSession?.user?.email||document.getElementById('authGateEmail')?.value||'';
    input.readOnly=false;
    document.getElementById('recoveryRequestSend').hidden=false;
    document.getElementById('recoveryRequestClose').textContent='Cancelar';
    recoveryRequestStatus('');
  }
  dialog.showModal();
  input.focus();
}
async function sendRecoveryRequestDialog(){
  const input=document.getElementById('recoveryRequestEmail'),button=document.getElementById('recoveryRequestSend');
  if(recoverySending||button.hidden||!document.getElementById('recoveryRequestDialog').open)return;
  const email=input.value.trim();
  if(!email)return recoveryRequestStatus('Informe o e-mail da sua conta.','error');
  if(!validAccountEmail(input))return recoveryRequestStatus('Informe um e-mail válido.','error');
  recoverySending=true;button.disabled=true;input.readOnly=true;
  recoveryRequestStatus('Solicitando link de recuperação…');
  try{
    const c=await loadSupabaseClient();
    const {error}=await c.auth.resetPasswordForEmail(email,{redirectTo:LATTES_AUTH_REDIRECT});
    if(error)throw error;
    recoveryRequestStatus('Se existir uma conta para este e-mail, enviaremos uma mensagem com o link de recuperação. Verifique também spam e lixo eletrônico.','ok');
    button.hidden=true;
    const close=document.getElementById('recoveryRequestClose');
    close.textContent='Fechar';
    if(document.getElementById('recoveryRequestDialog').open)close.focus();
  }catch{
    input.readOnly=false;
    recoveryRequestStatus('Não foi possível solicitar a recuperação agora. Verifique sua conexão e tente novamente em alguns minutos.','error');
  }finally{recoverySending=false;button.disabled=false}
}
function ensureRecoveryLaunchers(){
  function buttonAt(selector,id,label){
    const host=document.querySelector(selector);
    if(!host||document.getElementById(id))return;
    const button=document.createElement('button');
    button.type='button';button.id=id;button.textContent=label;
    if(id==='cloudRecoverPassword')button.className='btn';
    button.addEventListener('click',openRecoveryRequestDialog);
    host.appendChild(button);
  }
  buttonAt('#authGate .auth-actions','authGateForgotPassword','Esqueci minha senha');
  buttonAt('#rc5AccountStrip .rc5-actions','rc5RecoverPassword','Recuperar senha');
  buttonAt('#cloudAccountCard #cloudSignedIn .row','cloudRecoverPassword','Recuperar senha');
}
function directRecoveryRequestRequested(){
  try{
    const u=new URL(location.href);
    return /^(1|true|yes)$/i.test(u.searchParams.get('recover')||u.searchParams.get('recovery')||'');
  }catch{return false}
}
function directPasswordResetRequested(){
  try{return /^(1|true|yes)$/i.test(new URL(location.href).searchParams.get('password-reset')||'')||recoveryUrlHasIntent(location.href)}
  catch{return false}
}
globalThis.LattesPasswordRecoveryBeta2={directRecoveryRequestRequested,directPasswordResetRequested};
if(typeof document!=='undefined'){
  ensureRecoveryRequestDialog();
  ensureRecoveryLaunchers();
  // Reattach only when the application rebuilds a control group.
  const renderAccount=renderCloudUi;
  renderCloudUi=function(){const value=renderAccount();ensureRecoveryLaunchers();return value};
  if(directRecoveryRequestRequested()&&!authReturn.error&&!authRecoveryHold)openRecoveryRequestDialog();
  syncPasswordRecovery();
}
