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
 part(table,0,.745,0,1.32,.08,1.1,wood,new RoundedBoxGeometry(1,1,1,2,.065))
 scene.userData.contact(table,0,0,2,1.8)
 scene.userData.contact(chair,0,0,.98,.91)
 part(table,0,.36,0,.12,.72,.12,black,cylinder)
 part(table,0,.035,0,.66,.07,.66,black,cylinder)
 part(chair,0,.43,0,.5,.07,.48,wood)
 part(chair,0,.89,.225,.49,.1,.05,wood)
 for(let k=-2;k<=2;k++)part(chair,k*.073,.65,.216,.022,.42,.023,wood)
 for(const side of [-1,1]){
   part(chair,.19*side,.22,-.19,.045,.44,.045,black)
   part(chair,.19*side,.47,.19,.045,.94,.045,black)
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
 // Contenedores GLB autocontenidos, orientación +Z, clips in situ y sin desplazamiento de raíz.
 async function load(actor,file){
   const ctrl=new AbortController()
   const timer=setTimeout(()=>{ctrl.abort();onTimeout()},12000)
   try{
     const response=await fetch('/static/modelos/'+file,{signal:ctrl.signal})
     if(!response.ok||Number(response.headers.get('content-length'))>8000000)return
     const bytes=await response.arrayBuffer()
     if(bytes.byteLength>8000000||bytes.byteLength<20||new DataView(bytes).getUint32(0,true)!==0x46546c67)return
     const glb=await loader.parseAsync(bytes,'/static/modelos/')
     if(ctrl.signal.aborted)return
     const clips={}
     for(const [name,regex] of Object.entries({
       walk:/walk|caminar/i,idle:/idle|de pie|reposo/i,sit:/^sit$|sit down|sentarse/i,
       eat:/^eat|eating|comer/i,talk:/talk|hablar/i,wave:/wave|salud/i,carry:/carry|plato|llevar/i
     }))clips[name]=glb.animations.find(c=>c.duration>0&&regex.test(c.name.trim()))
     const needed=actor.staff?['walk','idle','talk']:['walk','idle','wave','sit','eat','talk']
     const missing=needed.filter(key=>!clips[key])
     if(missing.length)return console.warn(file,'Faltan clips',missing)
     const model=glb.scene,box=new T.Box3().setFromObject(model)
     const height=box.max.y-box.min.y
     if(!(height>0))return
     const scale=1.78/height
     const holder=new T.Group();holder.scale.setScalar(scale);holder.position.y=-box.min.y*scale;holder.add(model)
     model.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})
     model.visible=false;actor.root.add(holder)
     actor.ready={model,clips,mixer:new T.AnimationMixer(model)}
   }catch{ /* El personaje articulado permanece disponible. */ }
   finally{clearTimeout(timer)}
 }
 function actor(staff){
   const root=joint(scene),body=joint(root),hip=joint(body,0,.91,0)
   const skin=staff?0xbd7956:0xd9926c,shirt=staff?0xbc2c1f:0x16605b,jeans=staff?black:0x253958
   part(hip,0,.25,0,.415,.615,.29,shirt,oval)
   part(hip,0,.53,0,.124,.17,.124,skin,cylinder)
   const head=joint(hip,0,.65,.018)
   part(head,0,0,0,.267,.332,.282,skin,oval)
   part(head,0,.089,-.022,.284,.21,.299,0x311e17,oval)
   part(head,0,-.015,.139,.045,.045,.049,skin,oval)
   let bag
   if(staff){
     part(hip,0,.035,.142,.36,.52,.026,cream)
     part(head,0,.13,0,.295,.097,.29,shirt,cylinder)
     part(head,0,.082,.122,.252,.018,.18,shirt,oval)
   }else bag=part(hip,0,.25,-.163,.36,.435,.186,0xa25d31,oval)
   const limbs=[]
   for(const side of [-1,1]){
     part(head,.055*side,.021,.128,.027,.032,.018,black,oval)
     const leg=joint(hip,.11*side,0,0),knee=joint(leg,0,-.418,0)
     part(leg,0,-.185,0,.174,.5,.19,jeans,oval)
     part(knee,0,-.177,0,.14,.466,.16,jeans,oval)
     part(knee,0,-.413,.039,.155,.125,.27,black,oval)
     const arm=joint(hip,.227*side,.42,0),elbow=joint(arm,0,-.307,0)
     part(arm,0,-.138,0,.143,.366,.15,shirt,oval)
     part(elbow,0,-.145,0,.104,.353,.105,skin,oval)
     limbs.push({leg,knee,arm,elbow,side})
   }
   const a={root,body,hip,head,limbs,staff,bag}
   scene.userData.contact(root,0,0,.94,.76)
   load(a,staff?'mesero.glb':'avatar_cliente.glb')
   return a
 }
 const guest=actor(false),staff=actor(true)
 const entrance=path([[0,0,5],[.15,0,2],[0,0,0]])
 const inside=path([[0,0,0],[-.18,0,-2],[0,0,-4.48]])
 const service=path([[1.15,0,-5.45],[1.25,0,-6.42],[.5,0,-6.72],[-3.3,0,-6]])
 const tray=V(0,0,0),target=V(0,.787,-5.14)
 function pose(a,t,walk,sit,bite,carry,wave,talk){
   a.root.position.y=a.root.position.z>2?-.08:0
   if(a.bag)a.bag.visible=sit<.25
   const step=Math.sin(t*9)*walk
   a.hip.position.y=.91-.35*sit+.038*Math.abs(step)
   a.head.rotation.y=talk*.33*Math.sin(4*t)+(a.staff?0:-.63*sit)
   a.head.rotation.x=.22*bite+.085*Math.sin(t*12)*talk
   for(const {leg,knee,arm,elbow,side} of a.limbs){
     leg.rotation.x=step*side*.51-sit*1.5
     knee.rotation.x=Math.max(0,step*side)*.58+sit*1.49
     arm.rotation.x=.38*side*step*(1-carry)-.92*carry-.55*sit
     elbow.rotation.x=-.2-.49*carry-.65*sit
     if(side<0){arm.rotation.x-=.29*bite+wave*1.86;elbow.rotation.x-=1.12*bite+.65*wave;arm.rotation.z=-wave*(.52+.28*Math.sin(15*t))}
   }
   if(!a.asset)return
   const {model,mixer,clips}=a.asset
   a.body.visible=false;model.visible=true
   // El gesto de saludo manda sobre la marcha. Talk del cliente empieza sentado.
   const seated=sit>0
   const clip=wave&&clips.wave?clips.wave:carry?(clips.carry||clips.walk):seated?
     (t>=8.1&&t<9.3||t>=13.35&&t<15.5?clips.talk:t>=11.6&&t<16?clips.eat:clips.sit):
     walk?clips.walk:talk?clips.talk:clips.idle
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
     if(a.ready&&!a.asset)a.asset=a.ready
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
     pose(guest,manual.time,+manual.walk,0,0,0,manual.wave,manual.wave)
     chair.position.set(-1.3,0,-3.68);plate.visible=false
     service.getPointAt(0,staff.root.position);staff.root.rotation.y=-1.26
     pose(staff,manual.time,0,0,0,0,0,0);return
   }
   const sit=ease(t,6.34,7)
   chair.position.set(-1.3*(1-ease(t,5.96,6.6)),0,-3.68-.82*sit)
   const bite=(.5-.5*Math.cos((t-11.6)*5))*ease(t,11.6,12)*(1-ease(t,15.5,16))
   pose(guest,t,(1-wave)*(1-ease(t,6.15,6.45)),sit,bite,0,wave,t>=7&&t<9||t>13?1:0)
   const out=ease(t,7.4,9.05),back=ease(t,9.17,10.97)
   const u=out-back
   service.getPointAt(u,staff.root.position)
   const moving=u>0&&u<1
   const tangent=service.getTangentAt(u)
   staff.root.rotation.y=moving?Math.atan2(tangent.x,tangent.z)+(back?pi:0):-1.26
   const carry=ease(t,8.95,9.21)*(1-ease(t,11.12,11.5))
   pose(staff,t,+moving,0,0,carry,ease(t,5,5.45)*(1-ease(t,6.5,7)),!moving&&((t>=5&&t<7.4)||(t>=11&&t<13.35))?1:0)
   plate.visible=t>=9
   tray.set(0,1.12,.52).applyQuaternion(staff.root.quaternion).add(staff.root.position)
   plate.position.copy(tray).lerp(target,ease(t,10.98,11.45))
   drink.visible=/bebida/i.test(dish);bowl.visible=/almuerzo/i.test(dish)
   roast.visible=!drink.visible&&!bowl.visible;sides.visible=/bandeja/i.test(dish)
 }
}
