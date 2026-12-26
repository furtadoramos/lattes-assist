// Cada URL identifica a mesma versão do código, inclusive sob um worker anterior.
(async () => {
  const version = document.documentElement.dataset.version;
  const asset = path => path + '?v=' + encodeURIComponent(version);
  const parts = ['body-01.html', 'body-02.html', 'body-03.html', 'body-04.html', 'body-05.html'];
  const scripts = ["app-01.js", "app-02.js", "app-03.js", "app-04.js", "app-05.js", "app-06.js", "app-07.js", "app-08.js", "app-09.js", "app-10.js", "app-11.js", "app-12.js", "app-13.js", "app-14.js", "app-17.js", "app-15.js", "app-16.js", "app-19.js", "app-18.js", "app-20.js", "app-21.js", "app-22.js", "app-23.js", "app-24.js", "app-25.js", "app-26.js", "app-27.js", "app-28.js", "app-29.js", "app-30.js", "app-31.js", "app-32.js", "app-33.js", "app-34.js", "app-35.js", "app-36.js", "app-37.js", "app-38.js", "app-39.js", "app-40.js", "app-41.js", "app-42.js", "app-43.js", "app-44.js", "app-45.js", "app-46.js", "install.js"];
  const body = Promise.all(parts.map(async part => {
    const response = await fetch(asset(part));
    if (!response.ok) throw new Error(part + ' (' + response.status + ')');
    const content = await response.text();
    if (/^\s*<!doctype/i.test(content)) throw new Error(part);
    return content;
  }));
  // Preload baixa em paralelo, mas os módulos clássicos ainda executam em ordem.
  for (const path of scripts) {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'script';
    link.href = asset(path);
    document.head.appendChild(link);
  }
  document.getElementById('app-root').outerHTML = (await body).join('');
  for (const path of scripts) {
    await new Promise((resolve, reject) => {
      const el = document.createElement('script');
      el.src = asset(path);
      el.onload = resolve;
      el.onerror = () => reject(new Error(path));
      document.body.appendChild(el);
    });
  }
  document.documentElement.dataset.loaded = version;
})().catch(error => {
  const status = document.createElement('p');
  status.textContent = 'Não foi possível abrir o Lattes Assist. Verifique a conexão e recarregue a página. Recurso indisponível: ' + error.message;
  const retry = document.createElement('button');
  retry.textContent = 'Tentar novamente';
  retry.onclick = () => location.reload();
  document.body.replaceChildren(status,retry);
});
