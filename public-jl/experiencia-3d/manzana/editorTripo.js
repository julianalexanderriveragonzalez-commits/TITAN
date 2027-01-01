import * as T from 'three'
import {altura,mapaJL} from './barrio.js?v=14'


export function editorTripo({archivoValido,destino,scene,camera,render,release,filas,catalogo,archivos,activos,errores,actualizar}){
 const abrir=document.createElement('button'),ui=document.createElement('section')
 abrir.id='tripoAbrir';abrir.textContent='Tripo 3D'
 abrir.style.cssText='position:fixed;top:190px;left:10px;padding:10px;font-size:13px;z-index:10'
 ui.id='tripoPanel';ui.hidden=true
 ui.innerHTML=`<style>
 #tripoPanel{position:fixed;z-index:30;left:6px;bottom:6px;background:#102524f5;border:1px solid #fff4;border-radius:16px;padding:10px;width:min(410px,96vw);max-height:46dvh;overflow:auto;touch-action:pan-y;color:white;font:13px system-ui;pointer-events:auto}
 #tripoPanel button,#tripoPanel select,#tripoPanel input{font:inherit;padding:8px;min-width:0;max-width:100%;color:white;background:#294542;border:1px solid #ffffff48;border-radius:9px;touch-action:manipulation;user-select:auto}
 #tripoPanel label{display:flex;align-items:center;gap:4px}
 #tripoPanel input[type=number]{width:100%}
 #tripoPanel output{display:block;color:#ffe1a1;margin:6px 0;overflow-wrap:anywhere}
 #tripoPanel div{display:flex;gap:5px;align-items:center;margin:4px 0}
 #tripoPanel select{flex:1}
 #tripoPanel [data-save]{background:#f9c25d;color:#211706}
 </style>
 <div><select aria-label="Modelos Tripo"></select><button data-new>+ GLB</button><button data-close>Cerrar</button></div>
 <input hidden type="file" accept=".glb">
 <div><label><input type="checkbox">Activo</label><button data-open>Probar archivo</button><button data-save>Exportar JSON</button></div>
 <div data-pos></div><div data-size></div>
 <div><button data-place>Tocar suelo</button><button data-floor>Al piso</button><select aria-label="Sustitución"><option value="auto">Detectar edificio</option><option value="">Sin sustitución</option><option value="JL">Fachada JL</option></select></div>
 <output></output>`
 document.body.append(abrir,ui)
 const $=s=>ui.querySelector(s),sel=$('select'),reemplazo=$('[aria-label="Sustitución"]'),activo=$('[type=checkbox]'),estado=$('output')
 const campos=['X','Y','Z','Giro °','Escala'].map((nombre,i)=>{
  const label=document.createElement('label'),n=document.createElement('input')
  label.textContent=nombre;n.type='number';n.step=i===3?'5':i===4?'.01':'.05'
  label.append(n);$(i<3?'[data-pos]':'[data-size]').append(label)
  n.oninput=()=>{
   const valor=n.valueAsNumber
   if(!f||!Number.isFinite(valor)||i===4&&valor<=0)return
   if(i<3){f.posicion[i]=valor;quitarGPS()}
   else f[i===3?'rotacion':'escala']=valor
   actualizar(f);mensaje()
  }
  return n
 })
 let f,colocar=false,reloj,inicio
 function quitarGPS(){delete f.lat;delete f.lon;delete f.y}
 function mensaje(){
  if(!f){estado.textContent='Añade el nombre de un .glb';return}
  const id=destino(f,mapaJL())
  ui.style.maxHeight=colocar?"14dvh":"46dvh"
  if(colocar)ui.scrollTop=ui.scrollHeight
  estado.textContent=colocar?'Toca el andén en la escena.':(f.activo===false?'Inactivo':errores.get(f)|| (activos.has(f)?'Listo':'En espera · acércate a menos de 97 m'))+
   (f.activo===false||errores.has(f)?'':f.ancla?' · ajuste relativo a '+f.ancla:id?' · sustituye '+id:'')
 }
 function mostrar(i){
  colocar=false;sel.replaceChildren()
  filas.forEach((a,j)=>sel.add(new Option(a.archivo,j)))
  sel.selectedIndex=i;f=filas[i]
  for(const el of ui.querySelectorAll('button:not([data-new],[data-close],[data-save]),input,select'))el.disabled=!f
  if(f){
   activo.checked=f.activo!==false
   campos.forEach((n,k)=>n.value=[...f.posicion,f.rotacion,f.escala][k])
   for(const el of [reemplazo,$('[data-floor]'),$('[data-place]')])el.disabled=!!f.ancla
   const valor=f.tipo==='vehiculo'||f.reemplaza===false?'':f.reemplaza||'auto'
   if(!Array.from(reemplazo.options).some(o=>o.value===valor))reemplazo.add(new Option(valor,valor))
   reemplazo.value=valor
  }
  mensaje()
 }
 abrir.onclick=()=>{
  release();ui.hidden=false;abrir.hidden=true;scene.userData.editandoTripo=true
  mostrar(Math.max(0,filas.indexOf(f)));reloj=setInterval(mensaje,500)
 }
 $('[data-close]').onclick=()=>{
  clearInterval(reloj);colocar=false;ui.hidden=true;abrir.hidden=false;scene.userData.editandoTripo=false;release()
 }
 ui.onkeydown=e=>e.stopPropagation()
 sel.onchange=()=>mostrar(sel.selectedIndex)
 activo.onchange=()=>{f.activo=activo.checked;errores.delete(f);actualizar(f);mensaje()}
 reemplazo.onchange=()=>{f.reemplaza=reemplazo.value||false;actualizar(f);mensaje()}
 function agregar(nombre){
  if(!archivoValido(nombre))return alert('Usa letras, números, guion o guion bajo y extensión .glb')
  const p=camera.getWorldDirection(new T.Vector3()).multiplyScalar(5).add(camera.position)
  const nuevo={id:'tripo-'+Date.now(),tipo:'estatico',archivo:nombre,activo:false,posicion:[p.x,altura(p.x,p.z),p.z],escala:1,rotacion:0,reemplaza:'auto'}
  filas.push(nuevo);catalogo.modelos.push(nuevo);mostrar(filas.length-1)
 }
 $('[data-new]').onclick=()=>{
  const nombre=prompt('Nombre en /static/modelos/tripo/ (ej. fuente.glb)')
  if(nombre)agregar(nombre.trim())
 }
 const file=$('[type=file]')
 $('[data-open]').onclick=()=>file.click()
 file.onchange=()=>{
  const a=file.files[0];file.value=''
  if(!a||!archivoValido(a.name)){estado.textContent='Nombre inválido. Usa un .glb sin espacios.';return}
  if(a.name!==f.archivo){
   const i=filas.findIndex(fila=>fila.archivo===a.name)
   if(i<0)agregar(a.name);else mostrar(i)
  }
  archivos.set(a.name,a);f.activo=true;actualizar(f,true);mostrar(filas.indexOf(f))
 }
 $('[data-floor]').onclick=()=>{
  f.posicion[1]=altura(f.posicion[0],f.posicion[2]);quitarGPS();actualizar(f);mostrar(filas.indexOf(f))
 }
 $('[data-place]').onclick=()=>{colocar=!colocar;mensaje()}
 const canvas=render.domElement,ray=new T.Raycaster()
 canvas.addEventListener('pointerdown',e=>inicio=[e.clientX,e.clientY])
 canvas.addEventListener('pointerup',e=>{
  if(!colocar||!inicio||Math.hypot(e.clientX-inicio[0],e.clientY-inicio[1])>7)return
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera)
  const r=ray.ray
  if(r.direction.y>=-.015)return
  let t=-r.origin.y/r.direction.y
  if(t<0||t>95)return
  const p=r.at(t,new T.Vector3())
  r.at((altura(p.x,p.z)-r.origin.y)/r.direction.y,p)
  f.posicion=[p.x,altura(p.x,p.z),p.z];quitarGPS();actualizar(f);mostrar(filas.indexOf(f))
 })
 $('[data-save]').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(catalogo,null,2)+'\n'],{type:'application/json'}))
  a.download='modelos_tripo.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 }
}
