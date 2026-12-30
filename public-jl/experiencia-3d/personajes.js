import {civil} from './civiles.js'
import {humano} from './humanos.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js'

// El tiempo absoluto permite volver al primer plano sin acumular transformaciones.
const V=(x,y,z)=>new T.Vector3(x,y,z)
const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b)
const path=points=>new T.CatmullRomCurve3(points.map(p=>V(...p)))
const pi=Math.PI
export function personajes(scene,onTimeout=()=>{}){
 const cube=new T.BoxGeometry(),oval=new T.SphereGeometry(.5,12,9)
 const cylinder=new T.CylinderGeometry(.5,.5,1,20)
 const materials=new Map()
 function part(parent,x,y,z,w,h,d,color,g=cube){
   if(!materials.has(color))materials.set(color,color===wood?scene.userData.wood:new T.MeshStandardMaterial({color,roughness:.68}))
   const m=new T.Mesh(g,materials.get(color))
   m.scale.set(w,h,d);m.position.set(x,y,z)
   m.receiveShadow=m.castShadow=true
   parent.add(m);return m
 }
 function joint(parent,x=0,y=0,z=0){
   const node=new T.Group();node.position.set(x,y,z);parent.add(node);return node
 }
 const wood=0x9a502a,black=0x23242a,cream=0xfff2d8
 const table=joint(scene,0,0,-5.45),chair=joint(scene)
 part(table,0,.761,0,1.51,.048,1.04,wood,new RoundedBoxGeometry(1,1,1,2,.065))
 scene.userData.contact(table,0,0,2,1.8)
 scene.userData.contact(chair,0,0,.98,.91)
 part(table,0,.729,0,1.51,.02,1.04,cream)
 part(table,0,.698,0,1.47,.045,1,black)
 for(const x of [-.68,.68])for(const z of [-.45,.45])part(table,x,.34,z,.052,.68,.052,black)
 part(chair,0,.43,0,.5,.07,.48,cream)
 part(chair,0,.89,.225,.49,.1,.05,cream)
 for(let k=-2;k<=2;k++)part(chair,k*.073,.65,.216,.022,.42,.023,cream)
 for(const side of [-1,1]){
   part(chair,.19*side,.22,-.19,.045,.44,.045,0xc29b76)
   part(chair,.19*side,.47,.19,.045,.94,.045,cream)
 }
 // Comida y bebida comparten una bandeja animada.
 const plate=joint(scene),roast=joint(plate),drink=joint(plate),sides=joint(plate),bowl=joint(plate)
 part(plate,0,.017,0,.39,.032,.39,cream,cylinder)
 part(roast,.035,.085,0,.21,.125,.205,0xbd5320,oval)
 for(const s of [-1,1]){
   part(roast,.042,.082,s*.093,.17,.08,.075,0x9e3d0a,oval)
   part(roast,.122,.08,s*.093,.057,.04,.034,cream,oval)
   part(sides,-.098,.075,s*.045,.091,.09,.091,0xeabb52,oval)
 }
 part(bowl,0,.09,0,.27,.115,.27,cream,cylinder)
 part(bowl,0,.15,0,.25,.012,.25,0xe99928,cylinder)
 part(drink,0,.14,0,.123,.22,.123,0xf5a317,cylinder)
 part(drink,0,.22,.01,.009,.21,.009,0xbe2023,cylinder).rotation.z=-.23

 const draco=new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.175.0/examples/jsm/libs/draco/gltf/')
 draco.setWorkerLimit(1)
 const loader=new GLTFLoader().setDRACOLoader(draco)
 const kit=scene.userData.jl4,mat=kit?.crearMaterialesPBR()
 function actor(staff){
   const root=joint(scene),body=kit?kit.personaje(staff,mat):civil(staff)
   root.add(body)
   const a={root,body,staff}
   scene.userData.contact(root,0,0,.94,.76)
   if(!kit)humano(a,loader).catch(e=>console.warn('JL · respaldo',e))
   return a
 }
 const guest=actor(false),staff=actor(true)
 const entrance=path([[0,0,5],[.15,0,2],[0,0,0]])
 const inside=path([[0,0,0],[-.18,0,-2],[0,0,-4.48]])
 const service=path([[1.15,0,-5.45],[1.25,0,-6.42],[.5,0,-6.72],[-3.3,0,-6]])
 const tray=V(0,0,0),target=V(0,.787,-5.14)
 function pose(a,t,walk,sit,carry,wave,talk){
   a.root.position.y=a.root.position.z>2?-.08:0
   if(kit)return kit.actualizarPersonaje(a.body,t,walk,sit,carry,wave,talk)
   if(!a.asset)return
   const {model,mixer,clips}=a.asset
   model.visible=true
   const role=wave?'wave':carry?'carry':sit?
     (t>=11.6&&t<16&&!(t>=13.35&&t<15.5)?'eat':'sit'):
     walk?'walk':talk?'talk':'idle'
   const clip=clips[role]||clips.idle
   if(a.clip!==clip){
     a.clip=clip
     const action=mixer.clipAction(clip).reset()
     if(a.action)a.action.fadeOut(.14)
     a.action=(a.action?action.fadeIn(.14):action).play()
   }
   // Muestreo absoluto para mantener sincronía con la pista de audio aun si cae el FPS.
   const start=clip===clips.eat?11.6:clip===clips.wave?(a.staff?5:2.74):
     clip===clips.talk?(a.staff?(t<9?5:11):(t<10?8.1:13.35)):0
   const dt=Math.min(.15,Math.max(0,t-(a.last??t)))
   if(wave&&a.waveStart==null)a.waveStart=t
   a.action.paused=true
   a.action.time=clip===clips.sit?sit*clip.duration:clip===clips.wave&& !a.staff?
     T.MathUtils.clamp((t-a.waveStart)/1.6,0,1)*clip.duration:
     Math.max(0,t-start)%clip.duration
   if(!wave)a.waveStart=null
   mixer.update(dt);a.last=t

 }
 let previous=0
 return function update(t,dish='Pollo asado',manual){
   for(const a of [guest,staff]){
     if(a.ready&&!a.asset){
       a.asset=a.ready
       a.body.removeFromParent();a.body.geometry.dispose();a.body.material.dispose()
     }
     if(t<previous&&a.asset){a.asset.mixer.stopAllAction();a.action=null;a.clip=null;a.waveStart=null;a.last=t}
   }
   previous=t
   if(t<4.35)entrance.getPointAt(Math.min(.83,t/3.45)+.17*ease(t,4,4.35),guest.root.position)
   else inside.getPointAt(Math.min(1,(t-4.35)/2.05),guest.root.position)
   const wave=ease(t,2.74,3.12)*(1-ease(t,3.97,4.35))
   guest.root.rotation.y=pi-2.95*wave
   if(manual){
     guest.root.position.set(manual.x,0,manual.z)
     guest.root.rotation.y=manual.angle-2.95*manual.wave
     if(kit?.frente)guest.body.userData.manual=manual
     pose(guest,manual.time,+manual.walk,0,0,manual.wave,manual.wave)
     chair.position.set(-1.3,0,-3.68);plate.visible=false
     service.getPointAt(0,staff.root.position);staff.root.rotation.y=-1.26
     pose(staff,manual.time,0,0,0,0,0);return
   }
   if(kit?.frente)guest.body.userData.manual=null
   const sit=ease(t,6.34,7)
   if(kit||guest.asset?.clips.sit)chair.position.set(-1.3*(1-ease(t,5.96,6.6)),0,-3.68-.82*sit)
   else chair.position.set(-1.3,0,-3.68)
   pose(guest,t,(1-wave)*(1-ease(t,6.15,6.45)),sit,0,wave,t>=7&&t<9||t>13?1:0)
   const out=ease(t,7.4,9.05),back=ease(t,9.17,10.97)
   const u=out-back
   service.getPointAt(u,staff.root.position)
   const moving=u>0&&u<1
   const tangent=service.getTangentAt(u)
   staff.root.rotation.y=moving?Math.atan2(tangent.x,tangent.z)+(back?pi:0):-1.26
   const carry=ease(t,8.95,9.21)*(1-ease(t,11.12,11.5))
   pose(staff,t,+moving,0,carry,0,!moving&&((t>=5&&t<7.4)||(t>=11&&t<13.35))?1:0)
   plate.visible=t>=(kit||staff.asset?.clips.carry?9:11.45)
   tray.set(0,kit?1.06:1.12,kit ? .49:.52).applyQuaternion(staff.root.quaternion).add(staff.root.position)
   if(kit?.bandeja)kit.bandeja(staff.body,tray,carry)
   plate.position.copy(tray).lerp(target,ease(t,10.98,11.45))
   drink.visible=/bebida/i.test(dish);bowl.visible=/almuerzo/i.test(dish)
   roast.visible=!drink.visible&&!bowl.visible;sides.visible=/bandeja/i.test(dish)
 }
}
