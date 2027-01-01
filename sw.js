/* Uso sem internet. Busca a versão nova primeiro; se a rede falhar ou demorar,
   abre a cópia salva. Ao acrescentar um arquivo ao app, inclua-o em ARQUIVOS e mude VERSAO. */
const VERSAO = 'plantao-v9', FONTES = 'plantao-fontes';
const ARQUIVOS = ['./', 'index.html', 'escores.js', 'iot.js', 'manifest.webmanifest', 'icone-192.png', 'icone-512.png',
  'data/categorias.csv', 'data/condicoes.csv', 'data/medicamentos.csv', 'data/queixas.js', 'data/sala.js', 'data/cardio-neuro.js', 'data/neuro.js', 'data/guias.js', 'data/psiq.js'];
const ESPERA = 3000;
let lentaAte = 0; // depois de uma demora, abre direto da cópia por 30 s

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSAO).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('plantao-') && k !== VERSAO && k !== FONTES).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

async function redePrimeiro(e){
  const cache = await caches.open(VERSAO);
  const salvo = await cache.match(e.request, { ignoreSearch: true });
  const rede = fetch(e.request).then(async r => { if (r.ok) await cache.put(e.request, r.clone()); return r; });
  if (!salvo) return rede;
  e.waitUntil(rede.catch(() => {}));
  if (Date.now() < lentaAte) return salvo;
  let relogio;
  const limite = new Promise(ok => { relogio = setTimeout(() => { lentaAte = Date.now() + 30000; ok(salvo); }, ESPERA); });
  return Promise.race([rede.then(r => { clearTimeout(relogio); lentaAte = 0; return r.ok ? r : salvo; }, () => { clearTimeout(relogio); return salvo; }), limite]);
}

async function fonte(e){
  const cache = await caches.open(FONTES);
  const salvo = await cache.match(e.request);
  if (salvo) return salvo;
  const r = await fetch(e.request);
  if (r.ok || r.type === 'opaque') cache.put(e.request, r.clone());
  return r;
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin === location.origin) e.respondWith(redePrimeiro(e));
  else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(fonte(e));
});
