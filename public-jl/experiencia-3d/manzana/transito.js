import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Agrupa en el espacio local de cada eje. Conserva el pivote y las texturas PBR.
function compactar(modelo,ruedas){
 const ejes=new Set(ruedas.map(r=>r.eje))
 const lotes=new Map(),borrar=[]
 modelo.traverse(o=>{
  if(!o.isMesh)return
  let raiz=o
  while(raiz!==modelo&&!ejes.has(raiz))raiz=raiz.parent
  const m=o.material,original=o.geometry
  const simple=!m.map&&!/light_rear|lamp_red|^red$/.test(m.name)
  if(/light_rear|lamp_red|^red$/.test(m.name)){
   m.emissive.setHex(0xb81521)
  }
  const id=raiz.id+':'+(simple?'fijo':/light_rear|lamp_red|^red$/.test(m.name)?'freno':m.uuid)
  if(!lotes.has(id))lotes.set(id,{raiz,partes:[],mat:simple?new T.MeshStandardMaterial({vertexColors:true,metalness:.24,roughness:.49}):m})
  const g=new T.BufferGeometry(),N=original.attributes.position.count
  for(const key of ['position','normal','uv','uv1','color']){
   const v=original.attributes[key]
   if(!v||simple&&(key.startsWith('uv')||key==='color'))continue
   const ar=new Float32Array(v.count*v.itemSize)
   for(let i=0;i<v.count;i++)for(let j=0;j<v.itemSize;j++)ar[i*v.itemSize+j]=v.getComponent(i,j)
   g.setAttribute(key,new T.BufferAttribute(ar,v.itemSize))
  }
  if(simple){
   const ar=new Float32Array(N*3)
   const tono=m.color.clone()
   if(m.emissive)tono.add(m.emissive.clone().multiplyScalar(m.emissiveIntensity))
   for(let i=0;i<N;i++)tono.toArray(ar,i*3)
   g.setAttribute('color',new T.BufferAttribute(ar,3))
  }
  if(original.index)g.setIndex(original.index)
  if(!g.attributes.normal)g.computeVertexNormals()
  g.applyMatrix4(new T.Matrix4().copy(raiz.matrixWorld).invert().multiply(o.matrixWorld))
  lotes.get(id).partes.push(g.index?g.toNonIndexed():g)
  borrar.push(o)
 })
 for(const {raiz,partes,mat} of lotes.values()){
  const unidades=partes.length===1?partes:[mergeGeometries(partes)].filter(Boolean)
  for(const geo of unidades.length?unidades:partes){
   const m=new T.Mesh(geo,mat);m.castShadow=false;raiz.add(m)
  }
 }
 for(const o of borrar){o.removeFromParent();o.geometry.dispose()}
}
import {taller} from './hero.js?v=14'
const pi=Math.PI
const archivo={Buseta:'buseta_jl',Taxi:'taxi_amarillo',Moto:'moto',Reparto:'camion_estacas',Plata:'auto'}
export function vehiculo(tipo,assets,shadow){
 const g=new T.Group(),modelo=assets[archivo[tipo]].scene
 const moto=tipo==='Moto',ruedas=[],frenos=[]
 g.name=tipo;g.add(modelo);modelo.userData.carroceria=true
 modelo.rotation.y=pi/2;modelo.updateMatrixWorld(true)
 const punto=new T.Vector3()
 modelo.traverse(o=>{
  if(/^wheel_[FR][LR]?$/.test(o.name)){
   o.getWorldPosition(punto)
   ruedas.push({eje:o,radio:Math.abs(punto.y),signo:/[FR]R$/.test(o.name)?-1:1})
  }
  if(!o.isMesh)return
  let m=o.material,n=m.name
  if(/^(paint|sport-motorcycle_body)/.test(n)){
   if(!m.isMeshPhysicalMaterial){const p=new T.MeshPhysicalMaterial();T.MeshStandardMaterial.prototype.copy.call(p,m);m=o.material=p}
   m.clearcoat=1;m.clearcoatRoughness=.19;m.metalness=0;m.roughness=.29
  }
  if(m.transmission)m.transmission=0
  if(n==='glass'||n==='tint'){
   m.color.setHex(0x233843);m.metalness=.62;m.roughness=.13;m.transparent=false;m.opacity=1
  }
  if(/^(light_front|lamp$|lamp_housing|backlight$)/.test(n)&&m.emissive){
   m.emissive.setHex(0xffebbe);m.emissiveIntensity=1.28
  }
  if(/^light_rear|^lamp_red|^red$/.test(n)&&m.emissive)frenos.push(m)
  o.castShadow=false
 })
 compactar(modelo,ruedas)
 // Todas las ruedas comparten un solo buffer. Cada eje se mantiene en su pivote.
 const partes=[],ejes=[]
 modelo.updateMatrixWorld(true)
 for(const {eje,signo} of ruedas){
  for(const m of [...eje.children])if(m.isMesh&&m.material.vertexColors){
   const g=m.geometry.clone(),a=g.attributes.position
   const mx=modelo.matrixWorld.clone().invert().multiply(m.matrixWorld)
   g.applyMatrix4(mx)
   const centro=new T.Vector3().setFromMatrixPosition(mx)
   const ejeX=new T.Vector3(signo,0,0).transformDirection(mx)
   const piv=new Float32Array(3*a.count),ax=new Float32Array(3*a.count)
   for(let i=0;i<a.count;i++){centro.toArray(piv,i*3);ejeX.toArray(ax,i*3)}
   g.setAttribute('pivote',new T.BufferAttribute(piv,3))
   g.setAttribute('ejeX',new T.BufferAttribute(ax,3))
   partes.push(g);ejes.push(m)
  }
 }
 const giro={value:0}
 if(partes.length){
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  mat.onBeforeCompile=s=>{
   s.uniforms.giro=giro
   s.vertexShader=`attribute vec3 pivote,ejeX; uniform float giro;
   vec3 rotar(vec3 v){return v*cos(giro)+cross(ejeX,v)*sin(giro)+ejeX*dot(ejeX,v)*(1.-cos(giro));}
   `+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=pivote+rotar(position-pivote);').replace('#include <beginnormal_vertex>','vec3 objectNormal=rotar(normal);')
  }
  modelo.add(new T.Mesh(mergeGeometries(partes),mat))
  ejes.forEach(m=>m.removeFromParent())
 }

 if(tipo==='Reparto'){
  const {pieza,unir}=taller(modelo)
  for(const s of [-1,1]){
   for(const z of [-2.49,-1.76,-1])pieza(new T.BoxGeometry(.05,.87,.05),0x39383b,.886*s,1.56,z)
   for(const y of [1.49,1.7,1.91])pieza(new T.BoxGeometry(.043,.155,1.6),0x85462b,.85*s,y,-1.75)
  }
  for(const y of [1.49,1.7,1.91])pieza(new T.BoxGeometry(1.72,.155,.043),0x85462b,0,y,-2.48)
  unir()
 }
 if(tipo==='Buseta'){
  modelo.traverse(o=>{if(o.material)o.material.side=T.DoubleSide})
  const c=document.createElement('canvas');c.width=512;c.height=96
  const t=c.getContext('2d');t.fillStyle='#251c21';t.fillRect(0,0,512,96)
  t.fillStyle='#ffd16d';t.font='900 50px Arial';t.textAlign='center';t.fillText('BOYACÁ · CENTRO',256,67,490)
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const letrero=new T.Mesh(new T.PlaneGeometry(1.77,.32),new T.MeshBasicMaterial({map,toneMapped:false}))
  letrero.position.set(2.79,2.21,0);letrero.rotation.y=pi/2;letrero.userData.carroceria=true;g.add(letrero)
 }
 if(moto)motociclista(g)
 const freno={color:{setHex(v){for(const m of frenos)m.emissive.setHex(v)}}}
 const mancha=new T.Mesh(new T.PlaneGeometry(moto?2.4:4.4,moto?.9:2.9),new T.MeshBasicMaterial({map:shadow.map,color:0xfff4cc,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 mancha.rotation.x=-pi/2;mancha.position.set(moto?1.71:3.49,.017,0);g.add(mancha)
 const shade=new T.Mesh(new T.PlaneGeometry(moto?3.1:7.8,moto?1.55:3.96),shadow)
 shade.rotation.x=-pi/2;shade.position.y=.012;g.add(shade)
 return {g,ruedas,freno,mancha,giro}
}
// Conductor con casco. Malla estática montada sobre la moto.
function motociclista(g){
 const {pieza,unir}=taller(g),negro=0x1d2023
 const oval=(w,h,d,...args)=>pieza(new T.SphereGeometry(1,14,10).scale(w,h,d),...args)
 function barra(a,b,r,c){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
  const geo=new T.CylinderGeometry(r,r,v.length(),8)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()))
  pieza(geo,c,...p.addScaledVector(v,.5).toArray())
 }
  oval(.202,.314,.235,0xb82632,-.053,1.14,0,0,0,-.32)
  oval(.158,.259,.208,0x222831,-.242,1.191,0,0,0,-.29)
  oval(.165,.19,.164,0x1e222a,.083,1.55,0)
  oval(.108,.083,.156,0x495e71,.173,1.562,0)
  oval(.105,.05,.126,negro,.156,1.447,0)
  for(const s of [-1,1]){
   barra([0,1.31,.184*s],[.16,1.008,.25*s],.065,0xb13625)
   barra([.16,1.008,.25*s],[.48,1.002,.24*s],.054,negro)
   barra([-.19,.87,.13*s],[.22,.69,.22*s],.096,0x233247)
   barra([.22,.69,.22*s],[.024,.35,.22*s],.07,0x233247)
   oval(.137,.06,.068,negro,.085,.32,.22*s)
  }
 unir()
}
export function transito(scene,assets,shadow){
 let parqueado
 const coches=[],creados=new Set()
 const rutas=[['Buseta',-47,15.9,5.4],['Taxi',28,7,-5.3],['Moto',-19,16.2,7],['Reparto',-46,20.3,4.5]]
 function agregar(n,assets){
   if(creados.has(n))return
   if(n==='auto'){
    // El estacionado comparte las geometrías ya compactadas.
    const coche=vehiculo('Plata',assets,shadow)
    coche.g.position.set(56,-.103,7);coche.g.rotation.y=pi;scene.add(coche.g)
    coches.push({...coche,v:-6.4,vel:-6.4,z:7,r:2.45,w:.93})
    parqueado={g:coche.g.clone()}
    parqueado.g.traverse(o=>{
     if(o.material?.isMeshLambertMaterial&&o.geometry.attributes.pivote)o.material=new T.MeshLambertMaterial({vertexColors:true})
     if(o.material?.emissive)o.material=o.material.clone()
    })
    parqueado.g.position.set(6,-.103,4.1);parqueado.g.rotation.y=pi;scene.add(parqueado.g)
    parqueado.g.children[1].visible=false;creados.add(n);return
   }
   const ruta=rutas.find(([tipo])=>archivo[tipo]===n)
   if(!ruta)return
   const [tipo,x,z,v]=ruta
   const {g,ruedas,freno,mancha,giro}=vehiculo(tipo,assets,shadow)
   creados.add(n)
  scene.add(g);g.position.set(x,-.103,z);g.rotation.y=v<0?pi:0
  coches.push({g,ruedas,freno,mancha,giro,v,vel:v,z,r:tipo==='Moto'?1.1:tipo==='Buseta'?3.12:2.68,w:tipo==='Moto'?.34:tipo==='Buseta'?1.09:.95})
 }
 return {agregar,
  libre(x,z){return !coches.some(({g,r,w})=>Math.abs(g.position.x-x)<r+.26&&Math.abs(g.position.z-z)<w+.26)},
  paso(dt,pos,agua=0,personas=[],obstaculos=[]){
   if(parqueado)parqueado.g.visible=pos.distanceTo(parqueado.g.position)<70
   let intensidad=0
   for(const c of coches){
    const p=c.g.position,s=Math.sign(c.v)
    let hueco=100
    function detectar(q,r,w){
     const dx=(q.x-p.x)*s
     if(dx>0&&Math.abs(p.z-q.z)<c.w+w)hueco=Math.min(hueco,dx-c.r-r)
    }
    detectar(pos,.8,.94)
    for(const a of personas)detectar(a.root.position,.9,.71)
    for(const otro of coches)if(otro!==c)detectar(otro.g.position,otro.r+1,otro.w+.16)
    if(parqueado)detectar(parqueado.g.position,2.6,1)
    for(const [x0,x1,z0,z1] of obstaculos){
     if(p.z+c.w<z0||p.z-c.w>z1)continue
     const distancia=s*((s>0?x0:x1)-p.x)
     if(distancia>0)hueco=Math.min(hueco,distancia-c.r-.45)
    }
    const limite=Math.min(Math.sqrt(7*Math.max(0,hueco)),Math.max(0,hueco*1.9))
    c.mancha.visible=agua>.06;c.mancha.material.opacity=.035+.53*agua
    c.freno.color.setHex(limite<Math.abs(c.v)?0xff3830:0xb81521)
    c.vel=s*Math.min(limite,Math.abs(c.v)*(1-.24*agua),Math.abs(c.vel)+dt*3)
    const anterior=p.x
    p.x+=dt*c.vel
    const avance=Math.abs(p.x-anterior) // antes de reciclar el vehículo
    if(s*p.x>89)p.x=-s*89
    p.z=c.z+(p.x< -20?(p.x+20)*(s>0?.019:-.008):0)
    const d=pos.distanceTo(p)
    c.g.visible=d<81
    c.g.scale.setScalar(T.MathUtils.smoothstep(90-Math.abs(p.x),0,6))
    if(c.ruedas.length)c.giro.value=(c.giro.value+avance/c.ruedas[0].radio)%(2*pi)
    for(const {eje,signo,radio} of c.ruedas)eje.rotateX(signo*avance*Math.hypot(1,p.x< -20?(s>0?.019:.008):0)/radio)
    intensidad+=1/(1+d*d*.043)
   }
   return intensidad
  }
 }
}
export function sonido(boton,voces){
 let ctx,master,engine,aguaGain,enabled=false
 boton.onclick=async()=>{
  try{
  if(!ctx){
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   const fuente=ctx.createBufferSource(),f=ctx.createBiquadFilter()
   fuente.buffer=noise;fuente.loop=true;f.frequency.value=650;fuente.connect(f).connect(master);fuente.start()
   aguaGain=ctx.createGain();aguaGain.gain.value=0
   const filtro=ctx.createBiquadFilter();filtro.type='lowpass';filtro.frequency.value=5100
   fuente.connect(filtro).connect(aguaGain).connect(ctx.destination)
   engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=66;engine.connect(master);engine.start()
  }
   enabled=!enabled;await ctx.resume();boton.setAttribute('aria-pressed',enabled)
  voces.activar(ctx,enabled)
  boton.textContent=enabled?'Silenciar':'Sonido'
  if(!enabled)for(const g of [master,aguaGain])g.gain.setTargetAtTime(0,ctx.currentTime,.04)
  }catch{enabled=false;boton.setAttribute('aria-pressed','false');boton.title='Toca para reintentar el sonido'}
 }
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()})
 const mezcla=(fuerza,interior,agua=0,nivel=1)=>{
  if(!enabled)return
  aguaGain.gain.setTargetAtTime(nivel*agua*(interior?.016:.089),ctx.currentTime,.25)
  master.gain.setTargetAtTime(nivel*(.015+.081*fuerza)*(interior?.21:1),ctx.currentTime,.18)
  engine.frequency.setTargetAtTime(53+36*fuerza,ctx.currentTime,.18)
 }
 mezcla.contexto=()=>ctx;mezcla.activo=()=>enabled;return mezcla
}
