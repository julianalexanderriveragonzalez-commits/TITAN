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
 function repetir(t){t.wrapS=t.wrapT=T.RepeatWrapping;return t}
 const grano=repetir(texture(256,256,c=>{
  c.drawImage(tex.via.map.image,0,0,256,256)
  for(let i=0;i<7800;i++){
   c.fillStyle=i%2?'#ffffff46':'#1208012f';c.fillRect(Math.random()*256,Math.random()*256,1,1)
  }
 }))
 const micro=grano.clone();micro.colorSpace=T.NoColorSpace
 const concreto=pbr({map:grano,bumpMap:micro,bumpScale:.019,color:0xb7b3ad})
 const granito=pbr({map:grano,bumpMap:micro,bumpScale:.003,color:0x28252a,roughness:.2,metalness:0})
 const ladrillo=repetir(texture(512,512,c=>{
  c.fillStyle='#a4988b';c.fillRect(0,0,512,512)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
   const x=i*128+64*(j%2),y=j*64
   c.drawImage(tex.obra.map.image,90,292,64,30,x+2,y+2,124,60)
   c.fillStyle=['#b4481a55','#a955254c','#b1522966','#e280415a','#b970436b'][(j*7+i+5)%5];c.fillRect(x+2,y+2,124,60)
   c.fillStyle='#411e1827';for(let k=1;k<16;k++)c.fillRect(x+k*8,y+3,1,57)
  }
 }))
 const juntas=repetir(texture(256,256,c=>{
  c.fillStyle='#444';c.fillRect(0,0,256,256)
  for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
   c.fillStyle='#cfcfcf';c.fillRect(i*64+32*(j%2)+1,j*32+1,62,30)
  }
 }))
 juntas.colorSpace=T.NoColorSpace
 const barro=pbr({map:ladrillo,bumpMap:juntas,bumpScale:.023,roughness:.91})
 const hierro=pbr({color:0x393534,metalness:.67}),oculto=pbr({color:0x3a3735})
 const verde=pbr({color:0x3e563b,roughness:.61})
 for(const y of [4.23,6.51,10.32,13.75]){
  panel(oculto,-3.385,y-.13,-4.65,21.12,.03,8.93)
  panel(concreto,-3.385,y,-4.42,21.35,.24,9.55,2)
  for(const x of [-12,-9,-6,-3,0,3,6])panel(oculto,x,y-.17,-4.6,.12,.12,9.21)
 }
 panel(oculto,-3.4,9,-9.06,21.2,9.55,.23)
 panel(oculto,7.12,9,-4.6,.21,9.51,9.02)
 for(const x of [-13.79,-8.8,-1.23,5.03,7.04]){
  for(const z of [-.36,-4.63,-8.78]){
   panel(concreto,x,9.41,z,.38,10.2,.44,2)
   for(const dx of [-.12,.12])for(const dz of [-.14,.14])pieza(new T.CylinderGeometry(.014,.014,1.25,6),hierro,x+dx,14.91,z+dz)
  }
  panel(concreto,x,8.3,-4.6,.15,3.7,8.44,2)
 }
 function vano(a,b,vuelta=false){
  function muro(inicio,fin,y,h){
   const centro=(inicio+fin)/2,l=fin-inicio
   panel(barro,vuelta?-13.91:centro,y,vuelta?centro:.035,vuelta?.24:l,h,vuelta?l:.24,1.59)
  }
  muro(a,b,7.23,1.2);muro(a,b,9.97,.46);muro(a,b,10.74,.6)
  const ancho=Math.min(.34,(b-a)*.16)
  muro(a,a+ancho,8.785,1.91);muro(b-ancho,b,8.785,1.91)
  // Huecos en los cantos de los bloques en los vanos.
  if(!vuelta)for(const x of [a+ancho+.001,b-ancho-.001])for(let j=0;j<9;j++)for(const z of [-.02,.08])
   panel(oculto,x,7.95+j*.2,z,.004,.1,.058)
 }
 const cortes=[-14,-9.43,-3.25,.5,3.86,7.23]
 for(let i=1;i<cortes.length;i++)vano(cortes[i-1],cortes[i])
 for(let i=0;i<3;i++)vano(-9+i*3,-6+i*3,true)
 for(let i=0;i<15;i++)pieza(new T.CylinderGeometry(.026,.027,2.65,7),hierro,-13.52+1.44*i,12.35,-.05)
 panel(verde,-3.39,3.61,.05,21.24,1.09,.7)
 panel(verde,-13.91,3.61,-4.55,.72,1.09,9.3)
 for(const [x,w] of [[-13.83,.36],[-9.48,.26],[-2.11,.63],[7.01,.42]])panel(granito,x,1.52,.011,w,3.04,.29)
 const aviso=pbr({map:tex.aviso.map,emissiveMap:tex.aviso.map,emissive:0xffffff,emissiveIntensity:.36,roughness:.51})
 plane(2.4,3.58,.426,9.66,1.4,aviso)
 const marca=tex.kikes.map.clone();marca.offset.y=.7;marca.repeat.y=.3
 plane(-11.76,3.62,.419,4.45,1.12,basic(marca))
 plane(-14.28,3.62,-1.91,3.82,1.12,basic(marca),-Math.PI/2)
 // La esquina de cinco niveles queda al otro lado de la carrera.
 const t=tex.turquesa.map.clone();t.repeat.y=.235
 plane(-33.7,1.82,.015,14,3.64,basic(t))
 const cristal=pbr({color:0x233447,metalness:.68,roughness:.136,envMapIntensity:1.2})
 const aqua=0x67a5a4,ocre=0xd4ae66,crema=0xd7cebf
 box(-33.7,7.9,-5.36,14,15.8,10,aqua)
 for(let i=0;i<4;i++){
  const y=3.64+i*3.05
  box(-33.7,y+.17,-.09,14,.34,.56,crema)
  let prev=-40.7
  for(const [x,w,h] of [[-39.56,3.32,1.56],[-35.27,.92,1],[-33.44,1.38,i===3?1.58:.49],[-31.05,1.42,1.52],[-28.29,1.59,1.56]]){
   const cx=x+w/2,base=y+2.86-h
   box((prev+x)/2,y+1.7,-.18,x-prev,2.71,.36,aqua)
   box(cx,(base+y+.34)/2,-.18,w,base-y-.34,.36,ocre)
   box(cx,y+2.955,-.18,w,.19,.36,ocre)
   panel(cristal,cx,base+h/2,-.262,w,h,.024)
   for(const u of [x+.018,x+.36,x+w-.018])box(u,base+h/2,-.214,.038,h,.06,crema)
   box(cx,base,-.12,w,.055,.31,crema)
   if(x===-33.44){
    box(cx,base-.12,.15,w,.15,.64,ocre)
    box(cx,base+.31,.436,w,.04,.04,0x48413d)
    for(const s of [-1,1])box(cx+s*(w/2-.02),base+.108,.436,.035,.41,.035,0x48413d)
   }
   prev=x+w
  }
 }
 for(const x of [-39.64,-36.18,-31.18,-29.56])box(x,8.31,.03,.128,9.34,.14,0xb76650)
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
