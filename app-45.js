// Informar a finalidade antes da primeira divulgação a serviços de busca em cada sessão.
(() => {
  const seen = new Set();
  document.addEventListener('click',event=>{
    const control=event.target?.closest?.('button');
    if(!control || !cloudSession?.user?.id)return;
    const batch=control.id==='scanExternal';
    if(!batch && control.id!=='crossrefAll' && !/^findDoi\(/.test(control.getAttribute('onclick')||''))return;
    const session=cloudSession.user.id+'-'+(batch?'autor':'doi');
    if(seen.has(session))return;
    const message=batch?
      'Ao pesquisar, os serviços selecionados poderão receber nome de autoria, ORCID e o e-mail opcional do Crossref. OpenAlex e ORCID podem usar o servidor intermediário do Lattes Assist. Deseja fazer a consulta?':
      'O Crossref receberá dados bibliográficos da obra e, se estiver configurado, o e-mail de contato. Deseja pesquisar o DOI?';
    if(confirm(message))seen.add(session);
    else {event.preventDefault();event.stopImmediatePropagation();}
  },true);
  const sources=document.querySelector('#sources');
  if(sources){
    const notes=document.createElement('section');
    notes.id='laDataInfo';notes.className='section card';
    notes.innerHTML='<h3>Dados e privacidade</h3><p>Este assistente é independente do CNPq. As alterações são feitas em cópias de trabalho. A submissão do currículo cabe ao titular na <a href="https://lattes.cnpq.br/">Plataforma Lattes</a>.</p><p>Os arquivos e as revisões locais permanecem neste dispositivo quando você sai da conta. Faça backup antes de trocar de aparelho. A sincronização depende da sua autorização e de conexão.</p><p><a href="https://furtadoramos.github.io/lattes-assist/privacidade.html">Política de privacidade</a> · <a href="https://furtadoramos.github.io/lattes-assist/excluir-conta.html?tipo=suporte">Solicitar suporte</a> · <a href="https://furtadoramos.github.io/lattes-assist/excluir-conta.html">Solicitar exclusão da conta e dos dados</a></p>';
    sources.appendChild(notes);
  }
})();
