import {fotoPBR} from './fotografias.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Proporciones obtenidas de los paños rectificados de la esquina. Unidades en metros.
export function arquitectura({T,scene,texture,tex,box,plane,basic,shadow,floor}){
 const lotes=new Map(),pbr=opts=>new T.MeshStandardMaterial(opts)
 function pieza(g,m,x,y,z){
  if(!lotes.has(m))lotes.set(m,[])
  lotes.get(m).push(g.translate(x,y,z))
 }
 function panel(m,x,y,z,w,h,d,escala=1){
  const g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv
  for(let i=0;i<24;i++){
   const cara=i>>2
   uv.setXY(i,uv.getX(i)*(cara<2?d:w)/escala,uv.getY(i)*(cara===2||cara===3?d:h)/escala)
  }
  pieza(g,m,x,y,z)
 }
 const concreto=tex.concrete_wall_007,barro=tex.red_brick
 const granito=pbr({map:concreto.map,bumpMap:concreto.bumpMap,bumpScale:.003,color:0x28252a,roughness:.2})
 const hierro=pbr({color:0x393534,metalness:.67}),oculto=pbr({color:0x3a3735})
 const verde=pbr({color:0x3e563b,roughness:.61})
 panel(verde,-3.39,3.61,.05,21.24,1.09,.7)
 panel(verde,-13.91,3.61,-4.55,.72,1.09,9.3)
 for(const [x,w] of [[-13.83,.36],[-9.48,.26],[-2.11,.63],[7.01,.42]])panel(granito,x,1.52,.011,w,3.04,.29)
 const aviso=fotoPBR(tex.aviso.map,{emissiveMap:tex.aviso.map,emissive:0xffffff,emissiveIntensity:.36,roughness:.51})
 plane(2.4,3.58,.426,9.66,1.4,aviso).userData.frenteJL=true
 const marca=tex.kikes.map.clone();marca.offset.y=.7;marca.repeat.y=.3
 const letrero=fotoPBR(marca)
 plane(-11.76,3.62,.419,4.45,1.12,letrero)
 plane(-14.28,3.62,-1.91,3.82,1.12,letrero,-Math.PI/2)
 // La esquina de cinco niveles queda al otro lado de la carrera.
 const t=tex.turquesa.map.clone();t.repeat.y=.235
 plane(-33.7,1.82,.015,14,3.64,basic(t))
 const cristal=pbr({color:0x233447,metalness:.68,roughness:.136,envMapIntensity:1.2})
 function estuco(color){
  const m=concreto.clone()
  m.color.setHex(color)
  return m
 }
 const aqua=estuco(0x42749f),ocre=estuco(0xf3c860),crema=estuco(0xd7cebf)
 function fachada(x,y,z,w,h,d,m){panel(m,x,y,z,w,h,d,2.2)}
 fachada(-33.7,7.9,-5.36,14,15.8,10,aqua)
 for(let i=0;i<4;i++){
  const y=3.64+i*3.05
  fachada(-33.7,y+.17,-.09,14,.34,.56,crema)
  let prev=-40.7
  for(const [x,w,h] of [[-39.56,3.32,1.56],[-35.27,.92,1],[-33.44,1.38,i===3?1.58:.49],[-31.05,1.42,1.52],[-28.29,1.59,1.56]]){
   const cx=x+w/2,base=y+2.86-h
   fachada((prev+x)/2,y+1.7,-.18,x-prev,2.71,.36,aqua)
   fachada(cx,(base+y+.34)/2,-.18,w,base-y-.34,.36,ocre)
   fachada(cx,y+2.955,-.18,w,.19,.36,ocre)
   panel(cristal,cx,base+h/2,-.262,w,h,.024)
   for(const u of [x+.018,x+.36,x+w-.018])fachada(u,base+h/2,-.214,.038,h,.06,crema)
   fachada(cx,base,-.12,w,.055,.31,crema)
   if(x===-33.44){
    fachada(cx,base-.12,.15,w,.15,.64,ocre)
    fachada(cx,base+.31,.436,w,.04,.04,hierro)
    for(const s of [-1,1])fachada(cx+s*(w/2-.02),base+.108,.436,.035,.41,.035,hierro)
   }
   prev=x+w
  }
 }
 for(const x of [-39.64,-36.18,-31.18,-29.56])fachada(x,8.31,.03,.128,9.34,.14,barro)
 // Carpinterías de los pisos altos de Kike’s y el vecino verde.
 // Las medidas conservan la modulación de los huecos de vistas24.
 for(const [x,w] of [[-5.9,6.9],[-11.7,4.5]]){
  for(const y of [5.48,8.07])for(const lado of [-1,1]){
   const cx=x+lado*w*.23,ancho=w*.36
   for(const t of [-.5,0,.5])panel(crema,cx+ancho*t,y,.154,.056,1.49,.085)
   for(const dy of [-.73,.28,.73])panel(crema,cx,y+dy,.154,ancho,.048,.085)
   if(y<6){
    panel(hierro,cx,y-.13,.36,ancho,.044,.05)
    for(let i=0;i<=8;i++)panel(hierro,cx+ancho*(i/8-.5),y-.44,.36,.024,.62,.024)
    panel(crema,cx,y-.78,.29,ancho+.12,.09,.39)
   }
  }
  panel(barro,x,9.45,-.035,w,.34,.22,1.6)
  panel(crema,x,9.67,-.035,w,.09,.36)
  const tx=x+.21*w
  pieza(new T.CylinderGeometry(.53,.51,1.1,12),oculto,tx,9.84,-1.95)
  pieza(new T.CylinderGeometry(.38,.55,.14,12),hierro,tx,10.46,-1.95)
 }
 // Sardinel y señal vistos desde el cruce
 for(const s of [-1,1])panel(concreto,4,-.035,10.9+s*.72,38,.18,.16,1.1)
 panel(concreto,-14.93,-.035,10.9,.14,.17,1.4)
 pieza(new T.CylinderGeometry(.036,.039,2.91,10),hierro,-13.98,1.5,10.91)
 floor(-13.98,.057,10.91,.74,.74,shadow)
 const senal=new T.BoxGeometry(.79,.79,.035);senal.rotateZ(Math.PI/4);senal.rotateY(1.25)
 pieza(senal,pbr({color:0xf7f7f3,metalness:.23}),-13.98,2.74,10.91)
 for(const [mat,partes] of lotes){
  const geo=mergeGeometries(partes),m=new T.Mesh(geo,mat)
  m.castShadow=m.receiveShadow=true;scene.add(m)
  partes.forEach(g=>g.dispose())
 }
}
