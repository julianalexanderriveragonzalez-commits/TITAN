const $=id=>document.getElementById(id),main=document.querySelector('main'),money=n=>'$'+n.toLocaleString('es-CO')
let token='',timer
function lock(){stopLab();$("lab").open=false;resetStats();$("datos").open=false;token='';$('pass').value='';$('inside').hidden=true;$('login').hidden=false;main.replaceChildren();$('note').textContent=''}
async function api(path,data){
 clearTimeout(timer);timer=setTimeout(lock,600000)
 const r=await fetch(path,{headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data),method:'POST'})
 if(!r.ok)throw Error(r.status===422?'El celular del chat no coincide con el pedido. Verifica antes de continuar.':r.status===412?'Este pedido requiere llamada de revisión. Actualiza y comprueba los datos.':r.status===401?'Clave incorrecta.':r.status===429?'Demasiados intentos. Espera 15 minutos.':'No se guardó. Comprueba el estado, la llamada y el pago. Actualiza la lista.')
 return r.json()
}
function filter(){for(const el of main.children)el.hidden=!el.id.includes($('find').value.trim().toUpperCase())}
async function list(){
 try{
 resetStats();const rows=await api('/list',{});if(!token)return
 $('pass').value='';$('login').hidden=true;$('inside').hidden=false;main.replaceChildren()
 $('note').textContent=rows.length?'':'No hay pedidos recientes.'
 for(const o of rows){
 const el=document.createElement('article');main.append(el);el.id=o.ref
 const add=(tag,txt,parent=el)=>{let x=document.createElement(tag);x.textContent=txt;parent.append(x);return x}
 add('strong',o.ref+' · '+o.status)
 add('small',new Date(o.time).toLocaleString('es-CO',{timeZone:'America/Bogota'})+' · '+['Domicilio','Recoger','Mesa'][o.mode])
 if(o.last){
 add('p','Celular terminado en '+o.last+' · '+(o.history.entregados||0)+' entregados · '+({pin:'Punto informado, comprobar en chat',manual:'Solicita ubicación por WhatsApp',revisar:'Revisa distancia o precisión antes de enviar'})[o.gps])
 if(o.history.revisar)add('strong','Antecedente reportado. Revisa con el encargado antes de continuar.')
 }
 for(const [n,name,cost] of o.items)add('div',n+' × '+name+' · '+money(cost))
 if(!o.mode)add('div','Domicilio · $5.500')
 add('h3',money(o.total)+' · '+o.method)
 add('small','Pago registrado · '+money(o.paid))
 if(o.deposit)add('strong','Anticipo necesario · '+money(o.deposit))
 if(['Entregado','Cancelado','Fraude revisado'].includes(o.status))continue
 const check=(msg,val)=>{let l=add('label',''),x=add('input','',l);x.type='checkbox';x.checked=!!val;x.disabled=!!val;l.append(msg);return x}
 const checked=check('Confirmé por WhatsApp el pedido y la entrega',o.checked)
 let chat
 if(o.last&&!o.checked){
 chat=add('input','',add('label','Número de WhatsApp del remitente'))
 chat.type='tel';chat.autocomplete='off';chat.placeholder='Celular con indicativo'
 }
 const called=(o.call||o.gps==='revisar'||o.history.revisar)&&check('Llamada realizada y confirmada',o.called)
 function pick(title,options){let s=add('select','',add('label',title));for(const [v,t] of options)s.add(new Option(t,v));return s}
 const paid=pick('Pago comprobado',Array.from(new Set([0,o.deposit,o.total])).filter(n=>n>=o.paid).map(n=>[n,money(n)]))
 const statuses={Pendiente:['Confirmado'],Confirmado:['En preparación'],'En preparación':[o.mode?'Entregado':'En camino'],'En camino':['Entregado']}
 const status=pick('Estado',[o.status,...statuses[o.status],'Cancelado'].map(x=>[x,x]))
 const fraud=check('Incidente comprobado y revisado al cancelar',false)
 const save=add('button','Guardar')
 save.onclick=async()=>{
 if(fraud.checked&&(status.value!=='Cancelado'||!confirm('¿Registrar incidente comprobado al cancelar?')))return
 save.disabled=true
 try{await api('/change',{ref:o.ref,version:o.version,status:status.value,paid:Number(paid.value),chat:chat?.value,checked:checked.checked,called:!!called.checked,fraud:fraud.checked});await list();$('note').textContent='Actualizado · '+o.ref}
 catch(e){alert(e.message)}finally{save.disabled=false}
 }
 }
 filter();if($("datos").open)loadStats()
 }catch(e){$('note').textContent=e.message}
}
$('enter').onclick=()=>{token=$('pass').value.trim();list()}
$('find').oninput=filter;$('exit').onclick=lock;$('refresh').onclick=list
window.addEventListener('pagehide',lock)

