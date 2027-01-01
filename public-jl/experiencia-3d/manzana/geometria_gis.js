import {recuadro} from './vistas24.js'
import * as T from 'three'
import {simplificar} from './triangulacion_fachadas.js'
import {proyectar} from './fotografias.js'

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
// Cumbrera paralela al muro más largo. Cada triángulo se corta por el
// caballete, conservando patios y perímetros no convexos.
function cubierta(lotes,anillos,h,inclinada,tanque){
 const r=anillos[0],metal=lotes[6],teja=lotes[2]
 let max=0,dx=1,dz=0
 aristas([r],(x,z,u,v,l)=>{if(l>max){dx=(u-x)/l;dz=(v-z)/l;max=l}})
 const proy=([x,z])=>x*dz-z*dx
 const dist=r.map(proy),lo=Math.min(...dist),hi=Math.max(...dist),medio=(lo+hi)/2
 const altura=p=>h+Math.min(.32,3.2/(hi-lo||1))*Math.max(0,(hi-lo)/2-Math.abs(proy(p)-medio))
 const punto=([x,z],y)=>[x,y,z]
 const vs=anillos.map(a=>a.map(([x,z])=>new T.Vector2(x,z)))
 const caras=T.ShapeUtils.triangulateShape(vs[0],vs.slice(1)),plano=vs.flat().map(v=>[v.x,v.y])
 if(!inclinada){
  lotes[3].piso(anillos,h,2.6)
  if(tanque){
   for(const cara of caras){
    const [a,b,c]=cara.map(i=>plano[i])
    const x=(a[0]+b[0]+c[0])/3,z=(a[1]+b[1]+c[1])/3
    if([a,b,c].some(([u,v],i,arr)=>{
     const [q,w]=arr[(i+1)%3]
     return Math.abs((x-u)*(w-v)-(z-v)*(q-u))<.62*Math.hypot(q-u,w-v)
    }))continue
    const p=(i,y,r=.54)=>[x+r*Math.cos(i*Math.PI/6),h+y,z+r*Math.sin(i*Math.PI/6)]
    for(let i=0;i<12;i++){
     metal.quad(p(i,0),p(i+1,0),p(i+1,1.1),p(i,1.1),1,1)
     metal.quad(p(i,1.1),p(i+1,1.1),p(i+1,1.23,0),p(i,1.23,0),1,1)
    }
    break
   }
  }
  return
 }
 function corte(a,b){
  const t=(medio-proy(a))/(proy(b)-proy(a))
  return a.map((x,i)=>x+(b[i]-x)*t)
 }
 for(const cara of caras)for(const lado of [1,-1]){
  const pol=[]
  cara.forEach((n,i)=>{
   const a=plano[n],b=plano[cara[(i+1)%3]],s=proy(a)-medio,t=proy(b)-medio
   if(s*lado>=0)pol.push(a)
   if(s*t<0)pol.push(corte(a,b))
  })
  const n=teja.p.length/3
  for(const p of pol){
   teja.p.push(...punto(p,altura(p)))
   teja.uv.push((dx*p[0]+dz*p[1])/1.7,proy(p)/1.7)
  }
  for(let k=2;k<pol.length;k++)teja.i.push(n,n+k,n+k-1)
 }
 aristas(anillos,(x,z,u,v,l)=>{
  const a=[x,z],b=[u,v],borde=[a,b]
  if((proy(a)-medio)*(proy(b)-medio)<0)borde.splice(1,0,corte(a,b))
  for(let i=1;i<borde.length;i++){
   const A=borde[i-1],B=borde[i],p=punto(A,altura(A)),q=punto(B,altura(B))
   if(Math.max(p[1],q[1])>h+.001)lotes[1].quad(punto(A,h),punto(B,h),q,p,l/3,.5)
   const alero=([a,y,b],d)=>[a+.32*(v-z)/l,y-d,b-.32*(u-x)/l]
   teja.quad(p,q,alero(q,.07),alero(p,.07),l/1.7,.18)
   metal.quad(alero(p,.07),alero(q,.07),alero(q,.16),alero(p,.16),1,1)
  }
 })
}
function fachadas(lotes,filas,sector,tex,pos){
 for(const {anillos,pisos,id,clave} of filas){
  const h=pisos*2.94+.27
  const pared=lotes[id%3===0?0:1]
  const [cx,cz]=anillos[0][0],d=Math.hypot(cx-pos.x,cz-pos.z)
  const inclinada=pisos<=2&&id%3!==0
  if(d<59) cubierta(lotes,anillos,h,inclinada,id%2)
  else lotes[inclinada?2:3].piso(anillos,h,2.6)
  const fotos=tex.frentes?.get(clave)
  const caras=fotos?anillos.map(simplificar):anillos
  aristas(caras,(x,z,u,v,l)=>{
   const dx=(u-x)/l,dz=(v-z)/l
   const p=(s,y,d=0)=>[x+dx*s+dz*d,y,z+dz*s-dx*d]
   function banda(m,a,b,y,t,d=0,e=d){
    if(b>a&&t>y)m.quad(p(a,y,d),p(b,y,d),p(b,t,e),p(a,t,e),(b-a)/2.8,(t-y)/2.8)
   }
   const foto=fotos?.find(f=>Math.hypot((x+u)/2-f.centro[0],(z+v)/2-f.centro[1])<.08)
   if(foto){
    // Delante del muro, detrás de los perfiles y rejas. La base sigue
    // disponible durante la descarga y si el archivo no se puede abrir.
    const f=new Lote()
    f.quad(p(0,0,.018),p(l,0,.018),p(l,h,.018),p(0,h,.018),1,1)
    f.sumar(sector,foto.material,false)
    if(foto.atlas){banda(pared,0,l,-.11,h);return}
   }
   const cerca=d<36&&l>2.45&&l<32
   if(!cerca)banda(pared,0,l,-.11,h)
   if(l<2.15)return
   banda(lotes[3],0,l,-.04,.29,.012)
   banda(lotes[3],0,l,h-.15,h,.012)
   if(!inclinada&&d<59){
    banda(lotes[0],0,l,h,h+.58)
    lotes[3].quad(p(0,h+.58,.02),p(l,h+.58,.02),p(l,h+.58,-.16),p(0,h+.58,-.16),l,.1)
   }
   if(d>61)return
   const n=Math.max(1,Math.floor(l/2.8))
   for(let k=0;k<n;k++)for(let j=0;j<pisos;j++){
    const a=(k+.5)*l/n,b=2.94*j+.94,puerta=j===0&&k===0&&l>3.3
    const garaje=cerca&&puerta&&l>=5.4&&id%2,ancho=garaje?1.2:.64
    const y=puerta?.02:b,t=b+1.31,A=a-ancho,B=a+ancho,D=cerca?-.13:.024
    if(garaje){
     banda(lotes[3],A,B,y,t,D)
     for(let q=y+.09;q<t;q+=.14)banda(lotes[6],A,B,q,q+.023,D+.018)
    }else lotes[puerta?5:4].quad(p(A,y,D),p(B,y,D),p(B,t,D),p(A,t,D),1,1)
    if(!cerca)continue
    const iz=k*l/n,de=(k+1)*l/n,base=j?j*2.94:-.11,alto=j===pisos-1?h:(j+1)*2.94
    banda(pared,iz,A,base,alto);banda(pared,B,de,base,alto)
    banda(pared,A,B,base,y);banda(pared,A,B,t,alto)
    const marco=lotes[3]
    for(const s of [A,B])marco.quad(p(s,y,D),p(s,y,.035),p(s,t,.035),p(s,t,D),.1,.6)
    for(const q of [y,t])marco.quad(p(A,q,D),p(B,q,D),p(B,q,.08),p(A,q,.08),.5,.1)
    banda(marco,A-.05,B+.05,y-.07,y,.08)
    if(puerta){
     banda(lotes[6],B+.02,B+.23,1.09,1.42,.09)
     banda(lotes[4],B+.045,B+.205,1.21,1.38,.097)
     banda(lotes[6],B+.1,B+.13,0,1.1,.045)
    }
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
export function preparar(filas,pos,frentes){
 const lotes=Array.from({length:7},()=>new Lote()),fotos=[]
 const cerca=filas.filter(f=>f.anillos[0].some(([x,z])=>(x-pos.x)**2+(z-pos.z)**2<99**2))
 fachadas(lotes,cerca,{add:m=>fotos.push({clave:m.material,p:m.geometry.attributes.position.array})},{frentes},pos)
 return {lotes:lotes.map(b=>({p:new Float32Array(b.p),uv:new Float32Array(b.uv),i:new Uint32Array(b.i)})),fotos}
}
export function construirGIS({T,scene,tex,texture,movil},data){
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
 // Se reutilizan los lotes al caminar dentro del mismo radio de precarga.
 if(movil)for(const m of materiales){m.bumpMap=null;m.roughnessMap=null}
 const activos=new T.Group();grupo.add(activos)
 let centro=null,worker,pendiente=false,filas=data.filas
 // Invalidar una petición en curso sin perder las colisiones del plano original.
 let alInstalar
 scene.userData.excluirOSM=(ids,mostrar)=>{
  alInstalar=mostrar
  filas=ids.size?data.filas.filter(f=>!ids.has(f.clave)):data.filas
  centro=null
  worker?.postMessage({filas,frentes})
 }
 const frentes=new Map()
 for(const [clave,f] of tex.frentes||[]){
  const id=f.osm||clave
  if(!frentes.has(id))frentes.set(id,[])
  frentes.get(id).push({centro:f.centro,material:clave,atlas:f.panel!=null})
 }
 let anterior=null
 function instalar({lotes,fotos}){
  for(const m of activos.children)m.geometry.dispose()
  activos.clear()
  lotes.forEach(({p,uv,i},k)=>{
   if(!i.length)return
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(uv,2))
   g.setIndex(new T.BufferAttribute(i,1));g.computeVertexNormals();g.computeBoundingSphere()
   const m=new T.Mesh(g,materiales[k])
   m.castShadow=k<4;m.receiveShadow=!movil;activos.add(m)
  })
  anterior?.()
  const nuevas=[],atlas=new Lote()
  for(const {clave,p} of fotos){
   const f=tex.frentes.get(clave)
   if(f.panel!=null){
    atlas.quad(...[0,3,6,9].map(i=>p.slice(i,i+3)),1,1)
    const [u,v,U,,,V]=recuadro(f.panel)
    atlas.uv.splice(-8,8,U,v,u,v,u,V,U,V)
    continue
   }
   if(!f.material){nuevas.push({f,p});continue}
   const b=new Lote()
   b.quad(...[0,3,6,9].map(i=>p.slice(i,i+3)),1,1)
   b.sumar(activos,f.material,false)
  }
  atlas.sumar(activos,tex.vistas,false)
  anterior=proyectar(activos,nuevas,centro,tex.maxAniso)
  pendiente=false
  alInstalar?.();alInstalar=null
 }
 function actualizar(pos){
  if(pendiente||centro&&Math.hypot(pos.x-centro.x,pos.z-centro.z)<13)return
  centro={x:pos.x,z:pos.z}
  if(worker){
   pendiente=true;worker.postMessage({pos:centro});return
  }
  instalar(preparar(filas,centro,frentes))
  if(typeof Worker!=='undefined'&&worker===undefined){
   try{
    worker=new Worker('./motor15/barrios24.js')
    worker.onmessage=e=>{if(centro)instalar(e.data);else pendiente=false}
    worker.onerror=()=>{worker.terminate();worker=null;pendiente=false;centro=null}
    worker.postMessage({filas,frentes})
    window.addEventListener('pagehide',e=>{if(!e.persisted)worker?.terminate()})
   }catch{worker=null}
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
