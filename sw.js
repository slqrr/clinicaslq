const VERSION='4.1.0'
const cache='clinicaslq-'+VERSION
self.addEventListener('message',event=>{if(event.data==='UPDATE')event.waitUntil(self.skipWaiting())})
const files='./ index.html manifest.json style.css main.js core.js roster.js storage.js files.js sync.js escudo.png security.js clinical.js camiseta.webp ascenso.webp 192.png 512.png'.split(' ')
self.addEventListener('install',event=>event.waitUntil(caches.open(cache).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(let k of await caches.keys())if(k.startsWith('clinicaslq-')&&k!==cache)await caches.delete(k);await clients.claim()})()))
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&files.some(f=>new URL(f,self.registration.scope).href===e.request.url))e.respondWith(caches.open(cache).then(async c=>(await c.match(e.request))||fetch(e.request).catch(()=>new Response('Sin conexión. Abre la aplicación con internet para completar la instalación.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}}))))})
