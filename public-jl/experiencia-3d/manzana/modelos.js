import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {KTX2Loader} from 'three/addons/loaders/KTX2Loader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'

export function cargadorGLB(render){
 const draco=new DRACOLoader().setDecoderPath('./motor15/').setWorkerLimit(1)
 const ktx=new KTX2Loader().setTranscoderPath('./motor15/').setWorkerLimit(2).detectSupport(render)
 const loader=new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder).setKTX2Loader(ktx)
 return {loader,dispose(){ktx.dispose();draco.dispose()}}
}
export async function modelos(render,recibir){
 const {loader,dispose}=cargadorGLB(render)
 const nombres=['protagonista','mesero','taxi_amarillo','moto','buseta_jl','camion_estacas','auto']
 try{
  const cola=nombres.slice(),lista={}
  async function cargar(){
   while(cola.length){
    const n=cola.shift()
    try{
     lista[n]=await loader.loadAsync('/static/modelos/'+(['mesero','protagonista'].includes(n)?'personas/':'autos/')+n+'.glb?v=17')
     recibir(n,lista)
    }catch(e){console.warn('No se pudo cargar '+n,e)}
    await new Promise(r=>setTimeout(r,40))
   }
  }
  await Promise.all([cargar(),cargar()])
 }finally{dispose()}
}

export function filtrar(scene,render,movil=false){
 const max=Math.min(movil?4:16,render.capabilities.getMaxAnisotropy()),vistas=new Set()
 function aplicar(t){
  if(!t?.isTexture||vistas.has(t)||t.isRenderTargetTexture)return
  if(movil&&!t.isCompressedTexture&&!t.isDataTexture&&!t.isCubeTexture&&t.image&&Math.max(t.image.width,t.image.height)>1024){
   const c=document.createElement('canvas'),s=1024/Math.max(t.image.width,t.image.height)
   c.width=Math.round(t.image.width*s);c.height=Math.round(t.image.height*s)
   c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);t.image=c
  }
  t.anisotropy=max;t.needsUpdate=true;vistas.add(t)
 }
 scene.traverse(o=>{
  for(const m of [o.material].flat())if(m){
   Object.values(m).forEach(aplicar)
   Object.values(m.uniforms||{}).forEach(u=>aplicar(u.value))
  }
 })
}
