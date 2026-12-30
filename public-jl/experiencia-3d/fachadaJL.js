import * as T from 'three'
const pi=Math.PI
export function frente({mesh,block,panel,rotulo,lienzo,doors}){
 const basic=map=>new T.MeshBasicMaterial({map,toneMapped:false})
 const sign=lienzo(2048,384,c=>{
   const g=c.createLinearGradient(0,0,0,384)
   g.addColorStop(0,'#65271a');g.addColorStop(1,'#38100c')
   c.fillStyle=g;c.fillRect(0,0,2048,384)
   c.fillStyle='#ffb02a';c.fillRect(0,354,2048,30)
   function ellipse(x,y,a,b,color,r=0){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,r,0,2*pi);c.fill()
   }
   ellipse(216,176,169,169,'white')
   for(let i=-1;i<2;i++)ellipse(209+34*i,60+12*i*i,22,24,'#b4281d')
   ellipse(248,173,21,43,'#bb2b1c')
   ellipse(191,169,69,91,'#f5a126',.24)
   ellipse(245,210,40,62,'white',.49)
   ellipse(221,118,8,8,'white')
   c.fillStyle='#b32416';c.beginPath();c.moveTo(267,112);c.lineTo(302,131);c.lineTo(266,135);c.fill()
   c.textAlign='center';c.font='italic bold 30px Georgia';c.fillText('muy diferente',217,298)
   for(const [label,size,y,color] of [['SURTIDORA',139,136,'white'],['DE AVES JL',151,274,'#ffad24'],['POLLO     •     CARNES     •     PESCADO',39,333,'white']]){
     c.font='900 '+size+'px sans-serif';c.fillStyle=color;c.fillText(label,927,y,970)
   }
   c.font='italic bold 34px Georgia';c.fillText('Sabor y calidad que se sienten',1719,65,565)
   ellipse(1720,289,265,44,'#eee7da')
   const roast=c.createRadialGradient(1680,151,1,1730,215,205)
   roast.addColorStop(0,'#ffca64');roast.addColorStop(.6,'#bc5018');roast.addColorStop(1,'#5e1f09')
   ellipse(1710,205,184,98,roast,-.12)
   for(const side of [-1,1])ellipse(1710+side*137,250,76,37,roast,-side*.31)
   c.strokeStyle='#76290f';c.lineWidth=6
   for(let i=0;i<6;i++){c.beginPath();c.moveTo(1600+35*i,166);c.quadraticCurveTo(1620+35*i,225,1650+35*i,236);c.stroke()}
   ellipse(1922,267,44,44,'#78a839');ellipse(1922,267,34,34,'#dcec92')
   ellipse(1512,280,52,27,'#512515');ellipse(1512,274,42,17,'#a72a19')
 })
 sign.anisotropy=4
 panel(basic(sign),9.94,1.2,0,3.4,.273)
 const dark=0x222123
 block(0,2.77,.47,9.2,.075,.93,0xeee6d6)
 block(0,2.67,.16,.27,.102,.13,dark)
 block(.06,2.67,.23,.035,.034,.01,0xe83016)
 for(const x of [-3.4,-1.65,1.65,3.4])block(x,2.724,.62,.22,.027,.12,0xffedbd)
 for(const {pivot,s} of doors){
   const mat=new T.MeshStandardMaterial({color:0xc9ced2,metalness:.78,roughness:.31})
   mesh(new T.BoxGeometry(.04,2.76,.05),mat,-s*.021,1.38,0,pivot)
   for(const y of [.047,2.705])mesh(new T.BoxGeometry(1.2,.07,.05),mat,-s*.6,y,0,pivot)
 }
 panel(rotulo(512,128,'#bbd652',[["KIKE’S",89,96,'#302521']]),3.45,.78,-7.1,3.08,.35)
 const badge=rotulo(256,256,'#fffaf0',[['JL',123,167,'#9b2016']])
 badge.side=T.DoubleSide
 mesh(new T.CircleGeometry(.43,32),badge,-4.6,3.24,.73).rotation.y=1.07
 block(-4.67,3.24,.34,.07,.07,.7,dark)
 const curb=lienzo(512,512,c=>{
   c.fillStyle='#bfbfbb';c.fillRect(0,0,512,512)
   c.strokeStyle='#8e8a81';c.lineWidth=3;c.strokeRect(0,0,256,256);c.strokeRect(256,256,256,256)
   for(let j=0;j<4;j++){
     for(let i=0;i<16;i++){
       c.fillStyle=i%3?'#ac5e47':'#a1513b';c.fillRect(i*32,0,30,17)
     }
     c.translate(512,0);c.rotate(pi/2)
   }
   for(let i=0;i<6000;i++){c.fillStyle=i%2?'#ffffff20':'#22222222';c.fillRect(512*Math.random(),512*Math.random(),2,2)}
 })
 curb.wrapS=T.RepeatWrapping;curb.repeat.set(6,1)
 mesh(new T.PlaneGeometry(10,1.9),new T.MeshLambertMaterial({map:curb}),0,.009,.95).rotation.x=-pi/2
 block(4.96,3.22,2,.19,6.58,.19,0x989992)
 for(let i=0;i<3;i++)block(0,5.68+i*.31,2,24,.016,.016,0x171717)
 const city=lienzo(1024,512,c=>{
   c.fillStyle='#bfd9eb';c.fillRect(0,0,1024,512)
   for(let i=0;i<16;i++){
     const y=150+60*Math.sin(1.2*i)
     c.fillStyle=['#97634c','#dbbd93','#d9d8cc','#bc8773'][i%4];c.fillRect(i*64,y,64,512-y)
     c.fillStyle='#3d484a'
     for(let k=0;k<5;k++)for(const x of [8,36])c.fillRect(i*64+x,y+20+k*54,19,30)
   }
   for(let i=0;i<9;i++){
     c.fillStyle='#775338';c.fillRect(60+117*i,350,10,130)
     for(let k=0;k<15;k++){c.fillStyle=k%2?'#4f703c':'#688747';c.beginPath();c.arc(60+117*i+34*Math.cos(k),339+36*Math.sin(4*k),27,0,pi*2);c.fill()}
   }
   c.fillStyle='#80817e';c.fillRect(0,473,1024,39)
 })
 panel(basic(city),36,12,0,5.8,11.8).rotation.y=pi
}
export function actualizarFachada(doors,t,z,x){
 const distance=z==null?(t<2.74?5-t*1.45:t<4.35?.82:(t-4.35)*2.18):Math.hypot(z,x)
 const amount=1-T.MathUtils.smoothstep(distance,.95,2.4)
 for(const {pivot,s} of doors)pivot.position.set(s*(1.2+1.19*amount),0,.125)
}
