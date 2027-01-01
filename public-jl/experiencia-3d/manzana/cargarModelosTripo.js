import * as T from 'three'
import {cargadorGLB} from './modelos.js?v=14'
import {mapaJL,altura} from './barrio.js?v=14'
import {local} from './triangulacion_fachadas.js'
import {editorTripo} from './editorTripo.js'

const raiz='/static/modelos/tripo/'
const anclas={buseta:'Buseta',moto:'Surtidora de Aves JL · Domicilios'}
export const archivoValido=s=>typeof s==='string'&&/^[\w-]+\.glb$/i.test(s)
const vector=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)

function recursos(obj){
 const lista=new Set()
 obj.traverse(o=>{
  if(o.geometry)lista.add(o.geometry)
  for(const mat of [o.material].flat())if(mat){
   lista.add(mat)
   for(const t of Object.values(mat))if(t?.isTexture)lista.add(t)
  }
 })
 return lista
}
function liberar(obj){
 obj.removeFromParent()
 for(const r of recursos(obj)){
  if(r.isTexture)r.image?.close?.()
  r.dispose()
 }
}
function optimizar(obj,render){
 const max=Math.min(4,render.capabilities.getMaxAnisotropy())
 const fuentes=new Set()
 for(const t of recursos(obj)){
  if(!t.isTexture)continue
  const img=t.image
  if(!img?.width)throw Error('Textura ilegible')
  const k=1024/Math.max(img.width,img.height)
  if(k<1){
   if(t.isCompressedTexture){
    const i=t.mipmaps.findIndex(m=>Math.max(m.width,m.height)<=1024)
    if(i<0)throw Error('KTX2 sin mipmaps: exporta a 1024 px')
    t.mipmaps=t.mipmaps.slice(i)
    t.source=new T.Source({width:t.mipmaps[0].width,height:t.mipmaps[0].height})
   }else{
    const c=document.createElement('canvas')
    c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k))
    c.getContext('2d').drawImage(img,0,0,c.width,c.height)
    t.source=new T.Source(c);fuentes.add(img)
   }
  }
  t.anisotropy=max;t.needsUpdate=true
 }
 fuentes.forEach(img=>img.close?.())
 let mallas=0
 obj.traverse(o=>{
  if(o.isLight)o.visible=false
  if(o.isMesh){o.castShadow=o.receiveShadow=false;mallas++}
 })
 const caja=new T.Box3().setFromObject(obj)
 const tam=caja.getSize(new T.Vector3()),centro=caja.getCenter(new T.Vector3())
 if(!mallas||caja.isEmpty()||!Number.isFinite(tam.length())||!tam.length())throw Error('Modelo vacío')
 // Normalizar el pivote al centro de la base, sin alterar el GLB.
 obj.position.sub(centro);obj.position.y+=tam.y/2
 return tam
}
function contiene(r,x,z){
 let dentro=false
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  const [a,b]=r[j],[u,v]=r[i]
  if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))dentro=!dentro
 }
 return dentro
}
export function destino(f,mapa){
 if(f.tipo==='vehiculo'||f.reemplaza===false)return null
 if(f.reemplaza&&f.reemplaza!=='auto')return f.reemplaza
 const [x,,z]=f.posicion
 if(x>=-2.43&&x<=7.23&&z>=-9&&z<=.43)return 'JL'
 return mapa.filas.find(({anillos:[r,...h]})=>contiene(r,x,z)&&!h.some(a=>contiene(a,x,z)))?.clave
}
export async function cargarModelosTripo({scene,camera,render,pos,shadow,frenteJL,release}){
 const editar=new URLSearchParams(location.search).get('editor')==='1'
 const mapa=mapaJL(),activos=new Map(),errores=new Map(),archivos=new Map()
 const destinos=new WeakMap()
 let fin=false,ocupado=false,decoder,timer
 let catalogo={version:1,modelos:[]}
 const controlador=new AbortController()
 addEventListener('pagehide',e=>{
  if(e.persisted)return
  fin=true;clearInterval(timer);controlador.abort()
  if(!ocupado)decoder?.dispose()
 },{once:false})
 try{
  const r=await fetch('/static/datos/modelos_tripo.json',{cache:'no-cache',signal:controlador.signal})
  if(!r.ok)throw Error('HTTP '+r.status)
  const data=await r.json()
  if(!Array.isArray(data.modelos))throw Error('Falta modelos[]')
  catalogo=data
 }catch(e){console.warn('Catálogo Tripo',e);if(!editar)return}
 if(fin)return
 const filas=catalogo.modelos.filter(f=>{
  if(!f||!archivoValido(f.archivo)||f.ancla&&!Object.hasOwn(anclas,f.ancla))return false
  if(!vector(f.posicion)&&[f.lat,f.lon].every(Number.isFinite)){
   const [x,z]=local(mapa,f.lat,f.lon)
   f.posicion=[x,f.y??altura(x,z),z]
  }
  f.escala??=1;f.rotacion??=0
  return vector(f.posicion)&&Number.isFinite(f.rotacion)&&Number.isFinite(f.escala)&&f.escala>0
 })
 if(!editar&&!filas.some(f=>f.activo!==false))return
 function ajustar(f,g){
  destinos.set(g,destino(f,mapa))
  g.position.fromArray(f.posicion)
  g.scale.setScalar(f.escala);g.rotation.y=T.MathUtils.degToRad(f.rotacion)
  if(g.userData.contacto)g.userData.contacto.position.y=(altura(g.position.x,g.position.z)-g.position.y+.015)/f.escala
 }
 let anterior="[]",ultimoGIS='[]',esperando=false
 function excluir(){
  const ids=new Set()
  for(const [f,g] of activos){
   if(!g.visible)continue
   const id=destinos.get(g)
   if(id)ids.add(id)
  }
  const firma=JSON.stringify([...ids].sort())
  if(anterior!==firma){
   anterior=firma;scene.userData.ocultosTripo=ids
   frenteJL.visible=!ids.has('JL')
   const osm=new Set(ids);osm.delete('JL')
   const clave=JSON.stringify([...osm].sort())
   if(clave!==ultimoGIS){
    ultimoGIS=clave;esperando=true
    scene.userData.excluirOSM(osm,()=>{esperando=false;excluir()})
   }
   render.shadowMap.needsUpdate=true
  }
  for(const [f,g] of activos){
   const id=destinos.get(g)
   if(g.userData.idAnterior!==id)g.userData.espera=esperando&&id&&id!=='JL'
   g.userData.idAnterior=id
   if(!esperando)g.userData.espera=false
   g.children[0].visible=!g.userData.espera
   if(g.userData.contacto)g.userData.contacto.visible=!g.userData.espera
  }
 }
 function retirar(f){
  const g=activos.get(f)
  if(!g)return
  for(const o of g.parent.children)if(o.userData.carroceria)o.visible=true
  if(g.userData.contacto){
   g.userData.contacto.removeFromParent()
   g.userData.contacto.geometry.dispose()
  }
  liberar(g);activos.delete(f)
 }
 const padre=f=>f.ancla?scene.children.find(o=>o.name===anclas[f.ancla]):scene
 const distancia=f=>f.ancla?0:Math.hypot(f.posicion[0]-pos.x,f.posicion[2]-pos.z)
 const deseado=f=>f.activo!==false&&distancia(f)<(activos.has(f)?115:97)
 async function cargar(f){
  const archivo=f.archivo
  let obj
  ocupado=true
  try{
   decoder??=cargadorGLB(render)
   const file=archivos.get(archivo)
   const bytes=file?await file.arrayBuffer():await fetch(raiz+archivo,{signal:controlador.signal,cache:'no-cache'}).then(r=>{
    if(!r.ok)throw Error('HTTP '+r.status)
    return r.arrayBuffer()
   })
   if(new DataView(bytes).getUint32(0,true)!==0x46546c67)throw Error('No es GLB')
   obj=(await decoder.loader.parseAsync(bytes,raiz)).scene
   if(fin||archivo!==f.archivo||!deseado(f)){liberar(obj);return}
   const tam=optimizar(obj,render),g=new T.Group(),base=padre(f)
   g.name='Tripo · '+archivo;g.add(obj)
   if(f.ancla){
    // Mantener el conductor, el cajón JL, las luces y la sombra del vehículo.
    for(const o of base.children)if(o.userData.carroceria)o.visible=false
   }else{
    const contacto=new T.Mesh(new T.PlaneGeometry(tam.x*1.38,tam.z*1.38),shadow)
    contacto.rotation.x=-Math.PI/2;g.add(contacto);g.userData.contacto=contacto
   }
   ajustar(f,g);base.add(g);activos.set(f,g);excluir()
   performance.mark('tripo-'+archivo)
  }catch(e){
   if(obj&&!activos.has(f))liberar(obj)
   if(!fin&&archivo===f.archivo){errores.set(f,e.message);console.warn('Tripo',archivo,e)}
  }finally{ocupado=false;if(fin)decoder?.dispose()}
 }
 function ciclo(){
  if(fin||document.hidden)return
  let proximo
  for(const f of filas){
   const g=activos.get(f)
   if(!deseado(f)){if(g)retirar(f);continue}
   if(g){g.visible=distancia(f)<98;continue}
   if(!errores.has(f)&&padre(f)&&(!f.ancla||![...activos.keys()].some(a=>a.ancla===f.ancla))&&(!proximo||distancia(f)<distancia(proximo)))proximo=f
  }
  excluir()
  if(proximo&&!ocupado)cargar(proximo)
 }
 if(editar)editorTripo({archivoValido,destino,scene,camera,render,release,filas,catalogo,archivos,activos,errores,
  actualizar(f,recargar){
   if(recargar){retirar(f);errores.delete(f)}
   if(activos.has(f))ajustar(f,activos.get(f))
   ciclo()
  }})
 timer=setInterval(ciclo,400);ciclo()
}
