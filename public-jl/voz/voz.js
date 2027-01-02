import {instalar} from './memoriaJL.js?v=1'
import {consulta} from './consulta.js?v=31'
import {parse} from './voiceCartParser.js?v=31'
const $=id=>document.getElementById(id)
const trigger=$('vozJL'),box=$('vozPanel'),field=$('vozTexto'),status=$('vozEstado'),talk=$('vozHablar'),confirm=$('vozConfirmar')
const game=!!$('barra')&&!!$('local')
const Native=window.SpeechRecognition||window.webkitSpeechRecognition
let worker,ready=false,failed=false,current,retire
function free(){
 worker?.terminate();worker=null;ready=false
}
function expire(){
 clearTimeout(retire)
 if(!current&&ready)retire=setTimeout(free,45000)
}
const replay=$('vozRepetir')
let reading=null
function silence(){
 if(reading){reading=null;window.speechSynthesis?.cancel()}
 replay.hidden=true
}
function speak(){
 silence()
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance)return
 replay.hidden=false
 const u=new SpeechSynthesisUtterance(status.textContent)
 const voices=speechSynthesis.getVoices()
 const voice=voices.find(v=>/^es[-_]CO/i.test(v.lang))||voices.find(v=>/^es/i.test(v.lang))
 if(voice)u.voice=voice
 u.lang=voice?.lang||'es-CO'
 u.rate=.98
 reading=u
 u.onend=u.onerror=()=>{if(reading===u)reading=null}
 speechSynthesis.speak(u)
}
replay.onclick=speak
function caption(msg){silence();status.textContent=msg}
function stopTracks(s){
 clearTimeout(s.timer)
 s.stream?.getTracks().forEach(t=>t.stop())
 s.node?.disconnect();s.ctx?.close().catch(()=>{});s.ctx=null
}
function cancel(){
 const s=current
 if(!s)return
 current=null;stopTracks(s);s.rec?.abort()
 if(s.local&&ready)free()
 box.classList.remove('oyendo');talk.textContent=!game&&window.carritoVozJL().total?'Agregar por voz':'Hablar';expire()
}
function warn(msg){cancel();caption(msg)}
function finish(s,text){
 if(s!==current)return
 s.local=false;cancel()
 field.value=text.trim()
 if(field.value)apply()
 else caption('No escuché el pedido. Intenta de nuevo o escríbelo.')
}
function load(){
 if(worker||failed)return
 try{
  if(!window.AudioWorkletNode||!window.DecompressionStream||!WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,8,1,6,0,65,0,253,15,11])))throw Error()
  worker=new Worker('/voz/tiny.worker.js')
  worker.onerror=down
  worker.onmessage=({data})=>{
   if(data.error)console.warn("TinyASR",data.error)
   if(data.error)return down()
   if(data.ready){
    ready=true
    if(current?.waiting)listen()
    else expire()
    return
   }
   if(!current?.local)return
   field.value=data.text
   if(data.final)finish(current,data.text)
  }
 }catch{down()}
}
function down(){
 failed=true;free()
 if(current?.local||current?.waiting)warn('Motor local no disponible. Vuelve a tocar Hablar o escribe tu pedido.')
}
function talking(s){
 box.classList.add('oyendo');talk.textContent='Terminar'
 s.timer=setTimeout(end,15000)
}
function end(){
 const s=current
 if(!s||s.ending)return
 if(s.waiting)return warn('Puedes escribir mientras se prepara la voz.')
 s.ending=true;stopTracks(s)
 if(s.rec)s.rec.stop()
 else if(s.node)worker.postMessage('stop')
 else return cancel()
 caption('Procesando…')
 s.timer=setTimeout(()=>{if(s===current)warn('No llegó una respuesta. Revisa el texto.')},12000)
}
async function listen(){
 silence();cancel();clearTimeout(retire);field.value='';load()
 const s=current={}
 try{
  if(!ready){
   if(!Native){
    if(failed)return warn('Voz no disponible en este navegador. Puedes escribir.')
    s.waiting=true;caption('Preparando voz local por primera vez…');talk.textContent='Cancelar';return
   }
   const r=s.rec=new Native()
   r.lang='es-CO';r.interimResults=true;r.continuous=false
   r.onresult=e=>{
    if(current!==s)return
    field.value=Array.from(e.results,x=>x[0].transcript).join(' ')
    if(Array.from(e.results,x=>x.isFinal).every(Boolean)){s.result=field.value;r.stop()}
   }
   r.onerror=e=>{if(current===s)warn(e.error==='not-allowed'?'Permite el micrófono en los ajustes del sitio.':'Sin respuesta de voz. Reintenta o escribe el pedido.')}
   r.onend=()=>finish(s,s.result||'')
   caption('Voz del navegador · Puede usar servicios externos.')
   r.start();talking(s);return
  }
  s.local=true
  caption('Voz local · Permite usar el micrófono.')
  const ctx=s.ctx=new AudioContext({sampleRate:16000})
  await ctx.resume()
  if(s!==current)return
  const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true}})
  if(s!==current){stream.getTracks().forEach(t=>t.stop());return}
  s.stream=stream
  await ctx.audioWorklet.addModule('/voz/micro.js')
  if(s!==current)return
  const node=s.node=new AudioWorkletNode(ctx,'micro-jl')
  worker.postMessage('start')
  let heard=false,quiet=0
  node.port.onmessage=({data})=>{
   if(s!==current||s.ending)return
   const a=new Float32Array(data)
   let energy=0
   for(const v of a)energy+=v*v
   if(energy/a.length>.00012){heard=true;quiet=0}else quiet++
   worker.postMessage(data,[data])
   if(heard&&quiet>=11)end()
  }
  ctx.createMediaStreamSource(stream).connect(node).connect(ctx.destination)
  caption('TinyASR · Escuchando en español');talking(s)
 }catch(e){console.warn(e.name,e.message);if(s===current)warn(e.name==='NotAllowedError'?'Permite el micrófono para hablar. También puedes escribir.':'Micrófono no disponible. Revisa los permisos o escribe.')}
}
const shop='https://surtidora-de-aves-jl.onrender.com'
// Resumen persistente de todos los dictados, incluidos los productos agregados a mano.
const basket=document.createElement('div')
basket.id='vozCuenta'
basket.style.cssText='white-space:pre-line;background:#fff1d8;padding:10px;border-radius:12px;margin:10px 0;font-size:14px;line-height:1.5;max-height:24dvh;overflow:auto'
basket.hidden=true
confirm.before(basket)
confirm.textContent='Continuar a WhatsApp'
function refresh(){
 if(game)return
 const order=window.carritoVozJL()
 basket.hidden=confirm.hidden=!order.total
 basket.textContent=[...(order.lines||[]),order.message].join('\n')
}
let memory
function apply(proceed=false){
 cancel()
 const t=field.value.trim()
 if(memory?.(t))return
 const answer=consulta(t)
 if(answer){
  caption(answer);speak()
  return
 }
 const intent=parse(t)
 if(intent.error)return caption(intent.error)
 if(intent.nav){
  if(!game)return caption('Usa esa orden dentro del barrio 3D.')
  box.close();window.dispatchEvent(new CustomEvent('ordenJL',{detail:intent.nav}));return
 }
 if(game){
  if(parent!==window&&document.referrer.startsWith(shop+'/')){
   parent.postMessage({jlVisita:'voz',texto:t},shop);box.close()
  }else{
   // Solo traspasar instrucciones reconocidas, nunca precios ni datos de pago.
   location.assign(shop+'/#vozJL='+encodeURIComponent(t))
  }
  return
 }
 const result=window.carritoVozJL(intent)
 caption(result.applied?'«'+t+'» · '+result.message:result.message)
 if(result.applied){
  field.value='';refresh();talk.textContent=confirm.hidden?'Hablar':'Agregar por voz'
  if(result.message.includes('Subtotal '))caption(result.message.split('Subtotal ')[0].replace(/ · $/,'')||'Pedido actualizado.')
 }
 if(result.confirm||(proceed===true&&result.applied&&window.carritoVozJL().total))checkout()
}
function checkout(){
 if(game){if(field.value.trim())apply();return}
 if(!window.carritoVozJL().total)return caption('Primero agrega un producto.')
 box.close();$('review').click();window.stepJL?.(1)
}
function open(text){
 if(!box.open)box.showModal()
 field.value=text||''
 refresh()
 if(text)caption('Revisa la orden del barrio y toca Aplicar.')
 else listen()
}
box.addEventListener('keydown',e=>e.stopPropagation())
trigger.onclick=()=>open()
talk.onclick=()=>current?end():listen()
$('vozAplicar').onclick=()=>apply()
$('vozCerrar').onclick=()=>box.close()
confirm.onclick=()=>{if(current)end();else if(field.value.trim()&&!consulta(field.value))apply(true);else checkout()}
field.oninput=()=>{cancel();caption('Toca Aplicar para usar el texto editado.')}
box.onclose=()=>{silence();cancel();field.value=''}
document.addEventListener('visibilitychange',()=>{if(document.hidden){silence();cancel()}})
addEventListener('pagehide',()=>{silence();cancel();free()})
try{memory=instalar({box,field,caption,cancel,refresh,game})}catch(e){console.warn('Memoria JL',e)}
if(!game){
 window.recibirVozJL=text=>{open(text);apply()}
 if(location.hash.startsWith('#vozJL=')){
  const raw=location.hash.slice(7)
  history.replaceState(history.state,'',location.pathname+location.search+'#cartaJL')
  try{
   const t=decodeURIComponent(raw)
   if(t&&t.length<=240){
    const show=()=>open(t),gate=document.querySelector('dialog[open]')
    if(gate)gate.addEventListener('close',show,{once:true});else show()
   }
  }catch{}
 }
}
