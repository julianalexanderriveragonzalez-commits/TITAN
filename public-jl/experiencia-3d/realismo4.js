// Prueba 4.0. Articulaciones rígidas locales, sin esqueletos ni archivos de personajes.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI
function lienzo(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function tejido(paja=false){
 return lienzo(256,256,(c,w,h)=>{
   c.fillStyle=paja?'#d5ae68':'#573827';c.fillRect(0,0,w,h)
   for(let i=0;i<w;i+=3){
     c.fillStyle=i%2?'#ffe8c133':'#27100633';c.fillRect(i,0,1,h);c.fillRect(0,i,w,1)
   }
   if(!paja)for(const y of [15,21,38,44,208,214,232]){
     c.fillStyle='#ebd2a7';c.fillRect(0,y,w,3)
     for(let i=0;i<w;i+=8)c.fillRect(i,y-2,3,7)
   }
 })
}
export function crearMaterialesPBR(){
 return {liso:new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),
 ruana:new T.MeshStandardMaterial({map:tejido(),side:T.DoubleSide,roughness:.93}),
 paja:new T.MeshStandardMaterial({map:tejido(true),side:T.DoubleSide,roughness:.86})}
}
function grupo(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
export function personaje(staff,mat){
 const body=new T.Group(),pelvis=grupo(body,0,.93),torso=grupo(pelvis),head=grupo(torso,0,.69),eyes=grupo(head)
 const skin=0xb87550,black=0x241b19,pants=staff?0x24242d:0x26344c,shirt=staff?0xfffaf3:(mat.campesina??0x563723),wine=0x761d2a
 const batches=new Map(),limbs=[]
 function piece(parent,geo,color,x,y,z,angle=0){
   if(!batches.has(parent))batches.set(parent,[])
   const g=geo.index?geo.toNonIndexed():geo
   const count=g.attributes.position.count,col=new T.Color(color),attr=new T.BufferAttribute(new Float32Array(count*3),3)
   for(let i=0;i<count;i++)attr.setXYZ(i,col.r,col.g,col.b)
   g.setAttribute('color',attr);batches.get(parent).push(g.rotateZ(angle).translate(x,y,z))
 }
 function oval(p,col,x,y,z,a,b,d,r=0){piece(p,new T.SphereGeometry(1,12,9).scale(a,b,d),col,x,y,z,r)}
 function tube(p,col,x,y,z,a,b,h,r=0){piece(p,new T.CylinderGeometry(a,b,h,12),col,x,y,z,r)}
 function box(p,col,x,y,z,w,h,d,r=0){piece(p,new T.BoxGeometry(w,h,d),col,x,y,z,r)}
 function tela(p,pts,m,depth){
   const g=new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),32)
   const o=new T.Mesh(g,m);p.add(o);o.scale.z=depth;o.castShadow=true
 }
 oval(pelvis,pants,0,0,0,.181,.119,.121)
 piece(torso,new T.CylinderGeometry(.209,.161,.51,16).scale(1,1,.7),shirt,0,.285,0)
 oval(torso,shirt,0,.487,0,.244,.091,.162)
 tube(torso,skin,0,.57,0,.057,.071,.14)
 oval(head,skin,0,0,0,.107,.139,.113)
 oval(head,skin,0,-.065,.03,.084,.075,.085)
 oval(head,black,0,.078,-.017,.114,.08,.119)
 oval(head,skin,0,-.016,.113,.018,.027,.018)
 oval(head,0x833d32,0,-.071,.108,.028,.005,.005)
 const cloak=grupo(torso,0,.54)
 if(staff){
   box(torso,wine,0,.09,.153,.32,.66,.023)
   box(torso,0x521421,0,.056,.168,.19,.12,.01)
   box(torso,0xe8bd73,0,.1,.175,.19,.009,.005)
   for(const s of [-1,1])box(torso,wine,s*.092,.455,.157,.035,.158,.018,-s*.34)
 }else{
   if(!mat.campesina)tela(cloak,[[.38,-.72],[.351,-.63],[.319,-.45],[.28,-.22],[.259,-.055],[.208,.008],[.09,.05]],mat.ruana,.74)
   if(!mat.campesina)for(let i=0;i<64;i++)box(cloak,i%2?0xd6b689:shirt,.375*Math.cos(i*pi/32),-.739,.279*Math.sin(i*pi/32),.011,.052,.012)
   const hat=grupo(head,0,.096);hat.rotation.z=.042;body.userData.hat=hat
   tela(hat,[[.253,.008],[.222,-.012],[.109,.008],[.103,.077],[.085,.126],[0,.134]],mat.paja,1.04)
   tube(hat,black,0,.035,0,.114,.116,.033)
 }
 for(const s of [-1,1]){
   oval(head,skin,s*.104,0,0,.018,.033,.019)
   oval(eyes,0xfff4e1,s*.041,.003,.104,.019,.01,.008)
   oval(eyes,black,s*.041,.003,.111,.008,.009,.005)
   oval(head,black,s*.043,.028,.103,.026,.005,.006,s*-.12)
   if(!staff)oval(head,black,s*.021,-.048,.113,.024,.009,.009,-s*.22)
   const hip=grupo(pelvis,.094*s),knee=grupo(hip,0,-.412),foot=grupo(knee,0,-.405)
   tube(hip,pants,0,-.2,0,.093,.069,.416)
   oval(knee,pants,0,0,0,.07,.075,.071)
   tube(knee,pants,0,-.185,0,.069,.064,.375)
   tube(foot,black,0,0,0,.068,.074,.146)
   oval(foot,black,0,-.055,.063,.076,.057,.146)
   const arm=grupo(torso,s*.222,.467),elbow=grupo(arm,0,-.305),hand=grupo(elbow,0,-.267)
   oval(arm,shirt,0,0,0,.081,.081,.081)
   tube(arm,shirt,0,-.154,0,.08,.059,.312)
   oval(elbow,shirt,0,0,0,.06,.062,.061)
   tube(elbow,mat.campesina&&staff?skin:shirt,0,-.129,0,.059,.046,.26)
   tube(elbow,staff?wine:0xe7ce9d,0,-.249,0,.049,.048,.033)
   if(mat.campesina){
     oval(hand,skin,0,-.049,0,.023,.05,.039)
     for(let i=0;i<4;i++)piece(hand,new T.CapsuleGeometry(.009,i===0||i===3 ? .039:.05,2,5),skin,-s*.006,-.108,(i-1.5)*.019,-s*.13)
     box(foot,0x16120f,0,-.099,.064,.126,.028,.255)
     oval(eyes,0xffffff,s*.041+.003,.006,.116,.0025,.0025,.0025)
   }else oval(hand,skin,0,-.059,0,.041,.078,.05)
   oval(hand,skin,-s*.03,-.04,.036,.018,.04,.019)
   limbs.push({s,hip,knee,foot,arm,elbow,hand})
 }
 for(const [parent,list] of batches){
   const mesh=new T.Mesh(mergeGeometries(list),mat.liso);parent.add(mesh);mesh.castShadow=true
 }
 body.userData={...body.userData,staff,pelvis,torso,head,eyes,cloak,limbs}
 return body
}
export function actualizarPersonaje(body,t,walk,sit,carry,wave,talk){
 const {staff,pelvis,torso,head,eyes,cloak,limbs}=body.userData
 const phase=t*(staff?8:6.9),stride=Math.sin(phase)*walk
 const eat=sit&&t>=11.6&&t<16&&!talk ? .5-.5*Math.cos((t-11.6)*3.5):0
 pelvis.position.y=.93-.377*sit+.004*Math.sin(t*2)+.018*walk*Math.cos(2*phase)
 torso.rotation.set(.065*walk+.16*eat+.12*carry,-.096*stride,.012*Math.sin(t*1.7))
 head.rotation.set(.1*eat+.055*talk*Math.sin(9*t),.135*Math.sin(1.2*t),-.08*wave)
 eyes.scale.y=1-.95*Math.max(0,1-Math.abs((t+(staff ? .4:0))%3.7-1.2)*14)
 cloak.rotation.x=-.12*sit-.025*stride;cloak.scale.y=1-.29*sit
 for(const {s,hip,knee,foot,arm,elbow,hand} of limbs){
   hip.rotation.x=-s*stride*.54-1.49*sit
   knee.rotation.x=Math.max(0,s*Math.cos(phase))*.77*walk+1.49*sit
   foot.rotation.x=-(hip.rotation.x+knee.rotation.x)*.83
   const greet=s>0?wave:0,bite=s<0?eat:0
   arm.rotation.set(.36*s*stride*(1-carry)-.65*sit-.06*bite-2.24*greet-.56*carry,0,s*(.125+.26*greet-.19*carry-.35*bite))
   elbow.rotation.x=-.14-.73*sit-1.53*bite-.62*greet-1.02*carry
   hand.rotation.z=greet*.57*Math.sin(10*t)
 }
}

