const fs=require('fs'),assert=require('node:assert/strict'),{price}=require('./jl-api/rules.cjs')
let elements={},window={location:{}},document={getElementById:id=>elements[id]??={value:'',selectedIndex:0,reportValidity(){return !this.error},setCustomValidity(v){this.error=v},showModal(){this.open=true},close(){this.open=false},listeners:{},addEventListener(e,f){this.listeners[e]=f},focus(){},scrollIntoView(){},querySelectorAll(){return []}}}
let state,fetch=async(path,{body})=>({ok:true,json:async()=>path.endsWith('challenge')?{key:'123',a:5,b:2}:(state=price(JSON.parse(body)),{ref:'JL-123456ABCDEF',total:state.total})})
let main=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0]
eval(main+';'+fs.readFileSync('secure.js','utf8')+';'+fs.readFileSync('sim-tests.js','utf8'))
