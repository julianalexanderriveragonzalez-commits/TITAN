import * as T from 'three'

// Un solo interlocutor activo. La distancia menor manda en tercera persona.
export function conversaciones(scene,camera){
 const pares=[],visitantes=[]
 let listener,activo,datos,habilitado=false,fin=0
 const origen=new T.Vector3()
 function registrar(id,a,b){
  const punto=new T.Group()
  punto.position.lerpVectors(a.root.position,b.root.position,.5)
  punto.position.y+=1.5
  scene.add(punto)
  pares.push({id,punto,actores:[a,b],proxima:0})
 }
 function invitar(actor,x,z,giro){
  actor.root.position.set(x,0,z);actor.root.rotation.y=giro
  visitantes.push(actor)
  return actor
 }
 let vozIntro
 function parar(){
  vozIntro?.stop();vozIntro=null
  if(activo?.sonido.isPlaying)activo.sonido.stop()
  if(activo)activo.proxima=listener.context.currentTime+6
  activo=null
 }
 async function activar(ctx,on){
  habilitado=on
  if(!on){parar();return}
  if(listener)return
  T.AudioContext.setContext(ctx)
  listener=new T.AudioListener()
  // Posición virtual del oyente entre el jugador y la cámara.
  scene.add(listener)
  try{
   const r=await fetch('/static/audios/dialogos/dialogos.json',{cache:'no-cache'})
   if(!r.ok)throw Error(r.status)
   datos=await r.json()
   await Promise.all(datos.map(async d=>{d.buffer=await new T.AudioLoader().loadAsync(d.ruta)}))
  }catch(e){console.warn('Conversaciones',e)}
 }
 function paso(dt,pos){
  for(const a of visitantes){
   const d=a.root.position.distanceTo(pos)
   a.shade.visible=a.root.visible=d<27
   if(a.root.visible){a.detalle(d);a.step(dt,0)}
  }
  if(!habilitado||!datos)return
  const t=listener.context.currentTime
  origen.copy(pos);origen.y+=1.5
  listener.quaternion.copy(camera.quaternion)
  let cerca,dist=8
  for(const par of pares){
   const p=par.punto.position
   const d=Math.min(p.distanceTo(camera.position),p.distanceTo(origen))
   if(d<dist){dist=d;cerca=par}
  }
  if(activo&&(activo!==cerca||t>=fin))parar()
  if(!cerca)return
  const p=cerca.punto.position
  listener.position.copy(p.distanceTo(camera.position)<p.distanceTo(origen)?camera.position:origen)
  const d=datos.find(x=>x.id===cerca.id)
  if(!d?.buffer)return
  if(!activo&&t>=cerca.proxima){
   if(!cerca.sonido){
    const s=new T.PositionalAudio(listener)
    s.setBuffer(d.buffer).setDistanceModel('linear').setRefDistance(1).setMaxDistance(8).setRolloffFactor(1)
    s.setVolume(.86);cerca.punto.add(s);cerca.sonido=s
   }
   activo=cerca;fin=t+d.buffer.duration;activo.sonido.play()
  }
  if(activo)activo.actores[+(t>=fin-d.buffer.duration+d.cambio)].hablar()
 }
 function bienvenida(){
  if(!habilitado||!listener||document.hidden)return
  const ctx=listener.context
  const d=datos?.find(x=>x.id==='tienda')
  if(!d?.buffer)return
  const saludo=ctx.createBufferSource(),g=ctx.createGain()
  saludo.buffer=d.buffer;saludo.connect(g).connect(listener.getInput())
  g.gain.value=0;g.gain.linearRampToValueAtTime(.72,ctx.currentTime+.28)
  saludo.start()
  for(const par of pares)par.proxima=ctx.currentTime+d.buffer.duration+1
  vozIntro=saludo
 }
 return {bienvenida,registrar,invitar,visitantes,activar,paso,parar}
}
