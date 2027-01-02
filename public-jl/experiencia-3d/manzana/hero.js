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
 // Carpintería de la planta superior. Se retira junto con la fachada si se activa el GLB.
 const {pieza,unir}=taller(scene)
 const perfil=(x,y,z,w,h,d,color)=>pieza(new T.BoxGeometry(w,h,d),color,x,y,z)
 const hierro=0x322d2d,azul=0x1b4887,marfil=0xfff6df
 for(let i=0;i<5;i++){
  const x=-1.25+i*1.83
  for(const s of [-1,1]){
   perfil(x+s*.776,5.73,.194,.069,1.59,.176,marfil)
   perfil(x,5.73+s*.68,.311,1.49,.033,.032,hierro)
  }
  perfil(x,6.52,.222,1.63,.082,.221,marfil)
  for(let k=-4;k<=4;k++)perfil(x+.164*k,5.73,.301,.022,1.435,.026,hierro)
 }
 perfil(2.4,6.975,.055,9.78,.1,.64,marfil)
 perfil(2.4,4.4,1.695,9.86,.118,.04,azul)
 for(const x of [-2.1,7.02]){
  perfil(x,.38,.177,.47,.76,.034,azul)
  perfil(x,.797,.177,.47,.074,.034,marfil)
 }
 // Baldosas con junta individual y canto claro, sobre el desnivel real de 10 cm.
 // Los peldaños laterales existentes dejan libre el acceso central.
 for(let i=0;i<6;i++){
  const x=-.642+(i+.5)*.364
  perfil(x,.012,2.615,.357,.024,.284,i%2?0xc57350:0xb96248)
  perfil(x,-.027,2.867,.357,.062,.227,i%2?0xb35941:0xb96248)
  perfil(x,-.079,3.084,.357,.048,.207,0x914739)
 }
 perfil(.45,.019,2.759,2.18,.014,.023,0xe9ad81)
 perfil(.45,.001,2.982,2.18,.014,.023,0xe9ad81)
 const frente=unir()
 frente.userData.frenteJL=true
 frente.castShadow=false
 const placa=texture(256,168,(c,w,h)=>{
  c.fillStyle='#fff9da';c.fillRect(0,0,w,h)
  c.fillStyle='#12396a';c.fillRect(5,5,w-10,h-10)
  c.fillStyle='#fff9da';c.textAlign='center'
  c.font='bold 58px sans-serif';c.fillText('Calle 4',128,67)
  c.fillRect(20,82,216,3)
  c.font='bold 61px sans-serif';c.fillText('8-139',128,147)
 })
 plane(7,2.626,.35,.55,.36,basic(placa)).userData.frenteJL=true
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
   for(let j=0;j<12;j++)pieza(new T.TorusGeometry(r,j===11?.021:.011,3,10,2.6),j%2?0xba7840:madera,x,h+.065+j*.029,z,Math.PI/2,giro-1.3)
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
 render.shadowMap.autoUpdate=false;render.shadowMap.needsUpdate=true
 sol.position.set(34,24,21)
 Object.assign(sol.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:24,far:65})
 sol.shadow.camera.updateProjectionMatrix()
 sol.shadow.normalBias=.038;sol.shadow.bias=-.00035
 scene.fog=new T.FogExp2(0xd7dce1,.0105)
 return sol
}

// Agrupar geometría fija por material sin tocar puertas, personajes ni texturas únicas.
export function agrupar(scene,local){
 const grupos=new Map()
 for(const o of local){
  if(o.userData.frenteJL||!o.isMesh||o.isInstancedMesh||o.children.length||o.material.transparent||o.material.map||o.material.vertexColors||o.geometry.type==='BoxGeometry')continue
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
