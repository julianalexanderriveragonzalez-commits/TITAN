import * as T from 'three'

// Combinar directamente en buffers indexados evita crear miles de Mesh temporales.
class Lote {
 constructor(){this.p=[];this.uv=[];this.i=[]}
 quad(a,b,c,d,w,h){
  const n=this.p.length/3
  this.p.push(...a,...b,...c,...d)
  this.uv.push(0,0,w,0,w,h,0,h)
  this.i.push(n,n+1,n+2,n,n+2,n+3)
 }
 piso(anillos,y,escala){
  const vs=anillos.map(r=>r.map(([x,z])=>new T.Vector2(x,z)))
  const caras=T.ShapeUtils.triangulateShape(vs[0],vs.slice(1))
  const n=this.p.length/3
  for(const r of vs)for(const v of r){
   this.p.push(v.x,y,v.y);this.uv.push(v.x/escala,v.y/escala)
  }
  for(const [a,b,c] of caras)this.i.push(n+a,n+c,n+b)
 }
 sumar(scene,material,sombra=false){
  if(!this.i.length)return
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
  g.setIndex(this.i);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,material)
  m.receiveShadow=true;m.castShadow=sombra;scene.add(m)
 }
}
function aristas(rings,fn){
 for(const r of rings)for(let i=0;i<r.length;i++){
  const [x,z]=r[i],[u,v]=r[(i+1)%r.length],l=Math.hypot(u-x,v-z)
  if(l>.001)fn(x,z,u,v,l)
 }
}
function fachadas(lotes,filas,sector,tex){
 for(const {anillos,pisos,id,clave} of filas){
  const h=pisos*2.94+.27
  const pared=lotes[id%3===0?0:1]
  lotes[pisos<=2&&id%2?2:3].piso(anillos,h,2.6)
  const foto=tex.frentes?.get(clave)
  // Un frente OSM puede estar dividido por nodos intermedios colineales.
  const caras=foto?anillos.map(r=>r.filter(([x,z],i)=>{
   const [a,b]=r[(i+r.length-1)%r.length],[u,v]=r[(i+1)%r.length]
   return Math.abs((x-a)*(v-b)-(z-b)*(u-a))>.025*Math.hypot(u-a,v-b)
  })):anillos
  aristas(caras,(x,z,u,v,l)=>{
   const dx=(u-x)/l,dz=(v-z)/l
   const p=(s,y,d=0)=>[x+dx*s+dz*d,y,z+dz*s-dx*d]
   function banda(m,a,b,y,t,d=0,e=d){
    if(b>a&&t>y)m.quad(p(a,y,d),p(b,y,d),p(b,t,e),p(a,t,e),(b-a)/2.8,(t-y)/2.8)
   }
   if(foto&&Math.hypot((x+u)/2-foto.centro[0],(z+v)/2-foto.centro[1])<.8){
    const f=new Lote()
    f.quad(p(0,0),p(l,0),p(l,h),p(0,h),1,1);f.sumar(sector,foto.material,true)
    banda(lotes[3],0,l,0,.17,.017)
    banda(lotes[2],0,l,h-.14,h+.03,.34,-.04)
    return
   }
   const cerca=Math.hypot((x+u)/2,(z+v)/2)<74&&l>2.45&&l<32
   if(!cerca)banda(pared,0,l,-.11,h)
   if(l<2.15)return
   banda(lotes[3],0,l,-.04,.29,.012)
   banda(lotes[3],0,l,h-.15,h,.012)
   if(cerca){
    banda(lotes[2],-.06,l+.06,h-.18,h+.04,.42,-.08)
    banda(lotes[2],-.06,l+.06,h-.24,h-.18,.42)
   }
   const n=Math.max(1,Math.floor(l/2.8))
   for(let k=0;k<n;k++)for(let j=0;j<pisos;j++){
    const a=(k+.5)*l/n,b=2.94*j+.94,puerta=j===0&&k===0&&l>3.3
    const y=puerta?.02:b,t=b+1.31,A=a-.64,B=a+.64,D=cerca?-.13:.024
    lotes[puerta?5:4].quad(p(A,y,D),p(B,y,D),p(B,t,D),p(A,t,D),1,1)
    if(!cerca)continue
    const iz=k*l/n,de=(k+1)*l/n,base=j?j*2.94:-.11,alto=j===pisos-1?h:(j+1)*2.94
    banda(pared,iz,A,base,alto);banda(pared,B,de,base,alto)
    banda(pared,A,B,base,y);banda(pared,A,B,t,alto)
    const marco=lotes[3]
    for(const s of [A,B])marco.quad(p(s,y,D),p(s,y,.035),p(s,t,.035),p(s,t,D),.1,.6)
    for(const q of [y,t])marco.quad(p(A,q,D),p(B,q,D),p(B,q,.08),p(A,q,.08),.5,.1)
    banda(marco,A-.05,B+.05,y-.07,y,.08)
    if(!j&&!puerta)for(let s=A+.09;s<B;s+=.19)banda(lotes[6],s,s+.024,y,t,.044)
    if(j===1&&k===0&&id%3!==0&&l>3.6){
     marco.quad(p(A-.25,b-.7),p(B+.25,b-.7),p(B+.25,b-.7,.66),p(A-.25,b-.7,.66),1,.28)
     banda(marco,A-.25,B+.25,b-.82,b-.7,.66)
     banda(lotes[6],A-.25,B+.25,b+.22,b+.27,.66)
     for(let s=A-.25;s<B+.26;s+=.16)banda(lotes[6],s,s+.03,b-.7,b+.24,.66)
    }
   }
  })
 }
}
export function construirGIS({T,scene,tex,texture},data){
 const grupo=new T.Group()
 grupo.name='OSM · Barrio Boyacá';scene.add(grupo)
 const clonar=(m,color)=>{const v=m.clone();v.side=T.DoubleSide;v.color.setHex(color);return v}
 const concreto=tex.concrete_wall_007
 const teja=texture(128,128,c=>{
  for(let i=0;i<128;i++){
   const k=Math.round(20*Math.cos(i*Math.PI/8))
   c.fillStyle='rgb('+(159+k)+','+(77+k)+','+(47+k)+')';c.fillRect(i,0,1,128)
  }
  c.fillStyle='#4f251d';for(let j=0;j<128;j+=24)c.fillRect(0,j,128,2)
 })
 teja.wrapS=teja.wrapT=T.RepeatWrapping
 const ventana=texture(128,128,c=>{
  const luz=c.createLinearGradient(0,0,0,128)
  luz.addColorStop(0,'#a1bfd0');luz.addColorStop(.49,'#bed1d3');luz.addColorStop(.52,'#506371');luz.addColorStop(1,'#273238')
  c.fillStyle=luz;c.fillRect(0,0,128,128)
  c.fillStyle='#ccdbdf55'
  for(let i=9;i<123;i+=6)c.fillRect(i,39,3,80)
  c.strokeStyle='#202323';c.lineWidth=14;c.strokeRect(0,0,128,128)
  c.fillStyle='#292e32';c.fillRect(62,5,5,118);c.fillRect(4,35,120,4)
  c.strokeStyle='#b4b4a9';c.lineWidth=2;c.strokeRect(5,5,118,118)
 })
 const acceso=texture(128,256,c=>{
  c.fillStyle='#292728';c.fillRect(0,0,128,256)
  for(let x=9;x<120;x+=11){
   c.fillStyle=x%2?'#65513d':'#5c4834';c.fillRect(x,8,10,240)
  }
  c.fillStyle='#181818';c.fillRect(12,14,104,50)
  c.fillStyle='#80959b'
  for(let x=16;x<112;x+=20)c.fillRect(x,17,16,43)
  c.fillStyle='#dbcaa8';c.fillRect(98,125,7,26)
 })
 const materiales=[clonar(tex.red_brick,0xffe5cf),clonar(concreto,0xfff1da),
  new T.MeshStandardMaterial({map:teja,bumpMap:teja,bumpScale:.022,side:T.DoubleSide}),
  clonar(concreto,0xa39b91),
  new T.MeshStandardMaterial({map:ventana,metalness:.34,roughness:.2,envMapIntensity:1.42,color:0xe4f2fc,side:T.DoubleSide}),
  new T.MeshStandardMaterial({map:acceso,roughness:.62,side:T.DoubleSide}),new T.MeshStandardMaterial({color:0x353332,metalness:.56,side:T.DoubleSide})]
 for(const m of materiales)for(const t of Object.values(m))if(t?.isTexture)t.anisotropy=tex.maxAniso||1
 const lotes=new Map(),paso=54
 for(const fila of data.filas){
  const [x,z]=fila.anillos[0][0],i=Math.floor(x/paso),j=Math.floor(z/paso),key=i+','+j
  if(!lotes.has(key))lotes.set(key,{x:(i+.5)*paso,z:(j+.5)*paso,filas:[]})
  lotes.get(key).filas.push(fila)
 }
 // Cada sector se construye al acercarse. Máximo de 32 sectores residentes.
 const vivos=new Set()
 let anteriorX=-1e5,anteriorZ=-1e5
 function actualizar(pos){
  if(Math.hypot(pos.x-anteriorX,pos.z-anteriorZ)<5)return
  anteriorX=pos.x;anteriorZ=pos.z
  for(const sector of lotes.values()){
   const d=Math.hypot(pos.x-sector.x,pos.z-sector.z)+(scene.userData.lento?24:0)
   if(d<132&&!sector.obj){
    const buffers=materiales.map(()=>new Lote())
    sector.obj=new T.Group()
    fachadas(buffers,sector.filas,sector.obj,tex)
    grupo.add(sector.obj);vivos.add(sector)
    buffers.forEach((b,i)=>b.sumar(sector.obj,materiales[i],i<4))
   }
   if(!sector.obj)continue
   sector.obj.visible=d<132
   if(d>161||d>=132&&vivos.size>32){
    sector.obj.children.forEach(m=>m.geometry.dispose())
    grupo.remove(sector.obj);sector.obj=null;vivos.delete(sector)
   }
  }
 }
 const suelo=new Lote(),bordes=new Lote(),anden=new Lote(),verde=new Lote()
 for(const r of data.suelos)suelo.piso(r,-.036,4)
 for(const r of data.andenes){
  anden.piso(r,-.009,1.65)
  aristas(r,(x,z,u,v,l)=>{
   const a=.024*(v-z)/l,b=.024*(x-u)/l
   bordes.quad([x+a,-.11,z+b],[u+a,-.11,v+b],[u+a,-.034,v+b],[x+a,-.034,z+b],l,.08)
   bordes.quad([x+a,-.034,z+b],[u+a,-.034,v+b],[u,-.009,v],[x,-.009,z],l,.03)
  })
 }
 for(const r of data.verdes)verde.piso(r,-.025,3)
 suelo.sumar(grupo,clonar(concreto,0x887c65))
 verde.sumar(grupo,clonar(concreto,0x789454))
 const baldosa=tex.losa.map.clone();baldosa.wrapS=baldosa.wrapT=T.RepeatWrapping
 anden.sumar(grupo,new T.MeshStandardMaterial({map:baldosa,color:0xc0b9af,side:T.DoubleSide}))
 bordes.sumar(grupo,materiales[3])
 const amarilla=new Lote(),blanca=new Lote()
 for(const [,,tipo,w,,linea,sentido,marcas] of data.vias){
  if(marcas==='no'||!['secondary','tertiary','residential'].includes(tipo))continue
  for(let i=1;i<linea.length;i++){
   const [x,z]=linea[i-1],[u,v]=linea[i],l=Math.hypot(u-x,v-z)
   if(l<10)continue
   const dx=(u-x)/l,dz=(v-z)/l
   const p=(a,b)=>[x+a*dx-b*dz,-.097,z+a*dz+b*dx]
   for(let t=4;t<l-5;t+=6){
    const lote=sentido==='yes'?blanca:amarilla
    lote.quad(p(t,-.044),p(t,.044),p(t+2,.044),p(t+2,-.044),1,1)
   }
   if(tipo==='residential')continue
   for(const lado of [-1,1]){
    const b=lado*(w/2-.2)
    blanca.quad(p(3,b),p(3,b+.08),p(l-3,b+.08),p(l-3,b),1,1)
   }
   if(l>32)for(let b=-w/2+.32;b<w/2-.45;b+=.93)
    blanca.quad(p(5,b),p(5,b+.42),p(7.4,b+.42),p(7.4,b),1,1)
  }
 }
 amarilla.sumar(grupo,new T.MeshLambertMaterial({color:0xdbab4a,side:T.DoubleSide}))
 blanca.sumar(grupo,new T.MeshLambertMaterial({color:0xc7c4b9,side:T.DoubleSide}))
 return actualizar
}
