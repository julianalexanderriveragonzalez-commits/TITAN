import {apertura} from './manzana/intro32.js'
import {cargar,entrada,interfaz} from './manzana/interfaz25.js'
let ui
import {cargarModelosTripo} from './manzana/cargarModelosTripo.js'
import {domicilios} from './manzana/domicilios.js'
import {senales} from './manzana/senales.js'
import {editor} from './manzana/editor.js'
import {catalogo} from './manzana/fotografias.js'
import {conversaciones} from './manzana/dialogos.js'
import {superficies,entorno} from './manzana/superficies.js'
import {clima} from "./manzana/clima.js?v=14"
import {medicion} from './manzana/medicion.js'
import {registrarVistas,hitos} from './manzana/vistas24.js'
import {compactarBarrio} from './manzana/lotes.js'
import {paisaje} from './manzana/paisaje.js'
import {agrupar,ambiente,cargarFachadas,construirInterseccionHeroJL} from './manzana/hero.js?v=14'
import {transito,sonido} from './manzana/transito.js?v=14'
import {barrio,ocupado,altura,radar,cargarMapa,actualizarMapa} from './manzana/barrio.js?v=14'
import {detalles,vegetacion} from './manzana/detalles.js?v=14'
import * as T from 'three'
import {modelos,filtrar} from './manzana/modelos.js?v=14'
import {avatar as persona} from './manzana/peatones.js?v=14'
import {salon} from './manzana/salon.js?v=14'
import {calle} from './manzana/calle.js?v=14'
const $=id=>document.getElementById(id),pi=Math.PI,V=T.Vector3,clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.12,8000)
const movil=(navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches)&&!location.search.includes('calidad=alta')
const render=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
render.transmissionResolutionScale=.5
render.domElement.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh'
document.body.prepend(render.domElement)
const recorridoSV=/^sv(0[1-9]|10)$/.test(new URLSearchParams(location.search).get('vista'))
let calidad=1.2
const resize=()=>{
 const w=document.documentElement.clientWidth,h=document.documentElement.clientHeight
 render.setDrawingBufferSize(w,h,clamp(window.devicePixelRatio,1,calidad))
 camera.aspect=w/h;camera.fov=recorridoSV?(camera.aspect<.9?100:73):(camera.aspect<.9?77:55);camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
scene.background=new T.Color(0xc7def4);scene.fog=new T.Fog(0xd6e4ed,46,134)
const voces=conversaciones(scene,camera)
ambiente(scene,render,movil)
const audio=sonido($('audio'),voces)
let cristales=[],mesero,trafico,actualizarClima,cadencia=60
function add(geo,m,x,y,z,parent=scene){
 const o=new T.Mesh(geo,m.isMaterial?m:new T.MeshLambertMaterial({color:m}))
 o.position.set(x,y,z);parent.add(o);return o
}
const box=(x,y,z,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),m,x,y,z)
function plane(x,y,z,w,h,m,a=0){const o=add(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=a;return o}
function floor(x,y,z,w,d,m){const o=plane(x,y,z,w,d,m);o.rotation.x=-pi/2;return o}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2
 return t
}
const basic=(map,extra)=>new T.MeshBasicMaterial({map,toneMapped:false,...extra})
const photos={}
const cortes={40:0,310:204,66:272,16:416,0:516,111:652}
function cut(n,x,y,w,h){
 const img=tex.atlas16.map.image
 return basic(texture(Math.ceil(w*2.84),Math.ceil(h*2.84),(c,W,H)=>c.drawImage(img,cortes[x],0,W,H,0,0,W,H)))
}
const shadow=basic(texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,"#130e0bea");g.addColorStop(.43,"#15110db0");g.addColorStop(1,'#211b0f00');c.fillStyle=g;c.fillRect(0,0,128,128)
}),{transparent:true,depthWrite:false})
function surface(color,n,tiles=false){
 const t=texture(512,512,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,512)
 for(let i=0;i<n;i++){c.fillStyle=Math.random()>.5?'#ffffff22':'#170f0e33';c.fillRect(Math.random()*512,Math.random()*512,2,2)}
 if(tiles){
 c.strokeStyle='#524c4540';c.lineWidth=3
 for(let i=0;i<512;i+=128){c.strokeRect(i,0,128,512);c.strokeRect(0,i,512,128)}
 c.strokeStyle='#994835';c.lineWidth=16;c.strokeRect(8,8,496,496)
 }
 });t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const obstacles=[],peatones=[]
