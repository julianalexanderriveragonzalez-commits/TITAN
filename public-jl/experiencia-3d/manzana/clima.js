import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'

// Un solo mapa de ruido para el cielo, el agua y las laderas.
export function clima(scene,camera,tex,texture,button,render,movil){
 const params=new URLSearchParams(location.search)
 const estados=['Sol','Atardecer','Lluvia']
 let modo=Math.max(0,['sol','tarde','lluvia'].indexOf(params.get('clima')))
 const lluvia={value:+(modo===2)},tarde={value:+(modo===1)},tiempo={value:0}
 function titulo(){button.textContent=['☀ Sol','◒ Atardecer','☂ Lluvia'][modo];button.setAttribute('aria-label',estados[modo]+'. Cambiar a '+estados[(modo+1)%3])}
 titulo();button.onclick=()=>{modo=(modo+1)%3;titulo()}
 const noise=new T.DataTexture(Uint8Array.from({length:65536},()=>Math.random()*256),256,256,T.RedFormat)
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.magFilter=noise.minFilter=T.LinearFilter;noise.needsUpdate=true
 const uniforms={lluvia,tarde,tiempo,ruido:{value:noise}}
 const comun=`uniform float lluvia,tarde,tiempo;
 uniform sampler2D ruido;
 float n(vec2 p){return texture2D(ruido,p/256.).r;}
 float fb(vec2 p){return .49*n(p)+.26*n(p*2.13)+.14*n(p*4.28)+.075*n(p*8.5)+.035*n(p*17.);}`
 const sky=scene.userData.sky
 sky.material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
 vertexShader:`varying vec3 r;void main(){r=(modelMatrix*vec4(position,1.)).xyz-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:comun+`
 varying vec3 r;
 void main(){
 vec3 d=normalize(r);
 float y=max(d.y,.001);
 vec3 sol=normalize(vec3(.83,.56-.39*tarde,.52));
 float l=length(d-sol);
 vec2 p=d.xz/(y+.14)*2.5+vec2(.02*tiempo,13.);
 float f=fb(p+fb(p*.6));
 float c=smoothstep(.48-.27*lluvia,.65-.28*lluvia,f);
 vec3 cenit=mix(vec3(.063,.244,.52),vec3(.19,.28,.46),tarde);
 vec3 fondo=mix(vec3(.89,.91,.94),vec3(1.,.52,.21),tarde);
 vec3 cielo=mix(fondo,cenit,smoothstep(.01,.72,pow(y,.65)));
 vec3 nube=mix(vec3(1.,.98,.94),vec3(.56,.64,.75),smoothstep(.57,.77,f));
 cielo=mix(cielo,nube*mix(vec3(1.),vec3(1.,.68,.41),tarde),c);
 cielo+=vec3(1.,.78,.43)*(.025/(.009+l*l)+2.*(1.-smoothstep(.017,.024,l)))*(1.-c*.82);
 cielo=mix(cielo,mix(vec3(.45,.53,.61),vec3(.095,.14,.20),clamp(f*1.3+y*.34,0.,1.)),lluvia);
 gl_FragColor=vec4(cielo,1.);
 #include <colorspace_fragment>
 }`})
 const dir=scene.children.find(a=>a.isDirectionalLight),hemi=scene.children.find(a=>a.isHemisphereLight)
 const road=scene.children.find(o=>o.geometry?.parameters?.width===1220)
 const env=texture(512,256,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  for(const [y,v] of [[0,'#4976a0'],[.37,'#c5e3fa'],[.49,'#fff'],[.5,'#36424a'],[.59,'#343538'],[1,'#aaa59c']])grad.addColorStop(y,v)
  c.fillStyle=grad;c.fillRect(0,0,w,h)
  for(let i=0;i<96;i++){
   const x=(i*31)%512,y=44+28*Math.sin(i*7)
   const nube=c.createRadialGradient(x,y,1,x,y,22)
   nube.addColorStop(0,'#ffffffba');nube.addColorStop(1,'#ffffff00');c.fillStyle=nube;c.fillRect(x-22,y-22,44,44)
  }
  for(const [i,n] of ['costados','turquesa','costados','frente'].entries()){
   const img=tex[n].map.image
   c.drawImage(img,0,0,img.width,n==='costados'?img.height/4:img.height,i*128,98,128,48)
  }
 })
 env.mapping=T.EquirectangularReflectionMapping
 if(!movil){
 const pmrem=new T.PMREMGenerator(render)
 env.anisotropy=render.capabilities.getMaxAnisotropy()
 scene.environment=pmrem.fromEquirectangular(env).texture
 pmrem.dispose();env.dispose();scene.environmentIntensity=.56
 }else env.dispose()
 const fotos=new Map()
 scene.traverse(o=>{
  const m=o.material
  if(m?.map&&m.isMeshBasicMaterial&&!m.transparent&&o!==sky&&!fotos.has(m))fotos.set(m,m.color.clone())
 })
 const fondo=scene.children.find(o=>o.name==='Cordillera')
 fondo.children.forEach((o,j)=>{
  o.material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...uniforms,capa:{value:j}},
   vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:comun+`
   varying vec3 p;uniform float capa;
   void main(){
    vec2 uv=vec2(atan(p.z,p.x)*90.,p.y);
    float f=fb(uv*.54)+.18*fb(uv*6.);
    vec3 col=mix(vec3(.047,.103,.079),vec3(.22,.29,.19),f);
    float velo=clamp(.74-capa*.22+.24*lluvia+max(0.,.29-p.y*.024),0.,1.);
    col=mix(col,mix(vec3(.49,.63,.77),vec3(.34,.41,.5),lluvia),velo);
    gl_FragColor=vec4(col*vec3(1.+tarde*.15,1.,1.-tarde*.19),1.);
    #include <colorspace_fragment>
   }`})
 })
 // Reflejo planar de baja resolución reservado a la lluvia. El asfalto sigue visible.
 const shader=Reflector.ReflectorShader
 const charco=new Reflector(new T.PlaneGeometry(1100,1100),{
  textureWidth:movil?144:288,textureHeight:movil?144:288,multisample:0,clipBias:.001,
  shader:{...shader,vertexShader:shader.vertexShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec2 calle;').replace('vUv =','calle=position.xy; vUv ='),
  fragmentShader:comun+`
   varying vec4 vUv;varying vec2 calle;uniform sampler2D tDiffuse;
   void main(){
    float agua=smoothstep(.57-.15*lluvia,.73-.1*lluvia,fb(calle*.58));
    vec2 uv=vUv.xy/vUv.w;
    float gotas=n(calle*26.+tiempo*7.)-.5;
    uv.y+=(gotas*.015+.02*(n(calle*7.)-.5))*(1.5-agua);
    vec3 c=texture2D(tDiffuse,uv).rgb;
    gl_FragColor=vec4(c,lluvia*(.065+.52*agua));
    #include <colorspace_fragment>
   }`}})
 Object.assign(charco.material.uniforms,uniforms)
 charco.material.transparent=true;charco.material.depthWrite=false
 charco.rotation.x=-Math.PI/2;charco.position.y=-.099;charco.renderOrder=-2
 scene.add(charco)
 const espejo=charco.onBeforeRender
 let ultimo=-1,intervalo=.064
 charco.onBeforeRender=function(...a){
  if(tiempo.value-ultimo<intervalo)return
  ultimo=tiempo.value;espejo.apply(this,a)
 }
 const geo=new T.BufferGeometry(),p=[]
 for(let i=0;i<1850;i++){
  const x=Math.random()*32,z=Math.random()*32,y=Math.random()*11
  p.push(x,y,z,x,y+.18,z)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const gotas=new T.LineSegments(geo,new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
  vertexShader:comun+`
  varying float alpha;
  void main(){
   float t=tiempo;
   vec3 a=position;
   a.xz=mod(a.xz+vec2(1.24,.28)*t-cameraPosition.xz+16.,32.)-16.+cameraPosition.xz;
   float punta=mod(float(gl_VertexID),2.)*.18;a.y=mod(a.y-punta-12.*t,11.)+punta;
   a.x-=a.y*.103;
   vec3 delta=a-cameraPosition;
   alpha=(1.-smoothstep(6.,15.,length(delta)))*smoothstep(.3,1.4,length(delta));
   if(a.x> -2.48&&a.x<7.27&&a.z<1.65&&a.z> -9.2)alpha=0.;
   gl_Position=projectionMatrix*viewMatrix*vec4(a,1.);
  }`,fragmentShader:`varying float alpha;uniform float lluvia;
   void main(){gl_FragColor=vec4(.8,.9,1.,alpha*.49*lluvia);}`}))
 gotas.frustumCulled=false;gotas.renderOrder=5;scene.add(gotas)
 const dia=new T.Color(0xffedcf),ocaso=new T.Color(0xffaf65),gris=new T.Color(0xbad1e9)
 const bruma=new T.Color(0xc5d6df),ambar=new T.Color(0xfcd1a0),nuboso=new T.Color(0x8795a2)
 return (dt,pos,inside,fps)=>{
  tiempo.value+=dt
  const r=lluvia.value=T.MathUtils.damp(lluvia.value,+(modo===2),2,dt)
  const a=tarde.value=T.MathUtils.damp(tarde.value,+(modo===1),2,dt)
  dir.position.y=24-15*a;dir.intensity=2.6-.38*a-2.34*r
  dir.color.copy(dia).lerp(ocaso,a).lerp(gris,r)
  hemi.intensity=1.55-.26*a-.23*r
  scene.environmentIntensity=.65-.33*r
  scene.fog.color.copy(bruma).lerp(ambar,a).lerp(nuboso,r)
  scene.fog.density=.012+.012*r
  road.material.roughness=.96-.81*r
  scene.userData.anden.roughness=.86-.51*r
  scene.userData.anden.color.setScalar(1-.36*r)
  road.material.color.setRGB(.55-.39*r,.53-.34*r,.52-.29*r)
  for(const [m,c] of fotos)m.color.copy(c).multiplyScalar(1-.48*r).multiplyScalar(1-.08*a)
  intervalo=movil?.22:fps<48?.14:.064
  geo.setDrawRange(0,fps<48?2200:3700)
  charco.visible=r>.025&&!inside&&(!movil||fps>=42)
  gotas.visible=r>.015
  return r
 }
}
