export function detalles({T,scene,box,add,plane,floor,tex,shadow,block,basic}){
 block(6,4.1,4.12,1.87)
 // Follaje de la foto del separador, con máscara de cielo y borde irregular.
 const map=tex.hojas.map,canvas=document.createElement('canvas')
 canvas.width=247;canvas.height=198
 const c=canvas.getContext('2d');c.drawImage(map.image,0,0)
 const img=c.getImageData(0,0,247,198),d=img.data
 for(let i=0;i<d.length;i+=4){
   const u=(i/4%247-124)/124,v=(Math.floor(i/988)-101)/104
   if(d[i+2]>d[i+1]+3||d[i]>185||u*u+v*v>1+.071*Math.sin(35*u)+.045*Math.sin(55*v))d[i+3]=0
 }
 c.putImageData(img,0,0);map.image=canvas;map.needsUpdate=true
 const leaves=basic(map,{alphaTest:.46,side:T.DoubleSide})
 // Arbolado en los tramos de separador que continúan a ambos lados del cruce
 const puntos=[]
 for(let i=0;i<10;i++)puntos.push([-31-i*10.7,12.5-i*.15])
 for(let i=0;i<6;i++)puntos.push([26+9*i,12.86+i*.13])
 for(let i=0;i<8;i++)puntos.push([-15.13, -5-i*4.12])
 for(let i=0;i<7;i++)puntos.push([24+i*10,1.95])
 function inst(geo,m,n,fn){
  const batch=new T.InstancedMesh(geo,m,n)
  for(let i=0;i<n;i++){
   const o=new T.Object3D()
   fn(o,i);o.updateMatrix();batch.setMatrixAt(i,o.matrix)
  }
  if(m===leaves)batch.castShadow=true
  scene.add(batch)
 }
 inst(new T.CylinderGeometry(.065,.145,1,9),new T.MeshLambertMaterial({color:0x664c39}),puntos.length,(o,i)=>{
  const [x,z]=puntos[i];block(x,z,.24,.24)
  o.position.set(x,1.85,z);o.scale.y=3.72;o.rotation.z=.044*Math.sin(i*42)
 })
 inst(new T.PlaneGeometry(),leaves,puntos.length*3,(o,i)=>{
  const j=Math.floor(i/3),[x,z]=puntos[j],s=(j>=16?2.64:4.6)+.62*Math.cos(j*43)
  o.position.set(x,3.66+.45*Math.cos(j)+.09*(i%3),z)
  o.scale.set(s,s*.86,1);o.rotation.y=i*1.045
 })
 inst(new T.PlaneGeometry(),shadow,puntos.length,(o,i)=>{
  const [x,z]=puntos[i];o.position.set(x+1,.013,z+.59);o.rotation.x=-Math.PI/2;o.scale.set(6.3,4.5,1)
 })
 for(const [a,b] of [[-133,-27],[24,91]]){
  for(let x=a;x<b;x+=4.5)floor(x,-.09,8.7,2.15,.088,0xe2c371)
 }
 for(const [a,b] of [[-7.5,10.8],[3,10.9],[13,10.85]]){
   block(a,b,.35,.35)
   add(new T.CylinderGeometry(.084,.175,4,13),0x6b5341,a,2,b)
   for(let i=0;i<4;i++){
    const angle=i*1.63+a,t=angle+.5
    const copa=plane(a+.62*Math.cos(t),4.52+.44*Math.sin(angle*3),b+.54*Math.sin(t),3.44,3.71,leaves,angle)
    copa.castShadow=true
    const rama=add(new T.CylinderGeometry(.04,.106,2.02,7),0x544031,a+.27*Math.cos(t),3.19,b+.27*Math.sin(t))
    rama.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(.63*Math.cos(t),1.82,.63*Math.sin(t)).normalize())
   }
   floor(a,-.093,b-1.96,6.7,4.6,shadow)
 }
}
