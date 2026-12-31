import * as T from 'three'

// Relieve de microdetalle derivado de la luminancia. No equivale a medir profundidad.
export function fotoPBR(map,opciones={}){
 const img=map.image,w=Math.min(img.width,512),h=Math.max(1,Math.round(w*img.height/img.width))
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h)
 const rgb=ctx.getImageData(0,0,w,h).data
 const lum=new Float32Array(w*h),normal=new Uint8Array(w*h*4),rugosidad=new Uint8Array(w*h*4)
 for(let i=0;i<lum.length;i++)lum[i]=(.2126*rgb[i*4]+.7152*rgb[i*4+1]+.0722*rgb[i*4+2])/255
 for(let i=0;i<lum.length;i++){
  const x=i%w,y=Math.floor(i/w),u=lum[x?i-1:i]-lum[x<w-1?i+1:i],v=lum[y<h-1?i+w:i]-lum[y?i-w:i]
  const f=127/Math.hypot(u,v,1)
  normal.set([128+u*f,128+v*f,128+f,255],i*4)
  rugosidad.fill(227-62*lum[i],i*4,i*4+3);rugosidad[i*4+3]=255
 }
 function datos(pix){
  const t=new T.DataTexture(pix,w,h)
  t.flipY=true;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter
  t.offset.copy(map.offset);t.repeat.copy(map.repeat);t.needsUpdate=true
  return t
 }
 return new T.MeshStandardMaterial({map,normalMap:datos(normal),normalScale:new T.Vector2(.32,.32),roughnessMap:datos(rugosidad),roughness:.92,...opciones})
}
export async function catalogo(tex,render){
 const base='/static/texturas/fachadas/'
 const r=await fetch(base+'catalogo.json?v=19')
 if(!r.ok)throw Error('Catálogo de fachadas')
 tex.frentes=new Map()
 const loader=new T.TextureLoader()
 for(const f of await r.json()){
  if(!f.activa)continue
  try{
   const mapa=await loader.loadAsync(base+f.archivo)
   mapa.colorSpace=T.SRGBColorSpace
   const material=fotoPBR(mapa,{side:T.DoubleSide})
   for(const t of [mapa,material.normalMap,material.roughnessMap])t.anisotropy=render.capabilities.getMaxAnisotropy()
   tex.frentes.set(f.osm,{...f,material})
  }catch{console.warn('Foto local no disponible',f.osm)}
 }
}
