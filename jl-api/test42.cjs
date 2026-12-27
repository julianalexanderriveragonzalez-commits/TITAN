const a=require('node:assert/strict'),lab=require('./lab.js')
const demo=lab.demo(),now='2026-03-30'
a.equal(lab.analyze([],now,'MLP').length,1)
a.match(JSON.stringify(lab.analyze(demo.slice(-13),now,'MLP')),/14 días/)
a.match(JSON.stringify(lab.analyze(demo.slice(0,-1),now,'MLP')),/Pronóstico pendiente/)
const A=[[0],[0],[0],[0],[5],[5],[5],[5],[30]]
a.deepEqual(lab.dbscan(A),[0,0,0,0,1,1,1,1,-1])
for(const f of [lab.km,lab.ward]){
 const x=f(A);a.equal(new Set(x).size,3);a.equal(x[0],x[3]);a.notEqual(x[0],x[4])
}
a.ok(lab.forest(A)[8]>lab.forest(A)[0])
a.ok(Math.abs(lab.pca([[-1,-1],[1,1]]).share-1)<1e-6)
a.equal(lab.pca([[0],[0]]),null)
const sales=demo.map(r=>r.values.Ventas)
for(const type of ['MLP','RNN','LSTM','Transformer']){
 const r=lab.forecast(sales,type)
 a.ok(Number.isFinite(r.mae)&&Number.isFinite(r.bias))
 a.equal(r.next===null,r.mae>=r.base)
 a.equal(lab.forecast(Array(56).fill(4),type).next,null)
 console.log(type,r.mae.toFixed(2),r.base.toFixed(2))
}
const im=lab.visual()
a.ok(im.prob[1]>.5&&Math.abs(im.prob[0]+im.prob[1]-1)<1e-6)
a.ok([...im.frames.flat(),...im.gan].every(Number.isFinite))
const vm=require('node:vm'),fs=require('node:fs')
let result
const ctx={self:{postMessage:x=>result=x}}
vm.runInNewContext(fs.readFileSync('lab.js','utf8'),ctx)
ctx.self.onmessage({data:{demo:true,type:'MLP'}})
a.ok(result.images&&result.lines.length>10)
a.doesNotMatch(JSON.stringify(result),/NaN|Infinity/)
ctx.self.onmessage({data:{demo:false,type:'MLP',rows:[]}})
a.equal(result.images,null)
a.equal(result.lines.length,1)
console.log('JL 4.2 worker OK')
