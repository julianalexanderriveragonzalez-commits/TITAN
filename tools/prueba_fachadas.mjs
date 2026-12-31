import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {barrio,cargarMapa,actualizarMapa} from '../public-jl/experiencia-3d/manzana/barrio.js'
const leer=p=>JSON.parse(fs.readFileSync('public-jl/static/'+p))
globalThis.fetch=async()=>({ok:true,json:()=>leer('datos/barrio_boyaca_mapa.json')})
globalThis.document={getElementById:()=>({})}
await cargarMapa()
const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:new T.Texture()})
const frentes=new Map(leer('texturas/fachadas/catalogo.json').map(f=>[f.osm,{...f,material:m.clone()}]))
barrio({T,scene,tex:{losa:m,red_brick:m,concrete_wall_007:m,frentes},texture:()=>new T.Texture()})
actualizarMapa({x:12,z:-41})
for(const [id,f]of frentes){
 let n=0
 scene.traverse(o=>{if(o.material===f.material)n++})
 assert.equal(n,1,id)
}
console.log(frentes.size,'frentes registrados')
