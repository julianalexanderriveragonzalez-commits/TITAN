import carrera from './carrera.js'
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
 const run=asset.animations.some(a=>a.name==='servir')?null:mixer.clipAction(T.AnimationClip.parse(carrera)).play()
 run?.setEffectiveWeight(0)
 let ritmo=0,lejos=false,alterno
 const piel=model.getObjectByName('casual-walker'),alta=piel.geometry,original=piel.material
 const saludo=clip('wave'),servicio=asset.animations.some(a=>a.name==='servir')?clip('servir'):null
 // Pistas relativas a la pose de reposo, sin desplazar la raíz.
 const pistas=[]
 for(const [nombre,angulo] of [['head',.105],['forearm_R',.32],['jaw',.075]]){
  const hueso=model.getObjectByName(nombre)
  if(!hueso)continue
  const valores=[0,1,.15,.82,0].flatMap(f=>hueso.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),f*angulo)).toArray())
  pistas.push(new T.QuaternionKeyframeTrack(nombre+'.quaternion',[0,.32,.56,.84,1.18],valores))
 }
 const hablar=mixer.clipAction(new T.AnimationClip('hablar',1.18,pistas))
 let weight=0,accion=null
 walk.setEffectiveWeight(0)
 const shade=floor(0,0,0,1.05,.78,shadow)
 function gesto(a){
  if(!a||accion)return
  accion=a;a.reset().setLoop(T.LoopOnce,1).play()
 }
 return {root,shade,
 lod(base){
  if(base.skeleton.bones.some((b,i)=>piel.skeleton.bones[i]?.name!==b.name))return
  const material=base.material.clone();material.color.lerp(new T.Color(color),.21)
  alterno={geo:base.geometry,material}
 },
 detalle(d){
  const bajo=d>(lejos?17:20)
  if(!alterno||bajo===lejos)return
  lejos=bajo;piel.geometry=bajo?alterno.geo:alta;piel.material=bajo?alterno.material:original
 },
 hablar:()=>gesto(hablar),saludar:()=>gesto(saludo),servir:()=>gesto(servicio),step(dt,dist){
  weight=damp(weight,Math.min(1,dist/Math.max(.001,dt)/.65),13,dt)
  let mix=0
  if(accion){
   const resto=accion.getClip().duration-accion.time
   mix=Math.min(1,accion.time*5,Math.max(0,resto*5))*(1-weight)
   accion.setEffectiveWeight(mix)
   if(resto<=dt){accion.stop();accion=null;mix=0}
  }
  idle.setEffectiveWeight((1-weight)*(1-mix));const velocidad=dist/Math.max(.001,dt)
  ritmo=run?damp(ritmo,T.MathUtils.smoothstep(velocidad,2.25,3.8),15,dt):0
  walk.setEffectiveWeight(weight*(1-mix)*(1-ritmo))
  if(run){run.timeScale=T.MathUtils.clamp(velocidad*run.getClip().duration/3.27,.87,1.55);run.setEffectiveWeight(weight*(1-mix)*ritmo)}
  walk.timeScale=Math.min(1.92,dist*walk.getClip().duration/(Math.max(.001,dt)*1.48*height/1.72))
  mixer.update(dt)
  shade.position.copy(root.position);shade.position.y+=.009
 }}
}
