// Carrera 9. El punto de fuga está aproximadamente a la altura de los ojos.
export function avenida({T,scene,tex,plane,box,block,cut,texture,basic,photos,floor,shadow,add,pi}){
 box(-33.7,-.045,-3,17,.11,11,0x99958c)
 function serie(nombre,geo,color,y,z,n,origen){
  const lote=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color}),n)
  lote.name=nombre;lote.castShadow=lote.receiveShadow=true
  for(let i=0;i<n;i++){
   const x=origen+i*1.28
   lote.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,z))
   if(nombre==='Bolardos')floor(x,-.096,z,.68,.63,shadow)
  }
  scene.add(lote)
 }
 serie('Bolardos',new T.CylinderGeometry(.055,.069,.83,12),0x292927,.312,10.23,3,-18.1)
 serie('Bandas',new T.CylinderGeometry(.061,.062,.095,12),0xf1bd34,.6,10.23,3,-18.1)
 const tope=new T.BoxGeometry(.54,.116,.24),v=tope.attributes.position
 for(let i=0;i<v.count;i++)if(v.getY(i)>0){v.setX(i,v.getX(i)*.68);v.setZ(i,v.getZ(i)*.69)}
 tope.computeVertexNormals()
 serie('Topellantas',tope,0xf6b426,-.045,10.65,3,-18.1)
 floor(-13.82,.009,2.4,.65,.65,shadow)
 // Paños bajos interrumpidos en los pasos. El mural es una interpretación
 // del valle del Tundama, sin modificar las imágenes del atlas fotográfico.
 const mural=texture(1024,128,c=>{
  c.fillStyle='#e7cd98';c.fillRect(0,0,1024,128)
  function disco(x,y,r,color){
   c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()
  }
  disco(706,43,33,'#efa635')
  const capas=['#7299a6','#355e74','#40866c','#b39c3f']
  capas.forEach((color,i)=>{
   c.beginPath();c.moveTo(0,128)
   for(let x=0;x<=1024;x+=8){
    const a=x*pi/512
    c.lineTo(x,52+18*i+18*Math.sin(3*a+i*2)+7*Math.cos(7*a+i)+3*Math.sin(23*a))
   }
   c.lineTo(1024,128);c.fillStyle=color;c.fill()
  })
  // Campanario, casitas y flores.
  for(const [x,y,w] of [[324,36,26],[350,65,65],[446,70,46],[507,72,35]]){
   c.fillStyle='#f9e6b8';c.fillRect(x,y,w,95-y)
   c.fillStyle='#a2402c';c.beginPath();c.moveTo(x-4,y);c.lineTo(x+w/2,y-21)
   c.lineTo(x+w+4,y);c.fill()
   c.fillStyle='#263b4c';c.fillRect(x+w/2-4,y+4,8,12)
  }
  for(const x of [55,131,206,843,919,970]){
   const y=65+22*Math.cos(x)
   c.fillStyle='#234f44';c.fillRect(x-2,y,4,128-y)
   for(let j=0;j<6;j++)disco(x+15*Math.cos(j*pi/3),y+15*Math.sin(j*pi/3),10,x%2?'#bc4535':'#f4af35')
   disco(x,y,9,'#ffdc74')
  }
 })
 mural.anisotropy=4
 // Una sola llamada para los cuatro tramos, conservando los árboles del GLB.
 const muros=new T.InstancedMesh(new T.BoxGeometry(5.6,.68,.16),new T.MeshLambertMaterial({map:mural}),4)
 muros.name='Calle 4 · Mural del valle'
 for(const [i,x] of [-10,-3,5.3,15.8].entries()){
  muros.setMatrixAt(i,new T.Matrix4().makeTranslation(x,.4,10.23))
  block(x,10.23,5.6,.16)
 }
 scene.add(muros)
 // Señal de la esquina
 const stop=basic(texture(256,256,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,256);c.fillStyle='#a91e26'
  c.beginPath();for(let i=0;i<8;i++)c.lineTo(128+121*Math.cos((i+.5)*pi/4),128+121*Math.sin((i+.5)*pi/4))
  c.fill();c.fillStyle='white';c.font='bold 74px sans-serif';c.textAlign='center';c.fillText('PARE',128,154)
 }))
 add(new T.CylinderGeometry(.033,.035,2.42,12),0x777772,-13.82,1.21,2.4)
 const sign=add(new T.CircleGeometry(.41,8,pi/8),stop,-13.82,2.41,2.44)
 sign.rotation.y=.72
 const cebra=basic(texture(256,64,c=>{
  c.fillStyle='#cdc7b8';c.fillRect(0,0,256,64)
  for(let i=0;i<1200;i++)c.clearRect(Math.random()*256,Math.random()*64,Math.random()*8,Math.random()*5)
 }),{alphaTest:.52})
 for(let i=0;i<6;i++)floor(-16,-.095,3.65+i*1.04,2.55,.43,cebra)
}
