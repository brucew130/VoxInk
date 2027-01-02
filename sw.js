const key='voxink-shell-v10'
const files=['./','index.html','app.js','locales.js','engine.js','capture.js','style.css','192.png','512.png','manifest.webmanifest','LICENSE-TinyASR.txt','LICENSE-Silero.txt']
const paths=new Set(files.map(f=>new URL(f,self.registration.scope).href))
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 const names=await caches.keys()
 // Copy older cached models locally. The app checks the bytes before using them.
 if(names.includes('voxink-v7')){
  try{
   const old=await caches.open('voxink-v7'),models=await caches.open('voxink.assets.1')
   for(const f of ['tinyasr.wasm','zh.tzf.gz','silero_vad.onnx.gz']){
    const res=await old.match(f)
    if(res&&!await models.match(f))await models.put(f,res)
   }
   await caches.delete('voxink-v7')
  }catch{}
 }
 await Promise.all(names.filter(n=>n.startsWith('voxink-shell-')&&n!==key).map(n=>caches.delete(n)))
 await self.clients.claim()
})())
self.onfetch=e=>{
 if(e.request.method==='GET'&&paths.has(e.request.url))
  e.respondWith(caches.open(key).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)))
}
