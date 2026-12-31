import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'
import {TilesRenderer} from '3d-tiles-renderer/three'
import {GoogleCloudAuthPlugin} from '3d-tiles-renderer/core/plugins'
import {ReorientationPlugin,GLTFExtensionsPlugin} from '3d-tiles-renderer/three/plugins'
export function iniciar(key,msg,fuentes){
 const render=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.5,12000)
 scene.background=new T.Color(0xc8dce6)
 scene.add(new T.HemisphereLight(0xffffff,0xe0ecff,2.8))
 render.domElement.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh'
 document.body.prepend(render.domElement)
 camera.position.set(50,334,242)
 const control=new OrbitControls(camera,render.domElement)
 control.minDistance=35;control.maxDistance=850;control.maxPolarAngle=1.33
 control.enableDamping=true;control.update()
 const tiles=new TilesRenderer()
 const draco=new DRACOLoader().setDecoderPath('./motor15/').setWorkerLimit(1)
 tiles.registerPlugin(new GoogleCloudAuthPlugin({apiToken:key,autoRefreshToken:false}))
 tiles.registerPlugin(new GLTFExtensionsPlugin({dracoLoader:draco,autoDispose:false,metadata:false}))
 tiles.registerPlugin(new ReorientationPlugin({lat:5.8263041*Math.PI/180,lon:-73.0455308*Math.PI/180,height:2540}))
 tiles.errorTarget=14;tiles.downloadQueue.maxJobs=4;tiles.parseQueue.maxJobs=1
 Object.assign(tiles.lruCache,{minSize:90,maxSize:170,minBytesSize:56*1024**2,maxBytesSize:96*1024**2})
 tiles.setCamera(camera);scene.add(tiles.group)
 const resize=()=>{
  render.setDrawingBufferSize(innerWidth,innerHeight,.85*devicePixelRatio+1/Math.min(innerWidth,innerHeight))
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  tiles.setResolutionFromRenderer(camera,render)
 }
 resize();addEventListener('resize',resize)
 let fallo=false,terminado=false
 const timer=setTimeout(()=>{if(!tiles.visibleTiles.size)detener('No se recibió una superficie 3D. Revisa la clave, la cuota y la cobertura.')},35000)
 function detener(error){
  if(terminado)return
  terminado=true;clearTimeout(timer)
  removeEventListener('resize',resize);render.setAnimationLoop(null)
  control.dispose();tiles.dispose();draco.dispose();render.dispose()
  if(error){msg.hidden=false;msg.textContent=error}
 }
 tiles.addEventListener('load-error',()=>{if(!tiles.visibleTiles.size)fallo=true})
 tiles.addEventListener('load-model',({scene:model})=>{
  model.traverse(o=>{if(o.material?.map)o.material.map.anisotropy=render.capabilities.getMaxAnisotropy()})
 })
 window.addEventListener('pagehide',e=>{if(!e.persisted)detener()})
 render.setAnimationLoop(()=>{
  if(fallo)return detener('Google no pudo cargar el mapa. Comprueba la clave, Map Tiles API y la facturación.')
  if(document.hidden)return
  try{
   control.update();camera.updateMatrixWorld();tiles.group.updateMatrixWorld();tiles.update()
   if(tiles.visibleTiles.size){
    clearTimeout(timer);msg.hidden=true
    const texto=tiles.getAttributions().filter(a=>a.type==='string').map(a=>a.value).join(' · ')
    if(fuentes.textContent!==texto)fuentes.textContent=texto
   }
   render.render(scene,camera)
  }catch{detener('No se pudo dibujar el mapa. Vuelve al recorrido local.')}
 })
}