let snapshot=[],sequence=0
function resetStats(){
 sequence++;snapshot=[];$('csv').disabled=true;$('result').replaceChildren()
}
async function loadStats(){
 resetStats()
 if(!token||!$('datos').open)return
 const request=sequence,box=$('result')
 box.textContent='Consultando…'
 try{
  const rows=await api('/report',{days:Number($('days').value)})
  if(!token||request!==sequence)return
  if(!rows.length){box.textContent='Sin registros en este periodo.';return}
  snapshot=rows
  const sum={}
  for(const row of rows)for(const [field,value] of Object.entries(row.values))sum[field]=(sum[field]||0)+Number(value)
  box.replaceChildren()
  function line(tag,label){const el=document.createElement(tag);el.textContent=label;box.append(el)}
  line('h3',(sum.Ventas||0)+' ventas · '+money(sum['Total COP']||0))
  line('p','Productos '+money(sum['Productos COP']||0)+' · Domicilios '+money(sum['Domicilios COP']||0))
  line('p','Solicitudes '+(sum.Solicitudes||0)+' · Confirmaciones '+(sum.Confirmaciones||0)+' · Cancelaciones '+(sum.Cancelaciones||0))
  const items=Object.keys(sum).filter(k=>k.startsWith('Unidades · ')).sort((a,b)=>sum[b]-sum[a])
  if(items.length)line('strong','Productos vendidos')
  for(const k of items)line('div',sum[k]+' × '+k.slice(11)+' · '+money(sum[k.replace('Unidades','Importe COP')]))
  line('p','Datos al '+new Date().toLocaleString('es-CO',{timeZone:'America/Bogota'}))
  $('csv').disabled=false
 }catch(e){if(request===sequence)box.textContent='No se pudo consultar. Vuelve a ingresar o intenta de nuevo.'}
}
$('datos').ontoggle=loadStats
$('days').onchange=loadStats
$('consult').onclick=loadStats
$('csv').onclick=()=>{
 if(!token||!snapshot.length)return
 const lines=['Fecha Colombia;Indicador;Valor']
 for(const row of snapshot)for(const [key,value] of Object.entries(row.values)){
  lines.push(row.date+';"'+key.replaceAll('"','""')+'";'+Number(value))
 }
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}))
 a.download='JL-'+snapshot[0].date+'-'+$('days').value+'dias.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}

let activeWorker,labRequest=0
function stopLab(){
 labRequest++
 activeWorker?.terminate()
 activeWorker=null
 $('analysis').replaceChildren()
}
async function runLab(demo){
 if(!token)return
 stopLab()
 const id=labRequest,type=$('network').value,box=$('analysis')
 const put=(tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;box.append(el);return el}
 put('h3',(demo?'SIMULACIÓN · Datos ficticios':'Informe de JL')+' · '+type)
 const state=put('p','Calculando…')
 function fail(){
  if(id!==labRequest)return
  state.textContent='No se pudo completar el análisis. Actualiza la página y vuelve a intentarlo.'
  activeWorker?.terminate()
 }
 try{
  const rows=demo?[]:await api('/report',{days:365})
  if(!token||id!==labRequest)return
  activeWorker=new Worker('/lab.js')
  activeWorker.onerror=fail
  activeWorker.onmessage=({data})=>{
   if(!token||id!==labRequest)return
   activeWorker.terminate();activeWorker=null
   state.remove()
   for(const [title,value] of data.lines){put('strong',title);put('p',value)}
   const im=data.images
   if(!im)return
   function paint(values,title){
    const c=put('canvas','');c.width=c.height=4;c.title=title;c.setAttribute('aria-label',title)
    const ctx=c.getContext('2d')
    values.forEach((v,i)=>{ctx.fillStyle='rgba(128,10,22,'+Math.max(0,Math.min(1,v))+')';ctx.fillRect(i%4,i>>2,1,1)})
   }
   put('h3','Ejercicios visuales · Solo simulación')
   put('strong','CNN · Clasificar una barra');paint(im.test,'Barra de prueba')
   put('p','Salida Softmax para orientación vertical '+(100*im.prob[1]).toFixed(1)+' %. Es un ejemplo con patrones conocidos, sin validación fotográfica.')
   put('strong','GAN · Muestra del generador');paint(im.gan,'Patrón generado')
   put('p','Dos redes practican la generación y distinción de patrones. La muestra puede ser borrosa.')
   put('strong','Difusión · Del ruido a una barra')
   im.frames.forEach((frame,i)=>paint(frame,['Ruido','Paso intermedio','Resultado'][i]))
   put('p','Ejemplo matemático con ocho patrones conocidos. No genera fotos ni videos del restaurante.')
  }
  activeWorker.postMessage({type,demo,rows})
 }catch{fail()}
}
$('realLab').onclick=()=>runLab(false)
$('demoLab').onclick=()=>runLab(true)
$('network').onchange=stopLab
$('lab').ontoggle=()=>{if(!$('lab').open)stopLab()}