function block(x,z,w,d){obstacles.push([x-w/2-.29,x+w/2+.29,z-d/2-.29,z+d/2+.29])}
// Sombras de contacto móviles sin regenerar el mapa de profundidad.
const contactos=new T.InstancedMesh(new T.PlaneGeometry(1.05,.78),shadow,8)
contactos.frustumCulled=false;contactos.count=0;scene.add(contactos)
function sombrasActores(){
 let i=0
 for(const a of [player,...peatones,mesero]){
  if(!a?.shade)continue
  a.shade.visible=false
  if(a.root.visible){
   a.shade.updateMatrix()
   contactos.setMatrixAt(i++,a.shade.matrix)
  }
 }
 contactos.count=i;contactos.instanceMatrix.needsUpdate=true
}
const doors=[]
const tex={}
function build(){
 const ctx={T,movil,render,box,plane,add,block,floor,basic,cut,shadow,scene,tex,doors,photos,texture,surface,pi}
 barrio(ctx);const start=scene.children.length;calle(ctx);construirInterseccionHeroJL(ctx);salon(ctx);detalles(ctx);scene.userData.local=scene.children.slice(start).filter(o=>o!==scene.userData.sky&&o.geometry?.parameters?.width!==1220&&o.geometry?.type!=="BoxGeometry")
 if(!movil)agrupar(scene,scene.userData.local)
}
const avatar=(...args)=>persona(...args,{scene,floor,shadow,damp})
const rayo=new V(),movimiento=new V(),joy=new T.Vector2(),keys=new Set(),pad=$('pad'),knob=$('knob')
let padId,viewId,ox,oy,yaw=0,pitch=.15,player,locals=[],opened=0,elapsed=0
const ejeY=new V(0,1,0),v=new V(),focus=new V(),eye=new V(),pos=new V()
const motoJL=domicilios(scene,pos,keys,joy,valid,release)
function reset(){
 motoJL.reset()
 pos.set(-.91,-.103,9.24);v.set(0,0,0);yaw=-.092;pitch=.012
 player.root.rotation.y=pi;elapsed=0;eye.set(-1.33,1.31,13.68)
}
const intro=apertura(camera,scene,audio,voces,()=>{
 release();reset();first=!player.root.parent
 pos.set(-2.3,-.103,8.62);yaw=-.41;pitch=.045;player.root.rotation.y=pi+yaw
 eye.set(-4.32,1.65,13.25)
 $('camera').textContent=first?'Avatar':'Mis ojos'
})
function movePad(e){
 if(e.pointerId!==padId)return
 const r=pad.getBoundingClientRect()
 joy.set((e.clientX-r.left-r.width/2)/39,(e.clientY-r.top-r.height/2)/39).clampLength(0,1)
 knob.style.transform='translate('+joy.x*39+'px,'+joy.y*39+'px)'
}
pad.onpointerdown=e=>{padId=e.pointerId;pad.setPointerCapture(padId);movePad(e)}
pad.onpointermove=movePad
function release(){padId=null;joy.set(0,0);knob.style.transform='';keys.clear();viewId=null}
pad.onlostpointercapture=()=>{padId=null;joy.set(0,0);knob.style.transform=''}
const screen3d=render.domElement
screen3d.onpointerdown=e=>{viewId=e.pointerId;screen3d.setPointerCapture(viewId);ox=e.clientX;oy=e.clientY}
screen3d.onpointermove=e=>{
 if(e.pointerId!==viewId)return
 yaw-=(e.clientX-ox)*.006;pitch=clamp(pitch-(e.clientY-oy)*.004,-.58,.56)
 ox=e.clientX;oy=e.clientY
}
screen3d.onlostpointercapture=()=>viewId=null
addEventListener('keydown',e=>keys.add(e.code));addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',release)
$('home').onclick=()=>{reset();indice=0;$('note').textContent='Empuja hasta el borde para correr'}
const map=radar()
let first=false
$('camera').onclick=()=>{if(motoJL.activa)return motoJL.vista();first=!first;$('camera').textContent=first?'Avatar':'Mis ojos'}
function show(title,n,copy){
 motoJL.limpiar()
 release();$('title').textContent=title;$('copy').innerHTML=copy
 if(!$('info').open)$('info').showModal()
}
$('help').onclick=()=>show('Explora el barrio',0,'Elige En vehículo junto a la moto JL. Gira con el círculo, acelera y frena dentro del aro amarillo para entregar. Vuelve a JL por otro pedido. El saldo es ficticio. En teclado usa E, WASD y H para el pito. El reloj alterna mañana y tarde. Toca Correr y mueve el círculo para correr. Muévelo un poco para caminar. Mis ojos cambia a primera persona. En el mapa, JL indica el restaurante. Vistas cambia el punto de partida. Arrastra el círculo para caminar y desliza otro dedo por la escena para mirar. En computador usa WASD y arrastra con el ratón. Acércate a la gente y al restaurante para interactuar. Usa ↺ para volver.<br><br>Calles de <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors · ODbL</a>. Radio de 400 m · 205 tramos y 2.977 huellas OSM. Anchos, andenes, marcas y acabados aproximados. <a href="./fotogrametria.html">Vista aérea de Google Maps 3D</a><br>Contains modified Copernicus Sentinel data 2025. Copernicus DEM GLO-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved. Alturas aproximadas.<br>Activa Sonido y acércate a los vecinos o al mostrador para escuchar diálogos ficticios.<br>Modelos CC0 de <a href="https://tevy.dev/models" target="_blank">tevy</a>.')
$('closeInfo').onclick=()=>$('info').close()
function valid(x,z){
 return trafico.libre(x,z)&&!ocupado(x,z)&&!obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)&&!peatones.some(l=>Math.hypot(l.root.position.x-x,l.root.position.z-z)<.51)
}
function frame(dt){
 scene.userData.arboles(pos,cadencia)
 scene.userData.placas?.(pos,yaw)
 actualizarMapa(pos)
 scene.userData.tiles?.()
 elapsed+=dt
 scene.userData.asador(elapsed,pos)
 motoJL.paso(dt)
 if(motoJL.activa){if(player.shade)player.shade.visible=false;yaw=motoJL.yaw;first=false;v.set(0,0,0);player.root.visible=false}
 else{
 const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b))
 const input=movimiento.set(joy.x+key('D','Right')-key('A','Left'),0,joy.y+key('S','Down')-key('W','Up')).clampLength(0,1)
 const intensidad=input.length()
 const correr=T.MathUtils.smoothstep(intensidad,.53,.93)
 const rapidez=ui?.rapido ? 5.6:keys.has('ShiftLeft')||keys.has('ShiftRight')?2.1:3.15+1.15*correr
 input.applyAxisAngle(ejeY,yaw).multiplyScalar(rapidez)
 v.lerp(input,1-Math.exp(-(intensidad?19:28)*dt))
 const x=pos.x,z=pos.z
 const pasos=Math.max(1,Math.ceil(v.length()*dt/.105))
 for(let i=0;i<pasos;i++){
  const nx=pos.x+v.x*dt/pasos,nz=pos.z+v.z*dt/pasos
  if(valid(nx,pos.z))pos.x=nx
  if(valid(pos.x,nz))pos.z=nz
 }
 pos.y=damp(pos.y,pos.x>-15&&pos.x<23&&Math.abs(pos.z-10.9)<.77?.05:altura(pos.x,pos.z),23,dt)
 const dist=Math.hypot(pos.x-x,pos.z-z)
 if(dist>dt*.05){
  const delta=Math.atan2(pos.x-x,pos.z-z)-player.root.rotation.y
  player.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-13*dt))
 }
 player.root.position.copy(pos);if(!first)player.step(dt,dist);if(player.shade)player.shade.visible=!first
 }
 opened=damp(opened,Math.abs(pos.z)<2.8&&Math.abs(pos.x)<2?1:0,6,dt)
 for(const {door,s,base} of doors)door.position.x=base+s*1.74*opened
 let near=false
 if(mesero){mesero.root.visible=pos.distanceTo(mesero.root.position)<12;mesero.shade.visible=mesero.root.visible
 if(mesero.root.visible){mesero.root.getObjectByName("Bandeja").visible=pos.distanceTo(mesero.root.position)<5;mesero.step(dt,0);if(pos.z<0&&pos.distanceTo(mesero.root.position)<3.3)mesero.servir()}}
 for(const [i,l] of locals.entries()){
  const p=l.root.position,d=p.distanceTo(pos)
  l.shade.visible=d<=45;if(d>45){l.root.visible=false;continue}
  l.root.visible=true;l.detalle(d)
  if(d<2.2&&pos.z>=0){near=true;l.root.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);l.step(dt,0)}
  else{
   const old=p.x
   if(p.x>6.7||p.x< -11)l.dir=-Math.sign(p.x)
   p.x+=l.dir*dt*(i?.88:1.09);l.root.rotation.y=l.dir*pi/2;l.step(dt,Math.abs(old-p.x))
  }
 }
 const inside=pos.z<0&&pos.z>-9&&pos.x>-2.18&&pos.x<7,entry=Math.abs(pos.x)<4.6&&pos.z>=0&&pos.z<4.6
 const cercaVidrio=!movil&&Math.hypot(pos.x-2.4,pos.z)<(cadencia<52?7:12)
 for(const panel of cristales)panel.o.material=cercaVidrio?panel.fisico:panel.ligero
 const agua=actualizarClima(dt,pos,inside,cadencia);audio(trafico.paso(dt,pos,agua,peatones,obstacles),inside,agua,intro.mezcla)
 const street=map(pos.x,pos.z,yaw,elapsed,motoJL.objetivo)
 const label=inside?'Salón de JL':entry?'Surtidora de Aves JL':street
 if($('place').textContent!==label)$('place').textContent=label
 $('note').hidden=elapsed>4||motoJL.activa
 const a=$('action')
 const mode=near?'near':inside?'inside':'street'
 if(a.dataset.mode!==mode){
  a.dataset.mode=mode
  a.hidden=mode==='street'
  if(near){a.textContent='Saludar';a.onclick=()=>{locals.find(l=>l.root.position.distanceTo(pos)<2.2)?.saludar();show('¡Quiubo, veci!',0,'Busca el letrero café de JL. La puerta de vidrio se abre cuando te acercas.')}}
  if(inside){a.textContent='Menú de JL';a.onclick=()=>show('Surtidora de Aves JL',0,'Combo asado · $45.000<br>Bandeja con pollo · $17.000<br>Arroz con pollo · $20.000<br>Alitas BBQ · $32.000')}
 }
 for(const obj of scene.userData.local)obj.visible=Math.abs(pos.x)<235&&Math.abs(pos.z)<165
 if(movil)for(const o of scene.userData.interior)o.visible=Math.hypot(pos.x-2.4,pos.z+3)<12
 scene.userData.sky.position.set(pos.x,30,pos.z)
 if(motoJL.activa){motoJL.camara(camera,eye,dt,ocupado);return}
 if(first){
  player.root.visible=false
  eye.set(pos.x,pos.y+1.59,pos.z);camera.position.copy(eye)
  camera.rotation.set(-pitch,yaw,0,'YXZ');return
 }
 // Acortar la cámara antes de atravesar las paredes.
 focus.set(pos.x,pos.y+1.34,pos.z)
 const ray=rayo.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 let length=inside?2.7:3.6+1.47*T.MathUtils.smoothstep(pos.z,3,8)
 for(let r=.12;r<length;r+=.06){
  const X=pos.x+r*ray.x,Z=pos.z+r*ray.z,Y=focus.y+r*ray.y
  if(Y<.13||ocupado(X,Z)||(Z<0&&Z>-9&&X>-2.3&&X<7.1&&Y>2.89)||(Math.abs(Z)<.18&&X>-14&&X<20.2&&(Math.abs(X)>1.64*opened||Y>2.82))){length=Math.max(.09,r-.15);break}
 }
 eye.lerp(ray.multiplyScalar(length).add(focus),1-Math.exp(-19*dt))
 if(eye.distanceTo(focus)>length+.03)eye.copy(ray)
 player.root.visible=eye.distanceTo(focus)>.96
 camera.position.copy(eye);camera.lookAt(focus)
}
async function init(){
 const files='costados esquina horno losa mesa vidrio atlas16'.split(' ')
 const loader=new T.TextureLoader()
 const progreso=$('estado25')

 const secundarios=['barra','bebidas','roja']
 for(const n of secundarios)tex[n]=basic(texture(2,2,c=>{c.fillStyle="#615a52";c.fillRect(0,0,2,2)}))
 const listas=[catalogo(tex,render).then(()=>registrarVistas(tex,render)),vegetacion(tex),cargarMapa(),superficies(tex,movil),cargarFachadas(tex),...files.map(async name=>{
 const map=await loader.loadAsync('./manzana/'+name+'.webp')
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;tex[name]=basic(map)
 })]
 const pausa=()=>new Promise(r=>requestAnimationFrame(r))
 const estado=t=>{progreso.textContent=t;performance.mark(t)}
 estado('Cargando la Calle 4…')
 const avance=await cargar(listas)
 estado('Preparando la calle y el restaurante…')
 await pausa()
 tex.maxAniso=Math.min(movil?4:16,render.capabilities.getMaxAnisotropy())
 build()
 await pausa()
 // Agrupar la carpintería estática para reducir las llamadas de dibujo.
 const boxes=scene.children.filter(o=>!o.isInstancedMesh&&o.material?.isMeshLambertMaterial&&!o.material.map&&o.geometry?.type==='BoxGeometry')
 for(const frente of [false,true]){
 const piezas=boxes.filter(o=>!!o.userData.frenteJL===frente)
 if(!piezas.length)continue
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),piezas.length)
 batch.userData.frenteJL=frente
 piezas.forEach((o,i)=>{
   o.updateMatrix()
   const {width,height,depth}=o.geometry.parameters
   batch.setMatrixAt(i,o.matrix.scale(new V(width,height,depth)))
   batch.setColorAt(i,o.material.color);scene.remove(o);o.geometry.dispose();o.material.dispose()
 })
 batch.castShadow=batch.receiveShadow=true;scene.add(batch)
 }
 if(movil){
  compactarBarrio(scene,tex)
  scene.userData.interior=scene.children.filter(o=>['Mesas','Sillas','Pollos al asador'].includes(o.name)||o.material?.map===tex.mesa.map||[tex.barra,tex.roja,tex.bebidas].includes(o.material))
 }
 hitos({scene,tex,block})
 const frenteJL=new T.Group()
 frenteJL.name='Fachada JL original'
 for(const o of [...scene.children])if(o.userData.frenteJL)frenteJL.add(o)
 scene.add(frenteJL)
 trafico=transito(scene,{},shadow)
 player={root:new T.Group(),step(){}}
 block(4.43,-7.12,1.21,1.56)
 function recibir(n,asset){
  if(n==='protagonista'){
   const anterior=player.root
 player=avatar(asset.protagonista,1.72,0x8f3229)
 locals=[avatar(asset.protagonista,1.63,0xf2bd3c),avatar(asset.protagonista,1.79,0x214963)]
 locals.forEach((l,i)=>{l.root.position.set(i?6:-6,0,i?2.59:2.16);l.dir=i?-1:1})

   const vecino=(x,z,giro,color)=>voces.invitar(avatar(asset.protagonista,1.7,color),x,z,giro)
   voces.registrar('barrio',vecino(-5.8,1.08,pi/2,0x9a4126),vecino(-4.5,1.08,-pi/2,0x335466))
   vecino(4.43,-6.09,pi,0x547337)
   peatones.push(...locals,...voces.visitantes)
   player.root.position.copy(pos);player.root.rotation.copy(anterior.rotation)
   player.root.visible=!first
   $('camera').disabled=false;$('camera').textContent=first?'Avatar':'Mis ojos'
  }
  if(n==='mesero'){
   mesero=avatar(asset.mesero,1.73,0x832318)
 mesero.root.position.set(4.43,0,-7.51)
 const tray=mesero.root.getObjectByName('Bandeja')
 const plato=new T.Mesh(new T.CylinderGeometry(.19,.152,.028,22),new T.MeshStandardMaterial({color:0xfffaf5}))
 tray.add(plato)
 for(const x of [-.09,0,.09]){
  const comida=new T.Mesh(new T.SphereGeometry(.055,10,7),new T.MeshStandardMaterial({color:x?0xe5ab52:0x9e4616}))
  comida.position.set(x,.05,0);tray.add(comida)
 }
 

  }
  if(asset.protagonista&&asset.mesero&&['protagonista','mesero'].includes(n)){
   voces.registrar("tienda",voces.visitantes[2],mesero)
   const base=asset.mesero.scene.getObjectByName('casual-walker')
   if(base?.isSkinnedMesh)for(const l of peatones)l.lod(base)
  }
  if(n==='moto'){
   motoJL.cargar(asset.moto,shadow)
   if(!new URLSearchParams(location.search).has('editor'))$('repartir').hidden=false
  }
  trafico.agregar(n,asset)
  performance.mark('listo-'+n)
  filtrar(asset[n].scene,render,movil)
 }
 actualizarClima=clima(scene,camera,tex,texture,$('clima'),render,movil)
 cristales=scene.getObjectsByProperty("name","Vidrio JL").map(o=>({o,fisico:o.material,ligero:new T.MeshStandardMaterial({transparent:true,opacity:.24,metalness:.58,roughness:.12,color:0xa4bec9,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})}))
 filtrar(scene,render,movil)
 reset()
 if(new URLSearchParams(location.search).get('vista')==='avenida'){
  pos.set(-5.8,-.103,12.25);yaw=-.56;pitch=.014;player.root.rotation.y=pi+yaw
  eye.set(-8.49,1.31,16.54)
 }
 const vista=new URLSearchParams(location.search).get('vista')
 const tomas=tex.catalogoJL?.vistas||[]
 const ir=t=>{
  if(!t||motoJL.activa)return
  release();v.set(0,0,0);pos.set(t.x,altura(t.x,t.z),t.z)
  // La cámara de Three mira hacia -Z y gira en sentido opuesto al azimut.
  yaw=(206.565051-t.azimut)*pi/180;pitch=t.id==='sv01'?-.23:-.11;first=true;$('camera').textContent='Avatar'
  player.root.rotation.y=pi+yaw
 }
 ui=interfaz({pos,moto:motoJL,camera,show,ir,tomas,repetir:intro.empezar})
 const toma=tomas.find(t=>t.id===vista)
 if(toma)ir(toma)
 if(vista==='barrio'){pos.set(12,-.103,-41);yaw=1.57;pitch=-.08;first=true}
 if(vista==='vecinos'){pos.set(-5.1,-.103,4.7);yaw=0;pitch=.09;first=true}
 if(!vista||vista==='esquina'){pos.set(-2.3,-.103,8.62);yaw=-.41;pitch=.045;player.root.rotation.y=pi+yaw;eye.set(-4.32,1.65,13.25)}
 senales(scene).catch(console.warn)
 editor(scene,camera,render,tex,release).catch(console.warn)
 if(vista==='vitrina'||vista==='asador'){
   const fuera=vista==='vitrina'
   pos.set(...(fuera?[-.56,-.103,6.28]:[3.91,0,-3.42]))
   yaw=fuera?-.46:-1.99;pitch=fuera?-.102:.115
   player.root.rotation.y=pi+yaw
   if(!first)$('camera').click()
 }
 paisaje(scene,camera,render).catch(()=>console.warn('Relieve local no disponible'))
 entorno(scene,render).catch(console.warn)
 window.addEventListener('pagehide',e=>{
  if(e.persisted)return
  voces.parar();render.setAnimationLoop(null)
  const usados=new Set()
  scene.traverse(o=>{
   for(const m of [o.material].flat())if(m){
    for(const t of Object.values(m))if(t?.isTexture)usados.add(t)
    usados.add(m)
   }
   if(o.geometry)usados.add(o.geometry)
  })
  usados.forEach(r=>r.dispose());render.dispose()
 })
 $('camera').disabled=true;$('camera').textContent=first?'Avatar':'Mis ojos'
 avance(95);estado('Abriendo el recorrido…')
 await pausa()
 frame(0)
 render.render(scene,camera)
 await pausa()
 let reparto=false
 const salir=$('repartir')
 salir.hidden=!motoJL.objetivo||new URLSearchParams(location.search).has('editor')
 salir.onclick=()=>{reparto=true;$('entrar').click()}
 const listo=entrada(avance,()=>{
  if(reparto){motoJL.iniciarReparto();return}
  if((!vista||vista==='esquina')&&!new URLSearchParams(location.search).has('editor')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)intro.empezar()
 });elapsed=0
 performance.mark('calle-lista')
 for(const n of secundarios)loader.load('./manzana/'+n+'.webp',t=>{
  t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(movil?4:16,render.capabilities.getMaxAnisotropy())
  const m=tex[n];m.map.dispose();m.map=t
 })
 requestAnimationFrame(()=>modelos(render,recibir).then(()=>{if(!player.root.parent){first=true;$('camera').textContent='Mis ojos'}}).catch(console.warn))
 cargarModelosTripo({scene,camera,render,pos,shadow,frenteJL,release}).catch(console.warn)
 await listo
 release()
 const clock=new T.Clock()
 const medir=medicion(render)
 let inicio=performance.now(),cuadros=0


 render.setAnimationLoop(()=>{
  const dt=Math.min(clock.getDelta(),.16)
  const ahora=performance.now();cuadros++
  medir(ahora,intro.activa||$("info").open||$("vozPanel").open)
  if(ahora-inicio>2000){
   const fps=Math.round(cuadros*1000/(ahora-inicio));inicio=ahora;cuadros=0
   if(!intro.activa&&!document.hidden&&!$('info').open&&!$('vozPanel').open){
    cadencia=fps;scene.userData.lento=fps<50;$('fps').textContent=fps+' FPS'
    const nueva=clamp(calidad+(fps<40?-.28:fps<55?-.13:fps>=59?.05:0),1,1.2)
    if(nueva!==calidad){calidad=nueva;resize()}
   }
  }
  if(!$("info").open&&!document.hidden&&!$("vozPanel").open){
   if(!ui.pausa&&!$('vozPanel').open)frame(dt)
   if(intro.activa)intro.paso(ahora)
   else{
    ui.paso(clock.elapsedTime)
    voces.paso(dt,pos)
   }
   sombrasActores()
   render.render(scene,camera)
  }
 })
}
init().catch(e=>{console.error(e);$('loading').innerHTML='No se pudo cargar la escena.<button onclick="location.reload()">Reintentar</button>'})

