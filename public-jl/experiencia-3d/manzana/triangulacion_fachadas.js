// Metros este/norte en el plano tangente WGS84, válido dentro del radio de JL.
const rad=Math.PI/180
function escala(lat){
 const w=Math.sqrt(1-.00669437999014*Math.sin(lat*rad)**2)
 return [6378137*rad*Math.cos(lat*rad)/w,6335439.3273*rad/w**3]
}
export function local(m,lat,lon){
 const [a,b]=escala(m.centro[0]),[c,s]=m.ejeX
 const e=(lon-m.centro[1])*a,n=(lat-m.centro[0])*b
 return [c*e+s*n+m.offsetJL[0],s*e-c*n+m.offsetJL[1]]
}
export function gps(m,x,z){
 const [a,b]=escala(m.centro[0]),[c,s]=m.ejeX
 x-=m.offsetJL[0];z-=m.offsetJL[1]
 return [m.centro[0]+(s*x-c*z)/b,m.centro[1]+(c*x+s*z)/a]
}
export function simplificar(r){
 return r.filter(([x,z],i)=>{
  const [a,b]=r[(i+r.length-1)%r.length],[u,v]=r[(i+1)%r.length]
  return Math.abs((x-a)*(v-b)-(z-b)*(u-a))>.025*Math.hypot(u-a,v-b)
 })
}
const cruz=([x,z],[u,v])=>x*v-z*u
const resta=([x,z],[u,v])=>[x-u,z-v]
const medio=([x,z],[u,v])=>[(x+u)/2,(z+v)/2]
export function rayos(m){
 const [c,s]=m.ejeX
 function vector(angulo){
  const e=Math.sin(angulo*rad),n=Math.cos(angulo*rad)
  return [c*e+s*n,s*e-c*n]
 }
 const lados=[]
 for(const [osm,,,original,visible] of m.edificios){
  for(const anillos of (visible?.length?visible:original))for(const r of anillos){
   const v=simplificar(r.map(([x,z])=>[x+m.offsetJL[0],z+m.offsetJL[1]]))
   v.forEach((a,i)=>{
    const b=v[(i+1)%v.length],d=resta(b,a),l=Math.hypot(...d)
    if(l>.01)lados.push({osm,a,b,d,l,centro:medio(a,b),especial:visible?.length===0})
   })
  }
 }
 function lanzar(p,u){
  let mejor
  for(const lado of lados){
   const det=cruz(u,lado.d)
   if(Math.abs(det)<1e-7)continue
   const w=resta(lado.a,p),t=cruz(w,lado.d)/det,k=cruz(w,u)/det
   if(t>.01&&t<=55&&k>=0&&k<=1&&(!mejor||t<mejor.t))mejor={lado,t,k,cos:Math.abs(det)/lado.l}
  }
  return mejor
 }
 return foto=>{
  const {lat,lon,rumbo}=foto
  const revisar=motivo=>({...foto,activa:false,motivo})
  if(![lat,lon].every(Number.isFinite))return revisar('Falta GPS')
  const p=local(m,lat,lon)
  if(Math.hypot(...resta(p,m.offsetJL))>m.radio)return revisar('Fuera del radio')
  if(!Number.isFinite(rumbo)||rumbo<0||rumbo>=360)return revisar('Falta rumbo verdadero')
  const u=vector(rumbo),hit=lanzar(p,u)
  if(!hit)return revisar('Sin intersección cercana')
  const {lado,t,k,cos}=hit,{d,l,osm,centro}=lado
  const normal=[d[1]/l,-d[0]/l]
  if(normal[0]*u[0]+normal[1]*u[1]>0)normal.forEach((v,i)=>normal[i]=-v)
  const [x,z]=normal
  const azimut=(Math.atan2(c*x+s*z,s*x-c*z)/rad+360)%360
  const [target_lat,target_lon]=gps(m,p[0]+t*u[0],p[1]+t*u[1])
  foto={...foto,osm,centro,target_lat,target_lon,cara:['Norte','Este','Sur','Oeste'][Math.round(azimut/90)%4],distancia:+t.toFixed(2),incidencia:+cos.toFixed(4)}
  if(lado.especial)return revisar('Zona personalizada')
  if(t<1.5||l<2||cos<.72||Math.min(k,1-k)*l<.65)return revisar('Toma oblicua o cerca de una esquina')
  for(const a of [-5,5])if(lanzar(p,vector(rumbo+a))?.lado!==lado)return revisar('Dirección ambigua')
  if(foto.fuente!=='local'&&!foto.aprobada)return revisar('Revisar contenido y licencia')
  return {...foto,activa:true}
 }
}
// Dos observaciones del mismo detalle, con línea de base y ángulo suficientes.
export function triangular(m,a,b){
 const p=local(m,a.lat,a.lon),q=local(m,b.lat,b.lon),w=resta(q,p)
 const [c,s]=m.ejeX
 const dir=f=>[c*Math.sin(f.rumbo*rad)+s*Math.cos(f.rumbo*rad),s*Math.sin(f.rumbo*rad)-c*Math.cos(f.rumbo*rad)]
 const u=dir(a),v=dir(b),det=cruz(u,v)
 if(!Number.isFinite(det)||Math.abs(det)<.15||Math.hypot(...w)<1.5)return null
 const t=cruz(w,v)/det,k=cruz(w,u)/det
 if(!(t>0&&k>0&&Math.max(t,k)<=55))return null
 return gps(m,p[0]+u[0]*t,p[1]+u[1]*t)
}
