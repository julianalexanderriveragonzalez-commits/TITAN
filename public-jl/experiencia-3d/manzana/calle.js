import {arquitectura} from './arquitectura.js?v=14'
import {laterales} from "./laterales.js?v=11"
import {avenida} from "./avenida.js?v=14"
// Metros estimados. El eje X sigue la fachada y el origen es el centro de la puerta.
export function calle(ctx){const {T,box,plane,add,block,floor,basic,cut,shadow,scene,tex,doors,photos}=ctx
 const pi=Math.PI
 function tramo(mat,x0,x1,y0,y1,z){
   const t=mat.map.clone();t.repeat.x=x1-x0;t.offset.x=x0
   const hoja=plane(-2.43+9.66*(x0+x1)/2,(y0+y1)/2,z,9.66*(x1-x0),y1-y0,basic(t))
   if(x0>0){
    hoja.name='Vidrio JL'
    hoja.material=new T.MeshPhysicalMaterial({color:0xf3faff,transmission:.6,roughness:.1,ior:1.49,thickness:.012,transparent:false,opacity:1,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
    hoja.renderOrder=1
    const franja=t.clone();franja.offset.y=.435;franja.repeat.y=.10
    const marca=new T.Mesh(new T.PlaneGeometry(9.66*(x1-x0),.31),basic(franja,{side:T.DoubleSide,transparent:true,opacity:.68,depthWrite:false}))
    marca.position.set(0,-.07,.019);marca.renderOrder=3;hoja.add(marca)
   }
   return hoja
 }
 function mosaico(name,x,y,z,w,d,n,m){
   const t=tex[name].map.clone();t.wrapS=t.wrapT=T.MirroredRepeatWrapping;t.repeat.set(n,m)
   if(name!=='via'){const m=new T.MeshStandardMaterial({map:t,roughness:.86});floor(x,y,z,w,d,m).receiveShadow=true;scene.userData.anden=m;return}
   const mapa=ctx.texture(1024,1024,c=>{
    c.drawImage(t.image,0,0,1024,1024)
    c.fillStyle='#5a565342';c.fillRect(32,168,238,145)
    let sem=1241;const rnd=()=>((sem=sem*16807%2147483647)/2147483647)
    for(let i=0;i<5;i++){
     let a=24+rnd()*840,b=100+rnd()*700;c.beginPath();c.moveTo(a,b)
     for(let k=0;k<32;k++){a+=rnd()*9-2;b+=rnd()*14-6;c.lineTo(a,b)}
     c.strokeStyle='#2c231e78';c.lineWidth=.7+rnd()*1.6;c.stroke()
    }
   })
   mapa.wrapS=mapa.wrapT=T.MirroredRepeatWrapping;mapa.repeat.copy(t.repeat)
   const relieve=mapa.clone();relieve.colorSpace=T.NoColorSpace
   const desgaste=ctx.texture(256,256,c=>{
    c.fillStyle='#fafafa';c.fillRect(0,0,256,256)
    for(let i=1;i<=64;i++){
     const g=c.createRadialGradient(0,0,0,0,0,1)
     g.addColorStop(0,'#77777788');g.addColorStop(1,'#77777700')
     c.save();c.translate(i*173%256,i*i*11%256);c.scale(12+i%30,6+i%10);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
    }
   })
   desgaste.wrapS=desgaste.wrapT=T.MirroredRepeatWrapping;desgaste.repeat.set(75,75);desgaste.colorSpace=T.NoColorSpace
   const suelo=floor(x,y,z,w,d,new T.MeshStandardMaterial({map:mapa,roughnessMap:desgaste,bumpMap:relieve,bumpScale:.011,roughness:.96}))
   suelo.receiveShadow=true
 }
 tex.via.map.colorSpace=T.SRGBColorSpace
 mosaico('via',0,-.103,7,1220,1220,274,274)
 mosaico('losa',3,0,1.35,34,2.7,26,2)
 box(3,-.066,2.73,34,.132,.12,0xaaa79e)
 for(let x=-13.5;x<20;x+=1.31)floor(x,.004,1.35,.074,2.69,0xa3624b)
 for(const z of [.08,2.53])floor(3,.005,z,34,.058,0x9c5641)
 avenida(ctx)
 scene.userData.sky=add(new T.CylinderGeometry(98,98,160,48,1,true),new T.MeshBasicMaterial({side:T.BackSide}),0,30,0)
 // Separador y línea del carril
 box(4,-.045,10.9,38,.15,1.57,0xa79e90)
 box(4,.025,10.9,37.8,.05,1.28,0x6d7042)
 const pintura=ctx.texture(256,64,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,256,64)
  for(let i=0;i<1350;i++)c.clearRect(Math.random()*256,Math.random()*64,Math.random()*6,Math.random()*3)
 })
 const trazo=color=>basic(pintura,{color,alphaTest:.52})
 const amarillo=trazo(0xd4a435)
 for(let x=-14;x<23;x+=1.25)floor(x,-.098,9.81,.75,.066,amarillo)
 const dark=0x36302b,stone=0xb9b4a8
 const postes=new T.InstancedMesh(new T.CylinderGeometry(.081,.151,1,12),new T.MeshStandardMaterial({color:stone}),5)
 postes.castShadow=postes.receiveShadow=true;scene.add(postes)
 let indicePoste=0
 function poste(x,z,h){
   postes.setMatrixAt(indicePoste++,new T.Matrix4().makeScale(1,h,1).setPosition(x,h/2,z))
   block(x,z,.25,.25);floor(x,z===10.9?.058:.01,z,.98,.8,shadow)
 }
 poste(7.55,1.91,8.9);poste(-12.38,2.18,8.9)
 for(const y of [6.17,6.28,6.43,7.99]){
   const pts=[[-29,y+.5,2],[-12.38,y,2.18],[-2,y-.72,2.05],[7.55,y,1.91],[25,y+.22,1.8]]
   add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),36,.011,5),dark,0,0,0)
 }
 for(const x of [-10.8,6.9,16]){
  poste(x,10.9,8.1)
  for(const s of [-1,1]){
   box(x,8.05,10.9+s*.84,.04,.045,1.75,dark)
   box(x,8,10.9+s*1.8,.37,.09,.64,dark)
  }
 }
 // Comercio de la esquina. Las dos tiendas quedan bajo la misma placa.
 plane(-11.75,2.08,-.03,4.5,4.16,tex.kikes)
 for(let i=0;i<3;i++){
   const x=-8.31+i*2.36
   const reflejo=tex.vidrio.map.clone();reflejo.repeat.x=.33334;reflejo.offset.x=i/3
   plane(x,1.54,0,2.36,3.08,new T.MeshStandardMaterial({map:reflejo,metalness:.42,roughness:.19}))
   const banda=ctx.texture(512,68,c=>{c.fillStyle="#e1e4dc";c.fillRect(0,0,512,68);c.fillStyle="#425645";c.font="italic 900 40px sans-serif";c.fillText("KIKE’S  ·  BOYACÁ",62,49)})
   plane(x,1.2,.02,2.32,.26,basic(banda,{transparent:true,opacity:.83}))
   box(x-1.15,1.51,.04,.078,3.02,.1,dark)
   box(x,.19,.045,2.36,.38,.1,dark)
 }
 box(-5.98,3.61,.01,7.13,1.14,.48,0x42573d)
 box(-6,3.47,.415,7.1,.03,.025,0xabb0a6)
 const costado=tex.esquina.map.clone();costado.repeat.y=.35
 plane(-14,2.06,-5.15,10.4,4.12,basic(costado),-pi/2)
 laterales(ctx)
 arquitectura(ctx)
 // Fachada JL. Las divisiones siguen las juntas del vidrio original
 tramo(tex.frente,0,.075,0,2.92,.015)
 tramo(tex.frente,.43,1,0,2.92,.015)
 for(const s of [-1,1]){
   const door=tramo(tex.frente,s<0?.075:.25,s<0?.25:.43,0,2.92,.088)
   const manija=new T.Mesh(new T.CylinderGeometry(.018,.018,.86,10),new T.MeshStandardMaterial({color:0xd4d3cb}));manija.position.set(-s*.74,-.32,.085);door.add(manija)
   doors.push({door,s,base:door.position.x})
   block(s*4.36,0,5.38,.18)
 }
 box(2.4,3.56,.08,9.69,1.43,.66,0x46332a)
 box(2.4,4.41,.67,9.8,.073,1.91,0x98785a)
 for(let i=0;i<8;i++)box(-2.47+i*1.39,4.346,.67,.036,.07,1.95,dark)
 box(2.4,4.4,1.65,9.85,.109,.067,dark)
 const logo=cut(21,40,1,70,62)
 add(new T.CylinderGeometry(.475,.475,.122,36),dark,-3.14,3.57,.45).rotation.z=pi/2
 for(const s of [-1,1])add(new T.CircleGeometry(.46,36),logo,-3.14+.066*s,3.57,.45).rotation.y=s*pi/2
 plane(6.99,1.81,.212,.63,2.06,cut(21,310,82,22,86),-.37)
 // Sombra del alero y de la estructura sobre el andén
 floor(2.9,.012,.37,34,3.24,basic(shadow.map,{transparent:true,opacity:.5,depthWrite:false}))
}
