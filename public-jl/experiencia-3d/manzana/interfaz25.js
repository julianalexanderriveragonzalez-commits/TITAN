import {Vector3,LoadingManager} from 'three'
const $=id=>document.getElementById(id)
export async function cargar(lista){
 const manager=new LoadingManager()
 const avance=n=>{$('avance').value=n;$('pct').textContent=n+' %'}
 manager.onProgress=(_,ok,total)=>avance(Math.round(90*ok/total))
 // Grupos de recursos críticos, incluidas consultas JSON y texturas anidadas.
 lista.forEach((_,i)=>manager.itemStart(String(i)))
 await Promise.all(lista.map(async(p,i)=>{
  try{await p;manager.itemEnd(String(i))}
  catch(e){manager.itemError(String(i));throw e}
 }))
 return avance
}
export function entrada(avance,iniciar){
 avance(100)
 $('estado25').textContent='Barrio listo para explorar'
 const b=$('entrar')
 b.textContent='Entrar al Barrio';b.disabled=false
 return new Promise(resolve=>{
  b.onclick=()=>{
   $('audio').click()
   $('loading').remove()
   $('barra').inert=false
   iniciar();resolve()
  }
 })
}
export function interfaz({pos,moto,camera,show,ir,tomas,repetir}){
 const modo=$('modo'),correr=$('correr'),local=$('local'),aviso=$('aviso25')
 let aerea=false,rapido=false,prev=false,timer,pan=null,activo=null,ultimo=-1
 const punto=new Vector3()
 const lugares=[['Surtidora de Aves JL',1,1.5],['Kike’s & Kike’s',-11.5,1.6]].map(([nombre,x,z],i)=>{
  const pin=document.createElement('span')
  pin.className='pinJL';pin.textContent=i?'Kike’s':'JL';pin.hidden=true
  document.body.append(pin)
  return {nombre,x,z,pin,i}
 })
 function decir(m){clearTimeout(timer);aviso.textContent=m;timer=setTimeout(()=>aviso.textContent='',3000)}
 const micro=$('vozJL')
 let cine=false
 micro.addEventListener('click',()=>{moto.limpiar();cine=false;pan=null})
 addEventListener('ordenJL',({detail})=>{
  pan=null;cine=false
  if(detail==='iglesia'){
   if(moto.activa)return decir('Bájate de la moto para visitar la iglesia.')
   const t=tomas.find(t=>t.id==='sv01')
   if(!t)return decir('Vista de la iglesia no disponible')
   aerea=false;sincronizar();ir(t);decir('Iglesia · Carrera 9')
  }
  if(detail==='moto'){
   if(moto.activa)return decir('Ya estás en la moto.')
   modo.selectedIndex=1;modo.onchange()
  }
  if(detail==='cine'){
   activo=lugares[0];pan=activo;cine=true;local.hidden=false;local.textContent='Salir del modo cine'
  }
 })
 const sincronizar=()=>{modo.selectedIndex=aerea?2:moto.activa?1:0}
 modo.onchange=()=>{
  const n=modo.selectedIndex
  aerea=n===2;if(pan)local.textContent='Ver '+pan.nombre;pan=null
  if(!aerea&&(n===1)!==moto.activa){
   $('montar').click()
   if(n===1&&!moto.activa)decir(!moto.objetivo?'Cargando la moto…':'Acércate a la moto marcada en el mapa')
   if(n===0&&moto.activa)decir('Frena y busca espacio para bajarte')
  }
  sincronizar()
 }
 correr.onclick=()=>{
  rapido=!rapido;correr.setAttribute('aria-pressed',rapido);correr.textContent=rapido?'Caminar':'Correr'
 }
 const boton=(texto,fn)=>{
  const b=document.createElement('button');b.textContent=texto
  b.onclick=()=>{$('info').close();fn()};$('copy').append(b)
 }
 $('mas').onclick=()=>{
  if(pan){local.textContent='Ver '+pan.nombre;pan=null}
  show('Explora Duitama',0,'')
  if(!moto.activa){
   boton("Modo Cine · Intro aérea",()=>{aerea=false;cine=false;pan=null;sincronizar();repetir()})
   boton('Cambiar cámara',()=>$('camera').click())
   boton('Recorrido de la Calle 4',()=>$('vistas').click())
   if(tomas.length)boton('Las 10 vistas del barrio',()=>{
    show('¿A dónde vamos?',0,'')
    for(const t of tomas)boton(t.id.slice(2)+' · '+t.descripcion,()=>{aerea=false;sincronizar();ir(t)})
   })
  }
  boton('Volver a JL',()=>{aerea=false;$('home').click();sincronizar()})
  for(const id of ['clima','help'])boton(id==='help'?'Cómo jugar y créditos':'Clima · '+$('clima').textContent,()=>$(id).click())
  boton('Mostrar u ocultar FPS',()=>document.body.classList.toggle('datos'))
  const a=document.createElement('a')
  a.href='https://wa.me/?text='+encodeURIComponent('¡Recorre el Barrio Boyacá 3D en Duitama! https://jl-realismo-2.onrender.com/experiencia-3d/barrio-jl.html')
  a.textContent='Compartir por WhatsApp';a.target='_blank';a.rel='noopener';$('copy').append(a)
 }
 local.onclick=()=>{
  if(pan){pan=null;cine=false;local.textContent='Ver '+activo.nombre;return}
  if(!activo)return
  const sitio=activo
  show(sitio.nombre,0,sitio.i?'Esquina de la Calle 4 y la Carrera 9.':'<a href="https://surtidora-de-aves-jl.onrender.com/#cartaJL" target="_blank" rel="noopener">Ver productos y precios</a><a class="pedir" target="_blank" rel="noopener" href="https://wa.me/573215611353?text=Hola%20JL%2C%20vengo%20del%20barrio%203D%20y%20quiero%20hacer%20un%20pedido.">Pedir por WhatsApp</a>')
  boton('Vista panorámica',()=>{pan=sitio;local.textContent='Volver al recorrido';local.hidden=false})
 }
 function paso(t){
  if(prev!==moto.activa){prev=moto.activa;aerea=false;sincronizar()}
  micro.hidden=!!pan||Math.hypot(pos.x-1,pos.z-1.5)>12||pos.z< -1
  if(pan){
   for(const l of lugares)l.pin.hidden=true
   camera.position.set(pan.x+Math.sin(t*.5)*(cine?6:3),cine?3.6+Math.cos(t*.5):2.25,cine?10:7)
   camera.lookAt(pan.x,2.15,0);return
  }
  if(aerea){
   camera.position.set(pos.x,29,pos.z+.01)
   camera.lookAt(pos.x,0,pos.z)
  }
  if(t>=ultimo&&t-ultimo<.066)return
  ultimo=t;camera.updateMatrixWorld()
  let mejor=null,min=10
  for(const l of lugares){
   const d=Math.hypot(pos.x-l.x,pos.z-l.z)
   if(d<min&&pos.z>-.6){mejor=l;min=d}
   const p=punto.set(l.x,3.6,l.z).project(camera)
   l.pin.hidden=!!pan||d>33||pos.z<0||Math.abs(p.x)>.78||p.z>1||p.z< -1||p.y>.59||p.y<-.4
   if(!l.pin.hidden)l.pin.style.transform='translate(-50%,-50%) translate('+Math.round((1+p.x)*innerWidth/2)+'px,'+Math.round((1-p.y)*innerHeight/2)+'px)'
  }
  if(mejor!==activo){activo=mejor;local.hidden=!activo;if(activo)local.textContent='Ver '+activo.nombre}
 }
 return {paso,get rapido(){return rapido},get pausa(){return !!pan}}
}
