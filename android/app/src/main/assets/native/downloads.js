(() => {
  'use strict';
  if (location.origin !== 'https://appassets.androidplatform.net' || self !== top) return false;
  const token = '__LA_CHANNEL__', cap = 128 * 1024 * 1024, block = 49152;
  const queue = [], blobs = new Map();
  const ownCreate = URL.createObjectURL.bind(URL), ownRevoke = URL.revokeObjectURL.bind(URL);
  let port, active = false, offset = 0;

  function say(text) {
    const m = document.createElement('div');
    m.setAttribute('role', 'status');
    m.style.cssText = 'position:fixed;left:1rem;right:1rem;bottom:1rem;z-index:2147483647;background:#163c32;color:#fff;padding:1rem;border-radius:.8rem;font:1rem/1.5 sans-serif';
    m.textContent = text;
    document.body.appendChild(m);
    setTimeout(() => m.remove(), 5000);
  }

  function start() {
    if (active || !port || !queue.length) return;
    active = true;
    offset = 0;
    const {name, blob} = queue[0];
    port.postMessage('B' + JSON.stringify({name, size: blob.size}));
  }

  function save(name, blob) {
    if (!(blob instanceof Blob)) return say('O documento original não está disponível.');
    if (blob.size > cap) return say('A exportação pelo Android aceita até 128 MB por arquivo.');
    if (queue.length >= 8 || queue.reduce((n, x) => n + x.blob.size, blob.size) > cap * 2)
      return say('Aguarde as exportações anteriores e tente novamente.');
    name = (name || 'lattes-assist.bin').trim().replace(/^[.]+/, '');
    if (name.length > 175) name = name.slice(-175);
    queue.push({name, blob});
    start();
  }

  function next(event) {
    if (!active) return;
    if (event.data !== 'next') {
      active = false;
      queue.shift();
      if (event.data === 'saved') setTimeout(start, 75);
      else queue.length = 0;
      return;
    }
    const job = queue[0], blob = job.blob;
    if (offset === blob.size) return port.postMessage('F');
    const reader = new FileReader();
    reader.onload = () => {
      if (queue[0] === job) port.postMessage('C' + reader.result.split(',')[1]);
    };
    reader.onerror = () => { if (queue[0] === job) port.postMessage('E'); };
    const pos = offset;
    offset = Math.min(blob.size, pos + block);
    reader.readAsDataURL(blob.slice(pos, offset));
  }

  function connect(event) {
    if (event.data !== token || event.ports.length !== 1) return;
    window.removeEventListener('message', connect);
    port = event.ports[0];
    port.onmessage = next;
    start();
  }
  window.addEventListener('message', connect);

  // O código web pode revogar o endereço assim que termina o clique.
  URL.createObjectURL = obj => {
    const url = ownCreate(obj);
    if (obj instanceof Blob) blobs.set(url, obj);
    return url;
  };
  URL.revokeObjectURL = url => { blobs.delete(String(url)); ownRevoke(url); };

  function exportLink(a) {
    if (!a || !a.hasAttribute('download') || !/^(blob:|data:)/.test(a.href)) return false;
    const href = a.href, name = a.download, blob = blobs.get(href);
    if (blob) save(name, blob);
    else fetch(href).then(r => r.blob()).then(value => save(name, value))
      .catch(() => say('Não foi possível preparar o arquivo. Tente exportá-lo novamente.'));
    return true;
  }
  const originalClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (!exportLink(this)) return originalClick.call(this);
  };
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a[download]');
    if (exportLink(a)) event.preventDefault();
  }, true);

  // Nesta tela não há uma segunda janela para exibir o original armazenado.
  function bindOriginal() {
    if (typeof window.openOriginal !== 'function') return false;
    window.openOriginal = async id => {
      try {
        const doc = state.documents.find(d => d.id === id);
        save(doc?.name, await dbGetBlob(id));
      } catch {
        say('Não foi possível recuperar o documento neste dispositivo.');
      }
    };
    return true;
  }
  if (!bindOriginal()) {
    const observer = new MutationObserver(() => {
      if (bindOriginal()) observer.disconnect();
    });
    observer.observe(document.documentElement, {attributes: true, attributeFilter: ['data-loaded']});
  }
  return true;
})()
