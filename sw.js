const key='shengjian-v4'
const files=['./','index.html','app.js','locales.js','engine.js','capture.js','style.css','192.png','512.png','manifest.webmanifest','tinyasr.wasm','zh.tzf.gz','silero_vad.onnx.gz']
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('shengjian-')&&n!==key).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))}

