import * as T from 'three'
import {gps,simplificar} from './triangulacion_fachadas.js'
const base='/static/datos/fachadas_trianguladas.json'
const clave='jl-anclajes-22'
const disponibles=['aviso','frente','kikes','altacava','turquesa','obra'].map(n=>'/static/texturas/'+n+'.webp')
function rutaValida(s){
 return disponibles.includes(s)||/^\/static\/fotos_barrio\/[^/?#]+\.(webp|jpe?g)$/i.test(s)
}
export async function editor(scene,camera,render,tex,release){
 const editar=new URLSearchParams(location.search).get('editor')==='1'
 const catalogo=tex.catalogoJL
 if(!catalogo)return
 const manual=new Map((catalogo.anclajes||[]).map(a=>[a.id,a]))
 try{for(const a of JSON.parse(localStorage.getItem(clave)||'[]'))manual.set(a.id,a)}catch{}
 if(!editar&&!manual.size)return
 const materiales=new Map(),grupo=new T.Group()
 scene.add(grupo)
 const loader=new T.TextureLoader()
 function actualizar(){
  const ocultos=scene.userData.ocultosTripo
  for(const o of [...grupo.children]){
   o.visible=!ocultos?.has(manual.get(o.name)?.id_edificio)
   const f=manual.get(o.name)
   if(!f||o.userData.ruta!==f.ruta_foto||camera.position.distanceTo(o.position)>65){
    grupo.remove(o);o.geometry.dispose();o.material.map.dispose();o.material.dispose();materiales.delete(o.name)
   }
  }
  for(const [id,f] of manual){
   if(ocultos?.has(f.id_edificio)||materiales.has(id)||materiales.size>=12||!rutaValida(f.ruta_foto))continue
   const [x,z,u,v,h,y=0]=f.plano
   const pos=new T.Vector3((x+u)/2,(h+y)/2,(z+v)/2)
   if(camera.position.distanceTo(pos)>55)continue
   const mat=new T.MeshStandardMaterial({map:loader.load(f.ruta_foto),side:T.DoubleSide,roughness:.84,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})
   mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4
   const o=new T.Mesh(new T.PlaneGeometry(Math.hypot(u-x,v-z),h-y),mat)
   o.name=id;o.userData.ruta=f.ruta_foto;o.position.copy(pos)
   o.rotation.y=Math.atan2(v-z,x-u);o.translateZ(.028)
   materiales.set(id,o);grupo.add(o)
  }
 }
 actualizar()
 const timer=setInterval(actualizar,900)
 addEventListener('pagehide',e=>{if(!e.persisted)clearInterval(timer)})
 if(!editar)return
 const mapa=await (await fetch('/static/datos/barrio_boyaca_mapa.json?v=18')).json()
 const planos=[],p=[],indices=[]
 function pared(osm,x,z,u,v,h,y=0){
  if(Math.hypot(x-u,z-v)<.45)return
  const i=p.length/3
  p.push(x,y,z,u,y,v,u,h,v,x,h,z);indices.push(i,i+1,i+2,i,i+2,i+3)
  const [target_lat,target_lon]=gps(mapa,(x+u)/2,(z+v)/2)
  const az=Math.atan2(-2*(v-z)+(x-u),(v-z)+2*(x-u))
  planos.push({id:osm+'@'+[x,z,u,v].map(n=>n.toFixed(2)).join(','),id_edificio:osm,plano:[x,z,u,v,h,y],target_lat,target_lon,cara:['Norte','Este','Sur','Oeste'][(4+Math.round(az*2/Math.PI))%4]})
 }
 for(const [id,,pisos,original,visible] of mapa.edificios)for(const anillos of visible??original){
  for(const r of anillos){
   const a=simplificar(r.map(([x,z])=>[x+mapa.offsetJL[0],z+mapa.offsetJL[1]]))
   if(a.reduce((s,[x,z],i)=>s+x*a[(i+1)%a.length][1]-z*a[(i+1)%a.length][0],0)<0)a.reverse()
   a.forEach(([x,z],i)=>pared(id,x,z,...a[(i+1)%a.length],pisos*2.94+.27))
  }
 }
 pared('JL',7.23,.43,-2.43,.43,4.28,2.94)
 pared('Kikes',-9.43,.43,-14,.43,4.24)
 pared('JL-vecino',-2.43,.42,-9.43,.42,4.25)
 for(const [x,u] of [[7.23,11.28],[11.28,15.65],[15.65,20.2],[-40,-26.7]])pared('local'+x,u,.15,x,.15,8.7)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(indices)
 const paredes=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const ray=new T.Raycaster();ray.far=65
 const modal=document.createElement('dialog'),bar=document.createElement('button')
 bar.style.cssText='position:fixed;left:10px;top:145px;font-size:12px;padding:10px'
 bar.textContent='Guardar JSON'
 bar.onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify({...catalogo,anclajes:[...manual.values()]},null,2)],{type:'application/json'}))
  a.download='fachadas_trianguladas.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 document.body.append(bar,modal)
 modal.style.cssText='max-width:min(94vw,440px);max-height:76dvh;background:#152a30;color:white;padding:15px;overflow:auto;touch-action:pan-y'
 const archivos=new Set([...disponibles,...catalogo.fotos.filter(f=>f.fuente==='local').map(f=>'/static/fotos_barrio/'+encodeURIComponent(f.archivo))])
 let inicio
 const canvas=render.domElement
 canvas.addEventListener('pointerdown',e=>inicio=[e.clientX,e.clientY])
 canvas.addEventListener('pointerup',e=>{
  if(scene.userData.editandoTripo||!inicio||Math.hypot(inicio[0]-e.clientX,inicio[1]-e.clientY)>6||document.body.classList.contains('conduce'))return
  const r=canvas.getBoundingClientRect()
  ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera)
  const hit=ray.intersectObject(paredes,false)[0]
  if(!hit){bar.textContent='Toca una pared';setTimeout(()=>bar.textContent='Guardar JSON',1300);return}
  release()
  const f=planos[Math.floor(hit.faceIndex/2)]
  modal.replaceChildren()
  const titulo=document.createElement('p');titulo.textContent=f.id_edificio+' · '+f.cara;modal.append(titulo)
  function elegir(ruta){
   if(ruta)manual.set(f.id,{...f,ruta_foto:ruta})
   else manual.delete(f.id)
   try{localStorage.setItem(clave,JSON.stringify([...manual.values()]))}catch{}
   actualizar();modal.close()
  }
  for(const ruta of archivos){
   if(!rutaValida(ruta))continue
   const b=document.createElement('button'),img=new Image()
   img.src=ruta;img.style.cssText='width:100%;height:68px;object-fit:cover'
   b.style.cssText='width:48%;margin:1%;padding:7px;overflow:hidden;border-radius:10px;touch-action:pan-y'
   b.append(img,decodeURIComponent(ruta.split('/').pop()));b.onclick=()=>elegir(ruta);modal.append(b)
  }
  for(const t of ['Quitar foto','Cancelar']){
   const b=document.createElement('button');b.textContent=t;b.onclick=()=>t==='Cancelar'?modal.close():elegir(null);modal.append(b)
  }
  modal.showModal()
 })
}
