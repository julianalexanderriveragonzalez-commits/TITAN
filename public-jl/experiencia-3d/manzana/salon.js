export function salon({T,box,plane,add,block,floor,basic,cut,shadow,tex,surface,pi}){
 // Salón
 const tile=surface('#bbb1a2',79000);tile.repeat.set(5,6)
 floor(2.4,0,-4.5,9.66,9,basic(tile))
 box(2.4,3.05,-4.55,9.66,.1,9,0xddd4c6)
 box(2.4,1.5,-9.1,9.66,3,.2,0xe2dace)
 plane(.06,1.5,-8.982,3.63,2.98,cut(6,66,54,84,90))
 add(new T.CylinderGeometry(.15,.15,8.92,24),0x958e84,5.98,2.79,-4.5).rotation.x=pi/2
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
 plane(-2.4,1.67,-5.9,2.8,1.1,cut(2,0,0,51,22),pi/2)
 box(7.29,1.5,-4.5,.14,3,9,0xe9e3d9)
 for(const x of [-.9,2.1,5.1])for(const z of [-2,-4.5,-7]){
  add(new T.CylinderGeometry(.13,.13,.02,20),new T.MeshBasicMaterial({color:0xfff9e4}),x,2.99,z)
 }
 const metal=0x40332b,cream=0xe7dece
 for(const x of [-1.26,2.27])for(const z of [-2.6,-5.85]){
   block(x,z,1.99,2.04)
   floor(x,.006,z,3.5,3.3,shadow)
   box(x,.764,z,2.05,.055,1,0x806e5e)
   floor(x,.794,z,2.04,.99,tex.mesa)
   for(const a of [-1,1])for(const s of [-1,1]){
    box(x+.95*a,.37,z+.42*s,.04,.74,.04,metal)
    const cx=x+.53*a,cz=z+.76*s
    box(cx,.46,cz,.46,.05,.44,cream)
    for(const k of [-1,1])for(const j of [-1,1])box(cx+.19*k,.23,cz+.18*j,.028,.46,.028,0xb8976e)
    for(let i=-2;i<=2;i++)box(cx+.092*i,.68,cz+.2*s,.028,.44,.025,cream)
    box(cx,.91,cz+.2*s,.46,.08,.03,cream)
   }
 }
 for(const [z,d,h,map] of [[-2.05,2.52,2.84,tex.horno],[-4.29,1.93,2.14,tex.bebidas],[-7.74,1.06,2.08,tex.roja]]){
   box(6.57,h/2,z,1.27,h,d,0x928a83);plane(5.92,h/2+(map===tex.horno?.14:0),z,d,h-(map===tex.horno?.28:0),map,-pi/2);block(6.57,z,1.27,d)
 }
 box(5.51,.51,-2.9,.78,1.02,4.22,0xa09a93)
 plane(5.115,.51,-2.9,4.22,1.02,tex.barra,-pi/2);block(5.51,-2.9,.78,4.22)
 box(5.51,1.04,-2.9,.87,.06,4.3,0xc9c7c1)
 box(5.84,.6,-5.84,1.03,1.2,1.58,0xbf9565)
 plane(5.295,1.1,-5.84,1.56,2.19,cut(4,111,24,48,110),-pi/2)
 block(5.84,-5.84,1.03,1.58)
}
