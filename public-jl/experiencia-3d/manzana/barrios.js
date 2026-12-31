import {preparar} from './geometria_gis.js'
let mapa
self.onmessage=({data})=>{
 if(data.filas){mapa=data;return}
 const resultado=preparar(mapa.filas,data.pos,mapa.frentes)
 self.postMessage(resultado,resultado.lotes.flatMap(b=>[b.p.buffer,b.i.buffer,b.uv.buffer]))
}
