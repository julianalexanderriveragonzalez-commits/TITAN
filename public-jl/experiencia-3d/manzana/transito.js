import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import * as T from 'three'
import {taller} from './hero.js?v=13'
const pi=Math.PI, radio=.245+.071
function vehiculo(tipo,texture,shadow){
 const g=new T.Group(),{pieza,unir}=taller(g)
 g.name=tipo
 const moto=tipo==='Moto',taxi=tipo==='Taxi'||tipo==='Plata',pintura=tipo==='Plata'?0xbac1cd:taxi?0xffc213:0xf7f4e7,negro=0x202124,vidrio=0x273943
 const caja=(w,h,d,...args)=>pieza(new T.BoxGeometry(w,h,d),...args)
 const oval=(w,h,d,...args)=>pieza(new T.SphereGeometry(1,14,10).scale(w,h,d),...args)
 function barra(a,b,r,c){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p)
  const geo=new T.CylinderGeometry(r,r,v.length(),8)
  geo.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()))
  pieza(geo,c,...p.addScaledVector(v,.5).toArray())
 }
 function perfil(pts,fondo,color){
  const shape=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)))
  pieza(new T.ExtrudeGeometry(shape,{depth:fondo,bevelSize:.044,bevelThickness:.046,bevelSegments:3}),color,0,0,-fondo/2)
 }
 // Perfiles longitudinales con secciones redondeadas, eje +X hacia delante.
 function carroceria(filas,color){
  const puntos=[],indices=[],n=24
  filas.forEach(([x,base,techo,ancho],i)=>{
   for(let j=0;j<n;j++){
    const a=2*pi*j/n,curva=q=>Math.sign(q)*Math.pow(Math.abs(q),.52)
    const h=(1+curva(Math.cos(a)))/2
    puntos.push(x,base+h*(techo-base),ancho*curva(Math.sin(a))*(1-.04*h))
    const k=i*n+j,l=i*n+(j+1)%n
    if(i)indices.push(k-n,l-n,l,k-n,l,k)
   }
  })
  const f=(filas.length-1)*n
  for(let j=1;j<n-1;j++)indices.push(0,j+1,j,f,f+j,f+j+1)
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(puntos,3));geo.setIndex(indices);geo.computeVertexNormals()
  pieza(geo,color,0,0,0)
 }
 const cristal=new T.MeshStandardMaterial({color:0x374957,roughness:.12,metalness:.66,side:T.DoubleSide})
 const faro=new T.MeshBasicMaterial({color:0xfff8e4,toneMapped:false})
 const freno=new T.MeshBasicMaterial({color:0xbd1923,toneMapped:false})
 function luz(x,y,z,w,h,d,m,rot=0){
  const o=new T.Mesh(new T.SphereGeometry(1,12,6),m)
  o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.y=rot;g.add(o)
 }
 function panel(a,b,c,d){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3))
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals()
  g.add(new T.Mesh(geo,cristal))
 }
 if(!moto){
  carroceria([[-2.02,.42,.69,.54],[-1.98,.27,.87,.73],[-1.8,.23,.96,.855],[-1.36,.21,.97,.884],[-.84,.21,.945,.861],[.64,.21,.923,.86],[1.16,.21,.897,.881],[1.61,.21,.838,.856],[1.93,.254,.76,.738],[2.024,.326,.69,.516]],pintura)
  const top=taxi?1.45:1.91
  if(taxi){
   carroceria([[-1.89,.75,.98,.764],[-1.53,.78,1.31,.77],[-1.22,.78,1.445,.75],[-.86,.8,1.483,.742],[-.19,.8,1.486,.752],[.32,.8,1.424,.74],[1.19,.81,.911,.78]],vidrio)
   oval(.904,.061,.713,pintura,-.478,1.451,0)
   barra([-1.42,1.43,-.68],[-1.42,1.43,.68],.044,pintura)
   panel([-1.93,.95,-.68],[-1.93,.95,.68],[-1.39,1.4,.61],[-1.39,1.4,-.61])
   if(tipo==='Taxi'){
   caja(.415,.142,.37,0xffd049,-.34,1.573,0)
   const placa=texture(256,90,c=>{c.fillStyle='#ffd44a';c.fillRect(0,0,256,90);c.fillStyle='#191713';c.textAlign='center';c.font='900 83px sans-serif';c.fillText('TAXI',128,76)})
   for(const s of [-1,1]){
    const aviso=new T.Mesh(new T.PlaneGeometry(.39,.14),new T.MeshBasicMaterial({map:placa}))
    aviso.position.set(-.34,1.575,.189*s);aviso.rotation.y=s<0?pi:0;g.add(aviso)
   }
   }
  }else{
   perfil([[-2.22,.69],[.17,.69],[.17,2.12],[-2.22,2.12]],1.68,0xeeeef0)
   perfil([[.12,.85],[1.22,.85],[.58,1.85],[.13,1.88]],1.41,vidrio)
   oval(.37,.074,.775,pintura,.345,1.889,0)
   caja(.04,1.42,.02,negro,-2.27,1.39,0)
   caja(.54,.56,1.65,pintura,-1.98,.5,0)
   for(const s of [-1,1]){
    for(const y of [1.1,1.79])caja(.06,.044,.18,negro,-2.274,y,s*.778)
    for(const y of [.99,1.13,1.27])caja(2.29,.016,.02,0xc8ced2,-1,y,.884*s)
    caja(2.32,.064,.03,0xbc2735,-1,.832,.884*s)
   }
  }
  const X=taxi?.31:.56
  panel([1.244,.888,-.738],[1.244,.888,.738],[X,top,.638],[X,top,-.638])
  caja(.048,.235,.956,negro,2.022,.476,0)
  for(let j=-2;j<=2;j++)caja(.018,.013,.93,0x61676b,2.05,.482+j*.04,0)
  oval(.048,.034,.761,negro,1.963,.304,0)
  oval(.035,.057,.085,0xbec5ce,2.025,.669,0)
  for(const s of [-1,1]){
   barra([1.219,.88,.752*s],[X,top,.652*s],.047,pintura)
   const pilar=taxi?-.41:.18
   panel([pilar,.932,.806*s],[1.156,.893,.776*s],[X,top-.038,.698*s],[pilar,top-.022,.731*s])
   barra([pilar,.91,.801*s],[pilar,top,.734*s],.045,negro)
   if(taxi){
    panel([-1.645,.979,.791*s],[-.46,.94,.804*s],[-.46,1.438,.73*s],[-1.225,1.39,.705*s])
    barra([-1.79,.904,.755*s],[-1.234,1.41,.691*s],.088,pintura)
    barra([-1.22,1.414,.71*s],[.29,1.443,.686*s],.031,pintura)
    barra([-1.72,.948,.78*s],[1.159,.888,.79*s],.018,0xa1a6ac)
    caja(.012,.55,.017,0x795221,-.42,.595,.856*s)
    caja(.406,.03,.02,negro,-.9,.506,.865*s)
   }
   for(const x of taxi?[-1.13,-.19]:[.44])oval(.104,.021,.018,0x434549,x,.798,.851*s)
   barra([.77,.94,.74*s],[.78,1,.936*s],.029,negro)
   oval(.115,.064,.104,negro,.782,1.02,.945*s)
   oval(.109,.049,.1,pintura,.79,1.051,.945*s)
   oval(.058,.091,.259,negro,1.922,.663,.612*s,.0,-s*.49)
   luz(1.958,.693,.612*s,.04,.026,.225,faro,-s*.49)
   luz(1.935,.633,.657*s,.043,.033,.087,faro,-s*.49)
   luz(taxi?-1.954:-2.247,.698,.641*s,.062,.052,.218,freno,taxi?s*.5:0)
   caja(3.64,.073,.06,negro,-.01,.257,.846*s)
   for(const x of [-1.26,1.23])pieza(new T.TorusGeometry(.347,.026,6,24,pi),negro,x,.31,s*.869)
  }
  for(const x of [2.068,taxi?-2.038:-2.29])caja(.026,.139,.338,0xffbe2d,x,.438,0)
 }else{
  oval(.34,.165,.198,0xaf1826,.175,.715,0)
  oval(.45,.085,.172,negro,-.279,.765,0)
  oval(.21,.197,.148,0x41434a,.048,.43,0)
  for(let j=0;j<5;j++)caja(.262,.02,.327,0x747579,.076,.38+j*.038,0)
  barra([-.51,.78,0],[-.83,.902,0],.079,0x951426)
  luz(-.823,.899,0,.04,.028,.102,freno)
  oval(.109,.134,.147,negro,.572,.866,0)
  luz(.664,.879,0,.031,.04,.114,faro)
  oval(.069,.15,.136,vidrio,.516,1.015,0,0,0,.33)
  pieza(new T.TorusGeometry(.37,.046,6,20,2.28),0xaf1826,.69,.31,0,0,0,.45)
  barra([-.69,.34,.166],[.066,.263,.166],.059,0x606570)
  barra([-.69,.34,.166],[-.4,.311,.166],.082,negro)
  oval(.202,.314,.235,0xb82632,-.053,1.14,0,0,0,-.32)
  oval(.158,.259,.208,0x222831,-.242,1.191,0,0,0,-.29)
  oval(.165,.19,.164,0x1e222a,.083,1.55,0)
  oval(.108,.083,.156,0x495e71,.173,1.562,0)
  oval(.105,.05,.126,negro,.156,1.447,0)
  for(const s of [-1,1]){
   barra([.69,.31,.084*s],[.43,.98,.084*s],.029,0xbabdc3)
   barra([-.69,.31,.08*s],[.13,.42,.08*s],.037,negro)
   barra([.46,1,.24*s],[.505,1.19,.33*s],.012,negro)
   oval(.051,.042,.076,negro,.51,1.196,.329*s)
   barra([0,1.31,.184*s],[.16,1.008,.25*s],.065,0xb13625)
   barra([.16,1.008,.25*s],[.48,1.002,.24*s],.054,negro)
   barra([-.19,.87,.13*s],[.22,.69,.22*s],.096,0x233247)
   barra([.22,.69,.22*s],[.024,.35,.22*s],.07,0x233247)
   oval(.137,.06,.068,negro,.085,.32,.22*s)
  }
 }
 // Combinar las ópticas y ventanas fijas por material.
 for(const m of [cristal,faro,freno]){
  const partes=g.children.filter(o=>o.material===m)
  if(partes.length<2)continue
  const merged=mergeGeometries(partes.map(o=>{
   o.updateMatrix();g.remove(o)
   return o.geometry.applyMatrix4(o.matrix)
  }))
  g.add(new T.Mesh(merged,m))
  partes.forEach(o=>o.geometry.dispose())
 }
 const chasis=unir()
 chasis.material.metalness=.32;chasis.material.roughness=.275
 const mancha=new T.Mesh(new T.PlaneGeometry(moto?2.4:4.4,moto?.9:2.9),new T.MeshBasicMaterial({map:shadow.map,color:0xfff4cc,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 mancha.rotation.x=-pi/2;mancha.position.set(moto?1.71:3.49,.017,0);g.add(mancha)
 const ruedas=[]
 for(const x of moto?[-.69,.69]:[-1.26,1.23]){
  const eje=new T.Group();eje.name="Eje";eje.position.set(x,radio,0);g.add(eje)
  const {pieza:p,unir:join}=taller(eje)
  for(const s of moto?[0]:[-1,1]){
   p(new T.TorusGeometry(.245,.071,8,24),0x101012,0,0,s*.865)
   p(new T.CylinderGeometry(.195,.195,.09,18),0x292c32,0,0,s*.865,pi/2)
   for(let j=0;j<5;j++)p(new T.BoxGeometry(.365,.023,.117),0xc1c1ba,0,0,s*.865,0,0,j*pi/5)
   p(new T.TorusGeometry(.188,.012,5,24),0xbfc1c4,0,0,s*.865)
   p(new T.CylinderGeometry(.056,.056,.13,12),0x8c9093,0,0,s*.865,pi/2)
  }
  join();ruedas.push(eje)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(moto?2.64:6,moto?1:3.2),shadow)
 shade.rotation.x=-pi/2;shade.position.y=.012;g.add(shade)
 return {g,ruedas,freno,mancha}
}
export function transito(scene,texture,shadow){
 const parqueado=vehiculo('Plata',texture,shadow)
 parqueado.g.position.set(6,-.103,4.1);parqueado.g.rotation.y=pi;scene.add(parqueado.g)
 parqueado.mancha.visible=false
 const coches=[['Taxi',28,7,-5.3],['Moto',-19,16.2,7],['Reparto',-46,20.3,4.5]].map(([tipo,x,z,v])=>{
  const {g,ruedas,freno,mancha}=vehiculo(tipo,texture,shadow)
  scene.add(g);g.position.set(x,-.103,z);g.rotation.y=v<0?pi:0
  return {g,ruedas,freno,mancha,v,vel:v,z,r:tipo==='Moto'?1:2.36,w:tipo==='Moto'?.34:.95}
 })
 return {
  libre(x,z){return !coches.some(({g,r,w})=>Math.abs(g.position.x-x)<r+.26&&Math.abs(g.position.z-z)<w+.26)},
  paso(dt,pos,agua=0){
   parqueado.g.visible=pos.distanceTo(parqueado.g.position)<70
   let intensidad=0
   for(const c of coches){
    const p=c.g.position,s=Math.sign(c.v)
    const frente=(pos.x-p.x)*s
    const ceder=Math.abs(p.z-pos.z)<c.w+.94&&frente>0
    const limite=ceder?Math.max(0,(frente-c.r-.8)*1.9):99
    c.mancha.material.opacity=.035+.53*agua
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
    for(const eje of c.ruedas)eje.rotation.z-=avance*Math.hypot(1,p.x< -20?(s>0?.019:.008):0)/radio
    intensidad+=1/(1+d*d*.043)
   }
   return intensidad
  }
 }
}
export function sonido(boton){
 let ctx,master,engine,aguaGain,enabled=false
 boton.onclick=async()=>{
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
  await ctx.resume();enabled=!enabled;boton.setAttribute('aria-pressed',enabled)
  boton.textContent=enabled?'Silenciar':'Sonido'
  if(!enabled)for(const g of [master,aguaGain])g.gain.setTargetAtTime(0,ctx.currentTime,.04)
 }
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()})
 return (fuerza,interior,agua=0)=>{
  if(!enabled)return
  aguaGain.gain.setTargetAtTime(agua*(interior?.016:.089),ctx.currentTime,.25)
  master.gain.setTargetAtTime((.015+.081*fuerza)*(interior?.21:1),ctx.currentTime,.18)
  engine.frequency.setTargetAtTime(53+36*fuerza,ctx.currentTime,.18)
 }
}
