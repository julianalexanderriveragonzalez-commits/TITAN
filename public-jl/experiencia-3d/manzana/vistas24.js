import * as T from 'three'
import {taller} from './hero.js'

// Centros de aristas simplificadas del levantamiento local, en metros.
// Las asignaciones manuales del editor tienen prioridad.
export async function registrarVistas(tex,render){
 const cat=tex.catalogoJL
 if(!cat?.atlas)return
 try{
  const map=await new T.TextureLoader().loadAsync(cat.atlas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=Math.min(4,render.capabilities.getMaxAnisotropy())
  tex.vistas=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
  for(const [id,x,z,panel] of [
   [960921355,-15.34,-75.16,0],[960921357,-14.38,-81.16,1],
   [960921322,-14.36,-51.16,3],[960921322,-11.36,-48.17,3],
   [960922021,-26.35,-18.46,4],[960922029,-26.65,-36.21,5],
   [962121664,-28.61,26.15,7],[962121661,-26.98,26.71,7],[962121592,.76,26.13,9],
   [962121593,-5.79,26.76,10],[962121590,8.58,25.70,11]
  ]){
   const osm='w'+id,centro=[x,z]
   if(![...tex.frentes.values()].some(f=>f.osm===osm&&Math.hypot(x-f.centro[0],z-f.centro[1])<.08))
    tex.frentes.set('sv:'+id+':'+x,{osm,centro,panel})
  }
  document.getElementById('osm').insertAdjacentHTML('beforeend','<br>Imágenes © Google Street View · 2023–24')
 }catch(e){console.warn('Atlas de calle no disponible',e)}
}
export function recuadro(n){
 const u=(n%4*256+10)/1024,v=1-(Math.floor(n/4)*256+246)/1024,s=236/1024
 return [u,v,u+s,v,u+s,v+s,u,v+s]
}
export function hitos({scene,tex,block}){
 const {pieza,unir}=taller(scene)
 const caja=(x,y,z,w,h,d,c)=>pieza(new T.BoxGeometry(w,h,d),c,x,y,z)
 const tubo=(x,y,z,r,h,c)=>pieza(new T.CylinderGeometry(r,r,h,8),c,x,y,z)
 const pos=[],uv=[],idx=[]
 function cara(n,x,z,u,v,base,h){
  const a=pos.length/3
  pos.push(x,base,z,u,base,v,u,base+h,v,x,base+h,z)
  uv.push(...recuadro(n));idx.push(a,a+1,a+2,a,a+2,a+3)
 }
 const blanco=0xf7eddb,azul=0x285497,rojo=0xa52c32
 // Frente de Calle 4. Se conserva el acceso de vidrio a JL.
 caja(2.4,5.56,-4.53,9.66,2.65,9.3,0xf9faf7)
 for(const y of [4.61,6.83])caja(2.4,y,.18,9.7,.21,.24,azul)
 for(let i=0;i<5;i++){
  const x=-1.25+i*1.83
  caja(x,5.73,.15,1.47,1.48,.08,0x425b6b)
  for(const d of [-.72,0,.72])caja(x+d,5.73,.21,.05,1.48,.06,blanco)
  caja(x,4.98,.23,1.58,.09,.28,blanco)
 }
 // Escalón y nariz de baldosa al borde del andén. Mantener el paso central libre.
 for(const x of [-1.54,4.53]){
  caja(x,-.059,2.92,1.72,.088,.27,0x9c513d)
  caja(x,.012,2.67,1.72,.028,.25,0xd59067)
 }
 const superior=unir();superior.userData.frenteJL=true;superior.castShadow=false
 for(const [x,w,c] of [[-5.9,6.9,0x93bc85],[-11.7,4.5,0xab6146]]){
  caja(x,6.68,-4.54,w,5.2,9.15,c)
  for(const y of [5.48,8.07]){
   for(const d of [-1,1])caja(x+d*w*.23,y,.072,w*.36,1.46,.1,0x43535a)
   caja(x,y-.81,.15,w,.13,.44,blanco)
  }
 }
 for(const z of [-3.2,-7.3]){
  caja(-14.1,3.01,z,1.3,.12,3.9,rojo)
  caja(-14.69,2.89,z,.09,.26,3.9,blanco)
 }
 cara(12,7.27,.16,11.27,.16,.05,6.08)
 cara(13,11.3,.16,15.63,.16,.05,6.08)
 cara(14,15.68,.16,20.19,.16,.05,6.08)
 cara(8,-26.67,-.42,-26.67,-8.14,3.65,12.1)
 // Separadores fuera de las rutas de buseta y taxi.
 for(let i=0;i<38;i++)caja(-14.5+i,-.018,10.085,1,.16,.05,[0x368351,blanco,rojo][i%3])
 for(let i=0;i<6;i++){
  const x=-28-6*i
  caja(x,.34,9.78,6,.88,.22,0xc4b59a)
  caja(x,.81,9.78,6,.065,.26,[rojo,blanco,0x428357][i%3])
  cara(6,x+3,9.905,x-3,9.905,-.06,.84)
  block(x,9.78,6,.22)
 }
 for(const x of [-25.5,-28.1]){
  tubo(x,1.13,24.94,.031,2.43,0x64554a)
  pieza(new T.ConeGeometry(1.13,.44,10),0xf8c7b9,x,2.4,24.94)
  block(x,24.94,.1,.1)
 }
 tubo(-24.1,4.1,25.6,.125,8.4,0x958e82)
 for(const [i,c] of [rojo,azul,0xf4ba32].entries())tubo(-24.1,.28+i*.58,25.6,.133,.58,c)
 block(-24.1,25.6,.26,.26)
 // Torre de telecomunicaciones sobre la manzana norte.
 for(const x of [10,10.9])for(const z of [38,38.9])tubo(x,14,z,.06,28,rojo)
 for(let i=0;i<10;i++)caja(10.45,12+i*1.61,38.45,1.12,.105,1.12,i%2?rojo:blanco)
 for(const x of [9.8,11.1])caja(x,26.3,38.3,.25,1.9,.22,blanco)
 // Calle 3, gradas, zócalo y torre detrás de la esquina.
 for(let i=0;i<4;i++)caja(-16.73+i*.35,.065+i*.076,-75.7,.36,.31+i*.152,4.6,0xad5040)
 caja(-15.4,.57,-75.16,.13,1.3,6,0x893332)
 block(-16.18,-75.7,1.48,4.6)
 caja(-7.5,7.95,-82.55,2.96,16.1,2.96,blanco)
 for(const y of [9.45,12.6,15.96])caja(-7.5,y,-82.55,3.24,.21,3.24,blanco)
 cara(2,-9,-84.02,-9,-81.08,9.6,6.23)
 cara(2,-8.98,-81.05,-6.02,-81.05,9.6,6.23)
 pieza(new T.ConeGeometry(2.22,1.38,4),0xa65b35,-7.5,16.76,-82.55,0,Math.PI/4)
 tubo(-7.5,18,-82.55,.06,1.64,0x554939)
 caja(-7.5,18.29,-82.55,.89,.12,.1,0x554939)
 block(-7.5,-82.55,3,3)
 const lote=unir();lote.castShadow=false;lote.name='Hitos de Calle 4 y Carrera 9'
 if(!tex.vistas)return
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeBoundingSphere()
 const fotos=new T.Mesh(g,tex.vistas);fotos.name='Paños de calle';scene.add(fotos)
 scene.userData.local.push(lote,fotos)
}
