import {taller} from "./hero.js?v=14"
export function salon({T,scene,box,plane,add,block,floor,basic,cut,shadow,tex,photos,texture,surface,pi}){
 // Salón
 const tile=texture(512,512,c=>{
  c.fillStyle='#847f77';c.fillRect(0,0,512,512)
  for(let i=0;i<12000;i++){
   c.fillStyle=['#544e47','#b4aaa0','#efebe1','#796e60','#a59888'][i%5]
   c.beginPath();c.ellipse(Math.random()*512,Math.random()*512,Math.random()*3,1+Math.random()*1.7,i,0,6.29);c.fill()
  }
 });tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(5,6)
 // Oclusión fija en los encuentros del piso con las tres paredes.
 const ao=texture(128,128,c=>{
  c.fillStyle='white';c.fillRect(0,0,128,128)
  for(let i=0;i<12;i++){c.fillStyle='rgba(0,0,0,'+(.055*(1-i/12))+')'
   c.fillRect(i,0,128-2*i,128-i)}
 });ao.colorSpace=T.NoColorSpace
 floor(2.4,0,-4.5,9.66,9,new T.MeshStandardMaterial({map:tile,aoMap:ao,aoMapIntensity:.85,roughness:.48}))
 box(2.4,3.05,-4.55,9.66,.1,9,0xddd4c6)
 box(2.4,1.5,-9.1,9.66,3,.2,0xe2dace)
 // Mural, puerta de servicio y nevera al fondo, según la toma 2968
 const mural=basic(texture(1200,740,(c,w,h)=>{
   c.fillStyle='#f2efed';c.fillRect(0,0,w,h)
   c.drawImage(tex.atlas16.map.image,272,0,140,185,0,0,435,578)
   c.fillStyle='#86352d';c.beginPath();c.moveTo(0,575);c.lineTo(190,575);c.lineTo(347,740);c.lineTo(0,740);c.fill()
   c.fillStyle='#e79d32';c.beginPath();c.arc(w,0,310,0,Math.PI*2);c.fill()
   c.fillStyle='#2d2322';c.font='bold 69px sans-serif';c.fillText('El punto',443,465)
   c.fillStyle='#7c2732';c.font='italic 92px Georgia';c.fillText('del sabor ♡',495,575)
 }))
 plane(1.53,1.51,-8.979,4.84,2.98,mural)
 plane(-1.68,1.26,-8.96,1.35,2.52,cut(6,16,57,33,66))
 box(1.82,1.84,-8.94,1.03,1.01,.09,0x242225)
 box(1.82,1.32,-8.89,1.13,.045,.22,0xaca599)
 box(4.75,1.33,-8.52,1.6,2.66,.88,0x981321)
 plane(4.75,1.33,-8.066,1.59,2.65,tex.roja)
 block(4.75,-8.52,1.6,.88)
 box(2.4,.088,-8.93,9.6,.17,.07,0x29262a)
 const pipe=basic(texture(128,128,c=>{
   let g=c.createLinearGradient(0,0,128,0)
   ;['#464340','#bebbb6','#5e5d58','#fff','#696862','#aba49e','#494744'].forEach((s,i)=>g.addColorStop(i/6,s))
   c.fillStyle=g;c.fillRect(0,0,128,128)
   for(let i=0;i<128;i+=8){c.fillStyle='#221e1bab';c.fillRect(0,i,128,2);c.fillStyle='#ffffffaa';c.fillRect(0,i+2,128,1)}
 }))
 pipe.map.wrapT=T.RepeatWrapping;pipe.map.repeat.y=15
 add(new T.CylinderGeometry(.12,.12,8.95,32),pipe,5.98,2.82,-4.5).rotation.x=pi/2
 add(new T.CylinderGeometry(.12,.12,3.24,32),pipe,4.42,2.82,-8.82).rotation.z=pi/2
 for(const side of [-1,1]){
  const x=side<0?-2.06:4.65
  block(x,.42,.52,.52)
  floor(x,.008,.42,1.18,.91,shadow)
  add(new T.CylinderGeometry(.26,.19,.45,28),side<0?0x724832:0xeee7dc,x,.225,.42)
  add(new T.CylinderGeometry(.25,.25,.018,28),0x35281e,x,.45,.42)
  for(let k=0;k<18;k++){
   const a=k*2.4,r=.17*Math.sqrt(k/18),h=.77-.33*k/18
   const leaf=add(new T.SphereGeometry(1,7,7),k%3?0x47662f:0x82934b,x+r*Math.sin(a),.43+h/2,.42+r*Math.cos(a))
   leaf.scale.set(.041,h/2,.022);leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.04+k*.024
  }
 }
 box(-2.49,1.5,-4.5,.14,3,9,0xdcd5c4)
 plane(-2.405,2.44,-6.7,1.27,.69,cut(6,0,7,46,38),pi/2)
 box(-2.395,.09,-4.5,.04,.18,9,0x423c39)
 box(7.29,1.5,-4.5,.14,3,9,0xe9e3d9)
 for(const x of [-.9,2.1,5.1])for(const z of [-2,-4.5,-7]){
  add(new T.CylinderGeometry(.13,.13,.02,20),new T.MeshBasicMaterial({color:0xfff9e4}),x,2.99,z)
 }
 const glow=basic(texture(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,"white");g.addColorStop(1,"transparent");c.fillStyle=g;c.fillRect(0,0,64,64)}),{transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false,color:0xffefce})
 for(const x of [-.9,2.1,5.1])for(const z of [-2,-4.5,-7]){
  const lamp=floor(x,2.986,z,1.3,1.3,glow);lamp.rotation.x=pi/2
  add(new T.CylinderGeometry(.164,.164,.02,24),0x91867e,x,2.999,z)
 }
 // Cada lote usa un único modelo rígido con colores por vértice.
 function lote(nombre,filas,crear){
  const {pieza,unir}=taller(new T.Group())
  crear(pieza)
  const modelo=unir()
  const m=new T.InstancedMesh(modelo.geometry,modelo.material,filas.length)
  m.name=nombre;m.castShadow=m.receiveShadow=true
  filas.forEach(([x,y,z,a=0],i)=>m.setMatrixAt(i,new T.Matrix4().makeRotationY(a).setPosition(x,y,z)))
  scene.add(m)
  return m
 }
 const mesas=[],sillas=[]
 for(const x of [-1.38,2.27])for(const z of [-2.6,-5.85]){
   block(x,z,1.98,2.04)
   floor(x,.006,z,3.5,3.3,shadow)
   mesas.push([x,0,z])
   for(const a of [-1,1])for(const s of [-1,1])sillas.push([x+.53*a,0,z+.76*s,s>0?0:pi])
 }
 lote('Mesas',mesas,p=>{
  p(new T.BoxGeometry(2,.054,.94),0x17191a,0,.718,0)
  p(new T.BoxGeometry(2.05,.055,1),0xe2e3e2,0,.764,0)
  for(const a of [-1,1])for(const s of [-1,1])p(new T.BoxGeometry(.04,.74,.04),0x151617,.95*a,.37,.42*s)
 })
 const tapas=new T.InstancedMesh(new T.PlaneGeometry(2.04,.99),new T.MeshLambertMaterial({map:tex.mesa.map,color:0xd1dfed,emissive:0x343434}),mesas.length)
 mesas.forEach(([x,,z],i)=>tapas.setMatrixAt(i,new T.Matrix4().makeRotationX(-pi/2).setPosition(x,.794,z)))
 scene.add(tapas)
 lote('Sillas',sillas,p=>{
  const crema=0xf5f0e5
  p(new T.BoxGeometry(.46,.05,.44),crema,0,.46,0)
  for(const k of [-1,1])for(const j of [-1,1])p(new T.CylinderGeometry(.022,.015,.46,7),0xb8976e,.19*k,.23,.18*j,.08*j,0,-.08*k)
  for(let i=-2;i<=2;i++){
   p(new T.CylinderGeometry(.012,.012,.44,7),crema,.092*i,.68,.221-.01*i*i,.1)
   p(new T.BoxGeometry(.099,.083,.034),crema,.091*i,.91,.246-.01*i*i,0,.21*i)
  }
 })
 // Horno. El frente mira hacia -X. La chapa se conserva de la foto.
 box(6.72,1.42,-2.05,1,2.84,2.52,0x68615d)
 block(6.57,-2.05,1.27,2.52)
 // Visor lateral hacia la vitrina. Reutiliza la foto del asador, sin otra descarga.
 const visor=tex.horno.map.clone()
 visor.offset.set(.318,.24);visor.repeat.set(.648,.29)
 plane(6.63,1.485,-.776,.85,.73,basic(visor))
 for(const y of [1.1,1.87])box(6.63,y,-.766,.9,.04,.05,0xd6d1c7)
 const acero=new T.MeshStandardMaterial({color:0xd7d7d4,metalness:.68,roughness:.33})
 function chapa(u,v,w,h){
  const t=tex.horno.map.clone();t.offset.set(u,v);t.repeat.set(w,h)
  plane(5.92,.50+2.56*(v+h/2),-3.31+2.52*(u+w/2),2.52*w,2.56*h,basic(t),-pi/2)
 }
 chapa(0,.53,1,.445);chapa(0,0,1,.24);chapa(0,.24,.30,.29)
 const y0=.50+.24*2.56,y1=.50+.53*2.56
 const horno=new T.Group();scene.add(horno)
 for(const y of [y0,y1])add(new T.BoxGeometry(.48,.023,2.54),acero,6.14,y,-2.05,horno)
 for(const z of [-2.55,-.80])add(new T.BoxGeometry(.46,.76,.045),acero,6.14,(y0+y1)/2,z,horno)
 const fuego=texture(256,96,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  ;['#250b07','#bf390d','#ffae30','#7e1805','#260803'].forEach((s,i)=>g.addColorStop(i/4,s))
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.fillStyle='#2c110999';for(let i=0;i<w;i+=5)c.fillRect(i,0,2,h)
 })
 plane(6.205,(y0+y1)/2,-1.675,1.75,y1-y0,basic(fuego),-pi/2)
 const calor=new T.PointLight(0xffba76,2.4,3.5,2);calor.position.set(5.48,1.66,-1.74);scene.add(calor)
 const espadas=[1.31,1.67]
 for(const y of espadas)add(new T.CylinderGeometry(.012,.012,1.76,9),acero,6.022,y,-1.675,horno).rotation.x=pi/2
 const presas=espadas.flatMap(y=>[-2.29,-1.88,-1.47,-1.06].map(z=>[6.022,y,z]))
 const pollo=lote('Pollos al asador',presas,p=>{
  function carne(x,y,z,a,b,c,color,angulo=0){
   p(new T.SphereGeometry(1,8,5).scale(a,b,c),color,x,y,z,angulo)
  }
  carne(0,0,0,.133,.13,.165,0xb64b12)
  for(const s of [-1,1]){
   carne(.074*s,.054,-.04,.067,.083,.111,0xe28122)
   carne(.102*s,-.05,-.065,.048,.048,.077,0x87310a,.56)
   carne(.082*s,-.063,.069,.064,.061,.083,0xcf5c0c,-.44)
   carne(.066*s,-.033,.133,.034,.036,.061,0x8f310a,-.54)
  }
 })
 // Piel dorada de la foto del horno. UV locales para que la textura gire con la pieza.
 const piel=tex.horno.map.clone()
 const puntos=pollo.geometry.attributes.position,uv=[]
 for(let i=0;i<puntos.count;i++){
  const x=puntos.getX(i),y=puntos.getY(i),z=puntos.getZ(i)
  uv.push((353+128*z+21*x)/552,1-(388+93*y-48*x)/552)
 }
 pollo.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 pollo.castShadow=false
 Object.assign(pollo.material,{map:piel,emissiveMap:piel,roughness:.42,vertexColors:false})
 pollo.material.color.setHex(0xcccccc);pollo.material.emissive.setHex(0x875435)
 pollo.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const mx=new T.Matrix4()
 scene.userData.asador=(t,pos)=>{
  const cerca=Math.hypot(pos.x-6,pos.z+2)<12
  calor.intensity=cerca?2.4:0
  if(!cerca)return
  presas.forEach(([x,y,z],i)=>pollo.setMatrixAt(i,mx.makeRotationZ(t*.87+i*.91).setPosition(x,y,z)))
  pollo.instanceMatrix.needsUpdate=true
 }
 box(6.57,1.07,-4.29,1.27,2.14,1.93,0xf6f5ef)
 plane(5.92,1.07,-4.29,1.93,2.14,tex.bebidas,-pi/2);block(6.57,-4.29,1.27,1.93)
 for(const z of [-4.48,-3.90,-3.34])box(5.89,.92,z,.05,1.62,.042,0xfafafa)
 box(5.51,.51,-2.9,.78,1.02,4.22,0xa09a93)
 plane(5.115,.51,-2.9,4.22,1.02,tex.barra,-pi/2);block(5.51,-2.9,.78,4.22)
 add(new T.BoxGeometry(.87,.06,4.3),acero,5.51,1.04,-2.9,horno)
 add(new T.BoxGeometry(1.22,.06,.71),acero,4.43,1.05,-6.89,horno)
 box(4.43,.51,-6.89,1.13,1.02,.66,0x78624e)
 box(5.84,.6,-5.84,1.03,1.2,1.58,0xbf9565)
 plane(5.295,1.1,-5.84,1.56,2.19,cut(4,111,24,48,110),-pi/2)
 block(5.84,-5.84,1.03,1.58)
}
