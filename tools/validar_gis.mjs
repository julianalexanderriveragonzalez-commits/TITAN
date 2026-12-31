import {cargarMapa,ocupado,altura,barrio,actualizarMapa} from '../public-jl/experiencia-3d/manzana/barrio.js'
import {conectarGoogle} from '../public-jl/experiencia-3d/manzana/google_maps_bridge.js'
import * as T from 'three'
import fs from 'node:fs'
import assert from 'node:assert/strict'
let n=0
global.fetch=async url=>{n++;return {ok:true,json:()=>JSON.parse(fs.readFileSync('public-jl/static/datos/barrio_boyaca_mapa.json'))}}
global.document={getElementById:()=>({})}
await cargarMapa()
assert.equal((await conectarGoogle()).activo,false);assert.equal(n,1)
const scene=new T.Scene(),m=new T.MeshStandardMaterial({map:new T.Texture()})
barrio({T,scene,tex:{losa:m,red_brick:m,concrete_wall_007:m},texture:()=>new T.Texture()})
const puntos=[[0,0],[0,-4],[4,-3],[-5.1,4.7],[-4.7,9.12],[-.91,9.24],[-.56,6.28],[3.91,-3.42],[13.4,9.3],[20,15],[-48,9.4],[-21,-24],[12,-41],[-22,49],[61,19],[-7,6.5],[1,7.44],[-12.94,8.3],[0,-2.01],[3.87,-3.46],[.11,-5.93]]
for(const [x,z]of puntos)assert(!ocupado(x,z), 'Punto de inicio ocupado '+x+','+z)
assert(ocupado(-8,-6));assert(ocupado(425,0))
let max=0
for(const [x,z]of [...puntos,[360,0],[-320,-140],[2,-370],[22,385],[0,0]]){
 actualizarMapa({x,z})
 let t=0
 scene.traverseVisible(o=>{if(o.isMesh){t+=o.geometry.index.count/3;assert(Number.isFinite(o.geometry.boundingSphere.radius))}})
 max=Math.max(max,t)
}
console.log('max triangulos GIS',max,scene.children[0].children.length)
