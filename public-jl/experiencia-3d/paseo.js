import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
export function paseo(ui,camera,kit){
 const orbit=new OrbitControls(camera,ui.escena)
 orbit.enabled=false;orbit.enablePan=false;orbit.minDistance=.75;orbit.maxDistance=4
 orbit.maxPolarAngle=Math.PI*.54
 const keys=new Set(),alias={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
 const key=e=>alias[e.key]||e.key.toLowerCase()
 addEventListener('keydown',e=>{if(!ui.pad.hidden&&!ui.album.open&&!ui.cine.open&&['w','a','s','d'].includes(key(e))){e.preventDefault();keys.add(key(e))}})
 addEventListener('keyup',e=>keys.delete(key(e)))
 addEventListener('blur',()=>keys.clear())
 for(const b of ui.pad.querySelectorAll('[data-k]')){
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys.add(b.dataset.k)}
   b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>keys.delete(b.dataset.k)
 }
 let p
 const joy=kit?.joystick(ui,camera,()=>!orbit.enabled)
 function reset(active){
   joy?.stop();keys.clear();orbit.enabled=false;ui.orbita.setAttribute('aria-pressed','false')
   ui.manual.setAttribute('aria-pressed',String(active));ui.pad.hidden=!active;ui.mesa.disabled=true
   p={x:0,z:5,angle:Math.PI,walk:false,time:0,wave:0}
 }
 ui.orbita.onclick=()=>{
   if(ui.pad.hidden)ui.manual.click()
   joy?.stop();orbit.enabled=!orbit.enabled
   ui.orbita.setAttribute('aria-pressed',String(orbit.enabled))
   keys.clear()
 }
 function step(dt,say){
   p.time+=dt
   const turn=+keys.has('a')-keys.has('d'),dir=+keys.has('w')-keys.has('s')
   if(!p.greeted&&p.z<1.5){p.greeted=p.time;say('¡Siga vecinitos!')}
   const age=p.time-(p.greeted??-10)
   p.wave=Math.max(0,Math.min(1,age*4,(1.8-age)*4))
   p.walk=dir!==0&&!p.wave
   if(!p.wave)p.angle+=turn*dt*2
   const move=joy?.step(p,dt,dir,turn)
   const dx=Math.sin(p.angle),dz=Math.cos(p.angle)
   const valid=(x,z)=>!(joy&&((x<-2.73&&z<-2.34)||(Math.abs(x)>2.42&&z<-7.49)||(!kit.frente&&Math.abs(z)<1.41&&z<0&&Math.abs(x)>.8&&Math.abs(x)<1.55)))&&!(x<-1.1&&Math.abs(z-4)<1.25)&&!(Math.abs(Math.abs(x)-1.86)<.58&&Math.abs(z-.62)<.61)&&!(x>2.8&&(Math.abs(z+2.4)<1.43||Math.abs(z+7.25)<1.43))&&Math.abs(x)<4.5&&z<6.8&&z>-8.3&&
    !(Math.abs(z)<.5&&Math.abs(x)>.84)&&!(x<-2.75&&z<-3.7)&&
    !(Math.abs(x)<1.05&&Math.abs(z+5.45)<.98)&&!(Math.abs(x+1.3)<.54&&Math.abs(z+3.68)<.56)&&
    !(Math.abs(x-1.15)<.52&&Math.abs(z+5.45)<.55)
   if(p.walk){
     const x=p.x+(move?.x??dir*dx*2.2)*dt,z=p.z+(move?.z??dir*dz*2.2)*dt
     if(joy&&!valid(x,z)&&!valid(x,p.z)&&!valid(p.x,z))joy.stop()
     if(valid(x,p.z))p.x=x
     if(valid(p.x,z))p.z=z
   }
   if(joy&&kit.frente){
     const distance=Math.hypot(p.x-(p.lastX??0),p.z-(p.lastZ??5))
     p.phase=(p.phase||0)+distance*(p.running?4.09:5.55)
     p.walk=distance>.00001
     p.lastX=p.x;p.lastZ=p.z
   }
   const near=Math.hypot(p.x,p.z+4.45)<1.25
   ui.mesa.disabled=!near
   if(age>1.8)ui.texto.textContent=near?'Toca Sentarme para pedir.':p.z>0?(joy?'Arrastra para caminar o toca el suelo.':'Avanza hacia la puerta.'):'Acércate a la mesa central.'
   if(!orbit.enabled){
     camera.fov=62;camera.updateProjectionMatrix()
     camera.position.set(p.x-dx*2.35,1.85,p.z-dz*2.35)
     camera.lookAt(p.x,1.05,p.z)
     orbit.target.set(p.x,1.05,p.z)
   }else{
     camera.position.x+=p.x-orbit.target.x;camera.position.z+=p.z-orbit.target.z
     orbit.target.set(p.x,1.05,p.z);orbit.update()
   }
   camera.position.x=Math.max(-4.7,Math.min(4.7,camera.position.x))
   camera.position.z=Math.max(-8.65,camera.position.z)
   if(p.z*camera.position.z<0&&(Math.abs(p.x)>.85||Math.abs(p.z)>1.55))camera.position.z=Math.sign(p.z)*.26
   return p
 }
 return {reset,step}
}