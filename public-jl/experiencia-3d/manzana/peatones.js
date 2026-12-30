import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
export function avatar(asset,height,color,{scene,floor,shadow,damp}){
 const model=clone(asset.scene),root=new T.Group()
 root.add(model);scene.add(root)
 model.scale.multiplyScalar(height/21.2)
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;const m=o.material;o.material=new T.MeshStandardMaterial({color:m.name==='T-shirt'?color:m.name==='short'?0x293444:m.color,map:m.map,side:m.side,roughness:['iris','pupil'].includes(m.name)?.24:m.name==='skin'?.64:.88})}})
 const mixer=new T.AnimationMixer(model)
 const idle=mixer.clipAction(asset.animations.find(a=>a.name==='Idle')).play()
 const walk=mixer.clipAction(asset.animations.find(a=>a.name==='Walking')).play()
 let weight=0;walk.setEffectiveWeight(0)
 const shade=floor(0,0,0,1.05,.68,shadow)
 return {root,step(dt,dist){
  weight=damp(weight,Math.min(1,dist/Math.max(.001,dt)/.65),13,dt)
  idle.setEffectiveWeight(1-weight);walk.setEffectiveWeight(weight)
  walk.timeScale=dist*walk.getClip().duration/(Math.max(.001,dt)*1.86*height/1.72)
  mixer.update(dt)
  shade.position.copy(root.position);shade.position.y+=.009
 }}
}
