import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
export function avatar(asset,height,color,{scene,floor,shadow,damp}){
 const model=clone(asset.scene),root=new T.Group()
 root.add(model);scene.add(root)
 model.scale.setScalar(height/1.78)
 model.traverse(o=>{if(o.isMesh){
  o.castShadow=true;o.frustumCulled=false
  o.material=o.material.clone()
  o.material.color.lerp(new T.Color(color),.21)
 }})
 const mixer=new T.AnimationMixer(model)
 function clip(name){return mixer.clipAction(T.AnimationClip.findByName(asset.animations,name))}
 const idle=clip('idle').play(),walk=clip('walk').play()
 const saludo=clip('wave'),servicio=asset.animations.some(a=>a.name==='servir')?clip('servir'):null
 let weight=0,accion=null
 walk.setEffectiveWeight(0)
 const shade=floor(0,0,0,1.05,.78,shadow)
 function gesto(a){
  if(!a||accion)return
  accion=a;a.reset().setLoop(T.LoopOnce,1).play()
 }
 return {root,shade,saludar:()=>gesto(saludo),servir:()=>gesto(servicio),step(dt,dist){
  weight=damp(weight,Math.min(1,dist/Math.max(.001,dt)/.65),13,dt)
  let mix=0
  if(accion){
   const resto=accion.getClip().duration-accion.time
   mix=Math.min(1,accion.time*5,Math.max(0,resto*5))*(1-weight)
   accion.setEffectiveWeight(mix)
   if(resto<=dt){accion.stop();accion=null;mix=0}
  }
  idle.setEffectiveWeight((1-weight)*(1-mix));walk.setEffectiveWeight(weight*(1-mix))
  walk.timeScale=Math.min(1.92,dist*walk.getClip().duration/(Math.max(.001,dt)*1.48*height/1.72))
  mixer.update(dt)
  shade.position.copy(root.position);shade.position.y+=.009
 }}
}
