const menu=require('./products.json')
function valid(ok){if(!ok)throw Error('invalid')}
function price({lines,mode,method,total,phone,gps,consent}){
 valid(consent===true&&Array.isArray(lines)&&lines.length&&lines.length<=100&&[0,1,2].includes(mode)&&['Efectivo','Nequi o llave'].includes(method))
 valid(mode!==0||typeof phone==='string'&&/^(?:57[3]\d{9}|(?!57)[1-9]\d{6,14})$/.test(phone))
 valid(['manual','pin','revisar','local'].includes(gps)&&(mode===0)===(gps!=='local'))
 let amount=mode===0?5500:0,items=[],used=new Map(),seen=new Set()
 for(const line of lines){
 valid(Array.isArray(line)&&line.length===3&&line.every(Number.isInteger))
 const [i,j,n]=line,p=menu[i],key=i+':'+j
 valid(p&&n>0&&n<=99&&!seen.has(key)&&(p.options.length?!!p.options[j]:j===-1))
 seen.add(key);used.set(i,(used.get(i)||0)+n);valid(used.get(i)<=99)
 const cost=n*(mode===2&&p.table?p.table:p.price)
 items.push([n,p.name+(j>=0?' · '+p.options[j]:''),cost]);amount+=cost
 }
 valid(amount===total)
 return {items,mode,method,total,gps,call:total>80000,deposit:total>150000?Math.ceil(total/2):0,status:'Pendiente',paid:0,version:0}
}
function update(o,b){
 valid(o.version===b.version&&['Pendiente','Confirmado','En preparación','En camino','Entregado','Cancelado'].includes(b.status))
 valid(!['Entregado','Cancelado','Fraude revisado'].includes(o.status))
 valid(Number.isInteger(b.paid)&&b.paid>=o.paid&&[0,o.deposit,o.total].includes(b.paid))
 const next={Pendiente:['Pendiente','Confirmado'],Confirmado:['Confirmado','En preparación'],'En preparación':['En preparación',o.mode?'Entregado':'En camino'],'En camino':['En camino','Entregado']}
 valid(b.status==='Cancelado'||next[o.status].includes(b.status))
 if(!['Cancelado','Pendiente'].includes(b.status)){
 valid(o.checked||b.checked===true)
 valid(!o.call||o.called||b.called===true)
 valid(b.paid>=o.deposit)
 if(b.status==='Entregado'||(b.status==='En camino'&&o.method!=='Efectivo'))valid(b.paid===o.total)
 o.checked=true;o.called=o.call
 }
 o.status=b.status;o.paid=b.paid;o.version++
 return o
}
module.exports={price,update,valid}
