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
    quality=q
    const size=q==='ultra'||q==='high'?2048:512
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
  // Baldosas y asfalto. Relieve y color comparten la misma trama.
  function floor(z,w,d,tint,step){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=256
    const c=canvas.getContext('2d'), pixels=c.createImageData(256,256)
    let seed=19
    for(let i=0;i<65536;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const grout=step&&(i%64<2||Math.floor(i/256)%64<2)
      const v=grout?104:216+(seed/4294967296-.5)*(step?23:70)
      pixels.data.fill(v,i*4,i*4+3)
      pixels.data[i*4+3]=255
    }
    c.putImageData(pixels,0,0)
    const tex=new T.CanvasTexture(canvas)
    tex.wrapS=tex.wrapT=T.RepeatWrapping
    tex.repeat.set(w/2,d/2)
    tex.colorSpace=T.SRGBColorSpace
    const plane=mesh(new T.PlaneGeometry(w,d),standard(tint,{map:tex,bumpMap:tex,bumpScale:step ? .012 : .007,roughnessMap:tex}),0,0,z)
    plane.rotation.x=-Math.PI/2
  }
  floor(7,44,10,0x555860,false)
  floor(1,44,2,0xc5a98b,true)
  floor(-4.5,10,9,0xead9bd,true)
  block(0,.012,1.94,44,.024,.12,stone)
  for(let i=-5;i<=5;i++)block(i*4,.005,6.85,2.45,.01,.09,gold)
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
    block(side*5,1.98,-4.5,.16,4,9,white)
    block(side*4.89,.61,-4.5,.08,1.22,9,green)
    block(side*4.87,1.26,-4.5,.1,.1,9,wood)
    for(let j=0;j<3;j++){
      const z=-1.35-2.55*j
      block(side*4.89,2.34,z,.1,1.37,1.72,wood)
      block(side*4.82,2.34,z,.04,1.2,1.55,tile)
      block(side*4.81,2.34,z,.07,.07,1.57,gold)
      block(side*4.81,2.34,z,.07,1.2,.07,gold)
    }
  }
  block(0,3.98,-4.5,10,.12,9,white)
  block(0,2,-9,10,4,.12,green)
  // Mostrador a la izquierda y estantes.
  block(-3.86,.54,-6,1.27,1.08,3.75,wood)
  block(-3.86,1.1,-6,1.44,.1,3.84,stone)
  for(let i=0;i<3;i++)block(-4.61,1.58+i*.49,-6,.55,.06,3.4,wood)
  const glow=new T.MeshStandardMaterial({color:white,emissive:0xffce80,emissiveIntensity:1.45})
  for(const x of [-2,2])for(const z of [-2.5,-6.2]){
    block(x,3.64,z,.035,.57,.035,black)
    mesh(new T.CylinderGeometry(.13,.32,.21,16),glow,x,3.31,z)
  }
  // Hueco de 2,4 × 2,8 m. La foto frontal rectificada ocupa 10 × 4 m.
  
  for(const side of [-1,1]){
    block(side*3.1,2,-.09,3.8,4,.18,tile)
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
    img.src=files+name
  }
  image('fachada_surtidora.jpg',(tex,front)=>{
    if(front || Math.abs(tex.image.width/tex.image.height-1536/1157)<.01){
      // Toma 13. Coordenadas en píxeles de la imagen original, antes de reducirla.
      const mat=standard(0xffffff,{map:tex,roughness:.63,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.22})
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
  // Mesas laterales fuera del pasillo de entrada.
  for(const z of [-2.4,-7.25]){
    block(3.68,.76,z,1.08,.085,1.18,white)
    for(const x of [3.25,4.11])for(const dz of [-.46,.46])block(x,.36,z+dz,.055,.72,.055,black)
    for(const side of [-1,1]){
      const seat=z+.86*side
      block(3.68,.44,seat,.54,.065,.48,wood)
      block(3.68,.8,seat+.22*side,.54,.3,.05,wood)
      for(const x of [3.46,3.9])for(const d of [-1,1])
        block(x,d===1?.4:.22,seat+.2*d*side,.045,d===1?.8:.44,.045,black)
    }
  }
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
  const video=document.createElement('video')
  video.muted=true;video.playsInline=true;video.loop=true
  let failed=false
  function photo(){
    if(failed)return
    failed=true;video.pause()
    image('interior_surtidora.jpg',tex=>{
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
  // Pantalla sobre el mostrador. El clip del horno es independiente del fondo.
  const oven=document.createElement('video')
  oven.muted=oven.loop=oven.playsInline=true
  oven.onplaying=()=>{
    if(oven.dataset.ready)return
    oven.dataset.ready='1'
    const map=new T.VideoTexture(oven);map.colorSpace=T.SRGBColorSpace
    mesh(new T.PlaneGeometry(2.3,1.3),new T.MeshBasicMaterial({map,toneMapped:false}),-3.52,2.05,-6).rotation.y=Math.PI/2
  }
  oven.src=files+'horno_jl.mp4';oven.play().catch(()=>{})
  video.src=files+'interior_surtidora.mp4'
  setTimeout(()=>{if(!backdrop.visible)photo()},10000)
  return {
    quality:setQuality,
    update(t,z){
      const slide=z==null?T.MathUtils.smoothstep(t,2.55,3.65):1-T.MathUtils.smoothstep(Math.abs(z),.6,2.1)
      for(const {s,leaf} of door)leaf.position.set(s*(.6+slide*1.27),0,.112)
    }
  }
}
