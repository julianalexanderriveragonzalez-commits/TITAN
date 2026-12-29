import * as T from 'three'


const base='/static/modelos/'
const files={idle:'idle',walk:'caminar',wave:'saludar',sit:'sentarse',eat:'comer',talk:'hablar',carry:'servir'}
const aliases={idle:/idle|reposo|de pie/i,walk:/walk|caminar/i,wave:/wave|salud/i,sit:/^sit|sentar/i,eat:/^eat|comer/i,talk:/talk|hablar/i,carry:/carry|servir|plato|entregar|serve/i}
const key=name=>name.replace(/^.*mixamorig[:_0-9]*/i,'').toLowerCase()
let fbx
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
// Usar In Place y conservar las muestras originales de la pista.
function bind(clip,bones){
 const tracks=[]
 for(const src of clip.tracks){
   const [name,prop]=src.name.split('.'),bone=bones[key(name)]
   if(!bone)continue
   if(prop==='quaternion'){
     const tr=src.clone();tr.name=bone.name+'.quaternion';tracks.push(tr)
   }else if(prop==='position'&&key(name)==='hips'){
     const tr=src.clone()
     tr.name=bone.name+'.position'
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
 if(!asset)return
 const model=asset.scene,bones={},clips={}
 model.traverse(o=>{
   if(o.isBone)bones[key(o.name)]=o
   if(o.isMesh){
     o.castShadow=o.receiveShadow=true
   }
 })
 for(const [role,re] of Object.entries(aliases)){
   const action=asset.animations.find(a=>a.duration>0&&re.test(a.name))
   if(action)clips[role]=source.endsWith('.fbx')?bind(action,bones):action
 }
 // Aceptar un FBX With Skin que traiga la pose de reposo sin nombre.
 if(!clips.idle&&source.endsWith('.fbx')&&asset.animations.length===1&&/^mixamo.com/i.test(asset.animations[0].name))clips.idle=asset.animations[0]
 if(!clips.idle){
   const rest=await optional(base+id+'_idle.fbx',loader)
   if(rest?.animations.length)clips.idle=bind(rest.animations[0],bones)
 }
 if(!clips.idle){console.warn('JL · falta Idle',id);return}
 const holder=new T.Group()
 holder.add(model)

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
 actor.ready={model:holder,clips,mixer}
 console.info('JL · '+id+' · '+source)

 // Las animaciones son independientes. Un archivo ausente no invalida el cuerpo.
 for(const role of actor.staff?['idle','walk','talk','carry']:['idle','walk','wave','sit','eat']){
   if(clips[role])continue
   const external=await optional(base+id+'_'+files[role]+'.fbx',loader)
   if(external)external.scene.traverse(o=>{
     o.geometry?.dispose()
     for(const m of [o.material].flat())if(m){
       for(const t of Object.values(m))if(t?.isTexture)t.dispose()
       m.dispose()
     }
   })
   if(!external?.animations.length)continue
   const bound=bind(external.animations[0],bones)
   if(bound)clips[role]=bound
 }
}

