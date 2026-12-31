import {writeFileSync} from 'node:fs'
const key=(process.env.GOOGLE_MAPS_API_KEY||'').trim()
if(key&&!/^[a-zA-Z0-9_-]{25,100}$/.test(key))throw Error('Revisa GOOGLE_MAPS_API_KEY')
writeFileSync(new URL('../public-jl/experiencia-3d/motor15/google.json',import.meta.url),JSON.stringify({GOOGLE_MAPS_API_KEY:key})+'\n')
