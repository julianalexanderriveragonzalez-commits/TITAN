import {construirGIS} from './geometria_gis.js'
let vias=[],paredes,aceras,suelo,dx,dz,datos,sectores
export async function cargarMapa(){
 const respuesta=await fetch('/static/datos/barrio_boyaca_mapa.json?v=18')
 if(!respuesta.ok)throw Error('Mapa local '+respuesta.status)
 const m=await respuesta.json()
 vias=[]
 ;[dx,dz]=m.offsetJL
 const puntos=r=>r.map(([x,z])=>[x+dx,z+dz])
 const anillos=rs=>rs.map((r,i)=>{
  const v=puntos(r)
  let area=0
  for(let k=0;k<v.length;k++){
   const [x,z]=v[k],[u,w]=v[(k+1)%v.length];area+=x*w-z*u
  }
  if((area>0)!==(i===0))v.reverse()
  return v
 })
 const filas=[]
 for(const [clave,,pisos,original,visible] of m.edificios)
  for(const r of visible??original)filas.push({clave,id:Number(clave.slice(1)),pisos:({w960921355:2,w960921357:2,w962121664:2,w962121661:2,w960921322:1,w960922021:2,w962121591:2,w962121589:2})[clave]??pisos,anillos:anillos(r)})
 for(const r of m.vias){r[5]=puntos(r[5]);vias.push([r[1],r[5]])}
 const andenes=m.andenes.map(anillos),suelos=m.suelos.map(anillos)
 datos={centro:m.centro,ejeX:m.ejeX,offsetJL:m.offsetJL,filas,andenes,suelos,vias:m.vias,verdes:[...m.verdes,...m.parques.flatMap(p=>p[2])].map(anillos)}
 const caja=(x,y,u,v)=>[[[x,y],[u,y],[u,v],[x,v]]]
 paredes=indice([...filas.map(f=>f.anillos),caja(-14.2,-10.35,7.25,0),caja(-14.2,-16,-13.8,0),caja(7.2,-5.2,39.4,0),caja(-63.3,-5.2,-26.7,0),caja(-40.7,-10.6,-26.7,0),caja(9,26.45,40,32.1),caja(-59,26.7,-30,32.25)],.28)
 aceras=indice([...andenes,caja(-14,0,20,2.78)],0);suelo=indice(suelos,0)
 document.getElementById('radar').title=m.conteos.vias_osm+' tramos · '+m.conteos.huellas+' huellas OSM'
}
export const mapaJL=()=>datos
export function barrio(ctx){sectores=construirGIS(ctx,datos)}
export function actualizarMapa(pos){sectores(pos)}
const TAU=Math.PI*2
// Índice local de polígonos sin mapas de píxeles en memoria.
function indice(polys,margin){
 const cells=new Map()
 for(const rings of polys){
  const xs=rings[0].map(p=>p[0]),zs=rings[0].map(p=>p[1])
  for(let i=Math.floor((Math.min(...xs)-1)/16);i<=Math.floor((Math.max(...xs)+1)/16);i++)
   for(let j=Math.floor((Math.min(...zs)-1)/16);j<=Math.floor((Math.max(...zs)+1)/16);j++){
    const key=i*100+j
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(rings)
   }
 }
 return (x,z)=>{
  const group=cells.get(Math.floor(x/16)*100+Math.floor(z/16))
  if(!group)return false
  for(const rings of group){
   let hit=false
   for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const a=ring[j][0],b=ring[j][1],u=ring[i][0],v=ring[i][1]
    if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))hit=!hit
    if(margin&&z>=Math.min(b,v)-margin&&z<=Math.max(b,v)+margin){
     const dx=u-a,dz=v-b,f=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
     if((x-a-dx*f)**2+(z-b-dz*f)**2<margin*margin)return true
    }
   }
   if(hit)return true
  }
  return false
 }
}

function salon(x,z){return x> -2.08&&x<6.89&&z> -8.68&&z<.5}
export const ocupado=(x,z)=>Math.hypot(x-dx,z-dz)>399.6||(!salon(x,z)&&paredes(x,z))
export const altura=(x,z)=>aceras(x,z)||salon(x,z)?0:suelo(x,z)?-.036:-.103
export function radar(){
 const el=document.getElementById('radar'),c=el.getContext('2d')
 let last=-1,label=''
 return (x,z,yaw,t,meta)=>{
  if(t>=last&&t-last<.09)return label
  last=t
  c.setTransform(1,0,0,1,114,114);c.fillStyle='#14292c';c.fillRect(-114,-114,228,228)
  c.rotate(yaw);c.scale(1.22,1.22);c.translate(-x,-z)
  let best=Infinity
  c.lineCap='round';c.strokeStyle='#7a9091'
  for(const [name,line] of vias){
   c.beginPath()
   for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dz=v-b
    const f=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    const d=Math.hypot(x-a-dx*f,z-b-dz*f)
    if(d<best){best=d;label=name||'Barrio Boyacá'}
    if(d<145){c.moveTo(a,b);c.lineTo(u,v)}
   }
   c.lineWidth=name==='Avenida Calle 4'?10:5;c.stroke()
  }
  c.setTransform(1,0,0,1,114,114)
  const k=Math.min(1.22,87/(Math.hypot(x,z)||1))
  const X=(-x*Math.cos(yaw)+z*Math.sin(yaw))*k,Y=(-x*Math.sin(yaw)-z*Math.cos(yaw))*k
  c.fillStyle='#ffc450';c.beginPath();c.arc(X,Y,15,0,TAU);c.fill()
  c.fillStyle='#231b15';c.font='bold 17px sans-serif';c.textAlign='center';c.fillText('JL',X,Y+6)
  if(meta){
   const dx=meta[0]-x,dz=meta[1]-z,r=Math.min(1.22,94/(Math.hypot(dx,dz)||1))
   const a=(dx*Math.cos(yaw)-dz*Math.sin(yaw))*r,b=(dx*Math.sin(yaw)+dz*Math.cos(yaw))*r
   c.strokeStyle='#ffcb53';c.lineWidth=5;c.setLineDash([5,7]);c.beginPath();c.moveTo(0,0);c.lineTo(a,b);c.stroke();c.setLineDash([])
   c.beginPath();c.arc(a,b-13,14,Math.PI*.8,Math.PI*2.2);c.lineTo(a,b+7);c.closePath();c.fillStyle='#ffcb53';c.fill();c.strokeStyle='#102425';c.lineWidth=3;c.stroke();c.beginPath();c.arc(a,b-13,5,0,TAU);c.fillStyle='#14292c';c.fill()
  }
  c.beginPath();c.moveTo(0,-14);c.lineTo(10,10);c.lineTo(0,6);c.lineTo(-10,10);c.closePath()
  c.fillStyle='#fff';c.strokeStyle='#162b30';c.lineWidth=2;c.stroke();c.fill()
  return label
 }
}
