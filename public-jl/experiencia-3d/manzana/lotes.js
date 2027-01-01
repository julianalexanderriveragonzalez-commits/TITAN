import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Una página de texturas para los frentes y otra pasada para transparencias.
// Cada pieza conserva su rectángulo, repetición, tinte y opacidad.
export function compactarBarrio(scene,tex){
 const atlas=document.createElement('canvas')
 atlas.width=atlas.height=1024
 const ctx=atlas.getContext('2d'),rects=new Map(),grupos=new Map(),quitar=[]
 ctx.fillStyle='white';ctx.fillRect(0,0,10,10)
 let x=12,y=0,fila=10
 function colocar(t){
  if(!t)return [4,4,1,1]
  const img=t.image
  if(rects.has(img))return rects.get(img)
  if(!img?.width||img.data)return null
  const grande=[tex.aviso,tex.frente,tex.kikes,tex.obra,tex.turquesa].some(m=>m.map.image===img)
  const k=Math.min(1,(grande?395:143)/Math.max(img.width,img.height))
  const w=Math.max(1,Math.floor(img.width*k)),h=Math.max(1,Math.floor(img.height*k))
  if(x+w+6>1024){x=0;y+=fila;fila=0}
  if(y+h+6>1024)return null
  ctx.drawImage(img,x,y,w+6,h+6);ctx.drawImage(img,x+3,y+3,w,h)
  const r=[x+3,1024-y-h-3,w,h]
  rects.set(img,r);x+=w+6;fila=Math.max(fila,h+6);return r
 }
 scene.updateMatrixWorld(true)
 function incluir(o){
  if(o.name==='Vidrio JL'||o===scene.userData.sky||o.geometry?.parameters?.width===1220)return
  for(const c of o.children)incluir(c)
  if(!o.isMesh||o.isInstancedMesh||o.material===scene.userData.anden)return
  const m=o.material
  if(m.map===tex.aviso.map||!m.color||[tex.barra,tex.bebidas,tex.roja].includes(m)||m.map?.isCompressedTexture)return
  const r=colocar(m.map)
  if(!r)return
  const key=(o.userData.frenteJL?'frente:':'')+(m.transparent?'alfa':m.map&&m.isMeshBasicMaterial?'foto':'sol')
  if(!grupos.has(key))grupos.set(key,[])
  const g=o.geometry.clone().applyMatrix4(o.matrixWorld),n=g.attributes.position.count
  if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
  if(!g.attributes.normal)g.computeVertexNormals()
  const tint=new Float32Array(n*4),rect=new Float32Array(n*4),uv=new Float32Array(n*2)
  const v=new T.Vector2(),color=new T.Color()
  m.map?.updateMatrix()
  for(let i=0;i<n;i++){
   color.copy(m.color)
   if(m.vertexColors&&g.attributes.color)color.multiply(new T.Color().fromBufferAttribute(g.attributes.color,i))
   if(m.emissive?.getHex())color.add(m.emissive.clone().multiplyScalar(m.emissiveIntensity))
   color.toArray(tint,i*4);tint[4*i+3]=m.opacity
   rect.set(r,i*4)
   if(g.attributes.uv&&m.map){
    v.fromBufferAttribute(g.attributes.uv,i).applyMatrix3(m.map.matrix)
    if(m.map.wrapS===T.ClampToEdgeWrapping)v.x=T.MathUtils.clamp(v.x,0,.99999)
    if(m.map.wrapT===T.ClampToEdgeWrapping)v.y=T.MathUtils.clamp(v.y,0,.99999)
    v.toArray(uv,i*2)
   }
  }
  for(const k in g.attributes)if(!['position','normal'].includes(k))g.deleteAttribute(k)
  g.setAttribute('color',new T.BufferAttribute(tint,4))
  g.setAttribute('rect',new T.BufferAttribute(rect,4))
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  grupos.get(key).push(g);quitar.push(o)
 }
 for(const o of scene.children)if(o.name!=='OSM · Barrio Boyacá')incluir(o)
 const map=new T.CanvasTexture(atlas)
 map.colorSpace=T.SRGBColorSpace
 for(const [nombre,partes] of grupos){
  const key=nombre.split(':').pop()
  const options={vertexColors:true,map,side:T.DoubleSide}
  const mat=key==='sol'?new T.MeshLambertMaterial(options):new T.MeshBasicMaterial({...options,transparent:key==='alfa',depthWrite:key!=='alfa',toneMapped:false,forceSinglePass:true})
  mat.onBeforeCompile=s=>{
   s.vertexShader='attribute vec4 rect; varying vec4 region;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nregion=rect;')
   s.fragmentShader='varying vec4 region;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec2 span=region.zw/1024.;
    vec2 p=(region.xy+.5+fract(vMapUv)*(region.zw-1.))/1024.;
    diffuseColor*=textureGrad(map,p,dFdx(vMapUv)*span,dFdy(vMapUv)*span);`)
  }
  const lote=new T.Mesh(mergeGeometries(partes),mat)
  lote.userData.frenteJL=nombre.startsWith('frente:');lote.name='JL '+nombre;lote.castShadow=lote.receiveShadow=key==='sol'
  scene.add(lote);scene.userData.local.push(lote)
  partes.forEach(g=>g.dispose())
 }
 for(const o of quitar){o.removeFromParent();o.geometry.dispose()}
 scene.userData.local=scene.userData.local.filter(o=>o.parent)
}
