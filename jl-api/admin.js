const $=id=>document.getElementById(id),main=document.querySelector('main'),money=n=>'$'+n.toLocaleString('es-CO')
let token='',timer
function lock(){token='';$('pass').value='';$('inside').hidden=true;$('login').hidden=false;main.replaceChildren();$('note').textContent=''}
async function api(path,data){
 clearTimeout(timer);timer=setTimeout(lock,600000)
 const r=await fetch(path,{headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(data),method:'POST'})
 if(!r.ok)throw Error(r.status===422?'El celular del chat no coincide con el pedido. Verifica antes de continuar.':r.status===412?'Este pedido requiere llamada de revisión. Actualiza y comprueba los datos.':r.status===401?'Clave incorrecta.':r.status===429?'Demasiados intentos. Espera 15 minutos.':'No se guardó. Comprueba el estado, la llamada y el pago. Actualiza la lista.')
 return r.json()
}
function filter(){for(const el of main.children)el.hidden=!el.id.includes($('find').value.trim().toUpperCase())}
async function list(){
 try{
 const rows=await api('/list',{});if(!token)return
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
 filter()
 }catch(e){$('note').textContent=e.message}
}
$('enter').onclick=()=>{token=$('pass').value.trim();list()}
$('find').oninput=filter;$('exit').onclick=lock;$('refresh').onclick=list
window.addEventListener('pagehide',lock)
