const {price,update}=require('./rules.cjs'),a=require('node:assert/strict'),menu=require('./products.json')
const sample={mode:0,gps:'manual',phone:'573000000000',consent:true,lines:[[12,0,1],[12,1,1]],method:'Efectivo',total:39500}
a.equal(price(sample).items.length,2)
for(const patch of [{consent:false},{total:0},{mode:3},{phone:'3234'},{gps:'local'},{lines:[[12,2,2]]},{lines:[[12,0,1],[12,0,1]]},{lines:[[0,-1,-1]]}])a.throws(()=>price({...sample,...patch}))
for(const [i,p] of menu.entries())for(const mode of [0,1,2])for(const j of p.options.length?p.options.keys():[-1])price({...sample,lines:[[i,j,1]],mode,gps:mode?'local':'pin',total:(mode===2&&p.table||p.price)+(mode===0?5500:0)})
const obj=price({...sample,lines:[[0,-1,4]],total:157500})
a.equal(obj.deposit,78750)
const data={checked:true,called:true,status:'Confirmado',version:0,paid:78750}
for(const patch of [{checked:false},{called:false},{paid:0},{status:'En preparación'},{version:1}])a.throws(()=>update({...obj},{...data,...patch}))
for(const status of ['Confirmado','En preparación','En camino','Entregado'])update(obj,{...data,status,version:obj.version,paid:status==='Entregado'?157500:78750})
a.equal(obj.status,'Entregado')
console.log('JL OK',menu.length)
const stats=require('./data41.cjs')
a.equal(stats.key(Date.parse('2026-12-28T04:59:59Z')),'jl41:2026-12-27')
a.equal(stats.key(Date.parse('2026-12-28T05:00:00Z')),'jl41:2026-12-28')
a.deepEqual(stats.metrics(obj,'Entregado',0),[])
a.deepEqual(stats.metrics({...obj,paid:0},'En camino',0),[])
a.deepEqual(stats.metrics({...obj,status:'Confirmado'},'Confirmado',0),[])
for(const mode of [0,1,2]){
 const fields=stats.metrics({...obj,mode,total:mode?152000:157500,paid:mode?152000:157500},'En preparación',0)
 a.equal(fields[fields.indexOf('Domicilios COP')+1],mode?0:5500)
 a.equal(fields[fields.indexOf('Productos COP')+1],152000)
}
console.log('JL 4.1 dates and totals OK')
