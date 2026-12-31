import fs from 'node:fs'
import assert from 'node:assert/strict'
import {local,gps,rayos,triangular} from '../public-jl/experiencia-3d/manzana/triangulacion_fachadas.js'
import {preparar} from '../public-jl/experiencia-3d/manzana/geometria_gis.js'
const m=JSON.parse(fs.readFileSync(new URL('../public-jl/static/datos/barrio_boyaca_mapa.json',import.meta.url)))
const apuntar=rayos(m)
function toma(x,z,objetivo=6.475){
 const [lat,lon]=gps(m,x,z),dx=objetivo-x,dz=-38.128-z
 const rumbo=(Math.atan2(-2*dx+dz,dx+2*dz)*180/Math.PI+360)%360
 return {lat,lon,rumbo,fuente:'local',archivo:'ensayo.jpg'}
}
const a=toma(5,-41),b=toma(7.9,-41)
const f=apuntar(a)
assert.equal(f.osm,'w960923150')
assert.equal(f.activa,true)
assert.equal(f.cara,'Sur')
assert.equal(apuntar(b).osm,f.osm)
assert.equal(apuntar({...a,rumbo:null}).activa,false)
assert.equal(apuntar({...a,lat:6}).activa,false)
assert.equal(apuntar({...a,fuente:'Commons'}).activa,false)
assert.equal(apuntar(toma(5,-41,3.58)).activa,false)
assert.equal(triangular(m,a,a),null)
const [x,z]=local(m,...triangular(m,a,b))
assert(Math.hypot(x-6.475,z+38.128)<.001)
const filas=[{clave:f.osm,id:960923150,pisos:2,anillos:[[[3.47,-38.118],[9.48,-38.138],[9.42,-29.538],[3.4,-29.538]]]}]
const pos={x:6,z:-41}
const base=preparar(filas,pos,new Map())
const con=preparar(filas,pos,new Map([[f.osm,[{centro:f.centro,material:'foto'}]]]))
assert.equal(con.fotos.length,1)
assert.deepEqual(base.lotes,con.lotes)
console.log(JSON.stringify(f))
