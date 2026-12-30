// 3.1 comparte las articulaciones rígidas y los controles de la visita.
import * as T from 'three'
import * as base from './realismo4.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export {frente,actualizarFachada} from './fachadaJL.js'
export const crearFachadaJL=base.crearFachadaJL
const pi=Math.PI
export function crearMaterialesPBR(){
 const mat=base.crearMaterialesPBR()
 mat.campesina=0xf2ead8
 const c=document.createElement('canvas');c.width=c.height=512
 const ctx=c.getContext('2d')
 ctx.fillStyle='#593a24';ctx.fillRect(0,0,512,512)
 ctx.fillStyle='#ecdcb8';ctx.fillRect(0,432,512,80)
 for(const y of [9,22,51,67]){ctx.fillStyle=y%2?'#412819':'#b39260';ctx.fillRect(0,432+y,512,5)}
 for(let i=0;i<512;i+=4){
   ctx.fillStyle=i%8?'#2d190d40':'#ffeab724'
   ctx.fillRect(0,i,512,2);ctx.fillRect(i,0,1,512)
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 mat.ruana.map.dispose();mat.ruana.map=map;mat.ruana.bumpMap=map;mat.ruana.bumpScale=.018
 return mat
}
function attach(parent,geo,material){
 const mesh=new T.Mesh(geo,material);mesh.castShadow=true;parent.add(mesh);return mesh
}
function ruana(r,mat){
 const panels=[],threads=[]
 for(const side of [-1,1]){
   const geo=new T.PlaneGeometry(.72,.74,28,12),pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
     const u=pos.getX(i)/.36,v=.5-pos.getY(i)/.74
     const x=u*(.27+.09*v),fold=.013*Math.sin(19*u+v*3)*(.45+v)
     const z=side*((.178+.051*v)*(1-.42*u*u)+fold)
     pos.setXYZ(i,x,.037-.74*v-.036*u*u+.008*v*Math.cos(12*u),z)
     if(i>=pos.count-29&&i%2===0)threads.push(new T.CylinderGeometry(.005,.003,.063,5).translate(x,pos.getY(i)-.029,z))
   }
   geo.computeVertexNormals();panels.push(geo.toNonIndexed())
 }
 const shoulder=new T.LatheGeometry([[.28,-.052],[.252,.015],[.102,.054],[.073,.075]].map(p=>new T.Vector2(...p)),28).scale(1,1,.74)
 panels.push(shoulder.toNonIndexed())
 attach(r.cloak,mergeGeometries(panels),mat.ruana)
 r.fringe=attach(r.cloak,mergeGeometries(threads),new T.MeshStandardMaterial({color:0xe2cf9f}))
}
export function personaje(staff,mat){
 const o=base.personaje(staff,mat),r=o.userData
 if(!staff)ruana(r,mat)
 else{
   const apron=new T.MeshStandardMaterial({color:0x771a2a,side:T.DoubleSide})
   attach(r.torso,new T.CylinderGeometry(.201,.267,.66,18,4,true,-.81,1.62).scale(1,1,.84).translate(0,.09,0),apron)
   attach(r.torso,new T.TorusGeometry(.18,.014,5,20).rotateX(pi/2).translate(0,.067,0),apron)
   const metal=new T.MeshStandardMaterial({color:0xc7cdd1,metalness:.83,roughness:.27})
   r.tray=attach(o,mergeGeometries([new T.CylinderGeometry(.235,.228,.014,28),new T.TorusGeometry(.23,.008,6,28).rotateX(pi/2).translate(0,.009,0)]),metal)
   r.tray.visible=false
 }
 return o
}
// La bandeja sigue la muñeca en coordenadas del cuerpo, sin heredar su inclinación.
export function bandeja(body,point,carry){
 const r=body.userData
 r.tray.visible=carry>.02
 if(!r.tray.visible)return
 const pos=r.tray.position
 r.limbs[1].hand.getWorldPosition(pos)
 body.worldToLocal(pos)
 pos.x-=.115;pos.y+=.035;pos.z+=.065
 body.localToWorld(point.copy(pos));point.y+=.012
}
export function actualizarPersonaje(body,t,walk,sit,carry,wave,talk){
 const r=body.userData,manual=r.manual,run=manual?.running&&walk
 const dt=r.last==null||t<r.last?1:Math.min(.1,t-r.last)
 r.last=t
 const phase=manual?.phase??t*(r.staff?6.5:6.1)
 const w=manual?T.MathUtils.damp(r.w??0,walk,15,dt):walk
 r.w=w
 base.actualizarPersonaje(body,t,w,sit,carry,wave,talk)
 const s=Math.sin(phase),resp=Math.sin(1.7*t),weight=Math.sin(t*.45)
 r.pelvis.position.x=.012*weight*(1-w)+.016*s*w
 r.pelvis.position.y=.93-.377*sit+.004*resp*(1-w)+w*((run ? .045:.022)*s*s-.008)
 r.pelvis.rotation.set(0,.075*s*w,.018*weight*(1-w)+.026*s*w)
 r.torso.rotation.y=-.084*s*w-.04*wave
 r.torso.rotation.x+=.008*resp+(run ? .105:0)
 r.head.rotation.y=.17*Math.sin(.33*t)*(1-w)-.12*wave
 if(r.hat){
   r.hat.rotation.set(-.012+.01*w*Math.cos(2*phase),0,.035+.012*w*Math.sin(2*phase))
   r.cloak.rotation.z=.02*s*w
   r.fringe.rotation.x=-.025*w*Math.sin(2*phase+.6)
 }
 for(const {s:side,hip,knee,foot,arm,elbow,hand} of r.limbs){
   const step=-s*side
   hip.rotation.x=-(run ? .64:.44)*step*w-1.49*sit
   knee.rotation.x=1.49*sit+w*(.1+(run?1.25:.92)*Math.max(0,-side*Math.cos(phase))**1.5)
   foot.rotation.x=-.18*step*w
   if(!sit&&!wave){
     arm.rotation.x=(run ? .58:.33)*step*w+.024*side*resp*(1-w)
     elbow.rotation.x=-.17-(run ? .65:.22)*w*Math.max(0,-step)
     if(side>0&&carry){
       arm.rotation.x=T.MathUtils.lerp(arm.rotation.x,-.61,carry)
       elbow.rotation.x=T.MathUtils.lerp(elbow.rotation.x,-1.09,carry)
       hand.rotation.x=-.05*carry
     }
   }
 }
}
export function joystick(ui,camera,enabled){
 const run=document.createElement('button')
 run.type='button';run.textContent='Correr';run.style.fontSize='13px'
 run.setAttribute('aria-pressed','false');ui.pad.append(run)
 let fast=false
 run.onclick=()=>{fast=!fast;run.setAttribute('aria-pressed',String(fast));run.textContent=fast?'Andar':'Correr'}
 const joy=base.joystick(ui,camera,enabled,()=>fast?2.25:1.1)
 return {stop:joy.stop,step(p,...args){p.running=fast;return joy.step(p,...args)}}
}
