import {red} from './red.js'
const [vias,solares,andennes]=red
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
const paredes=indice(solares,.28),aceras=indice(andennes,0)
function salon(x,z){return x> -2.08&&x<6.89&&z> -8.68&&z<.5}
export const ocupado=(x,z)=>Math.abs(x)>455||Math.abs(z)>435||(!salon(x,z)&&paredes(x,z))
export const altura=(x,z)=>aceras(x,z)||salon(x,z)?0:-.103
export function radar(){
 const el=document.getElementById('radar'),c=el.getContext('2d')
 let last=-1,label=''
 return (x,z,yaw,t)=>{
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
  c.beginPath();c.moveTo(0,-14);c.lineTo(10,10);c.lineTo(0,6);c.lineTo(-10,10);c.closePath()
  c.fillStyle='#fff';c.strokeStyle='#162b30';c.lineWidth=2;c.stroke();c.fill()
  return label
 }
}
export function barrio({T,add,basic,texture,photos,tex,scene}){
 // Proyección de fachadas. Cuatro puntos por toma, arriba y abajo de cada medianera.
 const atlas=tex.comercios.map
 const mats=[basic(atlas,{side:T.DoubleSide,vertexColors:true}),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})]
 const chunks=new Map()
 let seed=283
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function quad(a,b,c,d,color,id=-1){
  const key=[Math.floor(a[0]/60),Math.floor(a[2]/60),+ (id<0)].join()
  if(!chunks.has(key))chunks.set(key,{pos:[],uv:[],colors:[],m:+(id<0)})
  const g=chunks.get(key),rgb=new T.Color(color)
  const U=id%4*.25+.005,V=1-Math.floor(id/4)*.25-.005
  for(const [p,u,v] of [[a,0,0],[b,1,0],[c,1,1],[a,0,0],[c,1,1],[d,0,1]]){
   g.pos.push(...p);const light=id<0?1:(v?.68:1.07);g.colors.push(rgb.r*light,rgb.g*light,rgb.b*light)
   if(id>=0)g.uv.push(U+u*.24,V-v*.24)
  }
 }
 const m=tex.losa.map.clone();m.wrapS=m.wrapT=T.MirroredRepeatWrapping
 const pavement=basic(m,{side:T.DoubleSide,color:0xbdb9b3})
 const pav=[],uv=[]
 for(const poly of andennes){
  const rings=poly.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
  const points=rings.flat()
  for(const tri of T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)))for(const i of tri){
   const {x,y}=points[i];pav.push(x,-.009,y);uv.push(x/1.8,y/1.8)
  }
  for(const ring of poly)ring.forEach(([x,z],i)=>{
   const [a,b]=ring[(i+1)%ring.length]
   quad([x,-.009,z],[a,-.009,b],[a,-.11,b],[x,-.11,z],0x938e83)
  })
 }
 const ground=new T.BufferGeometry()
 ground.setAttribute('position',new T.Float32BufferAttribute(pav,3));ground.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 add(ground,pavement,0,0,0)
 for(const poly of solares)for(const ring of poly)ring.forEach(([x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length],L=Math.hypot(u-x,v-z),dx=(u-x)/L,dz=(v-z)/L
   let start=0,end=L
   if(!z&&!v&&x===-14)start=34.2
   if(!z&&!v&&x< -100)end=L-22.5
   if(u===-14&&v===0)end=L-10.3
   if(x===-26.7&&z===0)start=10
   if(end<=start)return
   const count=Math.ceil((end-start)/7.9),w=(end-start)/count
   for(let j=0;j<count;j++){
    const l=start+j*w,r=l+w
    let id=[0,1,2,3,4,5,6,7,8,15][Math.floor(rand()*10)]
    if(z>24&&z<28&&Math.abs(x)<100)id=[3,4,5,7,6][j%5]
    if(!z&&x===-14&&j<3)id=[2,6,7][j]
    const h=id===12?2.65:5.5+rand()*1.5+(rand()<.27?2.3:0)
    const pt=(a,y,d=0)=>[x+a*dx-dz*d,y,z+a*dz+dx*d]
    quad(pt(l,h),pt(r,h),pt(r,-.1),pt(l,-.1),new T.Color().setRGB(.99,.95,.91).multiplyScalar(.79+rand()*.21+.11*dx-.13*dz),id)
    const trim=[0xa49480,0x45494a,0xb8b3a3,0x754736][j%4]
    for(const y of id===12?[h]:[h,2.84]){
     const depth=y===h?.23:.39
     quad(pt(l,y),pt(r,y),pt(r,y,depth),pt(l,y,depth),0x524c46)
     quad(pt(l,y,depth),pt(r,y,depth),pt(r,y-.13,depth),pt(l,y-.13,depth),trim)
     quad(pt(l,y-.14),pt(r,y-.14),pt(r,y-.13,depth),pt(l,y-.13,depth),0x463d37)
    }
    // Relieve sin añadir llamadas de dibujo a las manzanas cercanas
    const centro=pt((l+r)/2,0)
    if(w>3&&Math.hypot(centro[0],centro[2])<135){
     const f=(a,b,y,Y,d,color)=>quad(pt(a,Y,d),pt(b,Y,d),pt(b,y,d),pt(a,y,d),color)
     const metal=0x414342
     const borde=[0x814639,0x36575b,0x846b53,0x56545a][id%4]
     f(l,r,.03,.21,.022,borde)
     f(l,r,h-.38,h-.14,.01,0x625d59)
     for(const t of [.1,.9]){
      const a=l+w*t
      f(a,a+.07,.18,h-.1,.078,0x87857c)
      quad(pt(a,h,.078),pt(a,h),pt(a,.18),pt(a,.18,.078),metal)
     }
     if([3,4,5,7,15].includes(id)){
      const d=.86+.16*(j%3)
      quad(pt(l+.1,2.82),pt(r-.1,2.82),pt(r-.1,2.51,d),pt(l+.1,2.51,d),borde)
      f(l+.1,r-.1,2.36,2.51,d,borde)
      for(const a of [l+.11,r-.13])quad(pt(a,2.51,d),pt(a,1.98),pt(a,2.04),pt(a,2.57,d),metal)
     }else{
      const a=l+.17*w,b=r-.17*w
      quad(pt(a,3.02),pt(b,3.02),pt(b,3.02,.7),pt(a,3.02,.7),trim)
      f(a,b,2.91,3.02,.7,trim)
      for(const y of [3.1,3.88])f(a,b,y,y+.043,.69,metal)
      for(let k=0;k<=14;k++){const q=a+(b-a)*k/14;f(q,q+.033,3,3.91,.69,metal)}
      for(const q of [a,b])quad(pt(q,3.88),pt(q,3.88,.69),pt(q,3.93,.69),pt(q,3.93),metal)
     }
    }
    quad(pt(l,h,.055),pt(l+.105,h,.055),pt(l+.105,0,.055),pt(l,0,.055),trim)
    quad(pt(l,h),pt(l,h,-4),pt(l,0,-4),pt(l,0),0x866f5a)
    quad(pt(l,h),pt(r,h),pt(r,h,-4),pt(l,h,-4),0x65554a)
   }
 })
 for(const {pos,uv,colors,m} of chunks.values()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if(!m)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeBoundingSphere()
  add(g,mats[m],0,0,0)
 }
}
