'use strict'
const $=id=>document.getElementById(id),key='titan.mapa.local.1'
const projects=['Duitama 3D','Restaurante','Ventas','Otros'],types=['Decisión','Preferencia','Tarea','Oportunidad'],stages=['Sin etapa','Consulta','Interés confirmado','Propuesta','Cita pendiente','Cierre','Descartada']
const choices=(id,values)=>values.forEach(v=>$(id).add(new Option(v,v)))
choices('filter',['Todos',...projects]);choices('project',projects);choices('type',types);choices('kind',['Todos',...types]);choices('stage',stages)
let data=[],current=null,upcoming=false,visible=[],broken=false
const validate=a=>Array.isArray(a)&&a.length<=500&&a.every(v=>v&&projects.includes(v.project)&&types.includes(v.type)&&stages.includes(v.stage)&&typeof v.done==='boolean'&&['title','body','source','due'].every(k=>typeof v[k]==='string'&&v[k].length<=1400)&&(!v.due||/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(v.due)&&Number.isFinite(Date.parse(v.due))))
try{data=JSON.parse(localStorage.getItem(key)||'[]');if(!validate(data))throw Error()}catch{broken=true;data=[];$('status').textContent='Almacenamiento no disponible o copia dañada. No se guardarán cambios.'}
function commit(next){
 try{
 if(broken||!validate(next))throw Error()
 if(JSON.stringify(data)!==(localStorage.getItem(key)||'[]'))throw Error()
 localStorage.setItem(key,JSON.stringify(next));data=next;render();return true
 }catch{alert('No se guardó el cambio. Revisa el almacenamiento, el límite de 500 notas o recarga si abriste otra pestaña.');return false}
}
function map(){
 const svg=$('map'),ns=svg.namespaceURI
 svg.replaceChildren()
 function el(tag,props,parent=svg){const e=document.createElementNS(ns,tag);for(const k in props)e.setAttribute(k,props[k]);parent.append(e);return e}
 const nodes=[[66,45],[294,45],[66,175],[294,175],[180,110]]
 for(const [x,y] of nodes.slice(0,4))el('line',{x1:180,y1:110,x2:x,y2:y,stroke:'#47677d','stroke-width':1.6})
 nodes.forEach(([x,y],i)=>{
 const name=projects[i]||'Todos',n=i===4?data.length:data.filter(r=>r.project===name).length
 const g=el('g',{role:'button',tabindex:0,'aria-label':name+' '+n})
 const active=$('filter').value===name
 el('circle',{cx:x,cy:y,r:i===4?42:33,fill:active?'#155c57':'#172b41',stroke:active?'#80ebd3':'#51718d','stroke-width':1.5},g)
 const t=el('text',{x,y:y+4,'text-anchor':'middle'},g);t.textContent=i===4?'TITAN':String(n);t.style.fontSize='17px'
 el('text',{x,y:y+(i===4?22:47),'text-anchor':'middle'},g).textContent=i===4?n+' notas':name
 g.onclick=()=>{$('filter').value=name;render()};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}
 })
}
const flat=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
function render(){
 map()
 const q=flat($('q').value).split(/\s+/)
 visible=data.filter(r=>($('filter').value==='Todos'||r.project===$('filter').value)&&($('kind').value==='Todos'||r.type===$('kind').value)&&(!upcoming||r.due&&!r.done)&&q.every(w=>flat([r.title,r.body,r.source,r.stage,r.project].join(' ')).includes(w)))
 if(upcoming)visible.sort((a,b)=>a.due.localeCompare(b.due))
 $('pending').textContent=upcoming?'Mostrar todo':'Próximos seguimientos'
 $('count').textContent=visible.length+' de '+data.length+' notas';$('cards').replaceChildren()
 if(!visible.length)$('cards').textContent=data.length?'No hay coincidencias.':'Empieza con una decisión, una tarea o una oportunidad de venta.'
 for(const v of visible){
 const card=document.createElement('article')
 function add(tag,t){const e=document.createElement(tag);e.textContent=t;card.append(e);return e}
 add('small',[v.project,v.type,v.source,v.stage===stages[0]?'':v.stage].filter(Boolean).join(' · '))
 add('h2',v.title);add('p',v.body)
 if(v.due){const dt=new Date(v.due);add('p',(v.done?'Completado · ':dt<=new Date()?'Pendiente · ':'Revisión · ')+dt.toLocaleString('es-CO')).className='due'}
 if(v.type==='Oportunidad'||v.project==='Ventas'){
  const closed=['Cierre','Descartada'].includes(v.stage)
  const priority=closed?'Cerrada':v.done?'Seguimiento hecho':v.due&&Date.parse(v.due)<=Date.now()?'Alta · revisión vencida':['Interés confirmado','Propuesta','Cita pendiente'].includes(v.stage)?'Media · interés registrado':'Inicial · confirmar necesidad'
  add('p','Prioridad según etapa y fecha · '+priority).className='due'
  if(!closed)add('button','Preparar seguimiento').onclick=()=>{
   $('context').value=v.stage==='Cita pendiente'?'Hola, ¿qué día y hora te servirían para conversar? Te confirmo la disponibilidad antes de agendar.':v.stage==='Propuesta'?'Hola, ¿pudiste revisar la propuesta? Si necesitas ajustar cantidades o resolver alguna duda, con gusto te ayudo.':'Hola, gracias por tu interés. ¿Qué necesitas y para cuándo? Así puedo orientarte mejor.'
   $('preview').querySelector('h2').textContent='Borrador de seguimiento'
   $('preview').querySelector('p').textContent='Revisa y personaliza el mensaje. Copiarlo no lo envía.'
   $('preview').showModal()
  }
 }
 add('button','Editar').onclick=()=>edit(v)
 if(v.due)add('button',v.done?'Reabrir':'Completar').onclick=()=>commit(data.map(r=>r===v?{...v,done:!v.done}:r))
 add('button','Eliminar').onclick=()=>{if(confirm('¿Eliminar esta memoria?'))commit(data.filter(r=>r!==v))}
 $('cards').append(card)
 }
}
const keys=['title','body','source','project','type','due','stage']
function edit(v){
 current=v;$('edit').reset()
 if(v){for(const k of keys)$(k).value=v[k];$('done').checked=v.done}
 else{if($('filter').selectedIndex)$('project').value=$('filter').value;if($('kind').selectedIndex)$('type').value=$('kind').value}
 $('modal').showModal()
}
$('add').onclick=()=>edit(null);$('cancel').onclick=()=>$('modal').close()
$('edit').onsubmit=e=>{
 e.preventDefault();const item={done:$('done').checked}
 for(const k of keys)item[k]=$(k).value.trim()
 if(!item.title||!item.body)return alert('Completa el tema y la nota.')
 if(commit([item,...data.filter(r=>r!==current)])){$('modal').close();$('filter').value=item.project;$('kind').selectedIndex=0;upcoming=false;$('q').value='';render()}
}
$('q').oninput=$('filter').onchange=$('kind').onchange=render
$('pending').onclick=()=>{upcoming=!upcoming;render()}
$('share').onclick=()=>{
 if(!visible.length)return alert('Selecciona al menos una memoria.')
 $('preview').querySelector('h2').textContent='Contexto para otra IA'
 $('preview').querySelector('p').textContent='Revisa las notas filtradas antes de copiarlas. Ningún dato se envía automáticamente.'
 $('context').value='Usa estas notas como contexto de referencia. Pregunta si hay contradicciones.\n\n'+visible.map(r=>[r.project,r.type,r.title,r.source,r.body,r.stage===stages[0]?'':r.stage,r.due?(r.done?'Completado ':'Revisar ')+r.due:''].filter(Boolean).join(' · ')).join('\n\n')
 $('preview').showModal()
}
$('close').onclick=()=>$('preview').close()
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('context').value);$('preview').close();$('status').textContent='Texto copiado.'}catch{$('context').select();alert('Selecciona Copiar en tu dispositivo.')}}
$('backup').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));a.download='TITAN-memoria.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}
$('file').onchange=async()=>{
 try{const file=$('file').files[0];if(!file||file.size>4000000)throw Error();const a=JSON.parse(await file.text());if(!validate(a))throw Error()
 if(confirm('¿Agregar '+a.length+' notas sin eliminar las actuales?'))commit([...data,...a])}catch{alert('Copia no válida.')}finally{$('file').value=''}
}
render()
