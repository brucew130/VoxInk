const $=s=>document.querySelector(s), id=s=>$('#'+s)
const paths={mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6',history:'M3 4v6h6M3 10a9 9 0 1 1 2 8M12 7v5l4 2',install:'M3 13V4h12M21 15v5H3v-3M18 3v9m-4-4 4 4 4-4',file:'M5 16V3h10l4 4v13H9M4 16a2 2 0 1 0 2 2v-7l7-2v6a2 2 0 1 1-2-2',globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0h20M12 2q-9 10 0 20 9-10 0-20',doc:'M5 2h10l5 5v15H5ZM14 2v6h6M9 12h7M9 16h5',copy:'M8 8h13v13H8ZM4 16H3V3h13v1',download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',upload:'M12 16V3m-5 5 5-5 5 5M3 16v5h18v-5',plus:'M4 12h16M12 4v16',lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',stop:'M5 5h14v14H5Z'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(i=>i.innerHTML=icon(i.dataset.i))
const out=$('textarea'),start=id('start'),pause=id('pause'),drop=id('drop'),statusEl=id('status'),canvas=$('canvas'),ctx=canvas.getContext('2d')
let ok=false,busy=false,live=false,paused=false,stream,ac,node,frames=0,words=[],timer,docId=0,records=[],promptInstall
try{records=JSON.parse(localStorage.getItem('notes')||'[]')}catch{}
function tip(t){$('output').hidden=false;$('output').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('output').hidden=true,3500)}
let statusKey='loading',statusReady=false,statusSuffix=''
function status(key,ready=false,suffix=''){statusKey=key;statusReady=ready;statusSuffix=suffix;statusEl.textContent=t(key)+suffix;statusEl.classList.toggle('ok',ready)}
function idle(){status(isSecureContext?'ready':'insecure',true)}
function controls(){
 for(const k of ['file','mic','lang','historyBtn','fresh'])id(k).disabled=busy
 start.disabled=!ok||(busy&&!live);drop.disabled=!ok||busy
 start.innerHTML=live?icon('stop')+t('stop'):icon('mic')+(out.value.trim()?t('append'):t('start'))
 pause.hidden=!live;tool(pause,paused?'resume':'pause',paused?'resume':'pause')
 out.readOnly=busy
 id('copy').disabled=id('save').disabled=!out.value
}
function count(){id('count').textContent=out.value.replace(/\s/g,'').length+' '+t('chars');id('copy').disabled=id('save').disabled=!out.value}
let lastSaved=0
function remember(){try{localStorage.setItem('activeNote',String(docId))}catch{}}
function refreshNotes(){
 try{const rows=JSON.parse(localStorage.getItem('notes')||'[]');if(Array.isArray(rows))records=rows}catch{}
}
function save(){
 count()
 if(!docId&&!out.value.trim())return
 if(!docId)docId=Date.now()
 refreshNotes()
 const next=records.filter(r=>r.id!==docId)
 if(out.value.trim())next.unshift({id:docId,text:out.value,updated:Date.now()})
 try{
  localStorage.setItem('notes',JSON.stringify(next))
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
const engine=new Worker('engine.js'),model='zh.tzf'
const send=(type,data={},transfer=[])=>engine.postMessage({type,file:model,lang:id('lang').value,...data},transfer)
async function get(name){
 const res=await fetch(name)
 if(!res.ok)throw Error(name)
 let buf=await res.arrayBuffer()
 if(new Uint8Array(buf)[0]===31)buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 return buf
}
function release(){
 live=paused=false
 stream?.getTracks().forEach(t=>t.stop());stream=null
 node?.disconnect();node=null;ac?.close();ac=null;draw()
}
function finish(msg){
 release();busy=false;controls();save()
 if(msg)status(msg);else if(!out.value||out.value===previousText)status('noSpeech');else idle()
}
engine.onerror=e=>{ok=false;finish('fail');console.error(e)}
engine.onmessage=({data:m})=>{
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
Promise.all(['tinyasr.wasm','silero_vad.onnx.gz','zh.tzf.gz'].map(get)).then(([wasm,vad,buf])=>{
 send('init',{wasm,vad},[wasm,vad]);send('model',{buf},[buf])
}).catch(e=>{status('modelError');console.error(e)})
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
  try{localStorage.setItem('notes',JSON.stringify(next))}catch{alert(t('deleteError'));return}
  records=next
  if(docId===r.id){reset();remember()}
  dialog.close();id('historyBtn').click()
 }
 row.append(open,del);list.append(row)
 }
}
try{
 const selected=localStorage.getItem('activeNote')
 const last=selected===null?records[0]:records.find(r=>r.id===Number(selected))
 if(last)restore(last)
}catch{}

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
const desktop=document.documentElement.hasAttribute('data-desktop')
const picker=id('ui'),scriptChoice=id('lang')
for(const code of codes)picker.add(new Option(languages[code],code))
picker.value=ui
try{scriptChoice.value=localStorage.getItem('shengjian.script')==='zh-Hant'||(!localStorage.getItem('shengjian.script')&&ui==='zh-Hant')?'zh-Hant':'zh-Hans'}catch{}
scriptChoice.onchange=()=>{try{localStorage.setItem('shengjian.script',scriptChoice.value)}catch{}}
function label(el,k){el.title=t(k);el.setAttribute('aria-label',t(k))}
function tool(el,k,symbol){label(el,k);el.innerHTML=icon(symbol);el.classList.add('tool')}
function renderUI(){
 document.documentElement.lang=ui
 document.title=t('brand')+' · '+t('text')
 $('nav strong').textContent=t('brand')
 label(picker,'language');label(scriptChoice,'script')
 scriptChoice.options[0].text=t('simple');scriptChoice.options[1].text=t('traditional')
 for(const [name,key,symbol] of [['historyBtn','history','history'],['install',desktop?'phone':'install',desktop?'qr':'install'],['copy','copy','copy'],['save','save','download'],['fresh','fresh','compose'],['closeBtn','close','close']])tool(id(name),key,symbol)
 for(const key of ['mic','file']){label(id(key),key);id(key).innerHTML=icon(key)+t(key)}
 $('#drop b').textContent=t('drop')
 $('.paper h2').innerHTML=icon('doc')+t('text')
 out.placeholder=t('placeholder');out.setAttribute('aria-label',t('text'))
 $('footer').innerHTML=icon('lock')+t('private')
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
renderUI()
if(desktop){
 id('install').onclick=installGuide
 if(location.hash==='#phone'){history.replaceState(null,'',location.pathname);installGuide()}
}else{
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e})
 id('install').onclick=async()=>{if(promptInstall){await promptInstall.prompt();promptInstall=null}else installGuide()}
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)id('install').hidden=true
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>tip(t('offline')))
}

