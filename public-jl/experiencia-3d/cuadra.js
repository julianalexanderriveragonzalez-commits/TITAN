import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
const $=id=>document.getElementById(id),pi=Math.PI,V=T.Vector3,clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
const scene=new T.Scene(),camera=new T.PerspectiveCamera(55,1,.04,95)
const render=new T.WebGLRenderer({antialias:devicePixelRatio<1.5})
document.body.prepend(render.domElement)
const resize=()=>{
 render.setPixelRatio(Math.min(1.25,devicePixelRatio))
 render.setSize(innerWidth,innerHeight)
 camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.9?69:55;camera.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
scene.background=new T.Color(0xc7def4);scene.fog=new T.Fog(0xd6e4ed,14,44)
const sun=new T.DirectionalLight(0xffecd3,1.75);sun.position.set(-5,8,5)
scene.add(sun,new T.HemisphereLight(0xfffafa,0xd2c6bb,1.95))
function add(geo,m,x,y,z,parent=scene){
 const o=new T.Mesh(geo,m.isMaterial?m:new T.MeshLambertMaterial({color:m}))
 o.position.set(x,y,z);parent.add(o);return o
}
const box=(x,y,z,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),m,x,y,z)
function plane(x,y,z,w,h,m,a=0){const o=add(new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=a;return o}
function floor(x,y,z,w,d,m){const o=plane(x,y,z,w,d,m);o.rotation.x=-pi/2;return o}
function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=2
 return t
}
const basic=(map,extra)=>new T.MeshBasicMaterial({map,...extra})
const url=n=>'./fotos/'+(n===21?'frente-original':String(n).padStart(2,'0'))+'.webp'
const photos={}
async function load(n){const img=new Image();img.src=url(n);await img.decode();photos[n]=img}
// Coordenadas de recorte en una copia de referencia de 360 × 270
function cut(n,x,y,w,h){
 const img=photos[n]
 return basic(texture(Math.ceil(w*2.84),Math.ceil(h*2.84),(c,W,H)=>c.drawImage(img,x*img.width/360,y*img.height/270,w*img.width/360,h*img.height/270,0,0,W,H)))
}
const shadow=basic(texture(128,128,c=>{
 const g=c.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#150b03b0');g.addColorStop(1,'#211b0f00');c.fillStyle=g;c.fillRect(0,0,128,128)
}),{transparent:true,depthWrite:false})
function surface(color,n,tiles=false){
 const t=texture(512,512,c=>{
 c.fillStyle=color;c.fillRect(0,0,512,512)
 for(let i=0;i<n;i++){c.fillStyle=Math.random()>.5?'#ffffff22':'#170f0e33';c.fillRect(Math.random()*512,Math.random()*512,2,2)}
 if(tiles){
 c.strokeStyle='#524c4540';c.lineWidth=3
 for(let i=0;i<512;i+=128){c.strokeRect(i,0,128,512);c.strokeRect(0,i,512,128)}
 c.strokeStyle='#994835';c.lineWidth=16;c.strokeRect(8,8,496,496)
 }
 });t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const obstacles=[]
function block(x,z,w,d){obstacles.push([x-w/2-.29,x+w/2+.29,z-d/2-.29,z+d/2+.29])}
const doors=[]
function build(){
 const road=surface('#787675',65000),paving=surface('#c4bdb3',26000,true)
 road.repeat.set(12,6);paving.repeat.set(14,1)
 floor(0,-.09,9,60,26,basic(road))
 floor(0,0,1.35,52,2.72,basic(paving));box(0,-.062,2.73,52,.12,.13,0xaca598)
 for(let x=-24;x<=24;x+=4)floor(x,-.086,6.6,2,.08,0xf4e4b3)
 // La esquina y la avenida cierran la perspectiva al fondo de la zona transitable.
 plane(0,4.2,16,35,15,cut(14,0,0,360,196),pi)
 for(const s of [-1,1])plane(s*23,4,5,31,16,cut(s<0?9:18,0,0,360,202),-s*pi/2)
 for(const [x,w,n,l,t,b,h] of [[-8.15,7,11,217,0,143,147],[8.15,7,14,80,4,129,151],[-16.65,10,14,78,2,129,152],[16.65,10,11,215,0,145,147]]){
 plane(x,4.3,-.04,w,8.6,cut(n,l,t,b,h));box(x,3.15,.15,w,.1,.48,0xe4ddd1)
 }
 const brick=texture(1024,512,c=>{
  c.fillStyle='#b29c86';c.fillRect(0,0,1024,512)
  for(let row=0;row<32;row++)for(let col=-1;col<24;col++){
   c.fillStyle=['#a26649','#ad7357','#b8775a','#a97053','#995e46'][Math.floor(Math.random()*5)]
   c.fillRect(col*46+row%2*23,row*16,44,14)
  }
  for(let i=0;i<25000;i++){c.fillStyle='#3416061c';c.fillRect(Math.random()*1024,Math.random()*512,2,2)}
  const shade=c.createLinearGradient(0,405,0,512);shade.addColorStop(0,'#10070000');shade.addColorStop(1,'#120900aa')
  c.fillStyle=shade;c.fillRect(0,405,1024,107)
 })
 plane(0,6.6,-.05,9.4,4.9,basic(brick))
 for(const x of [-3.15,0,3.15]){
  box(x,6.46,.01,2.42,2.53,.14,0x413730)
  plane(x,6.46,.09,2.28,2.37,cut(14,95,19,35,18))
  for(const s of [-1,1])box(x+s*.42,6.46,.105,.05,2.43,.04,0x534943)
  box(x,5.15,.19,2.59,.12,.51,0xa99780)
 }
 box(0,4.72,.09,9.4,.17,.36,0x816655)
 box(0,4.31,.34,9.55,.14,1.02,0x625343)
 plane(0,3.35,.24,9.38,1.8,cut(21,37,0,286,73))
 for(const s of [-1,1]){
   plane(s*4.26,1.24,.05,.86,2.48,cut(21,s<0?44:296,78,22,130))
   // Vitrinas y hojas corredizas, con la franja original
   const pane=plane(s*2.485,1.24,.03,2.69,2.48,cut(21,s<0?66:215,78,81,130))
   const door=plane(s*.57,1.24,.085,1.14,2.48,cut(21,s<0?147:181,78,34,130))
   doors.push({door,s})
   block(s*10,0,17.72,.15)
   for(const x of [1.15,3.81])box(x*s,1.24,.07,.045,2.48,.06,0x91918b)
 }
 plane(4.19,1.35,.115,.53,1.89,cut(21,309,90,20,100))
 box(0,2.51,.07,9.4,.09,.4,0xd3d1c7)
 box(0,2.9,0,9.4,.9,.06,0x504838)
 // Salón
 const tile=surface('#bbb1a2',79000);tile.repeat.set(5,6)
 floor(0,0,-4.5,9.4,9,basic(tile))
 box(0,3.05,-4.55,9.4,.1,9,0xddd4c6)
 plane(0,1.5,-9,9.4,3,cut(6,35,29,290,100))
 for(const side of [-1,1]){
  const x=side*2.82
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
 plane(-4.68,1.5,-4.5,9,3,cut(2,5,20,228,98),pi/2)
 plane(4.68,1.5,-4.5,9,3,cut(4,12,5,345,166),-pi/2)
 for(const x of [-3,0,3])for(const z of [-2,-4.5,-7]){
  add(new T.CylinderGeometry(.13,.13,.02,20),new T.MeshBasicMaterial({color:0xfff9e4}),x,2.99,z)
 }
 const metal=0x40332b,cream=0xf5ead8
 for(const x of [-2.75,1.82])for(const z of [-2.6,-5.85]){
   block(x,z,2.16,2.04)
   floor(x,.006,z,3.5,3.3,shadow)
   box(x,.764,z,2.05,.055,1,0xb8a692)
   for(const a of [-1,1])for(const s of [-1,1]){
    box(x+.95*a,.37,z+.42*s,.04,.74,.04,metal)
    const cx=x+.53*a,cz=z+.76*s
    box(cx,.46,cz,.46,.05,.44,cream)
    for(const k of [-1,1])for(const j of [-1,1])box(cx+.19*k,.23,cz+.18*j,.028,.46,.028,0xb8976e)
    for(let i=-2;i<=2;i++)box(cx+.092*i,.68,cz+.2*s,.028,.44,.025,cream)
    box(cx,.91,cz+.2*s,.46,.08,.03,cream)
   }
 }
 // Horno y neveras con profundidad y frente de las fotos
 for(const [z,d,h,map] of [[-2.1,2.5,2.18,cut(4,230,0,129,131)],[-4.5,2.3,2.18,cut(4,149,31,83,98)],[-6.9,2,2.18,cut(3,72,38,77,110)]]){
   box(4.23,h/2,z,.89,h,d,0x8b8075);plane(3.77,h/2,z,d,h,map,-pi/2);block(4.23,z,.89,d)
 }
}
function avatar(asset,height,color){
 const model=clone(asset.scene),root=new T.Group()
 root.add(model);scene.add(root)
 model.scale.multiplyScalar(height/21.5)
 model.traverse(o=>{if(o.isMesh){const m=o.material;o.material=new T.MeshLambertMaterial({color:m.name==='T-shirt'?color:m.name==='short'?0x27384e:m.color,map:m.map,side:m.side})}})
 const mixer=new T.AnimationMixer(model)
 const idle=mixer.clipAction(asset.animations.find(a=>a.name==='Idle')).play()
 const walk=mixer.clipAction(asset.animations.find(a=>a.name==='Walking')).play()
 let weight=0
 const head=model.getObjectByName("mixamorigHead")
 const shade=floor(0,0,0,1.05,.68,shadow)
 return {root,step(dt,dist){
  weight=damp(weight,Math.min(1,dist/Math.max(.001,dt)/.65),13,dt)
  idle.setEffectiveWeight(1-weight);walk.setEffectiveWeight(weight)
  walk.timeScale=dist*walk.getClip().duration/(Math.max(.001,dt)*1.82*height/1.72)
  mixer.update(dt)
  head.scale.setScalar(.655)
  shade.position.copy(root.position);shade.position.y+=.009
 }}
}
const joy=new T.Vector2(),keys=new Set(),pad=$('pad'),knob=$('knob')
let padId,viewId,ox,oy,yaw=0,pitch=.15,player,locals=[],opened=0,elapsed=0
const v=new V(),focus=new V(),eye=new V(),pos=new V()
function reset(){
 pos.set(.05,-.09,8.55);v.set(0,0,0);yaw=0;pitch=.07
 player.root.rotation.y=pi;elapsed=0;eye.set(0,1.55,12.38)
}
function movePad(e){
 if(e.pointerId!==padId)return
 const r=pad.getBoundingClientRect()
 joy.set((e.clientX-r.left-r.width/2)/39,(e.clientY-r.top-r.height/2)/39).clampLength(0,1)
 knob.style.transform='translate('+joy.x*39+'px,'+joy.y*39+'px)'
}
pad.onpointerdown=e=>{padId=e.pointerId;pad.setPointerCapture(padId);movePad(e)}
pad.onpointermove=movePad
function release(){padId=null;joy.set(0,0);knob.style.transform='';keys.clear();viewId=null}
pad.onlostpointercapture=()=>{padId=null;joy.set(0,0);knob.style.transform=''}
const screen3d=render.domElement
screen3d.onpointerdown=e=>{viewId=e.pointerId;screen3d.setPointerCapture(viewId);ox=e.clientX;oy=e.clientY}
screen3d.onpointermove=e=>{
 if(e.pointerId!==viewId)return
 yaw-=(e.clientX-ox)*.006;pitch=clamp(pitch-(e.clientY-oy)*.004,-.14,.56)
 ox=e.clientX;oy=e.clientY
}
screen3d.onlostpointercapture=()=>viewId=null
addEventListener('keydown',e=>keys.add(e.code));addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',release)
$('home').onclick=reset
function show(title,n,copy){
 release();$('title').textContent=title;$('copy').innerHTML=copy;$('pic').hidden=!n
 if(n){$('pic').src=url(n);$('pic').alt=title}
 $('info').showModal()
}
$('help').onclick=()=>show('Explora la cuadra',0,'Arrastra el círculo para caminar y desliza otro dedo por la escena para mirar. En computador usa WASD y arrastra con el ratón. Acércate a la gente y al restaurante para interactuar. Usa ↺ para volver.<br><br>Prototipo con medidas aproximadas. Personajes de prueba y diálogos ficticios.<br><a href="https://assets.babylonjs.com/meshes/HVGirl.glb" target="_blank">HVGirl · Babylon.js Assets</a>, adaptado en escala, proporciones, sombreado y color, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a>.')
$('closeInfo').onclick=()=>$('info').close()
function valid(x,z){
 return Math.abs(x)<13.7&&z<9.5&&z> -8.65&&(z>=0||Math.abs(x)<4.32)&&!obstacles.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)&&!locals.some(l=>Math.hypot(l.root.position.x-x,l.root.position.z-z)<.51)
}
function frame(dt){
 elapsed+=dt
 const key=(a,b)=>+(keys.has('Key'+a)||keys.has('Arrow'+b))
 const input=new V(joy.x+key('D','Right')-key('A','Left'),0,joy.y+key('S','Down')-key('W','Up')).clampLength(0,1)
 input.applyAxisAngle(new V(0,1,0),yaw).multiplyScalar(1.58)
 v.lerp(input,1-Math.exp(-11*dt))
 const x=pos.x,z=pos.z
 if(valid(x+v.x*dt,z))pos.x+=v.x*dt
 if(valid(pos.x,z+v.z*dt))pos.z+=v.z*dt
 pos.y=-.09*T.MathUtils.smoothstep(pos.z,2.58,2.93)
 const dist=Math.hypot(pos.x-x,pos.z-z)
 if(dist>dt*.05){
  const delta=Math.atan2(pos.x-x,pos.z-z)-player.root.rotation.y
  player.root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-13*dt))
 }
 player.root.position.copy(pos);player.step(dt,dist)
 opened=damp(opened,Math.abs(pos.z)<2.8&&Math.abs(pos.x)<2?1:0,6,dt)
 for(const {door,s} of doors)door.position.x=s*(.57+1.15*opened)
 let near=false
 for(const [i,l] of locals.entries()){
  const p=l.root.position,d=p.distanceTo(pos)
  if(d<2.2&&pos.z>=0){near=true;l.root.rotation.y=Math.atan2(pos.x-p.x,pos.z-p.z);l.step(dt,0)}
  else{
   const old=p.x
   if(p.x>11||p.x< -11)l.dir=-Math.sign(p.x)
   p.x+=l.dir*dt*(i?.88:1.09);l.root.rotation.y=l.dir*pi/2;l.step(dt,Math.abs(old-p.x))
  }
 }
 const inside=pos.z<0,entry=Math.abs(pos.x)<4.6&&pos.z<4.6
 const label=inside?'Salón de JL':entry?'Surtidora de Aves JL':pos.x< -5?'La esquina':'Barrio Boyacá'
 if($('place').textContent!==label)$('place').textContent=label
 $('note').hidden=elapsed>6
 const a=$('action')
 const mode=near?'near':inside?'inside':entry?'entry':pos.x< -5?'corner':'street'
 if(a.dataset.mode!==mode){
 a.dataset.mode=mode
 a.hidden=false
 if(near){a.textContent='Saludar';a.onclick=()=>show('¡Quiubo, veci!',14,'¿Buscas el asadero? Sigue por el andén hasta el aviso café de Surtidora de Aves JL. La puerta se abre al acercarte.')}
 else if(inside){a.textContent='Ver el horno';a.onclick=()=>show('El asadero',4,'En el mostrador se ve el horno de pollos. Al fondo están las neveras y el mural del gallo.')}
 else if(entry){a.textContent='Ver fachada';a.onclick=()=>show('Surtidora de Aves JL',21,'Barrio Boyacá, Duitama. Camina hacia las puertas centrales para conocer el salón.')}
 else{a.textContent='Ver la cuadra';a.onclick=()=>show('La calle de JL',pos.x< -5?11:8,'Desliza para mirar alrededor. Busca el aviso del gallo sobre la entrada.')}
 }
 // Acortar la cámara antes de atravesar las paredes.
 focus.set(pos.x,pos.y+1.34,pos.z)
 const ray=new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 let length=inside?2.7:3.85
 for(let r=.12;r<length;r+=.06){
  const X=pos.x+r*ray.x,Z=pos.z+r*ray.z,Y=focus.y+r*ray.y
  if((Z<0&&(Math.abs(X)>4.46||Z< -8.8||Y>2.89))||(Math.abs(Z)<.18&&(Math.abs(X)>1.1*opened||Y>2.4))){length=Math.max(.09,r-.15);break}
 }
 eye.lerp(ray.multiplyScalar(length).add(focus),1-Math.exp(-15*dt))
 if(eye.distanceTo(focus)>length+.03)eye.copy(ray)
 player.root.visible=eye.distanceTo(focus)>.96
 camera.position.copy(eye);camera.lookAt(focus)
}
async function init(){
 const [asset]=await Promise.all([new GLTFLoader().loadAsync('https://assets.babylonjs.com/meshes/HVGirl.glb'),...[2,3,4,6,9,11,14,18,21].map(load)])
 // Unificar normales duplicadas por cara sin cambiar los pesos del esqueleto.
 asset.scene.traverse(o=>{
   if(!o.isMesh)return
   const {position,normal}=o.geometry.attributes,groups=new Map(),ids=[]
   for(let i=0;i<position.count;i++){
     const id=new V().fromBufferAttribute(position,i).toArray().map(n=>n.toFixed(5)).join('/')
     if(!groups.has(id))groups.set(id,new V())
     groups.get(id).add(new V().fromBufferAttribute(normal,i));ids.push(id)
   }
   ids.forEach((id,i)=>{const n=groups.get(id).normalize();normal.setXYZ(i,n.x,n.y,n.z)})
   normal.needsUpdate=true
 })
 build()
 // Agrupar la carpintería estática para reducir las llamadas de dibujo.
 const boxes=scene.children.filter(o=>o.geometry?.type==='BoxGeometry')
 const batch=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),boxes.length)
 boxes.forEach((o,i)=>{
   o.updateMatrix()
   const {width,height,depth}=o.geometry.parameters
   batch.setMatrixAt(i,o.matrix.scale(new V(width,height,depth)))
   batch.setColorAt(i,o.material.color);scene.remove(o);o.geometry.dispose();o.material.dispose()
 })
 scene.add(batch)
 player=avatar(asset,1.72,0xa43124)
 locals=[avatar(asset,1.63,0xf2bd3c),avatar(asset,1.79,0x214963)]
 locals.forEach((l,i)=>{l.root.position.set(i?8:-6,0,i?2.14:1.28);l.dir=i?-1:1})
 reset();$('loading').replaceChildren()
 const clock=new T.Clock()


 render.setAnimationLoop(()=>{
  const dt=Math.min(clock.getDelta(),.085)
  if(!$('info').open){frame(dt);render.render(scene,camera)}
 })
}
init().catch(e=>{console.error(e);$('loading').innerHTML='No se pudo cargar la escena.<button onclick="location.reload()">Reintentar</button>'})
