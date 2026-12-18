(() => {
  if(location.hostname==='appassets.androidplatform.net'){
    document.getElementById('installBanner')?.remove();return;
  }
  const banner = document.getElementById('installBanner');
  const button = document.getElementById('installAppBtn');
  const dismiss = document.getElementById('dismissInstall');
  let prompt = null;
  function close() {
    prompt = null;
    banner?.classList.remove('on');
  }
  window.addEventListener('beforeinstallprompt', event => {
    if (!button || !banner || !event.prompt) return;
    event.preventDefault();
    prompt = event;
    banner.classList.add('on');
  });
  window.addEventListener('appinstalled', close);
  dismiss?.addEventListener('click', close);
  button?.addEventListener('click', async () => {
    if (!prompt) return;
    const request = prompt;
    close();
    try {
      await request.prompt();
      await request.userChoice;
    } catch {
      window.alert('A instalação não foi concluída. Abra o menu do navegador e procure a opção de instalar o aplicativo.');
    }
  });

  // Só atender aos atalhos indicados no manifesto. Links de autenticação
  // e recuperação seguem o fluxo de conta e não são alterados aqui.
  function shortcut() {
    const panel = location.hash.slice(1);
    if (!['dashboard', 'documents', 'workflow'].includes(panel)) return;
    const gate = document.getElementById('authGate');
    const activate = () => {
      if (gate && !gate.hidden) return;
      observer.disconnect();
      document.querySelector('.nav button[data-panel="' + panel + '"]')?.click();
    };
    const observer = new MutationObserver(activate);
    if (gate) observer.observe(gate, {attributes: true, attributeFilter: ['hidden']});
    activate();
  }
  shortcut();
})();
