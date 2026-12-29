import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'

const base='/static/modelos/'
const demo='https://threejs.org/examples/models/gltf/Soldier.glb'
const files={idle:'idle',walk:'caminar',wave:'saludar',sit:'sentarse',eat:'comer',talk:'hablar',carry:'servir'}
const aliases={idle:/idle|reposo|de pie/i,walk:/walk|caminar/i,wave:/wave|salud/i,sit:/^sit|sentar/i,eat:/^eat|comer/i,talk:/talk|hablar/i,carry:/carry|servir|plato/i}
const key=name=>name.replace(/^.*mixamorig[:_0-9]*/i,'').toLowerCase()
let sample,fbx
async function read(url,loader){
 const res=await fetch(url,{signal:AbortSignal.timeout(15000)})
 if(!res.ok||Number(res.headers.get('content-length'))>16000000)return
 const buf=await res.arrayBuffer()
 if(buf.byteLength>16000000||buf.byteLength<20)return
 if(url.endsWith('.fbx')){
   fbx??=import('three/addons/loaders/FBXLoader.js').then(({FBXLoader})=>new FBXLoader())
   const scene=(await fbx).parse(buf,base)
   return {scene,animations:scene.animations}
 }
 if(new DataView(buf).getUint32(0,true)===0x46546c67)return loader.parseAsync(buf,base)
}
async function optional(url,loader){
 try{return await read(url,loader)}catch(e){console.warn('Recurso de personaje omitido',url,e.message)}
}
// Mixamo requiere el mismo esqueleto para todos los clips de un personaje.
// Conservar únicamente el descenso de cadera, sin duplicar la ruta del juego.
function bind(clip,bones){
 const tracks=[]
 for(const src of clip.tracks){
   const [name,prop]=src.name.split('.'),bone=bones[key(name)]
   if(!bone)continue
   if(prop==='quaternion'){
     const tr=src.clone();tr.name=bone.name+'.quaternion';tracks.push(tr)
   }else if(prop==='position'&&key(name)==='hips'){
     const tr=src.clone(),v=tr.values,rest=bone.position
     tr.name=bone.name+'.position'
     const unit=Math.abs(rest.y/(v[1]||1))||1
     for(let j=0;j<v.length;j+=3){v[j]=rest.x;v[j+1]*=unit;v[j+2]=rest.z}
     tracks.push(tr)
   }
 }
 if(tracks.length)return new T.AnimationClip(clip.name,clip.duration,tracks)
}
export async function humano(actor,loader){
 const id=actor.staff?'mesero':'viajero'
 let asset,source
 for(const file of [id+'.glb',id+'.fbx',...(!actor.staff?['avatar_cliente.glb']:[])]){
   asset=await optional(base+file,loader)
   if(asset){source=file;break}
 }
 const preview=!asset
 if(preview){
   sample??=optional(demo,loader)
   const shared=await sample
   if(!shared)return
   asset={scene:clone(shared.scene),animations:shared.animations};source='Soldier.glb'
 }
 const model=asset.scene,bones={},clips={}
 model.traverse(o=>{
   if(o.isBone)bones[key(o.name)]=o
   if(o.isMesh){
     o.castShadow=o.receiveShadow=true
     if(preview&&actor.staff&&o.material.color){
       o.material=o.material.clone();o.material.color.multiply(new T.Color(0xffad97))
     }
   }
 })
 for(const [role,re] of Object.entries(aliases)){
   const action=asset.animations.find(a=>a.duration>0&&re.test(a.name))
   if(action)clips[role]=source.endsWith('.fbx')?bind(action,bones):action
 }
 // Aceptar un FBX With Skin que traiga la pose de reposo sin nombre.
 clips.idle??=asset.animations[0]||new T.AnimationClip('Reposo',1,[])
 const holder=new T.Group()
 holder.add(model)
 if(preview)holder.rotation.y=Math.PI
 const mixer=new T.AnimationMixer(model)
 const idle=mixer.clipAction(clips.idle).play()
 mixer.update(0)
 holder.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(holder,true),h=box.max.y-box.min.y
 if(!Number.isFinite(h)||h<=0)return
 const scale=1.78/h
 holder.scale.setScalar(scale);holder.position.y=-box.min.y*scale
 idle.stop()
 holder.visible=false
 actor.root.add(holder)
 actor.ready={model:holder,clips,mixer,bones,ground:holder.position.y}
 console.info('JL · '+id+' · '+source)
 if(preview)return
 // Las animaciones son independientes. Un archivo ausente no invalida el cuerpo.
 for(const role of actor.staff?['idle','walk','talk','carry','wave']:['idle','walk','wave','sit','eat','talk']){
   if(clips[role]&&!(role==='idle'&&!aliases.idle.test(clips.idle.name)))continue
   const external=await optional(base+id+'_'+files[role]+'.fbx',loader)
   if(!external?.animations.length)continue
   const bound=bind(external.animations[0],bones)
   if(bound)clips[role]=bound
 }
}

// Gestos auxiliares si el modelo solo trae Idle y Walk. Las direcciones
// son locales al avatar, independientes de la escala y giro de cada FBX.
export function gesture(a,t,sit,bite,carry,wave,talk,clip){
 const {model,bones:b,clips:c,ground}=a.asset
 const seated=sit&&clip!==c.sit&&clip!==c.eat&&clip!==c.talk
 model.position.y=ground-(seated?.36*sit:0)
 if(!b.hips)return
 const q=new T.Quaternion(),world=a.root.getWorldQuaternion(new T.Quaternion())
 function aim(name,end,x,y,z,weight=1){
   const bone=b[name],child=b[end]
   if(!bone||!child)return
   const current=bone.getWorldQuaternion(new T.Quaternion())
   const from=child.position.clone().normalize().applyQuaternion(current)
   const to=new T.Vector3(x,y,z).normalize().applyQuaternion(world)
   q.setFromUnitVectors(from,to).multiply(current)
   bone.quaternion.slerp(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(q),weight)
 }
 for(const side of ['left','right']){
   if(seated){
     aim(side+'upleg',side+'leg',0,.025,1,sit)
     aim(side+'leg',side+'foot',0,-1,.06,sit)
     aim(side+'arm',side+'forearm',0,-1,.38,sit)
     aim(side+'forearm',side+'hand',0,.1+bite*2,1-bite,sit)
   }
   if(carry&&!c.carry){
     aim(side+'arm',side+'forearm',0,-1,.55,carry)
     aim(side+'forearm',side+'hand',0,.05,1,carry)
   }
 }
 if(wave&&!c.wave){
   aim('rightarm','rightforearm',-.8,.15,.45,wave)
   aim('rightforearm','righthand',.47*Math.sin(12*t),1,.1,wave)
 }
 if(talk&&!c.talk&&b.head)b.head.rotateX(.065*Math.sin(9*t))
}
