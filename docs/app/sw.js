// Keeps the app files on the device so it opens without internet.
// Change the version number every time you upload new files.
const CACHE='sheepmaster-v21';
const FILES=['./','index.html','app.js','config.js','manifest.webmanifest','logo.jpg','icon-192.png','icon-512.png'];
const QR='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';
const SCAN='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES);for(const u of[QR,SCAN])await c.add(new Request(u,{mode:'no-cors'})).catch(()=>{})}).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!=='GET'||(u.origin!==location.origin&&u.href!==QR&&u.href!==SCAN))return; // database calls are never cached
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)))});
