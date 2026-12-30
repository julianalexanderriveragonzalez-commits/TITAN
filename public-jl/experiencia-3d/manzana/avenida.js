// Carrera 9. El punto de fuga está aproximadamente a la altura de los ojos.
export function avenida({T,plane,box,cut,texture,basic,photos,floor,shadow,add,pi}){
 const cara=plane(-33.7,7.92,0,14,15.84,cut(14,0,0,360,270))
 const uv=cara.geometry.attributes.uv
 ;[[84,8],[212,18],[74,153],[202,153]].forEach(([u,v],i)=>uv.setXY(i,u/360,1-v/270))
 box(-33.7,7.9,-5.11,14,15.8,10,0x719591)
 for(let i=0;i<5;i++)box(-33.7,3.65+i*3.04,.04,14.12,.13,.37,0xd3cbc0)
 for(const x of [-36.4,-31.15,-29.62])box(x,8.31,.1,.14,9.4,.23,0xb7735b)
 box(-33.7,-.045,-3,17,.11,11,0x99958c)
 plane(-26.68,8,-5,10,15.8,cut(8,141,2,18,94),pi/2)
 for(let i=0;i<3;i++){
  const x=-18.1+i*1.28
  add(new T.CylinderGeometry(.055,.069,.83,12),0x363633,x,.31,10.23)
  add(new T.CylinderGeometry(.058,.059,.095,12),0xf1bd34,x,.6,10.23)
  floor(x,-.098,10.23,.68,.63,shadow)
 }
 // Señal de la esquina
 const stop=basic(texture(256,256,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,256);c.fillStyle='#a91e26'
  c.beginPath();for(let i=0;i<8;i++)c.lineTo(128+121*Math.cos((i+.5)*pi/4),128+121*Math.sin((i+.5)*pi/4))
  c.fill();c.fillStyle='white';c.font='bold 74px sans-serif';c.textAlign='center';c.fillText('PARE',128,154)
 }))
 add(new T.CylinderGeometry(.033,.035,2.42,12),0x777772,-13.82,1.21,2.4)
 const sign=add(new T.CircleGeometry(.41,8,pi/8),stop,-13.82,2.41,2.44)
 sign.rotation.y=.72
 for(let i=0;i<6;i++)floor(-16,-.095,3.65+i*1.04,2.55,.43,0xc9c2ad)
}
