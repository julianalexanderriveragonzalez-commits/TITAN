import fs from 'node:fs'
import {rayos,triangular,local} from '../public-jl/experiencia-3d/manzana/triangulacion_fachadas.js'
const {mapa,fotos}=JSON.parse(fs.readFileSync(0,'utf8'))
const asignar=rayos(mapa),resultado=fotos.map(asignar)
for(const a of resultado){
 if(!a.par||!a.activa)continue
 const b=resultado.find(f=>f.archivo===a.par)
 const punto=b?.activa&&b.osm===a.osm&&b?.centro?.every((v,i)=>v===a.centro[i])&&triangular(mapa,a,b)
 if(!punto||Math.hypot(...local(mapa,...punto).map((v,i)=>v-local(mapa,a.target_lat,a.target_lon)[i]))>1.5){
  a.activa=false;a.motivo='El par no confirma la fachada'
 }else [a.target_lat,a.target_lon]=punto
}
console.log(JSON.stringify(resultado))
