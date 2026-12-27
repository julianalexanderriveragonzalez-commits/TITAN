'use strict'
// Worker aislado. Las únicas entradas reales son totales diarios del informe privado.
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=a=>a.reduce((s,x)=>s+x,0), avg=a=>sum(a)/a.length
const dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
const center=A=>A[0].map((_,i)=>avg(A.map(r=>r[i])))
const scale=(A,m=center(A))=>m.map((v,i)=>Math.sqrt(avg(A.map(r=>(r[i]-v)**2)))||1)
function random(seed=41){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function km(A,k=3){
 const c=[A[0]]
 while(c.length<k){
  const d=A.map(x=>Math.min(...c.map(y=>dist(x,y))))
  if(Math.max(...d)<1e-8)break
  c.push(A[d.indexOf(Math.max(...d))])
 }
 let labels
 for(let t=0;t<40;t++){
  const next=A.map(x=>{const d=c.map(y=>dist(x,y));return d.indexOf(Math.min(...d))})
  if(String(next)===String(labels))break
  labels=next
  c.forEach((_,i)=>{const members=A.filter((x,j)=>labels[j]===i);if(members.length)c[i]=center(members)})
 }
 return labels
}
function dbscan(A,eps=1.25,min=4){
 const near=A.map(x=>A.flatMap((y,i)=>dist(x,y)<=eps?[i]:[]))
 const labels=A.map(()=>-1);let group=0
 near.forEach((n,i)=>{
  if(labels[i]>=0||n.length<min)return
  labels[i]=group
  const queue=new Set(n)
  for(const j of queue)if(labels[j]<0){
   labels[j]=group
   if(near[j].length>=min)for(const k of near[j])queue.add(k)
  }
  group++
 })
 return labels
}
// Ward, coste de fusión = incremento de la suma de cuadrados.
function ward(A){
 const g=A.map((x,i)=>({x,idx:[i]}))
 while(g.length>1){
  let best=Infinity,p,q
  for(let i=0;i<g.length;i++)for(let j=0;j<i;j++){
   const a=g[i],b=g[j],v=dist(a.x,b.x)**2/(1/a.idx.length+1/b.idx.length)
   if(v<best){best=v;p=i;q=j}
  }
  if(g.length<=3&&best>1e-10)break
  const idx=g[p].idx.concat(g[q].idx)
  g[q]={idx,x:center(idx.map(i=>A[i]))};g.splice(p,1)
 }
 const labels=[];g.forEach((g,i)=>g.idx.forEach(j=>labels[j]=i));return labels
}
function pca(A){
 const M=A[0].map((_,i)=>A[0].map((_,j)=>avg(A.map(x=>x[i]*x[j]))))
 const total=sum(M.map((r,i)=>r[i]))
 if(total<1e-9)return null
 let v=M.map((_,i)=>Math.cos(i))
 for(let i=0;i<80;i++){
  const y=M.map(r=>dot(v,r)),n=Math.hypot(...y)
  if(!n)return null
  v=y.map(x=>x/n)
 }
 return {share:dot(v,M.map(r=>dot(r,v)))/total,axis:v}
}
function forest(A){
 const rand=random(),n=Math.min(64,A.length),height=Math.ceil(Math.log2(n))
 const path=n=>n<2?0:2*sum(seq(n-1,i=>1/(i+1)))-2*(n-1)/n
 function grow(B,d){
  const cuts=B[0].map((_,j)=>{const a=B.map(x=>x[j]);return [j,Math.min(...a),Math.max(...a)]}).filter(([,l,h])=>h>l)
  if(!cuts.length||d>=height)return ()=>d+path(B.length)
  const [j,l,h]=cuts[Math.floor(rand()*cuts.length)],s=l+(h-l)*rand()
  const a=grow(B.filter(x=>x[j]<=s),d+1),b=grow(B.filter(x=>x[j]>s),d+1)
  return x=>x[j]<=s?a(x):b(x)
 }
 const trees=seq(80,()=>grow(A.map(x=>[rand(),x]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(e=>e[1]),0))
 return A.map(x=>2**(-avg(trees.map(f=>f(x)))/path(n)))
}
// Diferenciación automática inversa para redes pequeñas, sin enviar datos a terceros.
function engine(){
 const rand=random(),V=x=>({x,g:0}),tape=[]
 function op(x,back){const r=V(x);tape.push(()=>back(r.g));return r}
 function mul(a,b){return op(a.x*b.x,g=>{a.g+=g*b.x;b.g+=g*a.x})}
 function add(...a){return op(sum(a.map(v=>v.x)),g=>{for(const v of a)v.g+=g})}
 function unary(a,x,d){return op(x,g=>a.g+=d*g)}
 function sigmoid(a){const s=1/(1+Math.exp(-a.x));return unary(a,s,s*(1-s))}
 function tanh(a){const y=Math.tanh(a.x);return unary(a,y,1-y*y)}
 function gelu(a){
  const x=a.x,t=Math.tanh(.79788456*(x+.044715*x**3))
  return unary(a,x*(1+t)/2,(1+t+x*(1-t*t)*.79788456*(1+.134145*x*x))/2)
 }
 function softmax(a){
  const top=Math.max(...a.map(v=>v.x)),e=a.map(v=>Math.exp(v.x-top)),p=e.map(x=>x/sum(e))
  return p.map((v,i)=>op(v,g=>a.forEach((u,j)=>u.g+=g*v*(Number(i===j)-p[j]))))
 }
 function net(){
  const params=[]
  function layer(n,m,act=v=>v){
   const W=seq(m,()=>seq(n+1,j=>V(j===n?0:(rand()*2-1)*Math.sqrt(6/(n+m)))))
   params.push(...W.flat())
   return x=>W.map(w=>act(add(w[n],...x.map((v,i)=>mul(v,w[i])))))
  }
  function step(loss,rate){
   loss.g=1
   for(let i=tape.length-1;i>=0;i--)tape[i]()
   for(const v of params)v.x-=rate*Math.max(-3,Math.min(3,v.g))
   if(!Number.isFinite(loss.x))throw Error('Pérdida no finita')
   return loss.x
  }
  return {layer,step,params}
 }
 function reset(...nets){tape.length=0;for(const n of nets)for(const p of n.params)p.g=0}
 function mse(output,target){
  const errors=output.map((v,i)=>add(v,V(-target[i])))
  return mul(V(1/errors.length),add(...errors.map(v=>mul(v,v))))
 }
 const relu=v=>unary(v,Math.max(0,v.x),Number(v.x>0))
 return {rand,V,mul,add,sigmoid,tanh,gelu,softmax,net,reset,mse,relu}
}
function network(type,n){
 const E=engine(),{V,net,add,mul,tanh,sigmoid,gelu,relu,softmax}=E,N=net(),L=N.layer
 let run
 if(type==='Autoencoder'||type==='MLP'){
  const ae=type==='Autoencoder',a=L(n,6,ae?tanh:relu),b=L(6,ae?2:4,ae?tanh:gelu),out=L(ae?2:4,ae?n:1)
  run=x=>out(b(a(x)))
 }else if(type==='RNN'){
  const r=L(4,3,tanh),out=L(3,1)
  run=x=>out(x.reduce((h,v)=>r([v,...h]),[V(0),V(0),V(0)]))
 }else if(type==='LSTM'){
  const gates=L(3,8),out=L(2,1)
  run=x=>{
   let h=[V(0),V(0)],c=[V(0),V(0)]
   for(const v of x){
    const z=gates([v,...h])
    c=c.map((p,i)=>add(mul(sigmoid(z[i]),p),mul(sigmoid(z[i+2]),tanh(z[i+4]))))
    h=c.map((p,i)=>mul(sigmoid(z[i+6]),tanh(p)))
   }
   return out(h)
  }
 }else if(type==='Transformer'){
  const embed=L(2,3,tanh),Q=L(3,2),K=L(3,2),W=L(3,3),ff=L(3,4,gelu),proj=L(4,3),out=L(3,1)
  run=x=>{
   const h=x.map((v,i)=>embed([v,V(i/n)])),last=h.at(-1),q=Q(last)
   const weights=softmax(h.map(y=>mul(V(Math.SQRT1_2),add(...K(y).map((k,i)=>mul(k,q[i]))))))
   const values=h.map(W),z=last.map((v,i)=>add(v,...values.map((row,j)=>mul(row[i],weights[j]))))
   return out(proj(ff(z)).map((v,i)=>add(v,z[i])))
  }
 }else if(type==='CNN'){
  const conv=L(4,3,relu),out=L(27,2)
  run=x=>softmax(out(seq(9,i=>{const j=i+Math.floor(i/3);return conv([x[j],x[j+1],x[j+4],x[j+5]])}).flat()))
 }else throw Error('Red desconocida')
 function predict(x){E.reset(N);return run(x.map(V)).map(v=>v.x)}
 function train(samples,epochs,rate){
  let first,last
  for(let epoch=0;epoch<epochs;epoch++){
   let loss=0
   for(const [x,y] of samples.map(s=>[E.rand(),s]).sort((a,b)=>a[0]-b[0]).map(r=>r[1])){
    E.reset(N);loss+=N.step(E.mse(run(x.map(V)),y),rate)
   }
   last=loss/samples.length;if(!epoch)first=last
  }
  return {first,last,epochs,rate}
 }
 return {train,predict}
}
// Imágenes sintéticas 4×4. Una barra vertical u horizontal en distintas posiciones.
function visual(){
 const pattern=(a,b)=>seq(16,i=>Number((a?i%4:Math.floor(i/4))===b))
 const images=seq(8,i=>pattern(i%2,i>>1))
 const cnn=network('CNN',16),training=cnn.train(images.map((x,i)=>[x,[1-i%2,i%2]]),50,.08)
 const E=engine(),{net,V,mse,rand,tanh,sigmoid,reset}=E
 const G=net(),D=net(),g=G.layer(2,5,tanh),image=G.layer(5,16,sigmoid),d=D.layer(16,5,tanh),score=D.layer(5,1,sigmoid)
 const generate=()=>image(g([V(2*rand()-1),V(2*rand()-1)])),disc=x=>score(d(x))
 for(let i=0;i<400;i++){
  reset(G,D);D.step(mse(disc(images[i%8].map(V)),[1]),.06)
  reset(G,D);D.step(mse(disc(generate()),[0]),.06)
  reset(G,D);G.step(mse(disc(generate()),[1]),.06)
 }
 reset(G,D);const gan=generate().map(v=>v.x)
 const gaussian=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*Math.PI*rand())
 // Difusión con estimador bayesiano del ruido para una distribución empírica discreta.
 let x=seq(16,gaussian)
 const frames=[x]
 for(let t=32;t>0;t--){
  const a=.78**t,logs=images.map(y=>-(dist(x,y.map(v=>v*Math.sqrt(a)))**2)/(2*(1-a)))
  const weights=logs.map(v=>Math.exp(v-Math.max(...logs)))
  const clean=x.map((_,i)=>avg(images.map((row,j)=>row[i]*weights[j]))/avg(weights))
  const prev=.78**(t-1)
  x=x.map((v,i)=>(Math.sqrt(prev)*.22*clean[i]+Math.sqrt(.78)*(1-prev)*v)/(1-a)+Math.sqrt(.22*(1-prev)/(1-a))*gaussian())
  if(t===9||t===1)frames.push(x)
 }
 const test=images[3].map(v=>.1+.8*v)
 return {training,test,prob:cnn.predict(test),gan,frames}
}
const date=t=>new Date(t).toISOString().slice(0,10),day=86400000
function demo(){
 const rng=random()
 return seq(84,i=>{
  const n=Math.round(20+8*rng()+i/10+(i%7>4?22:0))-(i===60?18:0)
  return {date:date(Date.UTC(2026,0,5)+i*day),values:{Ventas:n,Solicitudes:n+3,Cancelaciones:i%4,'Total COP':n*23500,'Modalidad · Domicilio':Math.floor(n*.6),'Unidades · Pollo asado entero':Math.floor(n*.4),'Unidades · Bandeja':Math.ceil(n*.6)}}
 })
}
function forecast(series,type){
 const fit=series.slice(0,-14),mean=avg(fit),sd=Math.sqrt(avg(fit.map(v=>(v-mean)**2)))||1
 const z=series.map(v=>(v-mean)/sd),samples=seq(fit.length-7,i=>[z.slice(i,i+7),[z[i+7]]])
 const model=network(type,7),training=model.train(samples,12,.012)
 const estimate=i=>Math.max(0,mean+sd*model.predict(z.slice(i-7,i))[0])
 const errors=seq(14,k=>estimate(fit.length+k)-series[fit.length+k])
 const base=avg(seq(14,k=>Math.abs(series[fit.length+k]-series[fit.length+k-7])))
 const mae=avg(errors.map(Math.abs)),bias=avg(errors)
 return {training,mae,base,bias,next:mae<base&&Number.isFinite(mae)?Math.round(estimate(series.length)):null}
}
function analyze(input,today,type){
 const rows=input.filter(r=>r.date<today).sort((a,b)=>a.date.localeCompare(b.date))
 const fields=['Ventas','Solicitudes','Cancelaciones','Total COP','Modalidad · Domicilio']
 const X=rows.map(r=>fields.map(f=>Number(r.values[f]||0)))
 if(!X.flat().every(v=>Number.isFinite(v)&&v>=0))throw Error('Datos inválidos')
 const n=X.length,orders=X.map(x=>x[0]),sales=sum(orders)
 const lines=[],line=(title,msg)=>lines.push([title,msg])
 const fmt=x=>Math.round(x).toLocaleString('es-CO'),f=x=>x.toFixed(2)
 const products=new Map()
 for(const r of rows)for(const [k,v] of Object.entries(r.values))if(k.startsWith('Unidades · '))products.set(k.slice(11),(products.get(k.slice(11))||0)+Number(v))
 line('Historial disponible',n+' días con registros previos a hoy · '+sales+' ventas. Los días sin registro se omiten. La primera fecha puede ser parcial.')
 if(!n)return lines
 const ranked=[...products].sort((a,b)=>b[1]-a[1])
 line('PVE · Rendimiento por producto',ranked.slice(0,4).map(([k,v])=>k+' × '+v).join(' · ')||'Sin unidades vendidas.')
 line('CCE · Ventas en conjunto',sales?'Promedio por venta con envío incluido $'+fmt(sum(X.map(x=>x[3]))/sales)+' · '+sum(X.map(x=>x[4]))+' domicilios.':'Sin ventas cerradas.')
 let start=n-1
 while(start>0&&Date.parse(rows[start].date)-Date.parse(rows[start-1].date)===day)start--
 const series=orders.slice(start),len=series.length
 line('Cobertura',len+' días seguidos hasta '+rows.at(-1).date+'.')
 if(n<14||!sales){line('Análisis pendiente','Se necesitan 14 días con registros y ventas en el periodo para explorar patrones.');return lines}
 const m=center(X),s=scale(X,m),A=X.map(r=>r.map((v,j)=>(v-m[j])/s[j]))
 const corr=(i,j)=>avg(A.map(x=>x[i]*x[j]))
 line('MSI · Relación entre variables',A.some(x=>x[1])&&A.some(x=>x[2])?'Correlación entre solicitudes y cancelaciones diarias '+f(corr(1,2))+'. No establece causalidad.':'Sin variación suficiente para calcular la correlación.')
 const local=A.slice(-90),offset=n-local.length
 line('BMA · Comparación de perfiles','Últimos '+local.length+' días registrados. Se comparan ventas, solicitudes, cancelaciones, ingresos y domicilios estandarizados.')
 function groups(name,labels){
  const ids=[...new Set(labels)].filter(i=>i>=0)
  const text=ids.map((id,i)=>{
   const values=labels.flatMap((l,j)=>l===id?[orders[offset+j]]:[])
   return 'Grupo '+(i+1)+' · '+values.length+' días · '+f(avg(values))+' ventas/día'
  })
  if(labels.includes(-1))text.push(labels.filter(v=>v===-1).length+' días sin grupo')
  line(name,text.join(' / '))
 }
 groups('K-Means',km(local));groups('DBSCAN · radio 1,25 y mínimo 4',dbscan(local));groups('Jerárquico · Ward',ward(local))
 const pc=pca(A)
 if(pc)line('PCA · Componente principal',f(100*pc.share)+' % de la variación. Mayor peso absoluto en '+fields[pc.axis.map(Math.abs).indexOf(Math.max(...pc.axis.map(Math.abs)))]+'.')
 const top=scores=>scores.map((v,i)=>[v,rows[i].date]).sort((a,b)=>b[0]-a[0])[0]
 const [score,d]=top(forest(A))
 line('Isolation Forest',score>.60?'Revisar '+d+' · índice '+f(score)+'. Es una señal exploratoria, sin inferir fraude.':'Sin índices superiores a 0,60.')
 const ae=network('Autoencoder',5)
 const loss=ae.train(A.map(x=>[x,x]),20,.015)
 const [err,when]=top(A.map(r=>dist(ae.predict(r),r)**2/5))
 line('Autoencoder · Aprendizaje autosupervisado','Reconstrucción de 5 variables a través de 2 internas. Pérdida media de entrenamiento '+f(loss.first)+' → '+f(loss.last)+'. Mayor error '+f(err)+' el '+when+'.')
 if(len>=8){
  const last=series.at(-1),prior=series.at(-8)
  line('HFE · Cambio semanal',last+' ventas al último cierre frente a '+prior+' siete días antes.')
  const dips=[]
  for(let i=7;i<len;i++)if(series[i-7]>0&&series[i]<=series[i-7]*.7)dips.push(i)
  const i=dips.at(-1)
  const back=i===undefined?-1:series.findIndex((v,j)=>j>i&&v>=series[i-7])
  line('SER · Recuperación',i===undefined?'Sin caídas semanales de al menos 30 %.':'Última caída el '+rows[start+i].date+' · '+(back<0?'aún sin recuperar el nivel anterior.':'nivel anterior recuperado en '+(back-i)+' días.'))
 }
 if(len<56||Date.parse(today)-Date.parse(rows.at(-1).date)!==day||series.filter(v=>v>0).length<28){
  line('Pronóstico pendiente','Se requieren 56 días consecutivos hasta ayer y al menos 28 con ventas. Es un mínimo experimental.');return lines
 }
 const r=forecast(series,type)
 line('CIPI · '+type,'Entrada de 7 días y salida lineal de ventas para el siguiente día. Entrenamiento por retropropagación y descenso del gradiente · 12 épocas · tasa 0,012 · pérdida cuadrática normalizada '+f(r.training.first)+' → '+f(r.training.last)+'.')
 line('Auditoría temporal','Últimos 14 días reservados. Error absoluto medio de la red '+f(r.mae)+' ventas frente a '+f(r.base)+' al repetir la semana anterior. Sesgo medio '+f(r.bias)+' ventas. No hay probabilidades calibradas.')
 line('Estimación experimental para '+today,r.next===null?'La red no superó la referencia semanal. Pronóstico oculto.':r.next+' ventas de la web. No representa toda la demanda del restaurante.')
 return lines
}
if(typeof module!=='undefined')module.exports={analyze,demo,network,visual,forecast,km,dbscan,ward,pca,forest}
else self.onmessage=({data})=>{
 const today=data.demo?'2026-03-30':date(Date.now()-5*3600000)
 self.postMessage({lines:analyze(data.demo?demo():data.rows,today,data.type),images:data.demo?visual():null})
}
