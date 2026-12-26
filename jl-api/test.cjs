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
