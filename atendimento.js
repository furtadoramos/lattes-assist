(() => {
 'use strict';
 const el=id=>document.getElementById(id), subject=el('subject'), form=el('request'), button=el('send'), output=el('receipt');
 const chosen=new URLSearchParams(location.search).get('tipo');
 if(['suporte','privacidade'].includes(chosen))subject.value=chosen;
 function choose(){
   const remove=subject.value==='excluir_conta';
   el('confirmation').hidden=el('consequencias').hidden=!remove;
   el('confirm').required=remove;el('confirm').checked=false;
   button.textContent=remove?'Solicitar exclusão':'Enviar pedido';
   output.textContent='';
 }
 subject.addEventListener('change',choose);choose();
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   if(button.disabled||!form.reportValidity())return;
   const kind=subject.value, detail=el('detail').value.trim();
   if(kind==='excluir_conta'&&(!el('confirm').checked||!confirm('Registrar um pedido para excluir a conta e os dados do Lattes Assist?')))return;
   button.disabled=subject.disabled=true;output.textContent='Verificando a conta…';
   let client, signed=false;
   try{
     client=window.supabase.createClient('https://pxdrxyrbjfdrdjzjttif.supabase.co','sb_publishable__IRwahP2phSouaoGbsLlxg_44vdQaNN',{auth:{persistSession:false,detectSessionInUrl:false,autoRefreshToken:false,storageKey:'la-request-session'}});
     const auth=await client.auth.signInWithPassword({email:el('email').value.trim(),password:el('password').value});
     el('password').value='';
     if(auth.error||!auth.data?.session){output.textContent='Não foi possível confirmar a conta. Verifique o acesso ou recupere a senha.';return;}
     signed=true;
     output.textContent='Registrando o pedido…';
     let {data,error}=await client.from('la_user_requests').insert({subject:kind,message:detail}).select('ticket,created_at').single();
     const existing=error?.code==='23505';
     if(existing) ({data,error}=await client.from('la_user_requests').select('ticket,created_at').eq('subject',kind).is('closed_at',null).single());
     if(error||!data?.ticket)throw new Error('unconfirmed');
     el('confirm').checked=false;el('detail').value='';
     output.textContent=(existing?'Já existe um pedido aberto. Sua nova mensagem não foi anexada. ':'Pedido registrado para análise. ')+
       'Protocolo '+data.ticket+' de '+new Date(data.created_at).toLocaleDateString('pt-BR')+'.'+(kind==='excluir_conta'?' A exclusão ainda não foi concluída.':'');
   }catch{output.textContent='Não foi possível confirmar o registro. Confira a conexão e tente de novo para consultar o protocolo.'}
   finally{
     el('password').value='';
     if(signed)try{await client.auth.signOut({scope:'local'})}catch{}
     button.disabled=subject.disabled=false;
   }
 });
})();
