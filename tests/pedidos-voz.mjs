// Ejecutar con node tests/pedidos-voz.mjs. No envía pedidos ni eventos.
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=file=>readFileSync(file,'utf8')
const dir=existsSync('public-jl/voz/cart.js')?'public-jl/voz':'voz'
const {parse}=await import('data:text/javascript;base64,'+Buffer.from(read(dir+'/voiceCartParser.js')).toString('base64'))
const html=read('index.html')
function section(start,end){
 const i=html.indexOf(start),j=html.indexOf(end,i)
 assert(i>=0&&j>i)
 return html.slice(i,j)
}
// Ejecutar catálogo, cálculo y carrito reales sin renderizar cada fila en el DOM.
const cart=new Function(`
 const window={},fields={mode:{selectedIndex:0},cart:{open:false},notes:{value:''}}
 const document={getElementById:id=>fields[id]},render=()=>{}
 ${section('const groups=[','function districtState()')}
 ${section('const meats=[','function mixRow(')}
 ${section('function change(i,n','const pairings=')}
 ${read(dir+'/cart.js')}
 return {products,qty,variants,total,payable,apply:window.carritoVozJL}
`)()
const items=cart.products.flatMap(({name,price},i)=>
 (cart.variants[i]?.choices||['']).map((choice,j)=>({name,price,i,j,choice,text:[name,choice].filter(Boolean).join(' ')})))
let cases=0
function check(rows,phrase,amounts){
 const intent=parse(phrase)
 assert.equal(intent.ops?.length,rows.length,phrase)
 let subtotal=0
 for(const [k,row] of rows.entries()){
  const op=intent.ops[k]
  assert(op.name===row.name&&(op.choice||'')===row.choice&&op.n===amounts[k]&&!op.remove,phrase)
  subtotal+=row.price*amounts[k]
 }
 assert(cart.apply(intent).applied,phrase)
 assert.equal(cart.total(),subtotal,phrase)
 assert.equal(cart.payable(),subtotal+5500,phrase)
 for(const {i,j} of rows){
  const counts=cart.variants[i]?.counts
  const n=rows.reduce((a,x,k)=>a+(x.i===i&&x.j===j?amounts[k]:0),0)
  assert.equal(counts?counts[j]:cart.qty[i],n,phrase)
 }
 for(const {i,j} of rows){
  cart.qty[i]=0
  if(cart.variants[i])cart.variants[i].counts[j]=0
 }
 cases++
}
for(const a of items)for(const b of items){
 check([a,b],a.text+' '+b.text,[1,1])
 check([a,b],'Quiero dos '+a.text+' y tres '+b.text,[2,3])
}
console.log(items.length,'presentaciones',cases,'pedidos dobles')
const byName=name=>items.find(x=>x.name===name)
check(['Pollo asado entero','Hamburguesa sencilla'].map(byName),'Quiero un pollo asado una hamburguesa sencilla de carne',[1,1])
check(['Hamburguesa sencilla','Carne asada'].map(byName),'dos hamburguesas sencillas y una carne asada',[2,1])
check(['Pollo asado entero','Papa a la francesa','Yuca frita'].map(byName),'Un pollo asado porción de francesa. Porsión yuca.',[1,1,1])
for(const t of ['un pollo y una hamburguesa doble','una hamburguesa sencilla sin queso','un pollo y algo desconocido'])assert(parse(t).error,t)
check(['Hamburguesa sencilla','Pollo asado entero','Yuca frita'].map(byName),'dos amburguesas sensillas de carne y también quiero un pollo sado y tres porciones de yuquita',[2,1,3])
check(['Hamburguesa sencilla','Carne asada'].map(byName),'una hamburguesa de carne sencilla y una carne de res asada',[1,1])
check(['Hamburguesa sencilla','Limonada natural'].map(byName),'una hamburguesa sencilla con papas y una limonada',[1,1])
check(['Pechuga a la plancha','Trucha al ajillo','Papa salada'].map(byName),'dos pechugas de pollo a la plancha una trucha al ajo y una porción de papita salada',[2,1,1])
for(const a of items){
 check([a,byName('Hamburguesa sencilla')],a.text+' una hamburguesa sencilla de carne',[1,1])
 check([byName('Hamburguesa sencilla'),a],'una hamburguesa sencilla de carne y dos '+a.text,[1,2])
}
for(let size=4;size<=15;size++){
 const rows=items.slice(0,size)
 check(rows,rows.map(x=>x.text).join(' y '),rows.map(()=>1))
}
const before=cases
for(const a of items)for(const b of items)for(const c of items)
 check([a,b,c],a.text+' y '+b.text+' y '+c.text,[1,1,1])
console.log(cases-before,'pedidos triples')
