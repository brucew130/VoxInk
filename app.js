const $=s=>document.querySelector(s), id=s=>$('#'+s)
const paths={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6',history:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l4 2',install:'M3 13V4h12M21 15v5H3v-3M18 3v9m-4-4 4 4 4-4',file:'M5 16V3h10l4 4v13H9M4 16a2 2 0 1 0 2 2v-7l7-2v6a2 2 0 1 1-2-2',globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0h20M12 2q-9 10 0 20 9-10 0-20',doc:'M5 2h10l5 5v15H5ZM14 2v6h6M9 12h7M9 16h5',copy:'M8 8h13v13H8ZM4 16H3V3h13v1',download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',upload:'M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5',plus:'M4 12h16M12 4v16',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',stop:'M5 5h14v14H5Z'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
const out=$('textarea'),start=id('start'),pause=id('pause'),drop=id('drop'),statusEl=id('status'),canvas=$('canvas'),ctx=canvas.getContext('2d')
let ok=false,busy=false,live=false,paused=false,stream,ac,node,frames=0,words=[],timer,docId=0,records=[],promptInstall
function migrateVoxinkStorage(){
 try{
  if(localStorage.getItem('voxink_notes')==null){
   const old=localStorage.getItem('notes')
   if(old){
    const rows=JSON.parse(old)
    if(Array.isArray(rows)&&rows.every(row=>row&&typeof row==='object'&&'id' in row&&'text' in row)){
     localStorage.setItem('voxink_notes',old)
     localStorage.removeItem('notes')
    }
   }
  }
  if(localStorage.getItem('voxink_activeNote')==null){
   const old=localStorage.getItem('activeNote')
   if(old!=null&&/^\d+$/.test(old)){
    localStorage.setItem('voxink_activeNote',old)
    localStorage.removeItem('activeNote')
   }
  }
 }catch{}
}
migrateVoxinkStorage()
try{records=JSON.parse(localStorage.getItem('voxink_notes')||'[]')}catch{}
function tip(t){$('output').hidden=false;$('output').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('output').hidden=true,3500)}
let statusKey='loading',statusReady=false,statusSuffix=''
function status(key,ready=false,suffix=''){statusKey=key;statusReady=ready;statusSuffix=suffix;statusEl.textContent=t(key)+suffix;statusEl.classList.toggle('ok',ready)}
function idle(){status(cacheWarning?'cacheWarning':isSecureContext?'ready':'insecure',!cacheWarning)}
function controls(){
 for(const k of ['file','mic','lang','historyBtn','fresh'])id(k).disabled=busy
 id('modelToggle').disabled=busy;choose.disabled=busy||statusKey==='starting'&&!ok
 start.disabled=!ok||(busy&&!live);drop.disabled=!ok||busy
 start.innerHTML=live?icon('stop')+t('stop'):icon('mic')+(out.value.trim()?t('append'):t('start'))
 pause.hidden=!live;tool(pause,paused?'resume':'pause',paused?'resume':'pause')
 out.readOnly=busy
 id('copy').disabled=id('save').disabled=!out.value
}
function count(){id('count').textContent=out.value.replace(/\s/g,'').length+' '+t('chars');id('copy').disabled=id('save').disabled=!out.value}
let lastSaved=0
function remember(){try{localStorage.setItem('voxink_activeNote',String(docId))}catch{}}
function refreshNotes(){
 try{const rows=JSON.parse(localStorage.getItem('voxink_notes')||'[]');if(Array.isArray(rows))records=rows}catch{}
}
function save(){
 count()
 if(!docId&&!out.value.trim())return
 if(!docId)docId=Date.now()
 refreshNotes()
 const next=records.filter(r=>r.id!==docId)
 if(out.value.trim())next.unshift({id:docId,text:out.value,updated:Date.now()})
 try{
  localStorage.setItem('voxink_notes',JSON.stringify(next))
  records=next;remember();lastSaved=Date.now()
 }catch{tip(t('storage'))}
}
function restore(r){
 reset();docId=r.id;out.value=r.text;count();controls();remember()
}
out.oninput=()=>{save();controls()}
let previousText=''
function reset(){previousText='';words=[];docId=0;out.value='';count();frames=0;clock(0);controls()}
function clock(s){id('time').textContent=[Math.floor(s/3600),Math.floor(s/60)%60,Math.floor(s)%60].map(n=>String(n).padStart(2,'0')).join(':')}
let levels=[]
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=devicePixelRatio
 canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d)
 const N=Math.floor(w/5)
 for(let i=0;i<N;i++){
 const x=(i+.5)/N,t=x*2-1
 let a=0
 for(const [c,b,r] of [[-.64,.23,.09],[-.39,.6,.105],[-.22,.29,.06],[-.04,.98,.09],[.12,.46,.07],[.32,.72,.1],[.55,.33,.08],[.75,.13,.08]])a+=b*Math.exp(-(((t-c)/r)**2))
 a=live?(levels[levels.length-N+i]||0):a*(.46+.54*Math.abs(Math.sin(i*43.72)*Math.cos(i*.81)))
 const size=Math.min(h-4,3+a*h*.95)
 ctx.fillStyle='rgba(247,91,63,'+(.2+.76*(1-t*t))+')'
 ctx.beginPath();ctx.roundRect(w*x-1.55,(h-size)/2,3.1,size,2);ctx.fill()
 }
}
window.onresize=draw;draw()
function mode(isFile){id('rec').hidden=isFile;drop.hidden=!isFile;id('file').setAttribute('aria-pressed',isFile);id('mic').setAttribute('aria-pressed',!isFile);draw();if(ok)idle()}
id('mic').onclick=()=>mode(false);id('file').onclick=()=>mode(true)
let engine
const model='zh.tzf'
const send=(type,data={},transfer=[])=>engine.postMessage({type,file:model,lang:id('lang').value,...data},transfer)
function release(){
 live=paused=false
 stream?.getTracks().forEach(t=>t.stop());stream=null
 node?.disconnect();node=null;ac?.close();ac=null;draw()
}
function finish(msg){
 release();busy=false;controls();save()
 if(msg)status(msg);else if(!out.value||out.value===previousText)status('noSpeech');else idle()
}
function processMessage({data:m}){
 if(m.type==='loaded'){ok=true;idle();controls()}
 if(m.type==='error'){console.error(m.text);finish('fail')}
 if(m.type==='progress')status('working',false,' '+Math.round(100*m.done)+'%')
 if(m.type==='events'){
 let tail=[]
 for(const e of m.ev){
 if(e.type==='commit')words.push(...e.words)
 if(e.type==='replace')words=e.words
 tail=e.type==='partial'?[...e.open,...e.tail]:[]
 }
 if(m.ev.length){const segment=words.concat(tail).map((w,i)=>(i&&!w.join?' ':'')+w.text).join('')
 const separator=previousText && segment && !previousText.endsWith('\n')?'\n':''
 out.value=previousText+separator+segment
 out.scrollTop=out.scrollHeight;count();if(live&&out.value.trim()&&Date.now()-lastSaved>1800)save()}
 }
 if(['filedone','stopped'].includes(m.type))finish()
}
function stop(){if(!live)return;release();controls();status('finalizing');send('stop')}
start.onclick=async()=>{
 if(live)return stop()
 busy=true;controls();status('connecting')
 try{
 ac=new AudioContext({sampleRate:16000});await ac.resume()
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 await ac.audioWorklet.addModule('capture.js')
 node=new AudioWorkletNode(ac,'capture',{channelCount:1,channelCountMode:'explicit'})
 ac.createMediaStreamSource(stream).connect(node).connect(ac.destination)
 previousText=out.value;words=[];frames=0;clock(0);levels=[];live=true;controls();send('start');status('recording',true)
 stream.getAudioTracks()[0].onended=stop
 node.port.onmessage=({data:x})=>{
 if(!live||paused)return
 frames+=x.length;clock(frames/16000)
 levels.push(Math.min(1,Math.sqrt(x.reduce((v,n)=>v+n*n,0)/x.length)*9));if(levels.length>200)levels.shift()
 if(frames%1024===0)draw();send('audio',{x},[x.buffer])
 }
 }catch(e){console.error(e);finish(e.name==='NotAllowedError'?'permission':'unavailable')}
}
pause.onclick=()=>{paused=!paused;controls();status(paused?'paused':'recording',!paused)}
window.addEventListener('pagehide',()=>{if(busy&&out.value.trim())save();stop()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&busy&&out.value.trim())save()})
if(!isSecureContext){
 mode(true)
 id('mic').onclick=()=>{
  const input=document.createElement('input')
  input.type='file';input.accept='audio/*';input.setAttribute('capture','user')
  input.onchange=()=>transcribe(input.files[0])
  input.click()
 }
 id('install').hidden=true
}
async function transcribe(file){
 if(!file||busy||!ok)return
 busy=true;controls();status('decoding')
 try{
 const dec=await new OfflineAudioContext(1,1,16000).decodeAudioData(await file.arrayBuffer())
 const x=new Float32Array(dec.length)
 for(let c=0;c<dec.numberOfChannels;c++){const a=dec.getChannelData(c);for(let i=0;i<x.length;i++)x[i]+=a[i]/dec.numberOfChannels}
 reset();status('working');send('file',{x},[x.buffer])
 }catch(e){console.error(e);finish('format')}
}
drop.onclick=()=>id('pick').click()
id('pick').onchange=e=>{transcribe(e.target.files[0]);e.target.value=''}
drop.ondragover=e=>e.preventDefault();drop.ondrop=e=>{e.preventDefault();transcribe(e.dataTransfer.files[0])}
id('fresh').onclick=()=>{reset();remember();if(ok)idle()}
id('copy').onclick=async()=>{try{await navigator.clipboard.writeText(out.value);tip(t('copied'))}catch{out.select();tip(t('manual'))}}
id('save').onclick=()=>{const a=document.createElement('a');a.download=t('brand')+'-'+docId+'.txt';a.href=URL.createObjectURL(new Blob(['\ufeff',out.value],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
const dialog=$('dialog'),list=id('list')
function modal(title,body){$('dialog h2').textContent=title;list.textContent=body;dialog.showModal()}
id('closeBtn').onclick=()=>dialog.close()
id('historyBtn').onclick=()=>{
 refreshNotes();modal(t('history')+' · '+records.length,records.length?'':t('empty'))
 for(const r of records){
 const row=document.createElement('div'),open=document.createElement('button'),del=document.createElement('button')
 row.className='row';open.textContent=new Date(r.updated||r.id).toLocaleString(ui)+' · '+r.text.trim().length+' '+t('chars');open.append(document.createElement('br'),r.text.slice(0,60))
 open.onclick=()=>{restore(r);dialog.close()}
 tool(del,'remove','trash');del.classList.add('trash');del.onclick=()=>{
  if(!confirm(t('confirm')))return
  refreshNotes()
  const next=records.filter(i=>i.id!==r.id)
  try{localStorage.setItem('voxink_notes',JSON.stringify(next))}catch{alert(t('deleteError'));return}
  records=next
  if(docId===r.id){reset();remember()}
  dialog.close();id('historyBtn').click()
 }
 row.append(open,del);list.append(row)
 }
}
Object.assign(paths,{
 trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
 qr:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h4m-7 0v4m4 0h3m0-7v-1',
 close:'M6 6l12 12M6 18L18 6',
 compose:'M12 4H4v16h16v-8M10 14l1-4 8-8 3 3-8 8z',
 pause:'M8 5v14M16 5v14',resume:'M6 4l13 8-13 8Z',
 file:'M5 3h10l4 4v14H5zM14 3v5h5M8 14v2m4-5v7m4-5v3',
 install:'M4 12v8h16v-8M12 15V2m-4 4 4-4 4 4',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1'
})
const assets=[{"name": "tinyasr.wasm", "size": 885977, "offset": 42, "sha": "feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7"}, {"name": "silero_vad.onnx.gz", "size": 1936861, "offset": 886067, "sha": "4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13"}, {"name": "zh.tzf.gz", "size": 37248441, "offset": 2822967, "sha": "5c381dab6ed388ac485c957835e3fe0d67edaebf00c98163b0666dabab478eea"}],packSize=40084233
// Use a separate, version-independent cache so a UI update never evicts a valid model.
const modelCache='voxink.assets.1'
const totalSize=assets.reduce((sum,a)=>sum+a.size,0)
const completed=new Map()
let loadId=0,request,engineWatch,cacheWarning=false
const meter=id('modelMeter'),stats=id('modelStats'),retry=id('retry'),choose=id('chooseModel')
function modelLabels(){
 retry.textContent=t('retry')
 choose.innerHTML=icon('upload')+t('importModel')
 label(meter,'fetching')
 label(id('modelPick'),'importModel')
 label(id('modelToggle'),'importModel')
}
function showProgress(done,rate){
 meter.hidden=false;meter.value=done/totalSize
 stats.textContent=Math.floor(100*meter.value)+'%  ·  '+(done/1e6).toFixed(1)+' / '+(totalSize/1e6).toFixed(1)+' MB'+
  (rate==null?'':'  ·  '+(rate<1e6?Math.round(rate/1000)+' KB/s':(rate/1e6).toFixed(1)+' MB/s'))
}
function modelFailed(key){
 clearTimeout(engineWatch)
 ok=false;controls();status(key)
 retry.hidden=false;id('modelTools').hidden=false;choose.disabled=false
}
async function valid(a,b){
 if(b.byteLength!==a.size)return false
 const h=await crypto.subtle.digest('SHA-256',b)
 return Array.from(new Uint8Array(h),x=>x.toString(16).padStart(2,'0')).join('')===a.sha
}
async function keep(a,b){
 completed.set(a.name,b)
 if(desktop)return
 try{await (await caches.open(modelCache)).put(a.name,new Response(b.slice(0)))}catch{cacheWarning=true}
}
async function cached(a){
 if(completed.has(a.name))return completed.get(a.name)
 if(desktop)return
 try{
  const store=await caches.open(modelCache)
  const hit=await store.match(a.name)
  if(hit){
   const b=await hit.arrayBuffer()
   if(await valid(a,b)){completed.set(a.name,b);return b}
   await store.delete(a.name)
  }
 }catch{cacheWarning=true}
}
async function fetchPart(a,base,run){
 for(let attempt=0;attempt<4;attempt++){
  if(run!==loadId)return
  if(attempt){
   status(navigator.onLine?'waiting':'disconnected',false,' · '+attempt+'/3')
   await new Promise(resolve=>setTimeout(resolve,1000*2**attempt))
   if(run!==loadId)return
  }
  const controller=new AbortController()
  request=controller
  let alarm,ticker
  function watchdog(){clearTimeout(alarm);alarm=setTimeout(()=>controller.abort(),20000)}
  let n=0,bytes=0,stamp=performance.now()
  try{
   watchdog()
   status(desktop?'loading':'fetching')
   showProgress(base,null)
   const res=await fetch(a.name,{signal:controller.signal,cache:attempt?'reload':'default'})
   if(!res.ok)throw Error('HTTP '+res.status)
   const reader=res.body.getReader(),buf=new Uint8Array(a.size)
   ticker=setInterval(()=>{
    if(run!==loadId)return
    const now=performance.now()
    showProgress(base+n,(n-bytes)*1000/(now-stamp));bytes=n;stamp=now
   },500)
   while(true){
    const part=await reader.read()
    if(run!==loadId)return
    if(part.done)break
    watchdog()
    buf.set(part.value,n);n+=part.value.length
   }
   clearTimeout(alarm);clearInterval(ticker)
   if(!await valid(a,buf.buffer))throw Error('Invalid resource '+a.name)
   if(run!==loadId)return
   await keep(a,buf.buffer)
   return buf.buffer
  }catch(e){
   controller.abort()
   if(run!==loadId)return
   console.warn(a.name,e)
   if(attempt===3)throw Error(navigator.onLine?'netFail':'disconnected')
  }finally{clearTimeout(alarm);clearInterval(ticker)}
 }
}
async function unpack(b){
 return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function boot(file){
 const run=++loadId
 request?.abort();clearTimeout(engineWatch)
 ok=false;controls();retry.hidden=true
 id('modelTools').hidden=false;id('modelToggle').hidden=true
 stats.textContent='';meter.hidden=true;choose.disabled=false
 status(file?'checking':'loading')
 try{
  if(file){
   // Only exact, verified release bytes are accepted, including executable WASM.
   const incoming=[]
   for(const a of assets){
    if(file.size!==packSize&&a.name!=='zh.tzf.gz')continue
    if(file.size!==packSize&&file.size!==a.size)throw Error('badFile')
    const pos=file.size===packSize?a.offset:0
    const b=await file.slice(pos,pos+a.size).arrayBuffer()
    if(!await valid(a,b))throw Error('badFile')
    incoming.push([a,b])
   }
   if(run!==loadId)return
   for(const [a,b] of incoming)await keep(a,b)
  }
  let done=0
  const files=[]
  for(const a of assets){
   let b=await cached(a)
   if(run!==loadId)return
   if(!b)b=await fetchPart(a,done,run)
   if(run!==loadId)return
   files.push(b);done+=a.size
   if(!meter.hidden)showProgress(done,null)
  }
  status('starting');choose.disabled=true
  const wasm=files[0].slice(0),vad=await unpack(files[1]),buf=await unpack(files[2])
  if(run!==loadId)return
  if(engine)engine.terminate()
  const w=engine=new Worker('engine.js')
  engineWatch=setTimeout(()=>{if(engine===w){w.terminate();modelFailed('modelError')}},45000)
  w.onerror=e=>{if(w!==engine)return;if(busy)finish('fail');modelFailed('modelError');console.error(e)}
  w.onmessage=e=>{
   if(engine!==w)return
   if(e.data.type==='ready'){send('model',{buf},[buf]);return}
   if(e.data.type==='error'&&!ok){modelFailed('modelError');console.error(e.data.text);return}
   if(e.data.type==='loaded'){
    clearTimeout(engineWatch);completed.clear()
    meter.hidden=true;stats.textContent='';choose.disabled=false
    id('modelTools').hidden=true;id('modelToggle').hidden=false
   }
   processMessage(e)
  }
  send('init',{wasm,vad},[wasm,vad])
 }catch(e){
  if(run!==loadId)return
  console.error(e)
  modelFailed(['netFail','disconnected','badFile'].includes(e.message)?e.message:'modelError')
 }
}
retry.onclick=()=>boot()
choose.onclick=()=>id('modelPick').click()
id('modelPick').onchange=e=>{
 const file=e.target.files[0];e.target.value=''
 if(file&&!busy)boot(file)
}
id('modelToggle').onclick=()=>{id('modelTools').hidden=!id('modelTools').hidden}
window.addEventListener('online',()=>{if(!ok&&!retry.hidden&&['netFail','disconnected'].includes(statusKey))boot()})
window.addEventListener('offline',()=>{if(!ok&&statusKey==='fetching'){status('disconnected');request?.abort()}})

const desktop=document.documentElement.hasAttribute('data-desktop')
const picker=id('ui'),scriptChoice=id('lang')
for(const code of codes)picker.add(new Option(languages[code],code))
picker.value=ui
try{scriptChoice.value=localStorage.getItem('shengjian.script')==='zh-Hant'||(!localStorage.getItem('shengjian.script')&&ui==='zh-Hant')?'zh-Hant':'zh-Hans'}catch{}
scriptChoice.onchange=()=>{try{localStorage.setItem('shengjian.script',scriptChoice.value)}catch{}}
function label(el,k){el.title=t(k);el.setAttribute('aria-label',t(k))}
function tool(el,k,symbol){label(el,k);el.innerHTML=icon(symbol);el.classList.add('tool')}
function renderUI(){
 modelLabels()
 document.documentElement.lang=ui
 document.title=t('brand')+' · '+t('text')
 $('nav strong').textContent=t('brand')
 label(picker,'language');label(scriptChoice,'script')
 scriptChoice.options[0].text=t('simple');scriptChoice.options[1].text=t('traditional')
 for(const [name,key,symbol] of [['historyBtn','history','history'],['install',desktop?'phone':iphone?'share':'install',desktop?'qr':iphone?'install':'download'],['copy','copy','copy'],['save','save','download'],['fresh','fresh','compose'],['closeBtn','close','close']])tool(id(name),key,symbol)
 for(const key of ['mic','file']){label(id(key),key);id(key).innerHTML=icon(key)+t(key)}
 $('#drop b').textContent=t('drop')
 $('.paper h2').innerHTML=icon('doc')+t('text')
 out.placeholder=t('placeholder');out.setAttribute('aria-label',t('text'))
 $('footer').innerHTML=icon('lock')+t('private')
 $('footer.licenses [data-k="licenses"]').textContent=t('licenses')
 $('footer.licenses [data-k="yodas"]').textContent=t('yodas')
 count();controls();status(statusKey,statusReady,statusSuffix);draw()
}
picker.onchange=()=>{ui=picker.value;try{localStorage.setItem('shengjian.ui',ui)}catch{}renderUI()}
function installGuide(){
 modal(t('brand'),'')
 const line=(tag,text)=>{const el=document.createElement(tag);el.textContent=text;list.append(el)}
 if(desktop){
 const img=new Image(222,222);img.src='phone.png';img.alt=t('phone');img.className='qr';list.append(img)
 line('b',t('scan'))
 }
 line('p','iPhone · '+t('apple'))
 line('p','Android · '+t('android'))
 line('small',t('setup'))
}
const appLink=new URL('./',location.href).href
function installFallback(){
 modal(t('install'),'')
 const add=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;list.append(el);return el}
 add('p',t(iphone?'apple':'android'))
 if(!iphone){
  add('small',t('systemInstall'))
  const action=add('button',t('install'))
  action.id='nativeAction';action.hidden=!nativeInstall
  action.onclick=()=>{dialog.close();installApp()}
  if(android&&!/Chrome\//.test(navigator.userAgent.split('; wv')[0])){
   const chrome=add('a',t('openChrome'))
   chrome.href='intent://'+location.host+location.pathname+'#Intent;scheme=https;package=com.android.chrome;end'
  }
 }
 const copy=add('button',t('copyLink'))
 copy.prepend(iconElement('copy'))
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(appLink);copy.textContent=t('copied')}
  catch{const field=add('input','');field.value=appLink;field.select()}
 }
 if(navigator.share&&!iphone){
  const share=add('button',t('share'))
  share.prepend(iconElement('install'))
  share.onclick=()=>navigator.share({title:t('brand'),url:appLink}).catch(()=>{})
 }
}
function iconElement(key){const el=document.createElement('i');el.innerHTML=icon(key);return el}
async function installApp(){
 if(iphone&&navigator.share){
  try{
   await navigator.share({url:appLink})
   return
  }catch(e){if(e.name==='AbortError'){tip(t('apple'));return}}
 }
 if(nativeInstall){
  const event=nativeInstall;nativeInstall=null
  try{await event.prompt();return}catch(e){console.warn(e)}
 }
 installFallback()
}
try{
 const selected=localStorage.getItem('voxink_activeNote')
 const last=selected===null?records[0]:records.find(r=>r.id===Number(selected))
 if(last)restore(last)
}catch{}


renderUI()
if(desktop){
 id('install').onclick=installGuide
 if(location.hash==='#phone'){history.replaceState(null,'',location.pathname);installGuide()}
}else{
 id('install').onclick=installApp
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)id('install').hidden=true
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>tip(t('offline')))
}
boot()
