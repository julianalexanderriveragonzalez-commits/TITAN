// La órbita de barrio boyaca.esp tiene cinco claves N, O, S, E, N.
// Se comprime la duración y el radio para encuadrar la manzana en escala local.
import {Vector3,Quaternion,MathUtils} from 'three'
const smooth=x=>MathUtils.smoothstep(x,0,1)
const $=id=>document.getElementById(id)
export function apertura(camera,scene,audio,voces,preparar){
 let run=null
 const base=new Vector3(),rotation=new Quaternion()
 function empezar(){
  if(run)return
  preparar()
  voces.parar()
  const layer=document.createElement('dialog')
  layer.id='intro32'
  layer.setAttribute('aria-label','Sobrevuelo de Duitama')
  layer.innerHTML='<div class="titulo32"><small>Duitama, Boyacá</small><strong>Barrio Boyacá</strong><span>Calle 4 # 8-139 · Surtidora de Aves JL</span></div><button type="button">Saltar Intro</button>'
  document.body.append(layer)
  layer.showModal()
  const r=run={layer,start:performance.now(),mix:0}
  layer.oncancel=e=>{e.preventDefault();fin()}
  layer.querySelector('button').onclick=fin
  const src=document.documentElement.dataset.introJl
  const ctx=audio.contexto()
  if(ctx&&audio.activo()){
   // Reproducción desde el gesto inicial, con ganancia independiente del ambiente.
   r.ctx=ctx
  }
  if(!src){ambiente(r);return}
  const video=r.video=document.createElement('video')
  video.playsInline=true;video.setAttribute('webkit-playsinline','')
  video.disablePictureInPicture=true
  video.muted=!r.ctx
  layer.prepend(video)
  if(r.ctx){
   r.source=ctx.createMediaElementSource(video)
   r.gain=ctx.createGain()
   r.source.connect(r.gain).connect(ctx.destination)
  }
  const fallback=()=>{
   if(run!==r||!r.video)return
   liberar(r);r.start=performance.now();ambiente(r)
  }
  function reloj(ms){clearTimeout(r.timer);r.timer=setTimeout(fallback,ms)}
  video.onerror=fallback
  video.onended=fin
  video.onwaiting=()=>reloj(2000)
  video.onplaying=()=>{clearTimeout(r.timer);video.classList.add('visible')}
  reloj(2000)
  video.src=src
  video.play().catch(fallback)
 }
 function ambiente(r){
  if(!r.ctx||r.ambiente)return
  r.ambiente=true
  // La pista corta decae sola al incorporarse el tráfico espacial.
  const ctx=r.ctx
  fetch('/static/audios/ambiente_calle4.mp3').then(res=>res.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
   if(run!==r)return
   const source=r.bed=ctx.createBufferSource(),gain=r.bedGain=ctx.createGain()
   source.buffer=buffer;source.connect(gain).connect(ctx.destination)
   const t=ctx.currentTime
   gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.65,t+.65)
   source.start()
  }).catch(()=>{})
 }
 function liberar(r){
  clearTimeout(r.timer)
  const v=r.video
  if(!v)return
  r.video=null
  v.onerror=v.onplaying=v.onwaiting=v.onended=null
  v.pause();v.removeAttribute('src');v.load();v.remove()
  r.source?.disconnect();r.gain?.disconnect()
 }
 function fin(){
  if(!run)return
  const r=run;run=null
  liberar(r)
  if(r.bed){
   const t=r.ctx.currentTime
   r.bedGain.gain.cancelScheduledValues(t)
   r.bedGain.gain.setTargetAtTime(0,t,.14);r.bed.stop(t+.8)
  }
  r.layer.close();r.layer.remove()
  preparar()
  if(r.ctx)voces.bienvenida()
 }
 function paso(ahora){
  const r=run
  if(!r)return
  const v=r.video
  const left=v?(Number.isFinite(v.duration)?v.duration-v.currentTime:Infinity):8-(ahora-r.start)/1000
  if(left<=0){fin();return}
  if(v&&left>1.2)return
  const k=smooth(1-left/1.2)
  if(v&&!r.fade){
   r.fade=true
   v.style.transition='opacity '+left+'s ease-in-out';v.style.opacity='0'
   ambiente(r)
  }
  r.mix=v?k:.18+.82*k
  if(r.gain)r.gain.gain.setTargetAtTime(1-k,r.ctx.currentTime,.035)
  if(left<1.2)r.layer.classList.add('salida')
  base.copy(camera.position);rotation.copy(camera.quaternion)
  const t=v?1:smooth(1-(left-1.2)/6.8)
  const angle=2*Math.PI*t
  const d=38-17*t
  camera.position.set(-4- d*Math.sin(angle),41-33*t,4+d*Math.cos(angle))
  camera.lookAt(1,2,0)
  camera.position.lerp(base,k);camera.quaternion.slerp(rotation,k)
  if(scene.fog?.isFogExp2)scene.fog.density*=.44+.56*k
 }
 addEventListener('pagehide',fin)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)fin()})
 addEventListener('keydown',e=>{if(run&&e.key!=='Escape')e.stopImmediatePropagation()},true)
 return {empezar,paso,get activa(){return !!run},get mezcla(){return run?.mix??1}}
}
