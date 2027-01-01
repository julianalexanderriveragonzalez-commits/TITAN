import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'

export async function superficies(tex,movil=false){
 const loader=new T.TextureLoader()
 const [map,normalMap,roughnessMap,bumpMap]=await Promise.all((movil?['diff','nor_gl']:['diff','nor_gl','rough','disp']).map(async tipo=>{
  const t=await loader.loadAsync('/static/texturas/asphalt_04_'+tipo+'.jpg')
  t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(224,224)
  if(tipo==='diff')t.colorSpace=T.SRGBColorSpace
  return t
 }))
 tex.asfalto=new T.MeshStandardMaterial({map,normalMap,roughnessMap:roughnessMap??null,bumpMap:bumpMap??null,normalScale:new T.Vector2(.65,.65),bumpScale:.012})
 await Promise.all(['red_brick','concrete_wall_007'].map(async nombre=>{
  const [map,roughnessMap,bumpMap]=await Promise.all((movil?['diff']:['diff','rough','disp']).map(async tipo=>{
   const t=await loader.loadAsync('/static/texturas/'+nombre+'_'+tipo+'.jpg')
   t.wrapS=t.wrapT=T.RepeatWrapping
   if(tipo==='diff')t.colorSpace=T.SRGBColorSpace
   return t
  }))
  tex[nombre]=new T.MeshStandardMaterial({map,roughnessMap:roughnessMap??null,bumpMap:bumpMap??null,bumpScale:nombre==='red_brick'?.034:.016})
 }))
}

export async function entorno(scene,render){
 const hdr=await new RGBELoader().loadAsync('/static/modelos/venice_256.hdr')
 const generador=new T.PMREMGenerator(render)
 try{
  const rt=generador.fromEquirectangular(hdr)
  scene.environment=rt.texture
  window.addEventListener('pagehide',e=>{if(!e.persisted)rt.dispose()},{once:true})
 }finally{generador.dispose();hdr.dispose()}
}
