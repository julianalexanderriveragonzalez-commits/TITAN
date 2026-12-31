import * as T from 'three'
import {taller} from './hero.js?v=14'
export async function senales(scene){
 const r=await fetch('/static/datos/entorno22.json')
 if(!r.ok)throw Error('Nomenclatura no disponible')
 const {esquinas,puntos}=await r.json()
 const postes=taller(scene),carteles=[]
 for(const [x,z,a,b] of esquinas){
  if(Math.hypot(x-22.62,z+5.588)>405)continue
  const X=x+4.7,Z=z+4.7
  if(carteles.some(o=>Math.hypot(o.x-X,o.z-Z)<12))continue
  postes.pieza(new T.CylinderGeometry(.035,.05,2.9,5),0x44494a,X,1.4,Z)
  carteles.push({x:X,z:Z,y:2.65,a,b})
 }
 for(const [,x,z,t,a] of puntos){
  if(t==='traffic_signals'){
   postes.pieza(new T.CylinderGeometry(.08,.1,4.4,7),0xd49011,x,2.1,z)
   postes.pieza(new T.BoxGeometry(.39,1.04,.34),0x24252b,x,4,z)
   for(let j=0;j<3;j++)for(const s of [-1,1])postes.pieza(new T.CircleGeometry(.125,10),[0xe73221,0x88602a,0x155540][j],x+s*.201,4.31-j*.31,z,0,s*Math.PI/2)
  }else if(t==='pole')postes.pieza(new T.CylinderGeometry(.09,.14,7.8,6),0x928f84,x,3.9,z)
  else if(a&&a!=='Kikes'&&Math.hypot(x-22.62,z+5.588)<425)carteles.unshift({x,z,y:4.45,a,b:'',poi:true})
 }
 postes.unir()
 // Actualizar solamente etiquetas próximas en un atlas único.
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const g=new T.PlaneGeometry(1,1),mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,toneMapped:false})
 const m=new T.InstancedMesh(g,mat,32),o=new T.Object3D()
 m.frustumCulled=false;m.count=0;scene.add(m)
 g.setAttribute('celda',new T.InstancedBufferAttribute(Float32Array.from({length:32},(_,i)=>i),1))
 mat.onBeforeCompile=s=>{s.vertexShader='attribute float celda;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((mod(celda,4.)+vMapUv.x)/4.,(7.-floor(celda/4.)+vMapUv.y)/8.);')}
 let ax=Infinity,az=Infinity,prev=Infinity,lista=[]
 scene.userData.placas=(pos,yaw)=>{
  if(Math.hypot(pos.x-ax,pos.z-az)>10){
   ax=pos.x;az=pos.z;prev=Infinity
   lista=carteles.filter(o=>Math.hypot(o.x-ax,o.z-az)<72).slice(0,32)
   lista.forEach(({a,b,poi},i)=>{
    const x=i%4*256,y=Math.floor(i/4)*128
    ctx.fillStyle=poi?'#8d2820':'#143b53';ctx.fillRect(x,y,256,128)
    ctx.strokeStyle='#ffedc3';ctx.lineWidth=4;ctx.strokeRect(x+5,y+5,246,118)
    ctx.textAlign='center';ctx.fillStyle='#fff5dc';ctx.font='bold 34px Arial'
    ctx.fillText(a,x+128,y+(b?54:75),230)
    if(b)ctx.fillText(b,x+128,y+101,230)
   })
   map.needsUpdate=true;m.count=lista.length
  }
  if(Math.abs(prev-yaw)<.06)return
  prev=yaw
  lista.forEach(({x,y,z,poi},i)=>{
   o.position.set(x,y,z);o.rotation.y=yaw;o.scale.set(poi?3.6:1.55,poi?1.04:.69,1)
   o.updateMatrix();m.setMatrixAt(i,o.matrix)
  })
  m.instanceMatrix.needsUpdate=true
 }
}
