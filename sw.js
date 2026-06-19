// SEV V5.5 MOBILE — Service Worker mínimo
// Objetivo único: permitir que o navegador ofereça "Instalar aplicativo".
// NÃO armazena em cache nada de prontuário, exames ou respostas da IA —
// isso evita servir dados clínicos desatualizados sem querer.
// Sem isso (sw.js ausente), o app continua funcionando normalmente;
// apenas o prompt de instalação pode não aparecer em alguns navegadores.

const SEV_CACHE = 'sev-mobile-shell-v1';

self.addEventListener('install', function(event) {
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(k){ return k !== SEV_CACHE; })
            .map(function(k){ return caches.delete(k); })
      );
    })
  );
  self.clients.claim();
});

// Estratégia "network-first": sempre tenta a rede primeiro (dados clínicos
// nunca devem vir de um cache desatualizado). Só cai para cache se o
// dispositivo estiver completamente offline.
self.addEventListener('fetch', function(event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    fetch(event.request).catch(function() {
      return caches.match(event.request);
    })
  );
});
