module.exports=async(port,origin,pass)=>{
 const a=require('node:assert/strict')
 const send=async(path,body,status=200,admin=false)=>{
 const r=await fetch('http://127.0.0.1:'+port+'/'+path,{method:'POST',headers:{origin,'content-type':'application/json',...(admin?{authorization:'Bearer '+pass}:{})},body:JSON.stringify(body)})
 a.equal(r.status,status,path+' received '+r.status+' expected '+status)
 return r.json()
 }
 const q=await send('challenge',{})
 const data={key:q.key,answer:q.a+q.b,lines:[[12,1,1]],mode:0,phone:'573111234567',gps:'manual',total:22500,method:'Efectivo',consent:true}
 await send('order',{...data,total:1},400)
 const {ref}=await send('order',data)
 await send('order',data,422)
 const second=await send('challenge',{})
 a.equal((await send('order',{...data,key:second.key,answer:second.a+second.b})).ref,ref)
 await send('list',{},401)
 const list=()=>send('list',{},200,true)
 const rows=await list()
 a.equal(rows.length,1);a.equal(rows[0].ref,ref);a.equal(rows[0].last,'4567')
 const update={ref,chat:'3111234567',version:0,paid:0,status:'Confirmado'}
 await send('change',update,400,true)
 await send('change',{...update,checked:true,chat:'3117654321'},422,true)
 await send('change',{...update,checked:true},200,true)
 a.equal((await list())[0].status,'Confirmado')
 console.log('JL integration OK')
}
