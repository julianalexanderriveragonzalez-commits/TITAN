// Solo se persisten artículos elegidos expresamente y una fecha opcional.
export function instalar({box,field,caption,cancel,refresh,game}){
 const key='jl.favorito.1',shop='https://surtidora-de-aves-jl.onrender.com'
 const normalize=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,'').trim().replace(/ +/g,' ')
 const isMemory=t=>/^(mi pedido habitual|lo de siempre|mis favoritos|mi memoria|ver mi memoria|recordar mi pedido|mi favorito|mi pedido favorito|mi seguimiento|mi recordatorio)$/.test(normalize(t))
 if(game){
  const go=()=>{
   cancel()
   if(parent!==window&&document.referrer.startsWith(shop+'/')){
    parent.postMessage({jlVisita:'voz',texto:'mi memoria'},shop);box.close()
   }else location.assign(shop+'/?jl3d=memoria#memoriaJL')
  }
  const btn=document.createElement('button');btn.type='button';btn.textContent='Mi memoria en la carta'
  btn.onclick=go;field.before(btn)
  return t=>{if(!isMemory(t))return false;go();return true}
 }
 const section=document.createElement('section')
 section.id='jlRecuerdos'
 section.innerHTML=`<style>
 #jlRecuerdos{margin:10px 0;color:#382021;background:#f7eddf;border-radius:16px;padding:12px;font:500 14px/1.45 system-ui}
 #jlRecuerdos h3{margin:0 0 7px;font:750 18px system-ui}
 #jlRecuerdos .flow{display:flex;align-items:center;gap:5px;font-size:12px;margin:12px 0}
 #jlRecuerdos .flow span{flex:1;padding:9px 2px;text-align:center;background:#fffaf3;border-radius:10px;border:1px solid #dcc8af}
 #jlRecuerdos .flow .selected{background:#175348;color:white;border-color:#175348}
 #jlRecuerdos p{margin:8px 0;white-space:pre-line}
 #jlRecuerdos button{font-size:13px;padding:9px 12px;margin:3px 2px 3px 0}
 #jlRecuerdos input{box-sizing:border-box;max-width:100%;width:100%;font:inherit;color:inherit;background:white;border-radius:9px;border:1px solid #bcaa93;padding:9px}
 #jlRecuerdos button:disabled{opacity:.55}
 #jlRecuerdos [data-k=use]{background:#175348}
 #jlRecuerdos [data-k=erase]{color:#821832;background:transparent;text-decoration:underline}
 #jlRecuerdos [data-k=msg]{font-weight:700;color:#782134}
 </style>
 <h3>Mi memoria JL</h3>
 <div class="flow"><span data-k="cart">Carrito</span>→<span data-k="saved">Favorito</span>→<span data-k="date">Recordatorio</span></div>
 <p data-k="list"></p><p data-k="tip"></p>
 <button type="button" data-k="save">Guardar carrito</button>
 <button type="button" data-k="use">Agregar favorito</button>
 <details data-k="follow"><summary style="padding:10px 0;cursor:pointer">Programar recordatorio</summary>
 <label>Fecha y hora de este dispositivo<input type="datetime-local" data-k="when"></label>
 <button type="button" data-k="schedule">Guardar fecha</button>
 <button type="button" data-k="ics">Descargar calendario</button>
 <button type="button" data-k="clear">Quitar fecha</button>
 <small>El aviso aparece al volver a la carta. Para recibir una alerta fuera de aquí, importa el archivo en tu calendario. No se reserva ni se envía un pedido.</small></details>
 <p data-k="msg" role="status"></p>
 <small>Solo en este navegador durante 30 días. Se guardan platos, cantidades, opciones y la fecha que elijas. Cualquier persona que use este perfil puede verlos.</small>
 <button type="button" data-k="erase">Borrar memoria</button>`
 const ui=k=>section.querySelector('[data-k="'+k+'"]')
 const btn=document.createElement('button')
 btn.type='button';btn.id='abrirMemoriaJL'
 btn.style.cssText='background:#fff3df;color:#762033;border:1px solid #dab88d;border-radius:22px;padding:11px 16px;margin:0 0 12px;cursor:pointer;font:700 14px system-ui'
 document.querySelector('#cartaJL h2').after(btn)
 const panel=document.createElement('button');panel.type='button';panel.textContent='Mi memoria'
 box.querySelector('h2').after(panel,section);section.hidden=true
 const valid=o=>{
  const i=products.findIndex(p=>p.name===o?.name)
  return i>=0&&Number.isInteger(o.n)&&o.n>0&&o.n<=99&&(variants[i]?variants[i].choices.includes(o.choice):o.choice===undefined)&&!products[i].desc?.includes('Solo mayores')
 }
 function read(){
  try{
   const data=JSON.parse(localStorage.getItem(key))
   if(!data)return null
   if(!Number.isFinite(data.until)||data.until<=Date.now()){localStorage.removeItem(key);return null}
   if(!Array.isArray(data.items)||!data.items.length||data.items.length>100||!data.items.every(valid))return {invalid:true}
   return {items:data.items.map(({name,n,choice})=>({name,n,choice})),until:data.until,at:Number.isFinite(data.at)&&data.at<data.until?data.at:null}
  }catch{return null}
 }
 function snapshot(){
  const list=[]
  products.forEach((p,i)=>{
   if(!qty[i])return
   const m=variants[i]
   if(m)m.counts.forEach((n,j)=>{if(n)list.push({name:p.name,n,choice:m.choices[j]})})
   else list.push({name:p.name,n:qty[i]})
  })
  return list
 }
 const fmt=t=>new Date(t).toLocaleString('es-CO',{dateStyle:'medium',timeStyle:'short'})
 function paint(message=''){
  const data=read(),items=data?.items,at=data?.at,due=at&&at<=Date.now(),cart=snapshot()
  btn.textContent=due?'Recordatorio pendiente · Mi memoria JL':'Mi memoria JL'
  ui('list').textContent=items?items.map(o=>o.n+' × '+o.name+(o.choice?' · '+o.choice:'')).join('\n')+'\nSubtotal actual '+money(items.reduce((sum,o)=>sum+unit(products.find(p=>p.name===o.name))*o.n,0)):(data?.invalid?'La carta cambió. Revisa y guarda de nuevo tu selección.':'Agrega platos al carrito y guarda tu favorito para pedirlo otro día.')
  ui('tip').textContent=(at?(due?'Pendiente desde ':'Próximo aviso · ')+fmt(at)+'\n':'')+(cart.length?'Revisa el carrito antes de continuar a WhatsApp.':items?'Di «lo de siempre» para consultar este pedido.':'También puedes dictar un pedido.')
  for(const [k,yes] of [['cart',cart.length],['saved',items],['date',at]])ui(k).classList.toggle('selected',!!yes)
  ui('save').disabled=!cart.length;ui('save').textContent=items?'Reemplazar favorito':'Guardar carrito'
  ui('use').hidden=ui('follow').hidden=!items;ui('erase').hidden=!data
  ui('clear').hidden=ui('ics').hidden=!at
  ui('msg').textContent=message
  if(!at)ui('when').value=''
 }
 function write(data,msg){
  try{if(data)localStorage.setItem(key,JSON.stringify(data));else localStorage.removeItem(key)}
  catch{return paint('El navegador no permite guardar cambios.')}
  paint(msg)
 }
 function open(){
  cancel();if(!box.open)box.showModal()
  field.value='';caption('');refresh();section.hidden=false;paint();box.scrollTop=0
 }
 btn.onclick=open
 panel.onclick=()=>{if(section.hidden)open();else section.hidden=true}
 box.addEventListener('close',()=>section.hidden=true)
 ui('save').onclick=()=>{
  const items=snapshot()
  if(!items.length||!items.every(valid)||items.length>100)return paint('Revisa el carrito. Hay productos que no se pueden guardar.')
  if(read()&&!window.confirm('¿Reemplazar el favorito y quitar su recordatorio anterior?'))return
  write({items,until:Date.now()+30*86400000},'Favorito guardado en este navegador.')
 }
 ui('use').onclick=()=>{
  const data=read()
  if(!data?.items)return paint('Vuelve a elegir los productos.')
  const now=snapshot()
  if(JSON.stringify(now)===JSON.stringify(data.items))return paint('Tu favorito ya está en el carrito. No agregué otra porción.')
  if(now.length&&!window.confirm('¿Sumar el favorito al carrito actual?'))return
  const r=window.carritoVozJL({ops:data.items,confirm:false})
  refresh();paint(r.message)
 }
 ui('erase').onclick=()=>{if(window.confirm('¿Borrar el favorito y su recordatorio de este navegador?'))write(null,'Memoria borrada. El carrito sigue igual.')}
 ui('schedule').onclick=()=>{
  const d=read(),at=new Date(ui('when').value).getTime()
  if(!d?.items||!(at>Date.now()&&at<d.until))return paint('Elige una fecha futura anterior a '+(d?.until?fmt(d.until):'la caducidad del favorito')+'.')
  write({...d,at},'Fecha guardada. Puedes descargar el aviso para tu calendario.')
 }
 ui('clear').onclick=()=>{const d=read();if(d?.items)write({...d,at:null},'Fecha eliminada de este navegador.')}
 ui('ics').onclick=()=>{
  const d=read();if(!d?.at)return
  const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').slice(0,15)+'Z'
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Surtidora JL//Memoria//ES','BEGIN:VEVENT','UID:'+d.at+'@surtidora-de-aves-jl.onrender.com','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(d.at),'DTEND:'+stamp(d.at+900000),'SUMMARY:Revisar mi pedido JL','URL:'+shop+'/#memoriaJL','BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:Revisar mi pedido JL','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'text/calendar'}));a.download='Recordatorio-JL.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 }
 paint()
 addEventListener('pageshow',()=>paint())
 addEventListener('storage',e=>{if(e.key===key||!e.key)paint()})
 if(location.hash==='#memoriaJL'){
  const gate=document.querySelector('dialog[open]')
  if(gate)gate.addEventListener('close',open,{once:true});else open()
 }
 return t=>{if(!isMemory(t)){section.hidden=true;return false}open();return true}
}
