import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const material=(color,props={})=>new T.MeshStandardMaterial({color,...props})
// Un único campo de alturas por superficie. El relieve sigue las juntas y vetas.
function finish(kind,color,u=1,v=1){
 const N=256,h=new Float32Array(N*N),maps=[0,1,2].map(()=>new Uint8Array(N*N*4))
 let seed=421
 const noise=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296-.5)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=y*N+x,r=noise(),stone=kind==='street',oak=kind==='oak'
   const mortar=kind==='tile'&&(x%64<2||y%64<2)
   const vein=Math.sin(.76*y+2*Math.sin(.049*x+.098*y)+1.8*Math.sin(.147*y))
   const p=mortar?-.35:oak?.078*vein+.05*r:stone?.35*r:.11*r
   h[i]=p
   maps[0].fill(218+p*187+6*Math.sin(.098*y+.049*x),4*i,4*i+3)
   maps[1].fill((stone?159:oak?147:198)+r*52,4*i,4*i+3)
   for(const a of maps)a[i*4+3]=255
 }
 for(let i=0;i<h.length;i++){
   const n=new T.Vector3(h[(i&~255)|((i-1)&255)]-h[(i&~255)|((i+1)&255)],h[(i+N)&65535]-h[(i-N)&65535],1).normalize()
   maps[2].set([127.5*(1+n.x),127.5*(1+n.y),127.5*(1+n.z)],4*i)
 }
 const [map,roughnessMap,normalMap]=maps.map((data,i)=>{
   const t=new T.DataTexture(data,N,N)
   if(!i)t.colorSpace=T.SRGBColorSpace
   t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v)
   t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;t.needsUpdate=true
   return t
 })
 return material(color,{map,normalMap,roughnessMap})
}
function print(lines,bg,ink){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const ctx=c.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,512,256);ctx.fillStyle=ctx.strokeStyle=ink
 ctx.lineWidth=5;ctx.strokeRect(9,9,494,238);ctx.textAlign='center';ctx.textBaseline='middle'
 lines.forEach((s,i)=>{ctx.font='bold '+(i?39:lines.length===1?145:54)+'px Georgia';ctx.fillText(s,256,(i+.5)*232/lines.length+12,458)})
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return material(0xffffff,{map})
}
export function decorar(scene,root,mesh,block){
 let pending=false
 scene.userData.environmentFor=q=>{
   if(scene.userData.jl4)return
   if(q==='mobile'){scene.environment?.dispose();scene.environment=null;return}
   if(scene.environment||pending)return
   pending=true
   new RGBELoader().load('/static/modelos/venice_256.hdr',hdr=>{
   pending=false
   if(scene.userData.quality==='mobile'){hdr.dispose();return}
   hdr.mapping=T.EquirectangularReflectionMapping
   scene.environment=hdr;scene.environmentIntensity=.55
 },undefined,()=>{pending=false})
 }
 scene.userData.environmentFor(scene.userData.quality)
 const cv=document.createElement('canvas');cv.width=cv.height=96
 const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(48,48,0,48,48,48)
 grad.addColorStop(0,'#0009');grad.addColorStop(.55,'#0004');grad.addColorStop(1,'#0000')
 ctx.fillStyle=grad;ctx.fillRect(0,0,96,96)
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false})
 const contact=scene.userData.contact=(parent,x,z,w,d,y=.008)=>{
   const o=mesh(new T.PlaneGeometry(w,d),shade,x,y,z,parent)
   o.rotation.x=-Math.PI/2;o.receiveShadow=false
 }
 // Agrupar piezas estáticas por material, incluyendo hojas, lámparas y sillas.
 const groups=new Map()
 function add(g,m,x,y,z,rz=0,ry=0){
   if(!groups.has(m))groups.set(m,[])
   groups.get(m).push((g.index?g.toNonIndexed():g).rotateZ(rz).rotateY(ry).translate(x,y,z))
 }
 const box=(x,y,z,w,h,d,m,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
 const oak=finish('oak',0xdbb593)
 const ivory=material(0xefe2d0),legs=material(0xcda579)
 const tabletop=scene.userData.wood=scene.userData.jl4?finish('oak',0xe2d5c8):material(0xc4b7a9,{roughness:.72})
 const plaster=finish('plaster',0xfff5df,4,2),steel=material(0xc3c9ca,{metalness:.76,roughness:.29})
 const dark=material(0x242127,{roughness:.48}),light=material(0xffd299,{emissive:0xffab47,emissiveIntensity:2.2})
 for(const [z,w,d,y,m] of [[7,44,10,-.08,finish('street',0x66656a,11,2.5)],[.95,44,1.9,0,finish('tile',0xcabdb0,22,1)],[-4.5,10,9,0,finish('tile',0xf3e5d1,5,4.5)]]){
   if(scene.userData.jl4&&z<0){m.dispose();continue}
   mesh(new T.PlaneGeometry(w,d),m,0,y,z).rotation.x=-Math.PI/2
 }
 for(let i=-22;i<22;i++)block(i+.5,-.05,1.95,.994,.1,.1,0xbfb4a4)
 for(const s of [-1,1]){
   box(s*5,2,-4.5,.16,4,9,plaster)
   box(s*4.88,.47,-4.5,.09,.94,9,oak)
   for(let k=0;k<45;k++)block(s*4.825,.47,-.1-k*.2,.034,.9,.025,0x916442)
   box(s*4.82,.96,-4.5,.13,.05,9,dark)
   box(s*4.84,2.11,-2, .14,1.06,2.06,oak)
   mesh(new T.PlaneGeometry(2,1),print(['Surtidora JL','Pollo asado  ·  Bandeja','Almuerzo JL  ·  Bebidas'],'#283832','#ffe8bf'),s*4.76,2.11,-2).rotation.y=-s*Math.PI/2
 }
 box(0,2,-9,10,4,.12,plaster)
 // Enmarcar el paso al segundo salón y prolongar el piso hasta el umbral.
 for(const side of [-1,1])box(side*2.46,1.94,-8.81,.14,3.86,.19,oak)
 box(0,3.82,-8.81,5.06,.16,.19,oak)
 box(0,.093,-8.81,5.06,.185,.19,dark)
 box(-3.65,2.18,-8.84,1.72,.9,.09,oak)
 mesh(new T.PlaneGeometry(1.61,.8),print(['Surtidora JL','Barrio Boyacá','Duitama'],'#591b16','#ffe6b2'),-3.65,2.18,-8.78)
 box(0,3.4,.103,5.66,1.26,.268,dark,.025)
 box(0,2.78,.21,5.58,.025,.08,light)
 // Horno empotrado. La ventana queda detrás del borde frontal.
 box(-4.2,1.4,-6,1.24,2.76,3.05,steel,.04)
 box(-3.55,1.92,-6,.09,1.47,2.48,dark)
 for(const s of [-1,1]){
   box(-3.49,1.92+s*.689,-6,.08,.069,2.42,steel,.02)
   box(-3.49,1.92,-6+s*1.19,.08,1.42,.075,steel,.02)
   box(-3.46,.55,-6+s*.72,.24,.97,1.4,steel,.025)
   box(-3.31,.89,-6+s*.72,.08,.045,.48,dark)
 }
 box(-3.46,1.089,-6,.51,.11,3.24,steel,.04)
 box(-3.5,2.69,-6,.08,.035,2.34,light)
 for(let i=0;i<3;i++)add(new T.CylinderGeometry(.058,.058,.07,16),i?dark:light,-3.54,2.42-i*.21,-4.64,Math.PI/2)
 box(-4.05,2.89,-6,1.61,.22,3.36,steel,.05)
 box(-4.34,3.44,-6,1.04,.92,2.52,steel)
 const fire=new T.PointLight(0xff8a39,4,2.8);fire.position.set(-3.19,2,-6);root.add(fire)
 const windowMat=new T.MeshBasicMaterial({color:0x572210,toneMapped:false})
 mesh(new T.PlaneGeometry(2.32,1.31),windowMat,-3.501,1.92,-6).rotation.y=Math.PI/2
 for(const x of [-1.45,1.45])for(const z of [-2.2,-5.5]){
   box(x,3.57,z,.019,.76,.019,dark)
   add(new T.SphereGeometry(.29,18,8,0,Math.PI*2,0,Math.PI/2),dark,x,3,z)
   add(new T.SphereGeometry(.15,12,8),light,x,3.02,z)
   add(new T.CylinderGeometry(.291,.291,.024,20),light,x,3,z)
 }
 for(const z of [-2.4,-7.25]){
   box(3.68,.766,z,1.39,.039,1.1,tabletop,.012)
   box(3.68,.738,z,1.39,.02,1.1,ivory)
   box(3.68,.704,z,1.35,.048,1.06,dark);contact(root,3.68,z,2,3.3)
   for(const x of [3.06,4.3])for(const dz of [-.46,.46])box(x,.36,z+dz,.055,.72,.055,dark)
   for(const s of [-1,1]){
     const a=z+.86*s
     box(3.68,.44,a,.54,.065,.48,ivory,.02)
     box(3.68,.91,a+.22*s,.54,.1,.05,ivory,.02)
     for(let i=-2;i<=2;i++)box(3.68+i*.078,.66,a+.22*s,.021,.43,.023,ivory)
     for(const x of [3.46,3.9])for(const d of [-1,1])box(x,d===1?.45:.22,a+.2*d*s,.042,d===1?.9:.44,.042,d===1?ivory:legs)
   }
 }
 const leaves=[material(0x245532),material(0x517436)],pot=material(0xb96646)
 for(const [x,z] of [[-1.86,.62],[1.86,.62],[4.28,-4.94],[-4.23,-.8]]){
   contact(root,x,z,1,1)
   add(new T.CylinderGeometry(.28,.21,.47,18),pot,x,.235,z)
   add(new T.CylinderGeometry(.26,.26,.025,18),dark,x,.47,z)
   for(let i=0;i<22;i++){
     const a=i*2.4,r=.07+.14*(i%5)/4
     add(new T.SphereGeometry(1,6,5).scale(.047,.53-r,.085),leaves[i%2],x+r*Math.cos(a),.83-r*.4,z-r*Math.sin(a),-r*3,a)
   }
 }
 const yellow=material(0xffb900,{metalness:.32,roughness:.23}),glass=material(0x203441,{metalness:.53,roughness:.11})
 contact(root,-3.45,4,6,2.87,-.07)
 box(-3.45,.54,4,4.09,.67,1.73,yellow,.21)
 box(-3.54,1,4,2.48,.83,1.51,glass,.34)
 box(-3.54,1.4,4,1.95,.09,1.31,yellow,.04)
 box(-1.39,.46,4,.04,.19,.66,dark)
 for(const s of [-1,1]){
   box(-3.6,1.08,4+s*.753,.085,.54,.035,dark)
   box(-1.43,.64,4+s*.55,.07,.18,.41,light,.03)
   for(const x of [-4.79,-2.18]){
     add(new T.CylinderGeometry(.34,.34,.23,20),dark,x,.26,4+s*.81,Math.PI/2,Math.PI/2)
     add(new T.CylinderGeometry(.195,.195,.24,16),steel,x,.26,4+s*.82,Math.PI/2,Math.PI/2)
   }
 }
 mesh(new T.PlaneGeometry(.52,.26),print(['JL'],'#ffbf08','#231817'),-3.48,.57,4.87)
 for(const [m,list] of groups){
   const obj=mesh(mergeGeometries(list),m,0,0,0);obj.castShadow=m!==light
 }
 return map=>{windowMat.color.set(0xffffff);windowMat.map=map;windowMat.needsUpdate=true}
}
