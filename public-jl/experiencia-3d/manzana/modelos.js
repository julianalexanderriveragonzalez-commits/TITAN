import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

export async function modelos(render){
 const base='https://cdn.jsdelivr.net/npm/three@0.175.0/examples/jsm/libs/'
 const draco=new DRACOLoader().setDecoderPath(base+'draco/gltf/').setWorkerLimit(1)
 const ktx=new KTX2Loader().setTranscoderPath(base+'basis/').setWorkerLimit(2).detectSupport(render)
 const loader=new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx)
 const nombres=['protagonista','mesero','taxi_amarillo','camion_estacas','moto','auto']
 try{
  const objetos=await Promise.all(nombres.map(n=>loader.loadAsync('./modelos/'+n+'.glb?v=14')))
  return Object.fromEntries(nombres.map((n,i)=>[n,objetos[i]]))
 }finally{ktx.dispose();draco.dispose()}
}

export function filtrar(scene,render){
 const max=render.capabilities.getMaxAnisotropy(),vistas=new Set()
 function aplicar(t){
  if(!t?.isTexture||vistas.has(t)||t.isRenderTargetTexture)return
  t.anisotropy=max;t.needsUpdate=true;vistas.add(t)
 }
 scene.traverse(o=>{
  for(const m of [o.material].flat())if(m){
   Object.values(m).forEach(aplicar)
   Object.values(m.uniforms||{}).forEach(u=>aplicar(u.value))
  }
 })
}
