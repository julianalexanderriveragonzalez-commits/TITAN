// Carrera 9. El punto de fuga está aproximadamente a la altura de los ojos.
export function avenida({T,scene,tex,plane,box,cut,texture,basic,photos,floor,shadow,add,pi}){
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