export function crearFachadaJL({scene,root,mesh,block,sun,setQuality,parts,mostrarHorno,renderer}){
 const dark=0x272327,steel=0xc2c4c4
 const env=lienzo(512,256,c=>{
   const g=c.createLinearGradient(0,0,0,256)
   ;['#acd6f7','#fff9e8','#c3ac8d','#38332e'].forEach((v,i)=>g.addColorStop(i/3,v))
   c.fillStyle=g;c.fillRect(0,0,512,256);c.fillStyle='#ffefd1'
   for(let x=0;x<512;x+=48)c.fillRect(x,82,21,53)
 })
 env.mapping=T.EquirectangularReflectionMapping
 scene.environment=env;scene.environmentIntensity=.52
 const rotulo=(w,h,bg,lines,logo=false)=>new T.MeshBasicMaterial({toneMapped:false,map:lienzo(w,h,c=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);c.textAlign='center'
   c.fillStyle='#ffb130';c.fillRect(0,h*.95,w,h*.05)
   if(logo){
     const r=h*.43,x=r*1.22,y=h*.49
     function dot(a,b,d,col){c.fillStyle=col;c.beginPath();c.arc(x+a*r,y+b*r,r*d,0,2*pi);c.fill()}
     dot(0,0,1,'white')
     for(let i=-1;i<=1;i++)dot(i*.22,-.61+.08*i*i,.18,'#921d2d')
     dot(.32,.09,.225,'#9e2222');dot(-.12,.07,.49,'#f3a022');dot(.32,.31,.46,'white');dot(.05,-.22,.055,'white')
     c.fillStyle='#9e2222';c.beginPath();c.moveTo(x+.34*r,y-.32*r);c.lineTo(x+.61*r,y-.16*r);c.lineTo(x+.35*r,y-.11*r);c.fill()
   }
   for(const [txt,size,y,color='#fff'] of lines){
     c.font='900 '+size+'px sans-serif';c.fillStyle=color
     c.fillText(txt,logo?(w+h)/2:w/2,y,(w-(logo?h:0))*.95)
   }
 })})
 const panel=(m,w,h,x,y,z,parent=root)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z,parent)
 block(0,3.4,0,10,1.2,.42,dark)
 const front=scene.userData.jl4.frente
 if(!front)panel(rotulo(1536,192,'#451811',[['SURTIDORA DE AVES JL',96,105],['POLLO     /     CARNES     /     PESCADO',37,159,'#ffbf54']],true),9.86,1.19,0,3.4,.26)
 const band=rotulo(512,96,'#eeeae1',[['SURTIDORA',36,41,'#321813'],['DE AVES JL',34,78,'#8c241d']],true)
 const glass=new T.MeshStandardMaterial({color:0xb4dedd,metalness:.38,roughness:.12,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide})
 const floor=lienzo(256,256,c=>{
   c.fillStyle='#ada49a';c.fillRect(0,0,256,256)
   for(let i=0;i<3300;i++){
     c.fillStyle=['#e5dfd6','#cec5b7','#625950','#908980','#fcf6eb'][i%5]
     c.beginPath();c.ellipse(Math.random()*256,Math.random()*256,1+Math.random()*3,1+Math.random(),i,0,pi*2);c.fill()
   }
   c.strokeStyle='#776f68';c.strokeRect(0,0,256,256)
 })
 floor.wrapS=floor.wrapT=T.RepeatWrapping;floor.repeat.set(10,9)
 mesh(new T.PlaneGeometry(10,9),new T.MeshLambertMaterial({map:floor}),0,.001,-4.5).rotation.x=-pi/2
 const doors=[]
 for(const s of [-1,1]){
   block(4.72*s,1.4,0,.56,2.8,.38,dark)
   block(2.82*s,.095,0,3.24,.19,.22,dark)
   block(1.22*s,1.4,0,.05,2.8,.08,steel)
   panel(glass,3.23,2.62,2.82*s,1.49,0)
   for(const x of [2,3.61])panel(band,1.61,.29,x*s,1.32,.018)
   const pivot=grupo(root,s*1.2,0,.043)
   doors.push({pivot,s})
   panel(glass,1.2,2.8,-.6*s,1.4,0,pivot)
   panel(band,1.2,.29,-.6*s,1.32,.012,pivot)
   const metal=new T.MeshStandardMaterial({color:steel,metalness:.72,roughness:.27})
   mesh(new T.BoxGeometry(.026,2.8,.035),metal,-s*1.185,1.4,0,pivot)
   mesh(new T.CylinderGeometry(.021,.021,.69,12),metal,-s*1.09,1.12,.083,pivot)
   for(const y of [.83,1.41])mesh(new T.BoxGeometry(.03,.03,.09),metal,-s*1.09,y,.045,pivot)
 }
 panel(rotulo(256,96,'#a11919',[['CRA. 9',54,66]]),.44,.165,-4.72,1.83,.2)
 panel(rotulo(240,512,'#651c18',[['CARTA JL',38,62],['Pollo asado',30,150],['Almuerzo JL',30,212],['Bandeja',30,274],['Bebida',30,336],['321 561 1353',29,442,'#ffc669']]),.69,1.6,4.57,1.46,.216)
 for(const z of [.09,1.8])block(0,.003,z,10,.006,.12,0x9c4937)
 for(let i=-3;i<=3;i++)block(i*1.6,.003,.945,.105,.006,1.59,0xa95340)
 panel(rotulo(1024,512,'#661819',[['El punto',85,182],['perfecto',85,277],['del sabor',86,384,'#ffb031']],true),4.7,2.35,0,2.03,-8.8)
 for(const s of [-1,1]){
   block(s*3.34,1.16,-8.3,1.2,2.32,.77,s<0?0xb61d21:0x184e86)
   for(let i=0;i<5;i++){
     block(s*3.34,.28+i*.364,-7.9,1.08,.339,.04,0x2b313b)
     for(let j=-3;j<=3;j++){
       const x=s*3.34+j*.14,y=.26+i*.364
       block(x,y,-7.86,.102,.239,.055,[0xd93c1b,0x36944f,0xf7a619,0xc9dbdd][(i+j+4)%4])
       block(x,y,-7.825,.105,.055,.017,0xfdf5da)
     }
   }
   panel(rotulo(512,106,s<0?'#b41818':'#15458b',[[s<0?'BEBIDAS':'REFRESCOS',64,73]]),1.1,.235,s*3.34,2.08,-7.9)
 }
 mesh(new T.CylinderGeometry(.133,.133,8,16),new T.MeshStandardMaterial({metalness:.8,roughness:.3}),0,3.59,-7.76).rotation.z=pi/2
 mostrarHorno(lienzo(512,288,c=>{
   c.fillStyle='#3b150b';c.fillRect(0,0,512,288)
   for(let y=48;y<288;y+=96){
     c.fillStyle='#bbb';c.fillRect(0,y,512,5)
     for(let x=64;x<512;x+=128){
       const g=c.createRadialGradient(x-13,y-17,4,x,y,56)
       g.addColorStop(0,'#ffdd85');g.addColorStop(.52,'#c66017');g.addColorStop(1,'#611c08')
       c.fillStyle=g
       for(const s of [-1,1,0]){c.beginPath();c.ellipse(x+s*35,y+(s?7:0),s?17:39,s?26:35,s*.45,0,pi*2);c.fill()}
     }
   }
 }))
 // Caja de listones, flores y aviso de pedidos, fuera del paso del mesero.
 block(-3.81,.54,-3.06,1.55,1.08,.84,0x7e492e)
 for(let k=0;k<19;k++)block(-4.53+k*.08,.54,-2.624,.055,1.08,.046,0xd79b5e)
 panel(rotulo(512,180,'#541411',[['PEDIDOS JL',53,72],['321 561 1353',58,143,'#ffc261']]),1.12,.39,-3.81,.62,-2.58)
 block(-3.81,1.22,-3.02,.23,.32,.23,0x28232a)
 for(let i=0;i<11;i++){
   const x=-3.81+.13*Math.sin(i*2.4),h=.41+.123*Math.sin(i*3.1+1)
   block(x,1.34+h/2,-3.02,.016,h,.018,0x345222)
   block(x,1.34+h,-3.02+.077*Math.sin(i),.09,.113,.09,i%2?0xffbc11:0xe96810)
 }
 front?.({mesh,block,panel,root,rotulo,lienzo,doors})
 const walls=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length)
 parts.forEach(([x,y,z,w,h,d,col],i)=>{
   walls.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z));walls.setColorAt(i,new T.Color(col))
 })
 walls.receiveShadow=true;root.add(walls)
 addEventListener('pagehide',e=>{if(!e.persisted){env.dispose();renderer.dispose()}},{once:true})
 // Conservar los materiales originales para cambiar de modo sin reconstruir la escena.
 const originals=new Map(),mobileMaterials=new Map()
 let last=0,mode
 function surfaces(q){
   if(mode===q)return
   mode=q
   if(q!=='mobile'){
     scene.environment=env
     originals.forEach((m,o)=>o.material=m)
     return
   }
   scene.environment=null
   scene.traverse(o=>{
     const m=o.material
     if(!m?.isMeshStandardMaterial)return
     originals.set(o,m)
     if(!mobileMaterials.has(m)){
       const opts={map:m.map,color:m.color,side:m.side,vertexColors:m.vertexColors,
         transparent:m.transparent,opacity:m.opacity,depthWrite:m.depthWrite,emissive:m.emissive,
         emissiveIntensity:m.emissiveIntensity}
       mobileMaterials.set(m,m.metalness>.35?
         new T.MeshPhongMaterial({...opts,specular:0x989da1,shininess:42}):new T.MeshLambertMaterial(opts))
     }
     o.material=mobileMaterials.get(m)
   })
 }
 return {quality:setQuality,update(t,z,x=0){
   surfaces(scene.userData.quality)
   const focus=z??Math.max(-4.48,5-t*1.45)
   const open=z==null?T.MathUtils.smoothstep(t,2.48,3.81):1-T.MathUtils.smoothstep(Math.hypot(z,x*.55),.94,2.36)
   if(front)scene.userData.jl4.actualizarFachada(doors,t,z,x)
   else for(const {pivot,s} of doors)pivot.rotation.y=-s*open*1.54
   if(scene.userData.quality==='mobile'&&performance.now()-last>70){
     last=performance.now();sun.position.set(x-6,11,focus+9);sun.target.position.set(x,0,focus);sun.shadow.needsUpdate=true
   }
 }}
}

