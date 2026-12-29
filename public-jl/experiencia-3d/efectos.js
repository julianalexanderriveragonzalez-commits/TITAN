import {Vector2} from 'three'
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js'
import {SSAOPass} from 'three/addons/postprocessing/SSAOPass.js'
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js'

export function efectos(renderer,scene,camera){
 const composer=new EffectComposer(renderer),size=new Vector2()
 const ao=new SSAOPass(scene,camera,16,16,8)
 ao.kernelRadius=.26;ao.minDistance=.001;ao.maxDistance=.085
 const bloom=new UnrealBloomPass(new Vector2(16,16),.14,.32,1.07)
 composer.setPixelRatio(1)
 for(const pass of [new RenderPass(scene,camera),ao,bloom,new OutputPass()])composer.addPass(pass)
 let key=''
 return {
   draw(){
     renderer.getDrawingBufferSize(size)
     const next=size.x+'x'+size.y+scene.userData.quality
     if(next!==key){
       key=next
       composer.setSize(size.x,size.y)
       const f=scene.userData.quality==='ultra'?.75:.5
       ao.setSize(Math.max(1,size.x*f|0),Math.max(1,size.y*f|0))
     }
     composer.render()
   },
   dispose(){for(const p of composer.passes)p.dispose();composer.dispose()}
 }
}
