// METROLOGÍA INTELMEDICA — service worker
// Este archivo va SOLO en github.com/biotronica/Metrologia-Intelmedica
const CACHE='metrologia-intelmedica-v103';
// v71: el lector de etiquetas (Tesseract, cdn.jsdelivr.net) se guarda aparte para usarlo sin internet después de la primera vez
const OCR='metrologia-ocr-tesseract-5';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==OCR).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Red primero (sin caché HTTP): las actualizaciones se ven al volver a abrir; sin internet usa la copia.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.hostname==='cdn.jsdelivr.net'&&/tesseract/.test(u.pathname)){e.respondWith(caches.open(OCR).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(x=>{if(x.ok)c.put(e.request,x.clone());return x}))));return}
 if(u.origin!==location.origin)return;
 e.respondWith(fetch(e.request,{cache:'no-store'}).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
