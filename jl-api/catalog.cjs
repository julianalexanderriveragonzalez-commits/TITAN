const fs=require('node:fs')
let h=fs.readFileSync('index.html','utf8')
function part(a,b){return h.slice(h.indexOf(a),h.indexOf(b,h.indexOf(a)))}
let rows=Function(part('const groups=[','const $=id')+part('const products=groups','const qty=')+part('const meats=[','function mixRow')+';return products.map((p,i)=>({...p,options:variants[i]?.choices||[]}))')()
fs.writeFileSync('jl-api/products.json',JSON.stringify(rows))
