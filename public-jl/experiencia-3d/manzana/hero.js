import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const archivos=['aviso','frente','obra','kikes','turquesa']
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
 // Placas con profundidad y columnas entre los dos negocios
 // Terraza de ratán. Eje libre delante de la puerta automática
 const terraza=[[3.09,.92,.48,.74],[2.25,.91,.239,.44],[3.94,.91,.239,.44],[3.1,1.7,.239,.44]]
 const madera=0x94512a,aro=0x58321e
 for(const [x,z,r] of terraza){
  block(x,z,2*r,2*r);floor(x,.016,z,r*3.4,r*3.4,shadow)
 }
 for(const silla of [false,true]){
  const filas=silla?terraza.slice(1):terraza.slice(0,1)
  const [,,r,h]=filas[0],x=0,z=0,giro=0
  const {pieza,unir}=taller(new T.Group())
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
  const base=unir(),lote=new T.InstancedMesh(base.geometry,base.material,filas.length)
  lote.name=silla?'Sillas de terraza':'Mesa de terraza'
  lote.castShadow=lote.receiveShadow=true
  filas.forEach(([a,b],i)=>lote.setMatrixAt(i,new T.Matrix4().makeRotationY(Math.atan2(a-3.09,b-.92)).setPosition(a,0,b)))
  g.add(lote)
 }
 return g
}
export function ambiente(scene,render,movil){
 render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.1
 render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap
 const sol=new T.DirectionalLight(0xffe1bd,2.30)
 scene.add(sol,sol.target,new T.HemisphereLight(0xfff6e8,0xbda789,1.68))
 sol.castShadow=true;const lado=movil?512:1024
 sol.shadow.mapSize.set(lado,lado)
 sol.shadow.autoUpdate=!movil
 let refresco=-1
 Object.assign(sol.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:24,far:65})
 sol.shadow.camera.updateProjectionMatrix()
 sol.shadow.normalBias=.038;sol.shadow.bias=-.00035
 scene.fog=new T.FogExp2(0xd7dce1,.0105)
 // Cordillera con varias frecuencias, sin una punta cónica repetida
 const horizonte=new T.Group();horizonte.name='Cordillera';scene.add(horizonte)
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
  if(movil&&performance.now()>refresco){sol.shadow.needsUpdate=true;refresco=performance.now()+(scene.userData.lento?220:100)}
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
  const mat=o.material
  const key=[mat.type,mat.color.getHexString(),mat.metalness,mat.roughness,mat.emissive?.getHex(),mat.side,mat.aoMap?.uuid,mat.bumpMap?.uuid].join(':')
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
