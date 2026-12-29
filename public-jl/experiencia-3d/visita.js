// En esta página aislada los únicos mensajes aceptados por la carta son volver y domicilio.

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
 failed=true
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
 if(t<3.5)return 'Vamos a almorzar a Surtidora de Aves JL.'
 if(t<6.6)return '¡Siga, vecinito! Por aquí hay una mesa.'
 if(t<=7)return 'Bienvenido a Surtidora de Aves JL, ¿qué desea pedir?'
 if(t<9.3)return dish+', por favor.'
 if(t<11.6)return '¡Ya le traigo su pedido!'
 if(t<13.5)return 'Aquí tiene. ¡Buen provecho!'
 if(t<16)return '¡Qué delicia! Muchas gracias.'
 return 'Surtidora de Aves JL · Barrio Boyacá, Duitama'
}
async function init(){
 if(navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2||navigator.connection?.saveData)return fallback()
 const gl=ui.escena.getContext('webgl2',{antialias:true,alpha:false})
 if(!gl)return fallback()
 ui.escena.addEventListener('webglcontextlost',fallback,{once:true})
 const [T,{barrio},{personajes},{cine}]=await Promise.all([import('three'),import('./barrio.js'),import('./personajes.js'),import('./cine.js')])
 if(failed)return
 renderer=new T.WebGLRenderer({canvas:ui.escena,context:gl,antialias:true})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.045,100)
 ui.calidad.value=matchMedia('(pointer: coarse)').matches?'mobile':'high'
 const world=barrio(scene,renderer,ui.calidad.value),people=personajes(scene,()=>{if(!recording)fallback()}),movie=cine(renderer,scene,camera)
 function resize(){
  if(recording||failed)return
  renderer.setPixelRatio(Math.min(devicePixelRatio,{mobile:1,high:1.4,ultra:2}[ui.calidad.value]))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/Math.max(innerHeight,1);camera.updateProjectionMatrix()
 }
 resize()
 addEventListener('resize',resize)
 ui.calidad.onchange=()=>{world.quality(ui.calidad.value);resize()}
 let t=0,choice='',last=performance.now(),spoken='',start=0,closing=false
 const restart=()=>{t=0;choice='';spoken='';last=performance.now();ui.acciones.hidden=ui.repetir.hidden=ui.pedir.hidden=true}
 ui.repetir.onclick=restart
 ui.pedir.onclick=e=>{
  if(e.target.tagName!=='BUTTON')return
  choice=ui.plato.value=e.target.textContent
  ui.pedir.hidden=true
 }
 ui.voz.disabled=!window.speechSynthesis
 ui.voz.onchange=()=>{spoken='';window.speechSynthesis?.cancel()}
 ui.foto.onclick=async()=>{try{await movie.png()}catch{ui.nota.textContent='El navegador no permitió capturar el fotograma.'}}
 function finish(blob,error){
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
 ui.grabar.onclick=()=>{
  if(recording)return
  restart();choice=ui.plato.value
  world.update(0);people(0,choice)
  if(!movie.start(ui.formato.value,finish)){restart();return}
  start=performance.now();recording=true
  document.body.classList.add('film')
 }
 function frame(now){
  if(failed)return
  try{
   const delta=Math.max(0,Math.min(.1,(now-last)/1000));last=now
   if(!closing&&!ui.album.open){
    t=recording?Math.max(0,Math.min(18,(now-start)/1000)):Math.min(choice?18:7,t+delta)
    const dish=choice||ui.plato.value
    // Hold the welcome line long enough to read during automatic recording.
    const msg=recording&&t>=5.3&&t<7.8?line(7,dish):line(t,dish)
    if(spoken!==msg){
     spoken=ui.texto.textContent=msg
     if(ui.voz.checked&&window.speechSynthesis){
      speechSynthesis.cancel()
      const phrase=new SpeechSynthesisUtterance(msg);phrase.lang='es-CO'
      speechSynthesis.speak(phrase)
     }
    }
    ui.pedir.hidden=!!choice||t<7
    ui.acciones.hidden=ui.repetir.hidden=t<16
    world.update(t);people(t,dish);movie.render(t,dish,msg,ui.sub.checked)
    if(recording&&t>=18){closing=true;movie.stop()}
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
temporary=setTimeout(fallback,14000)
init().catch(fallback)
