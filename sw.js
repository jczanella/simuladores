const CACHE = 'simuladores-v2';   // v2 (14/12/2026): CDC TT Importados saiu do ar e voltou no mesmo dia

const ARQUIVOS = [
  '/simuladores/',
  '/simuladores/index.html',
  '/simuladores/CE_maisinovacao.html',
  '/simuladores/CE_maisinovacaorural.html',
  '/simuladores/CE_pronampce.html',
  '/simuladores/CE_cdccampanha.html',
  '/simuladores/CE_cdcbalcao.html',
  '/simuladores/CE_cdcrural.html',
  '/simuladores/CE_finamefat.html',
  '/simuladores/CE_fatrural.html',
  '/simuladores/AG_moveagricola.html',
  '/simuladores/AG_pronaf.html',
  '/simuladores/AG_moderfrota.html',
  '/simuladores/AG_pronamp.html',
  '/simuladores/AG_tfbdolar.html',
  '/simuladores/AG_cdcnaorural.html',
  '/simuladores/AG_cdcttimportados.html',
  '/simuladores/manifest.json',
  '/simuladores/icon-192.png',
  '/simuladores/icon-512.png',
  '/simuladores/logo-bb.png',
];

// Instalação: pré-carrega arquivos locais no cache
self.addEventListener('install', event => {
  self.skipWaiting(); // ativa imediatamente, sem esperar fechar abas
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(ARQUIVOS))
  );
});

// Ativação: remove caches antigos e assume controle de todas as abas
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        // só caches deste app — o domínio é compartilhado com /equalizacao/
        keys.filter(k => k.startsWith('simuladores-') && k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Fetch: Network First
// — Com internet: busca versão mais recente, atualiza cache, exibe conteúdo fresco
// — Sem internet: serve a última versão salva no cache
self.addEventListener('fetch', event => {
  // Ignorar requisições que não sejam GET
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        // Salva cópia fresca no cache apenas para URLs do próprio site
        if (response.ok && event.request.url.includes('jczanella.github.io')) {
          const clone = response.clone();
          caches.open(CACHE).then(cache => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request, { ignoreSearch: true }))
  );
});
