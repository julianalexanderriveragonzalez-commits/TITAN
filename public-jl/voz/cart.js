// Los nombres y valores se resuelven en la carta activa, nunca desde el iframe.
window.carritoVozJL=intent=>{
 const summary=()=>({total:total(),message:'Subtotal '+money(total())+(fee()?' · Domicilio '+money(fee()):'')+' · Total '+money(payable())})
 if(!intent){
  const lines=[]
  products.forEach((p,i)=>{
   if(!qty[i])return
   const add=(n,name)=>lines.push(n+' × '+name+' · '+money(n*unit(p)))
   const m=variants[i]
   if(m)m.counts.forEach((n,j)=>{if(n)add(n,p.name+' — '+m.choices[j])})
   else add(qty[i],p.name)
  })
  return {...summary(),lines}
 }
 if(intent.clear){
  if(!total())return {message:'Tu carrito ya está vacío.'}
  if(!window.confirm('¿Vaciar el carrito y borrar los datos del pedido?'))return {message:'Conservamos tu pedido.'}
  $('reset').click()
  return {message:'Carrito vacío',applied:true}
 }
 const next=qty.slice(),mix=variants.map(m=>m?.counts.slice()),changes=[],soda='Gaseosa Postobón 1,5 L'
 let brand=false
 for(const op of intent.ops){
  let name=op.name
  if(name==='combo')return {message:'Elige combo asado o combo broaster. Repite el pedido completo o edita el texto.'}
  if(name==='bebida'){
   const choices=products.filter((p,i)=>next[i]&&p.name.startsWith('Gaseosa '))
   if(!op.remove||choices.length!==1)return {message:'Indica la bebida y el tamaño, por ejemplo, gaseosa litro y medio.'}
   name=choices[0].name
  }
  if(name==='colombiana'){name=soda;brand=!op.remove}
  const i=catalogIndex.get(name)
  if(i===undefined)return {message:'Revisa la disponibilidad en la carta.'}
  const delta=op.remove?-op.n:op.n
  const j=variants[i]?.choices.indexOf(op.choice)
  if(variants[i]){
   if(j<0||mix[i][j]+delta<0)return {message:'Revisa la combinación y la cantidad de '+name+'. El carrito sigue igual.'}
   mix[i][j]+=delta
   name+=' ('+op.choice+')'
  }
  if(products[i].desc?.includes('Solo mayores')||['Mondongo','Ajiaco con pollo'].includes(name))name+=' · '+products[i].desc
  next[i]+=delta
  if(next[i]<0||next[i]>99)return {message:'Revisa la cantidad de '+name+'. El carrito sigue igual.'}
  changes.push({i,delta,name,j})
 }
 for(const {i,delta,j} of changes){if(variants[i])variants[i].selected=j;change(i,delta,j)}
 if(brand&&next[catalogIndex.get(soda)]&&!/colombiana/i.test($('notes').value)){
  $('notes').value+=($('notes').value?' · ':'')+'Postobón: Colombiana si hay disponibilidad'
 }
 if(!next[catalogIndex.get(soda)])$('notes').value=$('notes').value.replace(/( · )?Postobón: Colombiana si hay disponibilidad/,'')
 const result=summary()
 if(!changes.length&&!result.total)return {message:'Primero agrega un producto.'}
 const detalle=changes.map(c=>(c.delta>0?'Agregado: ':'Quitado: ')+Math.abs(c.delta)+' × '+c.name).join(' · ')
 return {message:[detalle,brand?'Colombiana sujeta a disponibilidad':'',result.message].filter(Boolean).join(' · '),applied:true,confirm:intent.confirm&&result.total>0}
}
