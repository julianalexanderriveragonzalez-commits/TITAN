// No se importa desde el arranque. El consumidor proporciona su visor y los créditos.
export async function conectarGoogle({GOOGLE_MAPS_API_KEY,visor,activar=false,modo='tiles',mapa}={}){
 if(!activar||!GOOGLE_MAPS_API_KEY)return {activo:false,fuente:'OSM local'}
 if(!visor?.atribucionesVisibles)throw Error('Configura créditos visibles en el visor')
 const [lat,lng]=mapa.centro
 const centro={lat,lng},referencia={centro,ejeX:mapa.ejeX,offsetJL:mapa.offsetJL}
 if(modo==='tiles'){
  const url=new URL('https://tile.googleapis.com/v1/3dtiles/root.json')
  url.searchParams.set('key',GOOGLE_MAPS_API_KEY)
  return visor.cargarTiles(url.href,referencia)
 }
 if(modo!=='satelite'&&modo!=='panorama')throw Error('Capa desconocida')
 if(!globalThis.google?.maps?.importLibrary){
  const script=document.createElement('script')
  script.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(GOOGLE_MAPS_API_KEY)+'&v=weekly'
  await new Promise((ok,fail)=>{script.onload=ok;script.onerror=fail;document.head.append(script)})
 }
 if(modo==='panorama'){
  const {StreetViewPanorama}=await google.maps.importLibrary('streetView')
  return new StreetViewPanorama(visor.elemento,{position:centro})
 }
 const {Map}=await google.maps.importLibrary('maps')
 return new Map(visor.elemento,{center:centro,zoom:18,mapTypeId:'satellite'})
}
