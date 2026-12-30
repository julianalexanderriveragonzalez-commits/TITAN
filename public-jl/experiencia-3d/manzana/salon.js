export function salon({T,box,plane,add,block,floor,basic,cut,shadow,tex,photos,texture,surface,pi}){
 // Salón
 const tile=surface('#bbb1a2',79000);tile.repeat.set(5,6)
 floor(2.4,0,-4.5,9.66,9,basic(tile))
 box(2.4,3.05,-4.55,9.66,.1,9,0xddd4c6)
 box(2.4,1.5,-9.1,9.66,3,.2,0xe2dace)
 // Mural, puerta de servicio y nevera al fondo, según la toma 2968
 const mural=basic(texture(1200,740,(c,w,h)=>{
   c.fillStyle='#f2efed';c.fillRect(0,0,w,h)
   c.drawImage(photos[6],66/360*photos[6].width,55/270*photos[6].height,49/360*photos[6].width,65/270*photos[6].height,0,0,435,578)
   c.fillStyle='#86352d';c.beginPath();c.moveTo(0,575);c.lineTo(190,575);c.lineTo(347,740);c.lineTo(0,740);c.fill()
   c.fillStyle='#e79d32';c.beginPath();c.arc(w,0,310,0,Math.PI*2);c.fill()
   c.fillStyle='#2d2322';c.font='bold 69px sans-serif';c.fillText('El punto perfecto',443,465)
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
 const metal=0x222326,cream=0xe7dece
 for(const x of [-1.38,2.27])for(const z of [-2.6,-5.85]){
   block(x,z,1.98,2.04)
   floor(x,.006,z,3.5,3.3,shadow)
   box(x,.718,z,2,.054,.94,metal)
   box(x,.764,z,2.05,.055,1,0xe9e6df)
   floor(x,.794,z,2.04,.99,tex.mesa)
   for(const a of [-1,1])for(const s of [-1,1]){
    box(x+.95*a,.37,z+.42*s,.04,.74,.04,metal)
    const cx=x+.53*a,cz=z+.76*s
    box(cx,.46,cz,.46,.05,.44,cream)
    for(const k of [-1,1])for(const j of [-1,1])box(cx+.19*k,.23,cz+.18*j,.028,.46,.028,0xb8976e)
    for(let i=-2;i<=2;i++)box(cx+.092*i,.68,cz+(.221-.01*i*i)*s,.023,.44,.023,cream).rotation.x=s*.1
    for(let j=-2;j<=2;j++)box(cx+.091*j,.91,cz+(.246-.01*j*j)*s,.099,.083,.034,cream).rotation.y=j*.21*s
   }
 }
 for(const [z,d,h,map] of [[-2.05,2.52,2.84,tex.horno],[-4.29,1.93,2.14,tex.bebidas]]){
   box(6.57,h/2,z,1.27,h,d,0x928a83);plane(5.92,h/2+(map===tex.horno?.14:0),z,d,h-(map===tex.horno?.28:0),map,-pi/2);block(6.57,z,1.27,d)
 }
 box(5.51,.51,-2.9,.78,1.02,4.22,0xa09a93)
 plane(5.115,.51,-2.9,4.22,1.02,tex.barra,-pi/2);block(5.51,-2.9,.78,4.22)
 box(5.51,1.04,-2.9,.87,.06,4.3,0xc9c7c1)
 box(5.84,.6,-5.84,1.03,1.2,1.58,0xbf9565)
 plane(5.295,1.1,-5.84,1.56,2.19,cut(4,111,24,48,110),-pi/2)
 block(5.84,-5.84,1.03,1.58)
}
