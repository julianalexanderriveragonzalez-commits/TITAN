// Colombia, UTC-5. Solo se guardan contadores agregados por día.
const day=86400000
const local=t=>new Date(t-5*3600000).toISOString()
const date=t=>local(t).slice(0,10)
const key=t=>'jl41:'+date(t)
function metrics(o,from,t){
 if(o.status===from)return []
 if(o.status==='Pendiente')return ['Solicitudes',1]
 if(o.status==='Confirmado')return ['Confirmaciones',1]
 if(['Cancelado','Fraude revisado'].includes(o.status))return ['Cancelaciones',1]
 if(o.status!=='Entregado'||o.paid!==o.total)return []
 const freight=o.total-o.items.reduce((s,row)=>s+row[2],0)
 const fields=['Ventas',1,'Total COP',o.total,'Domicilios COP',freight,'Productos COP',o.total-freight,
 'Modalidad · '+['Domicilio','Recoger','Mesa'][o.mode],1,'Pago · '+o.method,1,'Hora de cierre · '+local(t).slice(11,13),1]
 for(const [qty,name,amount] of o.items)fields.push('Unidades · '+name,qty,'Importe COP · '+name,amount)
 return fields
}
function args(o,from,t){
 const end=Date.parse(date(t)+'T00:00:00-05:00')+365*day
 return [end/1000,...metrics(o,from,t)]
}
const count=`
 if #ARGV>=6 then
  for i=5,#ARGV,2 do redis.call('hincrby',KEYS[3],ARGV[i],ARGV[i+1]) end
  redis.call('expireat',KEYS[3],ARGV[4])
 end
 return 1`
const create=`
 redis.call('set',KEYS[1],ARGV[1],'EX',ARGV[2])
 redis.call('zadd',KEYS[2],ARGV[3],string.sub(KEYS[1],-15))
 redis.call('expire',KEYS[2],ARGV[2])
 redis.call('zremrangebyscore',KEYS[2],0,tonumber(ARGV[3])-tonumber(ARGV[2])*1000)
`+count
const change=`
 if redis.call('get',KEYS[1])~=ARGV[1] then return 0 end
 redis.call('set',KEYS[1],ARGV[2],'KEEPTTL')
 if ARGV[3]~='' then
  redis.call('hincrby',KEYS[2],ARGV[3],1)
  redis.call('expire',KEYS[2],604800)
 end
`+count
async function report(db,days,t=Date.now()){
 const rows=[]
 for(let i=0;i<days;i+=30){
  const dates=Array.from({length:Math.min(30,days-i)},(_,j)=>t-(i+j)*day)
  const batch=db.pipeline()
  for(const d of dates)batch.hgetall(key(d))
  const results=await batch.exec()
  for(const [j,[err,values]] of results.entries()){
   if(err)throw err
   if(Object.keys(values).length)rows.push({date:date(dates[j]),values})
  }
 }
 return rows
}
module.exports={metrics,key,args,create,change,report}
