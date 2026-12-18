/* O armazenamento de caches é compartilhado por todas as páginas da origem.
   O caminho completo do escopo distingue a raiz, beta, rc e demais projetos. */
'use strict';
const VERSION = '2.0.0';
const BASE = new URL(self.registration.scope);
const PREFIX = 'lattes-assist:shell:' + encodeURIComponent(BASE.pathname) + ':';
const CURRENT = PREFIX + VERSION;
const url = name => new URL(name, BASE).href;
const numbered = (prefix, count, extension) => Array.from(
  {length: count}, (_, i) => prefix + String(i + 1).padStart(2, '0') + extension
);
const files = [
  'styles.css', 'rc6.css', 'mobile.css', 'bootstrap.js', 'install.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'vendor/supabase.js',
  ...numbered('body-', 5, '.html'), ...numbered('app-', 45, '.js')
];
const assets = new Map(files.map(name => {
  const key = url(name + '?v=' + VERSION);
  return [key, key];
}));
// Algumas telas usam ícones sem sufixo. A cópia em cache sempre é a versionada.
for (const name of ['icons/icon-192.png', 'icons/icon-512.png']) {
  assets.set(url(name), url(name + '?v=' + VERSION));
}
const pages = new Map([
  [BASE.href, url('index.html')], [url('index.html'), url('index.html')],
  [url('instalar.html'), url('instalar.html')]
]);
const shell = new Set([...pages.values(), ...assets.values()]);

async function installShell() {
  const cache = await caches.open(CURRENT);
  // addAll é atômico. Uma falha de rede preserva o worker ainda em uso.
  const requests = [...shell].map(resource => new Request(resource, {
    cache: 'reload', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer'
  }));
  try { await cache.addAll(requests); }
  catch (firstError) {
    await new Promise(resolve=>setTimeout(resolve,1200));
    await cache.addAll(requests.map(r=>new Request(r.url,{cache:'reload',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})));
  }
  for (const resource of shell) {
    const res = await cache.match(resource);
    const type = res?.headers.get('content-type') || '';
    const path = new URL(resource).pathname;
    if (!res?.ok || (path.endsWith('.js') && !/javascript|ecmascript/i.test(type)) ||
        (path.endsWith('.css') && !/^text\/css/i.test(type)) ||
        (path.endsWith('.html') && !/^text\/html/i.test(type)) ||
        (path.endsWith('.png') && !/^image\/png/i.test(type))) {
      throw new Error('Arquivo de instalação inválido: ' + path);
    }
  }
  await self.skipWaiting();
}
self.addEventListener('install', event => event.waitUntil(installShell()));

async function activateShell() {
  for (const key of await caches.keys()) {
    if (key.startsWith(PREFIX) && key !== CURRENT) {
      await caches.delete(key);
      continue;
    }
    // Os nomes da v1.8 não continham o escopo. Só removemos um cache antigo
    // quando sua página inicial e todos os arquivos pertencem a este escopo.
    if (key === 'lattes-assist-v1.8-stable-1-static' ||
        key === 'lattes-assist-v1.8.1-beta-password-recovery-3-static') {
      const legacy = await caches.open(key);
      const entries = await legacy.keys();
      if (entries.some(r => r.url === url('index.html')) && entries.every(r => {
        const u = new URL(r.url);
        u.search = '';
        return pages.has(u.href) || assets.has(u.href + '?v=' + VERSION);
      })) await caches.delete(key);
    }
  }
  await self.clients.claim();
}
self.addEventListener('activate', event => event.waitUntil(activateShell()));

async function navigate(request, key) {
  // Não guardar parâmetros, códigos de confirmação ou respostas personalizadas.
  // O HTML recebido na instalação já corresponde aos scripts desta versão.
  try {
    const response = await fetch(request, {cache: 'no-store'});
    if (response.status < 500) return response;
    return await caches.match(key, {cacheName: CURRENT}) || response;
  } catch {
    return await caches.match(key, {cacheName: CURRENT}) || Response.error();
  }
}
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization') ||
      request.headers.has('range')) return;
  const u = new URL(request.url);
  if (u.origin !== BASE.origin) return;
  if (request.mode === 'navigate') {
    u.search = '';
    const key = pages.get(u.href);
    if (key) event.respondWith(navigate(request, key));
    return;
  }
  const key = assets.get(u.href);
  if (!key) return;
  event.respondWith(caches.match(key, {cacheName: CURRENT}).then(hit => hit || fetch(request)));
});
