// Silueta del carro estacionado medida sobre el lateral rectificado.
export function detalles({T,scene,box,add,plane,floor,tex,shadow,block,basic}){
 const x=6,z=4.1
 const outline=[[1,94],[6,72],[20,62],[94,44],[145,18],[171,8],[212,4],[313,5],[331,46],[338,77],[339,109],[332,112],[327,98],[317,90],[299,86],[283,90],[272,101],[267,117],[83,113],[78,99],[68,89],[47,82],[30,83],[17,92],[12,108],[2,102]]
 function coords(i,s){
   const [u,v]=outline[i]
   return [(u-170)*.0116,(138-v)*.0116-.1,s*(.825-Math.max(0,48-v)*.0037)]
 }
 const indices=T.ShapeUtils.triangulateShape(outline.map(a=>new T.Vector2(...a)),[]).flat()
 function face(list,material){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(list.flatMap(([i,s])=>coords(i,s)),3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(list.flatMap(([i])=>[outline[i][0]/340,1-outline[i][1]/138]),2))
   geo.computeVertexNormals();add(geo,material,x,0,z)
 }
 tex.auto.side=T.DoubleSide
 for(const s of [-1,1]){
   face(indices.map(i=>[i,s]),tex.auto)
   for(const dx of [-1.43,1.51]){
     add(new T.CylinderGeometry(.321,.321,.218,32),0x171615,x+dx,.216,z+.685*s).rotation.x=Math.PI/2
   }
 }
 const hull=new T.MeshStandardMaterial({color:0xb8b8b7,side:T.DoubleSide}),glass=new T.MeshStandardMaterial({color:0x243238,side:T.DoubleSide})
 for(let i=0;i<outline.length;i++){
   const j=(i+1)%outline.length
   face([[i,-1],[j,-1],[i,1],[i,1],[j,-1],[j,1]],[3,4,7].includes(i)?glass:hull)
 }
 box(x,.4,z,3.4,.45,1.52,0x383635)
 for(const s of [-1,1]){
   box(x+1.936,.645,z+.63*s,.037,.18,.34,0x9c2318)
   box(x-1.926,.545,z+.59*s,.042,.137,.34,0xf4e9cf)
 }
 box(x-1.951,.437,z,.023,.104,1.58,0x24252a)
 box(x-1.959,.544,z,.02,.141,.73,0x262427)
 for(let j=-1;j<=1;j++)box(x-1.971,.544+j*.038,z,.012,.009,.69,0x909394)
 box(x-1.974,.342,z,.025,.153,.37,0xd7a725)
 for(const s of [-1,1]){
  box(x-1.95,.545,z+s*.614,.024,.15,.32,0xf9f3dc)
  box(x-1.96,.54,z+s*.789,.02,.11,.053,0xd78524)
  box(x-.67,.935,z+s*.89,.19,.112,.18,0x323439)
  box(x-.67,.96,z+s*.89,.188,.069,.186,0xb5b8b7)
 }
 box(x+1.965,.427,z,.02,.147,.33,0xd4ab37)
 floor(x,-.089,z,5.65,3.4,shadow);block(x,z,4.02,1.73)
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
   for(let i=0;i<4;i++)plane(a,4.57+i*.13,b,4.38,3.75,leaves,i*.785)
   floor(a,-.093,b-1.96,6.7,4.6,shadow)
 }
}
