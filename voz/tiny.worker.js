// TinyASR de dkaraush, Apache-2.0. ABI de https://github.com/dkaraush/tinyasr/tree/main/web
// El modelo multilingüe se fija en español. No se envía audio al servidor de modelos.
const base='https://raw.githubusercontent.com/dkaraush/tinyasr/82df8aaa266baacd80f54f80459028dd24e55b31/'
const assets=[
 ['web/tinyasr.wasm','feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7'],
 ['models/silero_vad.onnx.gz','4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13'],
 ['models/en-es-it-pt.tzf.gz','7f2dcfcf16abd076769291aff538afa48ae08697c1ec69b90c7b9896f28b2e20']
]
async function asset([path,hash]){
 const url=base+path
 let cache,hit
 try{cache=await caches.open('jl-tiny-es-26');hit=await cache.match(url)}catch{}
 const response=hit||await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(180000)})
 if(!response.ok)throw Error('Descarga')
 const bytes=await response.arrayBuffer()
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
 if(digest!==hash){await cache?.delete(url);throw Error('Versión incompatible')}
 if(!hit&&cache)try{await cache.put(url,new Response(bytes))}catch{}
 if(!path.endsWith('.gz'))return bytes
 return new Response(new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
let x,model,session,stable=[],partial=[]
const read=p=>{
 const a=new Uint8Array(x.memory.buffer),end=a.indexOf(0,p)
 return new TextDecoder().decode(a.subarray(p,end))
}
function put(buf){
 const p=x.tinyasr_alloc(buf.byteLength)
 new Uint8Array(x.memory.buffer,p,buf.byteLength).set(new Uint8Array(buf))
 return p
}
async function init(){
 const [wasm,vad,data]=await Promise.all(assets.map(asset))
 x=(await WebAssembly.instantiate(wasm,{env:{now:()=>performance.now()/1000}})).instance.exports
 const a=put(data),b=put(vad),err=x.tinyasr_alloc(512)
 model=x.tinyasr_load(a,data.byteLength,b,vad.byteLength,err,512)
 if(!model)throw Error(read(err))
 x.tinyasr_dealloc(a,data.byteLength);x.tinyasr_dealloc(b,vad.byteLength);x.tinyasr_dealloc(err,512)
 postMessage({ready:true})
}
function events(p,final=false){
 for(const e of JSON.parse(read(p))){
  if(e.type==='partial')partial=[...e.open,...e.tail]
  if(e.type==='replace'){stable=e.words;partial=[]}
  if(e.type==='commit'){stable.push(...e.words);partial=[]}
 }
 const text=[...stable,...partial].map(w=>(w.join?'':' ')+w.text).join('').trim()
 if(final||text)postMessage({text,final})
}
onmessage=({data})=>{
 try{
  if(data==='start'){
   const lang=put(new Uint8Array([101,115,0]).buffer),err=x.tinyasr_alloc(512)
   session=x.tinyasr_session_new(model,lang,x.tinyasr_clock(),1,0,err,512)
   if(!session)throw Error(read(err))
   x.tinyasr_dealloc(lang,3);x.tinyasr_dealloc(err,512)
   stable=[];partial=[]
  }else if(data==='stop'&&session){
   events(x.tinyasr_session_finish(session),true)
   x.tinyasr_session_free(session);session=0
  }else if(session&&data instanceof ArrayBuffer){
   const p=put(data)
   events(x.tinyasr_session_push(session,p,data.byteLength/4))
   x.tinyasr_dealloc(p,data.byteLength)
  }
 }catch(e){postMessage({error:e.message})}
}
init().catch(e=>postMessage({error:e.message}))
