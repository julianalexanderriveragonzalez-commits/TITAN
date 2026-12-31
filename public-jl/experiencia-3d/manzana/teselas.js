import * as T from 'three'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {TilesRenderer} from '3d-tiles-renderer/three'
import {GoogleCloudAuthPlugin} from '3d-tiles-renderer/core/plugins'
import {ReorientationPlugin,GLTFExtensionsPlugin} from '3d-tiles-renderer/three/plugins'
import {recorte} from './paisaje.js'
export function iniciar({scene,camera,render,key,local,centro,giro}){
 const tiles=new TilesRenderer(),raiz=new T.Group()
 const draco=new DRACOLoader().setDecoderPath('./motor15/').setWorkerLimit(1)
 tiles.registerPlugin(new GoogleCloudAuthPlugin({apiToken:key,autoRefreshToken:false}))
 tiles.registerPlugin(new GLTFExtensionsPlugin({dracoLoader:draco,autoDispose:false,metadata:false}))
 tiles.registerPlugin(new ReorientationPlugin({lat:5.8263041*Math.PI/180,lon:-73.0455308*Math.PI/180,height:2540}))
 tiles.errorTarget=26;tiles.downloadQueue.maxJobs=2;tiles.parseQueue.maxJobs=1
 Object.assign(tiles.lruCache,{minSize:30,maxSize:90,minBytesSize:20*1024**2,maxBytesSize:54*1024**2})
 raiz.position.copy(centro);raiz.rotation.y=giro;raiz.add(tiles.group);scene.add(raiz)
 tiles.setCamera(camera)
 const aviso=document.createElement('div')
 aviso.style.cssText='position:fixed;bottom:1px;left:0;background:#111d;color:white;font:12px Arial;padding:3px;pointer-events:none'
 document.body.append(aviso);aviso.hidden=true
 const vistos=new WeakSet()
 tiles.addEventListener('load-model',({scene:model})=>model.traverse(o=>{
  for(const m of [o.material].flat())if(m&&!vistos.has(m)){
   vistos.add(m);m.fog=false;recorte(m,true)
  }
 }))
 let fallo=false,ultimo=-1e4
 tiles.addEventListener('load-error',()=>fallo=true)
 function cerrar(){
  if(!scene.userData.tiles)return
  delete scene.userData.tiles;local.visible=true;aviso.remove();raiz.removeFromParent()
  tiles.dispose();draco.dispose();window.USAR_GOOGLE_TILES=false
 }
 scene.userData.tiles=()=>{
  if(fallo||!window.USAR_GOOGLE_TILES)return cerrar()
  if(performance.now()-ultimo<150)return
  ultimo=performance.now()
  try{
   camera.updateMatrixWorld();raiz.updateMatrixWorld(true)
   tiles.setResolutionFromRenderer(camera,render);tiles.update()
   local.visible=aviso.hidden=!tiles.visibleTiles.size
   aviso.textContent='Google Maps · '+tiles.getAttributions().filter(a=>a.type==='string').map(a=>a.value).join(' · ')
  }catch{cerrar()}
 }
 window.addEventListener('pagehide',e=>{if(!e.persisted)cerrar()})
}
