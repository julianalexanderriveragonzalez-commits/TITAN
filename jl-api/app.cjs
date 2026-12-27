const stats=require('./data41.cjs')
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),Redis=require('ioredis')
const {price,update,valid}=require('./rules.cjs')
const env=process.env,origin='https://surtidora-de-aves-jl.onrender.com'
valid(env.JL_ADMIN?.length>=32&&env.JL_KEY?.length>=32&&env.REDIS_URL)
function makeServer(prefix){
const db=new Redis(env.REDIS_URL,{keyPrefix:prefix,maxRetriesPerRequest:1,connectTimeout:4500,commandTimeout:5000})
db.on('error',e=>console.error('Storage',e.code||'error'))
const digest=x=>crypto.createHmac('sha256',env.JL_KEY).update(x).digest('hex')
const id=()=>crypto.randomBytes(8).toString('hex').toUpperCase()
async function limit(key,n,secs){let count=await db.incr(key);if(count===1)await db.expire(key,secs);return count<=n}
const ttl=7*86400
const panel=fs.readFileSync('admin.html')
const server=http.createServer(async(req,res)=>{
 const reply=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Content-Security-Policy',"default-src 'none'; style-src 'unsafe-inline'; script-src 'self'; worker-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
 try{
 if(req.url==='/health'){await db.ping();return reply(200,{ok:true})}
 if(req.url==='/'&&req.method==='GET'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(panel)}
 if(req.url==='/lab.js'){res.setHeader('Content-Type','text/javascript; charset=utf-8');return res.end(fs.readFileSync('lab.js'))}
 if(req.url==='/admin.js'){res.setHeader('Content-Type','text/javascript');return res.end(fs.readFileSync('admin.js'))}
 const publicRoute=['/order','/challenge'].includes(req.url)
 if(publicRoute){
 if(req.headers.origin!==origin)return reply(403,{})
 res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Access-Control-Allow-Headers','content-type');res.setHeader('Access-Control-Allow-Methods','POST')
 if(req.method==='OPTIONS')return reply(204,{})
 }
 if(req.method!=='POST'||req.headers['content-type']!=='application/json')return reply(400,{})
 const ip=digest(String(req.headers['cf-connecting-ip']||req.headers['x-forwarded-for']?.split(',').at(-1)||req.socket.remoteAddress))
 if(publicRoute&&!await limit('rate:'+ip,80,300))return reply(429,{})
 if(req.url==='/challenge'){
 const a=crypto.randomInt(2,10),b=crypto.randomInt(1,10),key=id()
 await db.set('q:'+key,a+b,'EX',600);return reply(200,{key,a,b})
 }
 let txt='';req.setEncoding('utf8');for await(const c of req){txt+=c;if(txt.length>5000)return reply(413,{})}
 const body=JSON.parse(txt)
 if(req.url==='/order'){
 const o=price(body)
 valid(typeof body.key==='string'&&/^[A-F0-9]{16}$/.test(body.key))
 const ans=await db.getdel('q:'+body.key)
 if(!ans||ans!==String(body.answer))return reply(422,{})
 const customer=o.mode===0?digest('phone:'+body.phone):null
 if(customer&&!await limit('customer:'+customer,6,900))return reply(429,{})
 const browser=typeof body.browser==='string'?body.browser.slice(0,50):''
 const fingerprint=digest(JSON.stringify([ip,customer||browser,o]))
 const ref='JL-'+id().slice(0,12)
 const prior=await db.set('same:'+fingerprint,ref,'NX','EX',90)
 if(!prior){const old=await db.get('same:'+fingerprint);if(old&&await db.exists('o:'+old))return reply(200,{ref:old,total:o.total,duplicate:true});return reply(409,{})}
 o.ref=ref;o.time=Date.now();o.customer=customer;o.last=customer?body.phone.slice(-4):'';o.consent='2.1'
 await db.eval(stats.create,3,'o:'+ref,'recent',stats.key(o.time),JSON.stringify(o),ttl,o.time,...stats.args(o,null,o.time))
 return reply(200,{ref,total:o.total})
 }
 if(!crypto.timingSafeEqual(Buffer.from(digest(String(req.headers.authorization))),Buffer.from(digest('Bearer '+env.JL_ADMIN)))){
 return reply(await limit('auth:'+ip,8,900)?401:429,{})
 }
 if(req.url==='/report'){
 valid([1,7,30,90,365].includes(body.days))
 return reply(200,await stats.report(db,body.days))
 }
 if(req.url==='/list'){
 const refs=await db.zrevrange('recent',0,149)
 const list=refs.length?(await db.mget(...refs.map(x=>'o:'+x))).filter(Boolean).map(JSON.parse):[]
 const records=await Promise.all(list.map(async o=>{
 const {customer,...data}=o
 return {...data,history:customer?await db.hgetall('h:'+customer):{}}
 }))
 return reply(200,records)
 }
 valid(req.url==='/change'&&/^JL-[0-9A-F]{12}$/.test(body.ref))
 const key='o:'+body.ref,raw=await db.get(key);valid(raw)
 const previous=JSON.parse(raw)
 if(previous.customer&&body.status==='Confirmado'&&!previous.checked){
 const d=String(body.chat||'').replace(/[^0-9]/g,'')
 if(digest('phone:'+(d.length===10&&d.startsWith('3')&&!String(body.chat).startsWith('+')?'57':'')+d)!==previous.customer)return reply(422,{})
 const flags=await db.hget('h:'+previous.customer,'revisar')
 if((flags||previous.gps==='revisar')&&body.called!==true)return reply(412,{})
 if(flags||previous.gps==='revisar')previous.call=true
 }
 const from=previous.status,t=Date.now()
 const o=update(previous,body)
 const mark=body.fraud===true&&o.status==='Cancelado'?'revisar':o.status==='Entregado'?'entregados':''
 if(mark==='revisar')o.status='Fraude revisado'
 const saved=await db.eval(stats.change,3,key,'h:'+o.customer,stats.key(t),raw,JSON.stringify(o),o.customer?mark:'',...stats.args(o,from,t))
 return reply(saved?200:409,{ok:!!saved})
 }catch(e){return reply(e.message==='invalid'||e instanceof SyntaxError?400:503,{})}
})
return {server,db}
}
async function boot(){
 const {server,db}=makeServer('test:'+crypto.randomUUID()+':')
 await new Promise(r=>server.listen(0,'127.0.0.1',r))
 try{await require('./integration.cjs')(server.address().port,origin,env.JL_ADMIN,db)}
 finally{server.close();db.disconnect()}
 makeServer('').server.listen(env.PORT||3000,'0.0.0.0')
}
boot().catch(e=>{console.error('JL boot test failed',e.message);process.exit(1)})
