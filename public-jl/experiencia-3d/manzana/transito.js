import * as T from 'three'
import {taller} from './hero.js'
const pi=Math.PI
function vehiculo(tipo,texture,shadow){
 const g=new T.Group(),{pieza,unir}=taller(g)
 g.name=tipo
 const moto=tipo==='Moto',taxi=tipo==='Taxi',pintura=taxi?0xffbd03:0xf7f4e7,negro=0x202124,vidrio=0x273943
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
 if(moto){
  oval(.39,.21,.196,0xa32920,.17,.699,0)
  oval(.45,.088,.18,negro,-.25,.77,0)
  caja(.38,.37,.29,0x575858,0,.43,0)
  caja(.43,.43,.45,0x392f29,-.6,1.02,0)
  oval(.083,.11,.12,0xfde6bd,.6,.84,0)
  oval(.205,.31,.245,0xbd3526,-.058,1.14,0,0,0,-.27)
  oval(.177,.191,.173,negro,.051,1.556,0)
  oval(.084,.092,.164,0x516270,.167,1.573,0)
  for(const s of [-1,1]){
   barra([.69,.31,.084*s],[.43,.98,.084*s],.029,0x999998)
   barra([-.69,.31,.08*s],[.13,.42,.08*s],.037,negro)
   barra([0,1.31,.184*s],[.16,1.008,.25*s],.065,0xb13625)
   barra([.16,1.008,.25*s],[.48,1.002,.24*s],.054,negro)
   barra([-.19,.87,.13*s],[.22,.69,.22*s],.096,0x233247)
   barra([.22,.69,.22*s],[.024,.35,.22*s],.07,0x233247)
   oval(.137,.06,.068,negro,.085,.32,.22*s)
  }
 }else{
  perfil([[-1.92,.31],[1.92,.31],[1.94,.56],[1.76,.739],[.99,.869],[-1.91,.86]],1.61,pintura)
  const top=taxi?1.449:1.95
  perfil([[taxi?-1.81:.28,.88],[1.15,.88],[.5,top-.08],[.29,top],[taxi?-1.27:.28,top],[taxi?-1.53:.22,top-.084]],1.48,vidrio)
  if(taxi){
   oval(1.03,.078,.764,pintura,-.447,1.457,0)
   caja(.38,.135,.54,0xf1ece2,-.24,1.585,0)
   const sign=new T.Mesh(new T.PlaneGeometry(.38,.135),new T.MeshBasicMaterial({map:texture(256,84,c=>{c.fillStyle='#ffdc61';c.fillRect(0,0,256,84);c.fillStyle='black';c.font='bold 78px sans-serif';c.fillText('TAXI',37,72)})}))
   sign.position.set(-.24,1.585,.274);g.add(sign)
  }else{
   perfil([[-2.26,.38],[.19,.38],[.19,2.18],[-2.26,2.18]],1.75,0xfafafa)
   caja(2.43,.115,1.86,0xbf2524,-1.03,.632,0)
   caja(.77,.116,1.61,pintura,.35,1.978,0)
  }
  caja(.052,.25,.77,negro,1.981,.477,0)
  for(const y of [.45,.5,.55])caja(.015,.012,.76,0x8e9593,2.012,y,0)
  caja(.05,.061,1.61,0x302f2e,1.989,.337,0)
  oval(.031,.041,.064,0xdcdad3,2.008,.637,0)
  caja(.07,.151,.37,0xffc338,2.029,.44,0)
  for(const s of [-1,1]){
   caja(.084,.154,.36,0xfff9de,1.98,.63,.595*s)
   caja(.061,.218,.22,0xb1201c,taxi?-1.97:-2.32,.651,.68*s)
   caja(.173,.12,.196,negro,.855,.986,.861*s)
   caja(.105,top-.87,.061,pintura,taxi?-.27:.294,(top+.87)/2,.784*s)
   caja(3.83,.061,.029,negro,0,.467,.849*s)
   if(taxi){
    barra([-1.73,.86,.78*s],[-1.29,1.43,.78*s],.063,pintura)
    for(const x of [-1.15,-.076])caja(.14,.038,.025,negro,x,.774,.861*s)
   }
   barra([1.16,.875,.782*s],[.5,top-.05,.78*s],.042,pintura)
  }
 }
 unir()
 const ruedas=[]
 for(const x of moto?[-.69,.69]:[-1.26,1.23]){
  const eje=new T.Group();eje.position.set(x,.316,0);g.add(eje)
  const {pieza:p,unir:join}=taller(eje)
  for(const s of moto?[0]:[-1,1]){
   p(new T.TorusGeometry(.245,.071,8,24),0x101012,0,0,s*.865)
   p(new T.CylinderGeometry(.195,.195,.09,18),0x55575a,0,0,s*.865,pi/2)
   for(let j=0;j<4;j++)p(new T.BoxGeometry(.365,.033,.11),0xc1c1ba,0,0,s*.865,0,0,j*pi/4)
  }
  join();ruedas.push(eje)
 }
 const shade=new T.Mesh(new T.PlaneGeometry(moto?2.64:6,moto?1:3.2),shadow)
 shade.rotation.x=-pi/2;shade.position.y=.012;g.add(shade)
 return {g,ruedas}
}
export function transito(scene,texture,shadow){
 const coches=[['Taxi',28,7,-5.3],['Moto',-19,16.2,7],['Reparto',-46,20.3,4.5]].map(([tipo,x,z,v])=>{
  const {g,ruedas}=vehiculo(tipo,texture,shadow)
  scene.add(g);g.position.set(x,-.103,z);g.rotation.y=v<0?pi:0
  return {g,ruedas,v,vel:v,z,r:tipo==='Moto'?1:2.36,w:tipo==='Moto'?.34:.95}
 })
 return {
  libre(x,z){return !coches.some(({g,r,w})=>Math.abs(g.position.x-x)<r+.26&&Math.abs(g.position.z-z)<w+.26)},
  paso(dt,pos){
   let intensidad=0
   for(const c of coches){
    const p=c.g.position,s=Math.sign(c.v)
    const frente=(pos.x-p.x)*s
    const ceder=Math.abs(p.z-pos.z)<c.w+.94&&frente>0
    const limite=ceder?Math.max(0,(frente-c.r-.8)*1.9):99
    c.vel=s*Math.min(limite,Math.abs(c.v),Math.abs(c.vel)+dt*3)
    p.x+=dt*c.vel
    if(s*p.x>89)p.x=-s*89
    p.z=c.z+(p.x< -20?(p.x+20)*(s>0?.019:-.008):0)
    const d=pos.distanceTo(p)
    c.g.visible=d<81
    c.g.scale.setScalar(T.MathUtils.smoothstep(90-Math.abs(p.x),0,6))
    for(const eje of c.ruedas)eje.rotation.z-=Math.abs(c.vel)*dt/.316
    intensidad+=1/(1+d*d*.043)
   }
   return intensidad
  }
 }
}
export function sonido(boton){
 let ctx,master,engine,enabled=false
 boton.onclick=async()=>{
  if(!ctx){
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
   const noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),d=noise.getChannelData(0)
   for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   const fuente=ctx.createBufferSource(),f=ctx.createBiquadFilter()
   fuente.buffer=noise;fuente.loop=true;f.frequency.value=650;fuente.connect(f).connect(master);fuente.start()
   engine=ctx.createOscillator();engine.type='triangle';engine.frequency.value=66;engine.connect(master);engine.start()
  }
  await ctx.resume();enabled=!enabled;boton.setAttribute('aria-pressed',enabled)
  boton.textContent=enabled?'Silenciar':'Sonido'
  if(!enabled)master.gain.setTargetAtTime(0,ctx.currentTime,.04)
 }
 document.addEventListener('visibilitychange',()=>{if(ctx)document.hidden?ctx.suspend():ctx.resume()})
 return (fuerza,interior)=>{
  if(!enabled)return
  master.gain.setTargetAtTime((.015+.081*fuerza)*(interior?.21:1),ctx.currentTime,.18)
  engine.frequency.setTargetAtTime(53+36*fuerza,ctx.currentTime,.18)
 }
}
