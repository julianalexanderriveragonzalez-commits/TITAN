// En esta página aislada los únicos mensajes aceptados por la carta son volver y domicilio.

import {mezcla} from './sonido.js'
const ui=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e]))
let failed=false,recording=false,url,renderer,anim,temporary
for(const link of document.querySelectorAll('[data-volver]'))link.onclick=e=>{
 if(parent===window)return
 e.preventDefault()
 parent.postMessage({jlVisita:link.dataset.volver||'volver'},location.origin)
}
const shots=['Fachada','Mesas y entrada','Bebidas y caja','Horno y mostrador','Flores en recepción','Salón y mural','Detalle del ramo','Llegada al local','Barrio Boyacá','Vista desde la calle','Esquina de la heladería','Avenida en subida','Entrada de frente','Taxis en la esquina','Jardinera del barrio','Andén y sombrilla','Aviso circular y vitrina','Avenida y separador','Vista desde el otro andén','Panorámica de la cuadra']
const photoURL=i=>i===12?'/experiencia-3d/fotos/frente-original.webp':'/experiencia-3d/fotos/'+String(i+1).padStart(2,'0')+'.webp'
let current=0
function showPhoto(i){
 current=(i+shots.length)%shots.length
 ui.fotoLocal.src=photoURL(current)
 ui.fotoLocal.alt=shots[current]
 ui.pieFoto.textContent=(current+1)+' / '+shots.length+' · '+shots[current]
}
ui.galeria.onclick=()=>{showPhoto(current);ui.album.showModal()}
ui.cerrarFotos.onclick=()=>ui.album.close()
ui.anterior.onclick=()=>showPhoto(current-1)
ui.siguiente.onclick=()=>showPhoto(current+1)
ui.album.onkeydown=e=>{if(e.key==='ArrowRight')ui.siguiente.click();if(e.key==='ArrowLeft')ui.anterior.click()}
function fallback(){
 if(failed)return
 failed=true;ui.fps.hidden=true;ui.modos.hidden=ui.pad.hidden=true
 clearTimeout(temporary)
 cancelAnimationFrame(anim)
 window.speechSynthesis?.cancel()
 document.body.classList.remove('film')
 ui.cine.hidden=ui.calidad.hidden=ui.pedir.hidden=ui.repetir.hidden=ui.escena.hidden=true
 ui.respaldo.hidden=ui.acciones.hidden=false
 ui.texto.textContent='Conoce nuestra casa en el Barrio Boyacá'
 ui.tour.onplaying=()=>ui.tour.hidden=false
 ui.tour.onerror=()=>{ui.tour.hidden=true}
 ui.tour.src='/static/modelos/recorrido_surtidora.mp4'
 ui.tour.play().catch(()=>{})
 let i=0
 setInterval(()=>{
  if(ui.album.open||!ui.tour.hidden||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  i=(i+1)%shots.length
  ui.portada.src=photoURL(i);ui.portada.alt=shots[i]
 },4600)
 renderer?.dispose()
}
function line(t,dish){
 if(t<3)return 'Vamos a almorzar a Surtidora de Aves JL.'
 if(t<5)return '¡Siga vecinitos!'
 if(t<8.1)return '¡Bienvenido a Surtidora de Aves JL! ¿Qué desea pedir?'
 if(t<9.3)return dish+', por favor.'
 if(t<11)return '¡Ya le traigo su pedido!'
 if(t<13.35)return 'Aquí tiene. ¡Buen provecho!'
 if(t<16)return '¡Qué delicia! Muchas gracias.'
 return 'Surtidora de Aves JL · Barrio Boyacá, Duitama'
}
async function init(){
 if(navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2||navigator.connection?.saveData)return fallback()
 const antialias=!matchMedia('(pointer: coarse)').matches
 const gl=ui.escena.getContext('webgl2',{antialias,alpha:false})
 if(!gl)return fallback()
 ui.escena.addEventListener('webglcontextlost',fallback,{once:true})
 const [T,{barrio},{personajes},{cine},{paseo}]=await Promise.all([import('three'),import('./barrio.js'),import('./personajes.js'),import('./cine.js'),import('./paseo.js')])
 if(failed)return
 renderer=new T.WebGLRenderer({canvas:ui.escena,context:gl,antialias})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.045,100)
 ui.calidad.value=matchMedia('(pointer: coarse)').matches?'mobile':'high'
 if(location.hostname==='jl-realismo-2.onrender.com'&&location.search==='?prueba=4')scene.userData.jl4=await import('./realismo4.js')
 if(location.hostname==='jl-realismo-2.onrender.com'&&location.search==='?prueba=3.1')scene.userData.jl4=await import('./realismo3.js')
 const world=barrio(scene,renderer,ui.calidad.value),people=personajes(scene),movie=cine(renderer,scene,camera)
 let mobileScale=.8,stable=0
 function resize(){
  if(recording||failed)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,{mobile:mobileScale,high:1.4,ultra:2}[ui.calidad.value]))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/Math.max(innerHeight,1);camera.updateProjectionMatrix()
 }
 resize()
 addEventListener('resize',resize)
 ui.calidad.onchange=()=>{world.quality(ui.calidad.value);resize()}
 const walk=paseo(ui,camera,scene.userData.jl4)
 let manual=false,paused=true,mix,preparing=false
 ui.modos.hidden=false
 const personal=new Audio(scene.userData.jl4?'/static/modelos/saludo_jl.mp3':'/static/modelos/voz_siga_vecinitos.mp3')
 personal.preload='auto'
 function silence(){personal.pause();window.speechSynthesis?.cancel()}
 function say(msg){
   spoken=ui.texto.textContent=msg
   if(recording||!ui.voz.checked)return
   silence()
   if(msg==='¡Siga vecinitos!'&&personal.readyState>=2){
     personal.currentTime=0;personal.play().catch(()=>{});return
   }
   if(window.speechSynthesis){
     const phrase=new SpeechSynthesisUtterance(msg);phrase.lang='es-CO'
     phrase.voice=speechSynthesis.getVoices().find(v=>v.lang==='es-CO')||null
     phrase.rate=1.08;speechSynthesis.speak(phrase)
   }
 }
 let t=0,choice='',last=performance.now(),spoken='',start=0,closing=false
 const restart=()=>{silence();paused=manual=false;walk.reset(false);ui.guiado.textContent='Reiniciar';t=0;choice='';spoken='';last=performance.now();ui.acciones.hidden=ui.repetir.hidden=ui.pedir.hidden=true}
 ui.repetir.onclick=ui.guiado.onclick=restart
 ui.manual.onclick=()=>{restart();manual=true;walk.reset(true);ui.guiado.textContent='Visita guiada'}
 ui.mesa.onclick=()=>{if(!manual)return;restart();t=6.35}
 ui.cine.ontoggle=()=>{if(ui.cine.open)silence()}
 ui.cine.querySelector('summary').onclick=e=>{if(preparing)e.preventDefault()}
 ui.pedir.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  choice=ui.plato.value=e.target.textContent
  ui.pedir.hidden=true;t=8.1
 }
 ui.voz.disabled=!window.speechSynthesis
 ui.voz.onchange=()=>{spoken='';silence()}
 ui.foto.onclick=async()=>{try{await movie.png()}catch{ui.nota.textContent='El navegador no permitió capturar el fotograma.'}}
 function finish(blob,error){
  mix?.close();mix=null;ui.grabar.disabled=preparing=false
  recording=closing=false
  document.body.classList.remove('film')
  resize()
  if(!blob){ui.nota.textContent=error||'Prueba otro navegador.';return}
  if(url)URL.revokeObjectURL(url)
  url=URL.createObjectURL(blob)
  ui.guardar.href=url
  ui.guardar.download='Surtidora-JL-'+Date.now()+(blob.type.includes('mp4')?'.mp4':'.webm')
  ui.guardar.hidden=false
  ui.nota.textContent='Video listo. Pulsa Guardar video antes de volver a la carta.'
  ui.cine.open=true;ui.guardar.scrollIntoView({block:'nearest'})
 }
 ui.grabar.onclick=async()=>{
  if(recording||preparing)return
  ui.cine.open=true;ui.grabar.disabled=preparing=true;ui.guardar.hidden=true
  ui.nota.textContent='Preparando voces y ambiente…';silence()
  try{mix=await mezcla()}catch{finish(null,'No se pudo preparar el audio. Revisa la conexión y vuelve a intentar.');return}
  if(failed){mix.close();return}
  restart();choice=ui.plato.value
  world.update(0);people(0,choice)
  if(!movie.start(ui.formato.value,finish,mix,ui.calidad.value==="mobile")){restart();return}
  start=performance.now();recording=true
  document.body.classList.add('film')
 }
 let sampled=performance.now(),frames=0
 function frame(now){
  if(failed)return
  try{
   if(recording)now=performance.now()
   const delta=Math.max(0,Math.min(.1,(now-last)/1000));last=now
   if(manual&&!ui.album.open&&!ui.cine.open){
    const p=walk.step(delta,say)
    world.update(0,p.z,p.x);people(0,'',p);movie.render(0,'',ui.texto.textContent,ui.sub.checked,true)
   }else if(!closing&&!ui.album.open&&(!ui.cine.open||recording)&&(!preparing||recording)){

    t=recording?Math.max(0,Math.min(18,(now-start)/1000)):Math.min(choice?18:7,t+(paused?0:delta))
    const dish=choice||ui.plato.value
    const msg=paused?'Entra con Viajero JL · Visita guiada o caminata libre':line(t,dish)
    if(spoken!==msg){
      if(paused||recording||t<3||t>=16)spoken=ui.texto.textContent=msg
      else say(msg)
    }
    ui.pedir.hidden=!!choice||t<7
    ui.acciones.hidden=ui.repetir.hidden=t<16
    world.update(t);people(t,dish);movie.render(t,dish,msg,ui.sub.checked)
    if(recording&&t>=18){closing=true;movie.stop()}
   }
   // Solo cuenta fotogramas de la visita, nunca los de un menú abierto.
   ui.fps.hidden=recording||ui.cine.open||ui.album.open||paused||document.hidden
   if(ui.fps.hidden){sampled=now;frames=0}
   else if(++frames && now-sampled>=1000){
     const fps=Math.round(1000*frames/(now-sampled))
     ui.fps.textContent=fps+' FPS'
     // Histéresis para no cambiar el tamaño del lienzo en cada fotograma.
     if(ui.calidad.value==='mobile'&&!recording){
       stable=fps>=58?stable+1:0
       const next=fps<50?Math.max(.55,mobileScale-.08):stable>=5?Math.min(1,mobileScale+.05):mobileScale
       if(Math.abs(next-mobileScale)>.01){mobileScale=next;stable=0;resize()}
     }
     frames=0;sampled=now
   }
   anim=requestAnimationFrame(frame)
  }catch(e){console.warn('Recorrido JL',e);if(recording)movie.stop();fallback()}
 }
 clearTimeout(temporary)
 ui.respaldo.hidden=true;ui.calidad.hidden=ui.cine.hidden=false
 frame(performance.now())
 addEventListener('pagehide',()=>{
  if(recording)movie.stop()
  window.speechSynthesis?.cancel()
  if(url)URL.revokeObjectURL(url)
  cancelAnimationFrame(anim)
 })
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}
temporary=setTimeout(fallback,32000)
init().catch(e=>{console.warn(e);fallback()})