export function joystick(ui,camera,enabled,pace=()=>1.75){
 const el=ui.escena,base=document.createElement('div'),knob=document.createElement('div')
 base.style.cssText='position:fixed;pointer-events:none;translate:-50% -50%;width:104px;height:104px;background:#25130c66;border:2px solid #fff9;border-radius:50%'
 knob.style.cssText='width:42px;height:42px;border-radius:50%;background:#ffbe49;margin:29px'
 base.hidden=true;base.append(knob);document.body.append(base)
 el.style.touchAction='none'
 const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 let pointer,goal,turn=0,forward=0,speed=0
 function stop(){pointer=goal=null;turn=forward=speed=0;base.hidden=true}
 addEventListener('blur',stop)
 el.addEventListener('pointerdown',e=>{
   if(!enabled()||ui.pad.hidden||pointer||e.button!==0)return
   stop();pointer=e;el.setPointerCapture(e.pointerId)
   base.style.left=e.clientX+'px';base.style.top=e.clientY+'px'
 })
 el.addEventListener('pointermove',e=>{
   if(e.pointerId!==pointer?.pointerId)return
   const x=e.clientX-pointer.clientX,y=e.clientY-pointer.clientY,d=Math.hypot(x,y)
   if(d<9&&base.hidden)return
   base.hidden=false;turn=x/Math.max(d,50);forward=-y/Math.max(d,50)
   knob.style.transform='translate('+turn*32+'px,'+(-forward*32)+'px)'
 })
 el.addEventListener('pointerup',e=>{
   if(e.pointerId!==pointer?.pointerId)return
   const tap=base.hidden&&e.timeStamp-pointer.timeStamp<380
   stop()
   if(tap){
     const b=el.getBoundingClientRect()
     ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
     goal=ray.ray.intersectPlane(floor,new T.Vector3())
   }
 })
 for(const name of ['lostpointercapture','pointercancel'])el.addEventListener(name,e=>{if(pointer?.pointerId===e.pointerId)stop()})
 return {stop,step(p,dt,dir,steer){
   if(dir||steer)stop()
   if(!p.wave)p.angle-=turn*dt*2
   let v=forward
   if(goal&&!p.wave){
     const dx=goal.x-p.x,dz=goal.z-p.z,dist=Math.hypot(dx,dz)
     if(dist<.18)stop()
     else{
       const a=Math.atan2(dx,dz)-p.angle
       p.angle+=Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-10*dt))
       v=Math.max(0,Math.cos(a))*Math.min(1,dist*2)
     }
   }
   speed=dir||T.MathUtils.damp(speed,v,10,dt)
   if(p.wave)speed=0
   p.walk=Math.abs(speed)>.07
   return {x:Math.sin(p.angle)*speed*pace(),z:Math.cos(p.angle)*speed*pace()}
 }}
}
