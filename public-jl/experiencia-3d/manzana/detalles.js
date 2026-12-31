import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
export async function vegetacion(tex){
 tex.arbol=(await new GLTFLoader().loadAsync('/static/modelos/arboles/arbol_jl.glb')).scene
}
export function detalles({T,scene,box,add,plane,floor,tex,shadow,block,texture}){
 block(6,4.1,4.12,1.87)
 const puntos=[[-7.5,10.8],[3,10.9],[13,10.85]]
 for(let i=0;i<10;i++)puntos.push([-31-i*10.7,12.5-i*.15])
 for(let i=0;i<6;i++)puntos.push([26+9*i,12.86+i*.13])
 for(let i=0;i<8;i++)puntos.push([-15.13,-5-i*4.12])
 for(let i=0;i<7;i++)puntos.push([24+i*10,1.95])
 for(const [x,z] of puntos)block(x,z,.34,.34)
 const copas=[]
 tex.arbol.updateMatrixWorld()
 tex.arbol.traverse(m=>{
  if(!m.isMesh)return
  const mat=m.material
  if(mat.name==='Hojas'){mat.alphaTest=.5;mat.transparent=false;mat.alphaToCoverage=true}
  const lote=new T.InstancedMesh(m.geometry,mat,puntos.length)
  lote.name=mat.name;lote.castShadow=lote.receiveShadow=true
  const matrices=puntos.map(([x,z],i)=>{
   const o=new T.Object3D()
   o.position.set(x,i<3?.03:-.07,z);o.rotation.y=i*2.39
   o.scale.setScalar(i<3?1.29:.79+.22*Math.sin(i*4.27))
   o.updateMatrix();return o.matrix.multiply(m.matrixWorld)
  })
  copas.push({lote,matrices});scene.add(lote)
 })
 let ax=Infinity,az=Infinity
 scene.userData.arboles=(pos,fps)=>{
  if(Math.hypot(pos.x-ax,pos.z-az)<3)return
  ax=pos.x;az=pos.z
  for(const {lote,matrices} of copas){
   let n=0
   puntos.forEach(([x,z],i)=>{if(Math.hypot(x-ax,z-az)<(fps<49?22:32))lote.setMatrixAt(n++,matrices[i])})
   lote.count=n;lote.instanceMatrix.needsUpdate=true;lote.computeBoundingSphere()
  }
 }
 const sombras=new T.InstancedMesh(new T.PlaneGeometry(5,3.8),shadow,puntos.length)
 puntos.forEach(([x,z],i)=>sombras.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(x+.5,i<3?.061:.009,z+.44)))
 scene.add(sombras)
 for(const [a,b] of [[-133,-27],[24,91]])for(let x=a;x<b;x+=4.5)floor(x,-.09,8.7,2.15,.088,0xe2c371)
 const tapa=texture(256,256,c=>{
  c.fillStyle='#413e39';c.fillRect(0,0,256,256)
  c.strokeStyle='#171719';c.lineWidth=6
  for(let r=22;r<130;r+=23){c.beginPath();c.arc(128,128,r,0,2*Math.PI);c.stroke()}
  c.translate(128,128)
  for(let i=0;i<18;i++){c.rotate(Math.PI/9);c.fillStyle='#797771';c.fillRect(28,0,83,3)}
 })
 const discos=new T.InstancedMesh(new T.CircleGeometry(.36,32),new T.MeshStandardMaterial({map:tapa,bumpMap:tapa,bumpScale:.014,roughness:.57,metalness:.52}),8)
 ;[[-6,4.1],[14,5.6],[-20,8],[-21,-20],[-21,-35],[18,18.6],[41,6.3],[-38,17.4]].forEach(([x,z],i)=>discos.setMatrixAt(i,new T.Matrix4().makeRotationX(-Math.PI/2).setPosition(x,-.094,z)))
 scene.add(discos)
}
