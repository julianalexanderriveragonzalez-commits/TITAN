import {decorar} from './realismo.js'
import * as T from 'three'

// Escena independiente. El umbral es el origen y cada unidad representa un metro.
export function barrio(scene, renderer, quality) {
  const root = new T.Group()
  scene.add(root)
  const files = '/static/modelos/'
  const white = 0xffedd1, stone = 0xbdb1a0, tile = 0xab4727, gold = 0xffbb32
  const black = 0x292425, green = 0x285248, wood = 0x904327
  const standard = (color, props={}) => new T.MeshStandardMaterial({color, roughness:.83,...props})
  function mesh(g,m,x,y,z,parent=root) {
    const o = new T.Mesh(g,m)
    o.position.set(x,y,z)
    o.receiveShadow=true
    parent.add(o)
    return o
  }
  // Las piezas de albañilería y carpintería comparten una sola llamada de dibujo.
  const parts=[]
  function block(x,y,z,w,h,d,c) {parts.push([x,y,z,w,h,d,c])}
  const sun = new T.DirectionalLight(0xffedce,2.05)
  sun.position.set(-6,11,8)
  sun.target.position.set(0,0,-1)
  Object.assign(sun.shadow.camera,{left:-11,right:11,top:10,bottom:-10,near:1,far:35})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.normalBias=.025
  sun.shadow.bias=-.00016
  root.add(sun,sun.target,new T.HemisphereLight(0xd9efff,0xffd4a1,1.8))
  const warm = new T.PointLight(0xffd39c,28,9,2)
  warm.position.set(0,3.35,-4.4)
  root.add(warm)
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.05
  renderer.shadowMap.type=T.PCFSoftShadowMap
  function setQuality(q) {
    quality=scene.userData.quality=q
    scene.userData.environmentFor?.(q)
    const mobile=q==='mobile',radius=mobile?4.8:11
    Object.assign(sun.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius})
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.autoUpdate=!mobile
    sun.shadow.needsUpdate=true
    if(!mobile){sun.position.set(-6,11,8);sun.target.position.set(0,0,-1)}
    renderer.shadowMap.type=mobile?T.PCFShadowMap:T.PCFSoftShadowMap
    const size=q==='ultra'||q==='high'?2048:1024
    renderer.shadowMap.enabled=true
    sun.castShadow=true
    if(sun.shadow.mapSize.x!==size){
      sun.shadow.map?.dispose()
      sun.shadow.map=null
      sun.shadow.mapSize.set(size,size)
      renderer.shadowMap.needsUpdate=true
    }
  }
  setQuality(quality)
  scene.background=new T.Color(0x9abdd0)
  scene.fog=new T.FogExp2(0xc4d3da,.018)
  const sky=mesh(new T.SphereGeometry(65,24,14),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    vertexShader:'varying vec3 d; void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 d;
      void main(){
        vec3 v=normalize(d);
        vec3 c=mix(vec3(.84,.88,.89),vec3(.08,.33,.68),pow(max(v.y,0.),.48));
        c+=vec3(1.,.74,.41)*pow(max(0.,dot(v,normalize(vec3(-6.,11.,8.)))),48.);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }),0,0,0)
  sky.renderOrder=-1
  const mostrarHorno=decorar(scene,root,mesh,block)
  for(let i=-5;i<=5;i++)block(i*4,-.075,6.85,2.45,.01,.09,gold)
  for(const side of [-1,1]){
    // Volúmenes de contexto de la cuadra. La geometría es ilustrativa.
    for(let j=0;j<4;j++){
      const x=side*(7.1+4.2*j)
      block(x,3,-4.6,4.19,6,9,[tile,white,stone,wood][j])
      block(x,3,-.01,4.18,.18,.45,white)
      block(x,6,-.2,4.19,.22,.88,tile)
      block(x,1.27,-.01,3.1,2.54,.16,green)
      for(const dx of [-.85,.85])block(x+dx,4.51,0,1.12,1.58,.22,black)
    }
  }
  block(0,3.98,-4.55,9.85,.12,8.8,white)
  // Alero y segundo nivel de ladrillo según las vistas de la cuadra.
  block(0,4.12,-.01,10.12,.17,1.3,stone)
  block(0,5.78,-1.45,10,3.2,2.44,0xb77354)
  for(let j=0;j<4;j++){
    const x=j*2.5-3.75
    block(x,5.8,-.19,1.9,1.85,.12,0x282625)
    block(x,4.87,-.11,2,.1,.25,stone)
    block(x-1.2,5.78,-.16,.17,3.2,.28,stone)
  }
  block(0,7.4,-.01,10.1,.2,.8,stone)
  if(scene.userData.jl4)return scene.userData.jl4.crearFachadaJL({scene,root,mesh,block,sun,setQuality,parts,mostrarHorno,renderer})
  // Hueco de 2,4 × 2,8 m. La foto frontal rectificada ocupa 10 × 4 m.
  
  for(const side of [-1,1]){
    block(side*3.1,2,-.09,3.8,4,.18,green)
    block(side*3.1,1.48,.026,3.2,1.83,.04,green)
    for(let k=-1;k<=1;k++)block(side*3.1+k,1.48,.067,.05,1.83,.055,gold)
    block(side*3.1,.48,.074,3.35,.14,.2,wood)
  }
  block(0,3.4,-.09,2.4,1.2,.18,white)
  const door=[]
  for(const s of [-1,1]){
    const leaf=new T.Group()
    root.add(leaf)
    mesh(new T.BoxGeometry(1.2,2.8,.06),standard(black,{metalness:.3,roughness:.27}),0,1.4,0,leaf)
    mesh(new T.BoxGeometry(1.1,2.45,.08),standard(green),0,1.46,0,leaf)
    mesh(new T.BoxGeometry(.04,.53,.1),standard(gold),-s*.46,1.24,.08,leaf)
    door.push({s,leaf})
  }
  function image(name,apply){
    const img=new Image()
    img.decoding='async'
    img.onload=()=>{
      const max=quality==='mobile'?1024:2048
      const ratio=Math.min(1,max/Math.max(img.width,img.height))
      const cv=document.createElement('canvas')
      cv.width=Math.max(1,Math.round(img.width*ratio))
      cv.height=Math.max(1,Math.round(img.height*ratio))
      cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height)
      const tex=new T.CanvasTexture(cv)
      tex.colorSpace=T.SRGBColorSpace
      apply(tex,img.src.endsWith("/frente-original.webp"))
    }
    if(name==='fachada_surtidora.jpg')img.onerror=()=>{img.onerror=null;img.src='/experiencia-3d/fotos/frente-original.webp'}
    if(name==='interior_surtidora.jpg')img.onerror=()=>{img.onerror=()=>{img.onerror=null;img.src='/comedor-jl.webp'};img.src='/experiencia-3d/fotos/04.webp'}
    img.src=name.startsWith('/')?name:files+name
  }
  image('fachada_surtidora.jpg',(tex,front)=>{
    if(front || Math.abs(tex.image.width/tex.image.height-1536/1157)<.01){
      // Toma 13. Coordenadas en píxeles de la imagen original, antes de reducirla.
      const mat=standard(0xd4d4d4,{map:tex,roughness:.63,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.065})
      function panel(x,y,z,w,h,points,parent=root){
        const g=new T.PlaneGeometry(w,h)
        points.forEach(([u,v],i)=>g.attributes.uv.setXY(i,u/1536,1-v/1157))
        mesh(g,mat,x,y,z,parent)
      }
      panel(-3.1,1.4,.19,3.8,2.8,[[0,410],[294,413],[0,906],[280,884]])
      panel(3.1,1.4,.19,3.8,2.8,[[720,420],[1320,425],[720,884],[1320,869]])
      for(const {s,leaf} of door){
        leaf.children[2].visible=false
        const points=s<0?[[294,413],[508,416],[280,884],[501,884]]:[[508,416],[720,420],[501,884],[720,884]]
        panel(0,1.4,.055,1.2,2.8,points,leaf)
      }
      proxySign.visible=false
      panel(0,3.4,.25,5.55,1.2,[[171,1],[1365,55],[167,274],[1371,302]])
      return
    }
    const mat=standard(0xffffff,{map:tex})
    for(const [x,y,w,h] of [[-3.1,2,3.8,4],[3.1,2,3.8,4],[0,3.4,2.4,1.2]]){
      const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setXY(i,(x+5+(uv.getX(i)-.5)*w)/10,(y+(uv.getY(i)-.5)*h)/4)
      mesh(g,mat,x,y,.19)
    }
  })
  const label=document.createElement('canvas')
  label.width=1024;label.height=128
  const pen=label.getContext('2d')
  pen.fillStyle='#8d190f';pen.fillRect(0,0,1024,128)
  pen.strokeStyle='#ffa72c';pen.lineWidth=6;pen.strokeRect(6,6,1012,116)
  pen.fillStyle='#fff6d9';pen.textAlign='center';pen.font='900 77px sans-serif'
  pen.fillText('Surtidora de Aves JL',512,91,967)
  const sign=new T.CanvasTexture(label)
  sign.colorSpace=T.SRGBColorSpace
  const proxySign=mesh(new T.PlaneGeometry(8,1),standard(0xffffff,{map:sign,emissiveMap:sign,emissive:0xffffff,emissiveIntensity:.65}),0,3.4,.25)
  // Rótulo real de la entrada existente. Compensar la pendiente con tiras verticales.
  const original=new Image()
  original.onload=()=>{
    const w=original.naturalWidth,h=original.naturalHeight
    if(Math.abs(w/h-.5625)>.03)return
    // Preservar la proporción de la foto en el centro de la marquesina.
    for(let i=0;i<324;i++){
      const u=i/324,top=(10+20*u)*h/768,bottom=(197+10*u)*h/768
      pen.drawImage(original,u*w,top,w/324,bottom-top,350+i,2,1,124)
    }
    pen.fillStyle='#8d190f';pen.fillRect(7,7,343,114);pen.fillRect(674,7,343,114)
    pen.fillStyle='#fff6d9';pen.font='bold 39px sans-serif'
    pen.fillText('BARRIO BOYACÁ',179,78,315);pen.fillText('DUITAMA',844,78,310)
    sign.needsUpdate=true
  }
  original.src='/entrada-jl.jpg'
  const walls = new T.InstancedMesh(new T.BoxGeometry(),standard(0xffffff),parts.length)
  parts.forEach(([x,y,z,w,h,d,color],i)=>{
    walls.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y,z))
    walls.setColorAt(i,new T.Color(color))
  })
  walls.receiveShadow=walls.castShadow=true
  root.add(walls)
  // Video local sin audio para preservar la captura del lienzo.
  const backdrop=mesh(new T.PlaneGeometry(6.5,3.65),new T.MeshBasicMaterial({toneMapped:false}),0,2,-8.89)
  backdrop.visible=false
  // Continuación fotográfica del salón en los paños laterales.
  for(const side of [-1,1]){
    const z=side<0?-5.82:-5.96
    image('/experiencia-3d/fotos/'+(side<0?'mesas':'mostrador')+'.webp',map=>{
      if(side<0){
        // Veta real del centro de la mesa en la foto de las neveras.
        const source=map.image,patch=document.createElement('canvas')
        patch.width=256;patch.height=128
        patch.getContext('2d').drawImage(source,source.width*.21,source.height*.735,source.width*.135,source.height*.064,0,0,256,128)
        const top=new T.CanvasTexture(patch)
        top.colorSpace=T.SRGBColorSpace;top.wrapS=top.wrapT=T.MirroredRepeatWrapping;top.repeat.set(3,4)
        const woodMat=scene.userData.wood
        woodMat.map?.dispose();woodMat.map=top;woodMat.color.set(0xffffff);woodMat.needsUpdate=true
      }
      const wall=mesh(new T.PlaneGeometry(5.65,2.94),new T.MeshBasicMaterial({map,toneMapped:false}),side*4.9,2.45,z)
      wall.rotation.y=-side*Math.PI/2
    })
  }
  const video=document.createElement('video')
  video.muted=true;video.playsInline=true;video.loop=true
  let failed=false
  function photo(){
    if(failed)return
    failed=true;video.pause()
    image('/experiencia-3d/fotos/salon.webp',tex=>{
      backdrop.material.map?.dispose()
      backdrop.scale.x=(tex.image.width/tex.image.height)*3.65/6.5;backdrop.material.map=tex
      backdrop.material.needsUpdate=true;backdrop.visible=true
    })
  }
  video.onerror=photo
  video.onloadedmetadata=()=>{
    if(failed||Math.max(video.videoWidth,video.videoHeight)>(quality==='mobile'?1024:2048))return photo()
    video.play().catch(photo)
  }
  video.onplaying=()=>{
    if(failed||backdrop.visible)return
    const tex=new T.VideoTexture(video)
    tex.colorSpace=T.SRGBColorSpace
    backdrop.material.map=tex
    backdrop.material.needsUpdate=true;backdrop.visible=true
  }
  // Ventana del asador. El clip del horno es independiente del fondo.
  const oven=document.createElement('video')
  oven.muted=oven.loop=oven.playsInline=true
  oven.onplaying=()=>{
    if(oven.dataset.ready)return
    oven.dataset.ready='1'
    const map=new T.VideoTexture(oven);map.colorSpace=T.SRGBColorSpace
    mostrarHorno(map)
  }
  oven.src=files+'horno_jl.mp4';oven.preload='metadata'
  let playing=false,lastShadow=-Infinity
  const restore=new Map()
  let lastQuality
  function surfaces(){
    if(lastQuality===quality)return
    lastQuality=quality
    for(const [obj,original] of restore){
      obj.material.dispose();obj.material=original
    }
    restore.clear()
    if(quality!=='mobile')return
    root.traverse(obj=>{
      const m=obj.material
      if(!m?.isMeshStandardMaterial||m.metalness>.1||m.emissiveIntensity>1||m===scene.userData.wood)return
      restore.set(obj,m)
      obj.material=new T.MeshLambertMaterial({color:m.color,map:m.map,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,emissiveMap:m.emissiveMap})
      m.normalMap?.dispose();m.roughnessMap?.dispose()
    })
  }
  addEventListener('pagehide',e=>{
    if(e.persisted)return
    for(const el of [oven,video]){el.pause();el.removeAttribute('src');el.load()}
    scene.environment?.dispose()
    scene.traverse(o=>{
      o.geometry?.dispose()
      for(const m of [o.material].flat())if(m){
        for(const tex of Object.values(m))if(tex?.isTexture)tex.dispose()
        m.dispose()
      }
    })
    renderer.dispose()
  },{once:true})
  if(quality==='mobile')photo();else video.src=files+'interior_surtidora.mp4'
  setTimeout(()=>{if(!backdrop.visible)photo()},10000)
  return {
    quality:setQuality,
    update(t,z){
      surfaces()
      const focus=z??(t<4.35?Math.max(0,5-1.45*t):Math.max(-4.48,-2.18*(t-4.35)))
      const inside=focus<1.65
      if(inside!==playing){
        playing=inside
        if(inside)oven.play().catch(()=>{});else oven.pause()
      }
      const now=performance.now()
      if(quality==='mobile'&&now-lastShadow>=66){
        sun.target.position.set(0,0,focus);sun.position.set(-6,11,focus+9)
        sun.shadow.needsUpdate=true;lastShadow=now
      }
      const slide=z==null?T.MathUtils.smoothstep(t,2.55,3.65):1-T.MathUtils.smoothstep(Math.abs(z),.6,2.1)
      for(const {s,leaf} of door)leaf.position.set(s*(.6+slide*1.27),0,.112)
    }
  }
}
