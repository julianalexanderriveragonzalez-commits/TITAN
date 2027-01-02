import * as T from 'three'
import {vehiculo} from './transito.js?v=14'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const $=id=>document.getElementById(id)
const salida=[-4.7,-.103,9.05],destinos=[[-48,9.05,'Calle 4'],[-21,-24,'Carrera 9'],[12,-41,'Calle 3A']]
function rotulo(){
 const c=document.createElement('canvas');c.width=512;c.height=384
 const t=c.getContext('2d')
 t.fillStyle='#941123';t.fillRect(0,0,512,384)
 t.fillStyle='#f5dbc3'
 for(const y of [8,357])for(const x of [14,336])t.fillRect(x,y,162,16)
 function disco(x,y,r,color){
  t.fillStyle=color;t.beginPath();t.arc(x,y,r,0,Math.PI*2);t.fill()
 }
 const oro='#ffc348'
 for(const x of [223,255,287])disco(x,x===255?27:38,19,oro)
 disco(254,91,49,oro);disco(274,80,7,'#941123')
 t.fillStyle=oro;t.beginPath();t.moveTo(298,80);t.lineTo(329,93);t.lineTo(298,99);t.fill()
 t.textAlign='center';t.font='900 74px Arial';t.fillText('SURTIDORA',256,214,476)
 t.font='900 77px Arial';t.fillText('DE AVES JL',256,291,476)
 t.fillStyle='#fff4dd';t.font='bold 38px Arial';t.fillText('DOMICILIOS',256,338)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map,toneMapped:false})
}
export function domicilios(scene,pos,keys,joy,valid,soltar){
 let moto,piloto,angulo=Math.PI,vel=0,viaje=false,alto=false,gas=false,freno=false,audio
 let saldo=0,pedido=0,regreso=false,ultimo='',aviso='',hasta=0
 const objetivo=()=>regreso?[salida[0],salida[2],'Recoger en JL']:destinos[pedido]
 const marca=new T.Mesh(new T.RingGeometry(1.65,1.86,36),new T.MeshBasicMaterial({color:0xffc247,side:T.DoubleSide}))
 marca.rotation.x=-Math.PI/2;marca.visible=false;scene.add(marca)
 function mensaje(s){aviso=s;hasta=performance.now()+2300}
 function limpiar(){gas=freno=false;soltar()}
 function modo(on){
  limpiar();viaje=on;vel=0;alto=false
  document.body.classList.toggle('conduce',on)
  if(piloto)piloto.visible=on
  $('montar').textContent=on?'Bajarse':'Subirse'
  $('camera').textContent=on?'Aérea':'Mis ojos'
  $('vistas').disabled=on
 }
 function reset(){
  modo(false);angulo=Math.PI
  if(moto){moto.g.position.set(...salida);moto.g.rotation.set(0,angulo,0,'YXZ')}
 }
 function cargar(asset,shadow){
  const copia=asset.scene.clone(true)
  copia.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.geometry=o.geometry.clone()}})
  moto=vehiculo('Moto',{moto:{scene:copia}},shadow)
  const g=moto.g
  piloto=g.children[1];moto.mancha.visible=false
  const caja=new T.Mesh(new RoundedBoxGeometry(.58,.54,.72,2,.044),new T.MeshStandardMaterial({color:0xb61d1d,roughness:.56}))
  caja.position.set(-.755,1.16,0);g.add(caja)
  const tapa=new T.Mesh(new RoundedBoxGeometry(.62,.075,.75,1,.02),new T.MeshStandardMaterial({color:0x291c17}))
  tapa.position.set(0,.27,0);caja.add(tapa)
  const etiqueta=rotulo()
  for(const s of [-1,0,1]){
   const m=new T.Mesh(new T.PlaneGeometry(s?.55:.68,.47),etiqueta)
   m.rotation.y=s===0?-Math.PI/2:s<0?Math.PI:0
   m.position.set(s?0:-.293,-.01,s*.362);caja.add(m)
  }
  g.name='Surtidora de Aves JL · Domicilios';scene.add(g);reset()
 }
 function iniciarReparto(){
  if(!moto||viaje)return
  // Elige un espacio libre antes de llegar al frente de JL.
  for(const x of [10,8,6,4]){
   if([-1,0,1].every(d=>valid(x+d,salida[2]))){
    moto.g.position.x=x
    break
   }
  }
  pos.copy(moto.g.position);modo(true)
  mensaje('Calle 4 · Sigue el pin dorado')
 }
 function tocar(){
  if(!moto)return
  if(!viaje){
   if(pos.distanceTo(moto.g.position)>3.3)return
   pos.copy(moto.g.position);modo(true);mensaje('Gira con el círculo izquierdo')
  }else{
   if(Math.abs(vel)>.65)return mensaje('Frena para bajarte')
   for(const a of [1,-1,2,-2]){
    const x=pos.x+Math.sin(angulo)*a,z=pos.z+Math.cos(angulo)*a
    if(valid(x,z)){pos.x=x;pos.z=z;moto.g.rotation.x=0;modo(false);return}
   }
   mensaje('Busca espacio para bajarte')
  }
 }
 $('montar').onclick=tocar
 for(const id of ['gas','freno']){
  const b=$(id),set=v=>{if(id==='gas')gas=v;else freno=v}
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(true)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>set(false)
 }
 function pito(){
  if(!viaje)return
  audio??=new AudioContext();audio.resume()
  const t=audio.currentTime,g=audio.createGain()
  g.gain.setValueAtTime(.075,t);g.gain.exponentialRampToValueAtTime(.001,t+.34);g.connect(audio.destination)
  for(const f of [365,455]){
   const o=audio.createOscillator();o.type='triangle';o.frequency.value=f;o.connect(g);o.start(t);o.stop(t+.36)
  }
 }
 $('pito').onclick=pito
 addEventListener('keydown',e=>{if(!e.repeat&&!$('info').open){if(e.code==='KeyE')tocar();if(e.code==='KeyH')pito()}})
 addEventListener('blur',limpiar)
 document.addEventListener('visibilitychange',limpiar)
 function paso(dt){
  if(!moto)return
  const p=moto.g.position
  $('montar').hidden=!viaje&&pos.distanceTo(p)>3.3
  if(!viaje){moto.g.visible=pos.distanceTo(p)<62;marca.visible=false;return}
  const iz=keys.has('KeyA')||keys.has('ArrowLeft'),de=keys.has('KeyD')||keys.has('ArrowRight')
  const giro=T.MathUtils.clamp(joy.x+Number(de)-Number(iz),-1,1)
  const acel=gas||keys.has('KeyW')||keys.has('ArrowUp'),stop=freno||keys.has('KeyS')||keys.has('ArrowDown')
  vel=T.MathUtils.clamp(vel+dt*(stop?-12:acel?5.6:-2.6),0,18)
  angulo-=giro*dt*(1.9-.05*vel)
  const dx=Math.cos(angulo),dz=-Math.sin(angulo),n=Math.max(1,Math.ceil(vel*dt/.16))
  for(let i=0;i<n;i++){
   const d=vel*dt/n,x=pos.x+dx*d,z=pos.z+dz*d
   if(!valid(x+dx*.82,z+dz*.82)||!valid(x,z)||z<.5&&x>-2.4&&x<7.2){vel=0;break}
   pos.x=x;pos.z=z;moto.giro.value=(moto.giro.value+d/.31)%(2*Math.PI)
  }
  p.copy(pos)
  moto.g.rotation.set(T.MathUtils.damp(moto.g.rotation.x,giro*Math.min(vel*.045,.43),7,dt),angulo,0,'YXZ')
  moto.freno.color.setHex(stop?0xff3625:0x991820)
  const [x,z,nombre]=objetivo(),d=Math.hypot(pos.x-x,pos.z-z)
  marca.visible=d<70;marca.position.set(x,.07,z)
  if(d<3.4&&vel<.65){
   if(regreso){pedido=(pedido+1)%destinos.length;mensaje('Pedido recogido')}
   else{saldo+=5500;$('saldo').textContent='$'+saldo.toLocaleString('es-CO');mensaje('¡Entregado! +$5.500')}
   regreso=!regreso
  }
  const texto=performance.now()<hasta?aviso:d<3.4?'Frena aquí':nombre+' · '+Math.round(d)+' m'
  if(texto!==ultimo)$('objetivo').textContent=ultimo=texto
  const km=String(Math.round(vel*3.6))
  if($('km').textContent!==km)$('km').textContent=km
 }
 function camara(camera,eye,dt,ocupado){
  const x=Math.cos(angulo),z=-Math.sin(angulo)
  let r=alto?0:4.15+vel*.038
  for(let i=.4;i<r;i+=.24)if(ocupado(pos.x-i*x,pos.z-i*z)){r=i-.28;break}
  const lateral=alto?0:Math.min(.45,r*.13)
  const libre=!ocupado(pos.x-r*x+z*lateral,pos.z-r*z-x*lateral)
  eye.set(pos.x-r*x+(libre?z*lateral:0),pos.y+(alto?32:2.28),pos.z-r*z-(libre?x*lateral:0))
  const encuadre=alto?0:Math.max(0,1-Math.abs(pos.x-8)/12)*Math.max(0,1-Math.abs(pos.z-9)/6)*Math.max(0,-x)
  camera.position.copy(eye);camera.lookAt(pos.x+x*(alto?.15:2.2),pos.y+1.29,pos.z+z*(alto?.15:2.2)-encuadre*1.25)
 }
 return {cargar,iniciarReparto,reset,paso,camara,limpiar,get activa(){return viaje},
  get yaw(){return angulo-Math.PI/2},get objetivo(){return viaje?objetivo():moto?[moto.g.position.x,moto.g.position.z]:null},
  vista(){alto=!alto;$('camera').textContent=alto?'Moto':'Aérea'}}
}