// Puntos de partida opcionales. Se puede seguir caminando desde cada vista.
const vistas=[
 [-.56,6.28,-.46,-.102,'Vitrina de JL'],[3.91,-3.42,-1.99,.115,'Asador'],
 [13.4,9.3,0,-.286,"Casas junto a JL"],[20,15,3.14,-.15,'Comercios de enfrente'],[-48,9.4,0,-.22,'Altacava y vecinos'],
 [-21,-24,3.14,.06,'Carrera 9'],[12,-41,1.57,.045,'Calle 3A'],[-22,49,0,.05,'Hacia JL'],[61,19,1.57,.045,'Calle 4'],
 [-7,6.5,1.41,-.14,'Cruce de la carrera 9'],
 [1,7.44,1.57,.05,'Avenida hacia el centro'],
 [1,7.44,-1.57,.05,'Avenida hacia arriba'],
 [-12.94,8.3,-.77,-.195,'Esquina de Kike’s'],
 [0,-2.01,-.19,.055,'Comedor desde la entrada'],
 [3.87,-3.46,-1.11,.205,'Horno y mostrador'],
 [.11,-5.93,-3.05,.125,'Desde el mural'],
 [-.91,9.24,-.092,.012,'Entrada']
]
let indice=0
$('vistas').onclick=()=>{
 const [x,z,giro,elevacion,nombre]=vistas[indice++%vistas.length]
 if(indice%vistas.length>=1&&indice%vistas.length<=5&&!first)$('camera').click()
 release();reset();pos.set(x,z>3?-.103:0,z);yaw=giro;pitch=elevacion
 player.root.rotation.y=pi+yaw
 eye.set(x+Math.sin(yaw)*3,pos.y+1.34+elevacion*3,z+Math.cos(yaw)*3)
 $('note').textContent=nombre+' · Desliza para mirar'
}

