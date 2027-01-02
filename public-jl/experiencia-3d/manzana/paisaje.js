import * as T from 'three'
const centro=new T.Vector3(22.62,0,-5.588)
const giro=Math.atan(.5)
window.USAR_GOOGLE_TILES??=new URLSearchParams(location.search).get('tiles')==='1'

// El mismo borde en coordenadas mundo para asfalto, DEM y teselas.
export function recorte(m,exterior){
 const previo=m.onBeforeCompile
 m.customProgramCacheKey=()=>exterior?'exterior20':'interior20'
 m.onBeforeCompile=function(s,r){
  previo.call(this,s,r)
  s.vertexShader='varying vec2 zonaJL;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nzonaJL=(modelMatrix*vec4(transformed,1.)).xz-vec2(22.62,-5.588);')
  s.fragmentShader='varying vec2 zonaJL;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   if(dot(zonaJL,zonaJL)${exterior?'<':'>='}160000.) discard;`)
 }
 m.needsUpdate=true
}
export async function paisaje(scene,camera,render){
 const [map,res]=await Promise.all([new T.TextureLoader().loadAsync('/static/datos/duitama20.jpg'),fetch('/static/datos/relieve20.bin')])
 const h=new Uint16Array(await res.arrayBuffer())
 if(!res.ok||h.length!==129**2)throw Error('DEM')
 map.colorSpace=T.SRGBColorSpace
 const geo=new T.PlaneGeometry(9300,9300,64,64),v=geo.attributes.position
 for(let i=0;i<v.count;i++){
  const e=v.getX(i),n=v.getY(i),d=Math.hypot(e,n)
  v.setXYZ(i,-e,(h[258*Math.floor(i/65)+2*(i%65)]-h[8320])*T.MathUtils.smoothstep(d,535,810)-.105,n)
 }
 geo.computeBoundingSphere()
 // Relieve sombreado una sola vez en CPU. Orientar normales hacia arriba
 // porque el eje este de esta cuadrícula apunta a -X en el espacio local.
 geo.computeVertexNormals()
 const colores=[],luz=new T.Vector3(-34,18,21).normalize().applyAxisAngle(new T.Vector3(0,1,0),-giro)
 const normal=new T.Vector3()
 for(let i=0;i<v.count;i++){
  normal.fromBufferAttribute(geo.attributes.normal,i)
  if(normal.y<0)normal.negate()
  const valor=.71+.58*Math.max(0,normal.dot(luz))
  colores.push(valor,valor*1.06,valor*.96)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colores,3))
 geo.deleteAttribute('normal')
 const m=new T.MeshBasicMaterial({map,vertexColors:true,fog:false,side:T.DoubleSide,toneMapped:false})
 // Una única malla para las laderas. Bruma gradual según la distancia a la cámara.
 m.onBeforeCompile=s=>{
  s.uniforms.brumaJL={value:scene.fog.color}
  s.vertexShader='varying float distanciaJL;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ndistanciaJL=length(mvPosition.xyz);')
  s.fragmentShader='uniform vec3 brumaJL;varying float distanciaJL;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec3 aire=mix(vec3(.39,.53,.68),brumaJL,.35);
   outgoingLight=mix(outgoingLight,aire,.12+.48*smoothstep(600.,5300.,distanciaJL));
   #include <opaque_fragment>`)
 }
 recorte(m,true)
 const local=new T.Mesh(geo,m)
 local.rotation.y=giro;local.position.copy(centro);scene.add(local)
 recorte(scene.children.find(o=>o.geometry?.parameters?.width===1220).material,false)
 if(!window.USAR_GOOGLE_TILES)return
 const {GOOGLE_MAPS_API_KEY:key}=await (await fetch('./motor15/google.json',{cache:'no-store'})).json()
 if(!key){window.USAR_GOOGLE_TILES=false;return}
 const {iniciar}=await import('./teselas.js')
 iniciar({scene,camera,render,key,local,centro,giro})
}
