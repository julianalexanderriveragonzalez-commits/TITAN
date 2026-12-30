import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const archivos=['aviso','frente','obra','kikes','turquesa','altacava']
export function cargarFachadas(tex){
 const loader=new T.TextureLoader()
 return Promise.all(archivos.map(async n=>{
  const mapa=await loader.loadAsync('../static/texturas/'+n+'.webp')
  mapa.anisotropy=4
  mapa.colorSpace=T.SRGBColorSpace
  tex[n]=new T.MeshBasicMaterial({map:mapa,toneMapped:false})
 }))
}
// Agrupa piezas rígidas con colores de vértice. Las ruedas y huesos se animan aparte.
export function taller(parent){
 let parts=[]
 function pieza(geo,color,x,y,z,rx=0,ry=0,rz=0){
  const g=geo.index?geo.toNonIndexed():geo
  g.deleteAttribute('uv')
  const c=new T.Color(color),a=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<a.length;i+=3){a[i]=c.r;a[i+1]=c.g;a[i+2]=c.b}
  g.setAttribute('color',new T.BufferAttribute(a,3))
  g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z)
  parts.push(g)
 }
 function unir(){
  const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.65}))
  parts=[];parent.add(m);m.castShadow=m.receiveShadow=true
  return m
 }
 return {pieza,unir}
}
export function construirInterseccionHeroJL({scene,plane,box,block,floor,tex,shadow,texture,basic}){
 const g=new T.Group();g.name='Interseccion_Hero_Barrio_Boyaca';scene.add(g)
 // ALTACAVA queda a la izquierda del edificio de cinco pisos en la toma frontal.
 plane(-44.95,3.8,.048,8.5,7.6,tex.altacava)
 box(-44.95,3.81,-4.28,8.5,7.62,8.55,0xd9d6cb)
 box(-44.95,3.78,.1,8.52,1.17,.26,0x212222)
 const bar=texture(1024,160,c=>{
  c.fillStyle='#161c21';c.fillRect(0,0,1024,160);c.strokeStyle='#e0dccc';c.lineWidth=4;c.strokeRect(9,9,1006,142)
  c.fillStyle='#fff3d9';c.font='bold 113px Georgia';c.fillText('ALTACAVA',37,119,660)
  c.fillStyle='white';c.font='bold 34px sans-serif';c.fillText('LICORERÍA',742,71);c.font='bold 55px sans-serif';c.fillText('BAR',768,126)
 })
 plane(-44.95,3.78,.238,8.47,1.16,basic(bar))
 for(let i=0;i<4;i++)box(-48.9+i*2.64,1.59,.084,.14,3.18,.19,0x30404a)
 // Placas con profundidad y columnas entre los dos negocios
 for(const y of [4.21,6.49,10.31,13.73]){
  box(-3.36,y,-4.68,21.29,.16,9.04,0x93897e)
 }
 for(const x of [-13.84,-8.8,-1.23,5.03,7.1]){
  box(x,8.43,-.32,.26,3.74,.33,0x9b775e)
 }
 // Terraza de ratán. Eje libre delante de la puerta automática
 const {pieza,unir}=taller(g)
 const madera=0x94512a,aro=0x58321e
 for(const [x,z,r,h] of [[3.09,.92,.48,.74],[2.25,.91,.239,.44],[3.94,.91,.239,.44],[3.1,1.7,.239,.44]]){
  const silla=h<.5
  const giro=Math.atan2(x-3.09,z-.92)
  block(x,z,2*r,2*r);floor(x,.016,z,r*3.4,r*3.4,shadow)
  pieza(new T.CylinderGeometry(r,r*.99,.061,24),silla?0xbb8048:0xd9ac71,x,h,z)
  for(let j=0;j<4;j++){
   const a=giro+j*Math.PI/2+.8
   pieza(new T.CylinderGeometry(.023,.017,h,7),aro,x+.8*r*Math.sin(a),h/2,z+.8*r*Math.cos(a))
  }
  if(silla){
   for(let i=-7;i<=7;i++){
    const a=giro+i*.18
    pieza(new T.CylinderGeometry(.013,.01,.39,5),madera,x+r*Math.sin(a),h+.19,z+r*Math.cos(a))
   }
   for(let j=0;j<12;j++)pieza(new T.TorusGeometry(r,j===11?.021:.011,5,16,2.6),j%2?0xba7840:madera,x,h+.065+j*.029,z,Math.PI/2,giro-1.3)
  }else for(let j=0;j<7;j++)pieza(new T.TorusGeometry(.34,.013,5,20),madera,x,.18+j*.066,z,Math.PI/2)
 }
 unir()
 return g
}
export function ambiente(scene,render){
 render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.12
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
 const sol=new T.DirectionalLight(0xffe1bd,2.30)
 scene.add(sol,sol.target,new T.HemisphereLight(0xd5e7ff,0xba9883,1.68))
 sol.castShadow=true;sol.shadow.mapSize.set(1024,1024)
 Object.assign(sol.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:110})
 sol.shadow.camera.updateProjectionMatrix()
 sol.shadow.normalBias=.038;sol.shadow.bias=-.00035
 scene.fog=new T.FogExp2(0xd7dce1,.0105)
 // Cordillera con varias frecuencias, sin una punta cónica repetida
 const horizonte=new T.Group();scene.add(horizonte)
 for(let j=0;j<3;j++){
  const coords=[],idx=[],r=93-5*j
  for(let i=0;i<=256;i++){
   const a=i*Math.PI/128
   const h=14-3*j+4*Math.cos(4*a+j)+2*Math.sin(9*a+j)+Math.cos(19*a)+.38*Math.sin(65*a)
   for(const y of [-4,h])coords.push(r*Math.sin(a),y,r*Math.cos(a))
   const n=i*2
   if(i)idx.push(n-2,n-1,n,n,n-1,n+1)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(idx)
  horizonte.add(new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,fog:false,toneMapped:false,color:[0xa1b6c5,0x809dab,0x698884][j]})))
 }
 return pos=>{
  horizonte.position.set(pos.x,0,pos.z)
  const x=Math.round(pos.x/2)*2,z=Math.round(pos.z/2)*2
  sol.position.set(x+34,28,z+21);sol.target.position.set(x,0,z)
 }
}

// Agrupar geometría fija por material sin tocar puertas, personajes ni texturas únicas.
export function agrupar(scene,local){
 const grupos=new Map()
 for(const o of local){
  if(!o.isMesh||o.isInstancedMesh||o.children.length||o.material.transparent||o.material.map||o.material.vertexColors||o.geometry.type==='BoxGeometry')continue
  const key=o.material.type+':'+o.material.color.getHexString()
  if(!grupos.has(key))grupos.set(key,[])
  grupos.get(key).push(o)
 }
 for(const objetos of grupos.values()){
  if(objetos.length<3)continue
  let trozos=[],n=0
  function terminar(){
   const m=new T.Mesh(mergeGeometries(trozos),objetos[0].material)
   scene.add(m);local.push(m)
   for(const t of trozos)t.dispose()
   trozos=[];n=0
  }
  for(const o of objetos){
   o.updateMatrix()
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   if(n+g.attributes.position.count>72000&&n)terminar()
   n+=g.attributes.position.count
   trozos.push(g.applyMatrix4(o.matrix))
   scene.remove(o);local.splice(local.indexOf(o),1)
  }
  if(n)terminar()
 }
}
