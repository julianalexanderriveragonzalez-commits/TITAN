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
 try{
  const resp=await fetch('/static/datos/fachadas_trianguladas.json',{cache:'no-cache'})
  if(resp.ok){
   tex.catalogoJL=await resp.json();const {fotos}=tex.catalogoJL
   for(const f of fotos.filter(f=>f.activa).sort((a,b)=>b.incidencia-a.incidencia)){
    const key=f.osm+'@'+f.centro.join(',')
    if(!tex.frentes.has(key))tex.frentes.set(key,f)
   }
  }
 }catch{console.warn('Catálogo GPS no disponible, se conservan los acabados locales')}
 for(const f of await r.json()){
  if(!f.activa)continue
  try{
   const mapa=await loader.loadAsync(base+f.archivo)
   mapa.colorSpace=T.SRGBColorSpace
   const material=fotoPBR(mapa,{side:T.DoubleSide})
   for(const t of [mapa,material.normalMap,material.roughnessMap])t.anisotropy=render.capabilities.getMaxAnisotropy()
   if(!tex.frentes.has(f.osm+'@'+f.centro.join(',')))tex.frentes.set(f.osm,{...f,material})
  }catch{console.warn('Foto local no disponible',f.osm)}
 }
}

// Una sola llamada para hasta 16 frentes cercanos. Dos decodificaciones
// simultáneas y cancelación al cambiar de sector.
export function proyectar(grupo,lista,pos,aniso){
 const distancia=({f})=>Math.hypot(f.centro[0]-pos.x,f.centro[1]-pos.z)
 const cerca=lista.filter(a=>distancia(a)<60).sort((a,b)=>distancia(a)-distancia(b)).slice(0,16)
 if(!cerca.length)return
 const control=new AbortController(),canvas=document.createElement('canvas')
 const n=Math.ceil(Math.sqrt(cerca.length)),lado=Math.min(1024,n*512),celda=lado/n
 canvas.width=canvas.height=lado
 const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(4,aniso||1)
 const mat=new T.MeshStandardMaterial({map,roughness:.88,side:T.DoubleSide,alphaTest:.5})
 const g=new T.BufferGeometry(),p=[],uv=[],indices=[]
 // Exterior a la derecha de cada arista orientada. La imagen se lee de B a A.
 cerca.forEach(({p:pts},i)=>{
  p.push(...pts)
  const x=i%n,y=Math.floor(i/n),u=(x+.01)/n,v=1-(y+.99)/n,w=.98/n,k=4*i
  uv.push(u+w,v,u,v,u,v+w,u+w,v+w)
  indices.push(k,k+2,k+1,k,k+3,k+2)
 })
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
 const lote=new T.Mesh(g,mat);lote.visible=false;grupo.add(lote)
 let siguiente=0
 async function cargar(){
  while(siguiente<cerca.length&&!control.signal.aborted){
   const i=siguiente++,f=cerca[i].f
   try{
    const r=await fetch('/static/fotos_barrio/'+encodeURIComponent(f.archivo),{signal:control.signal})
    if(!r.ok)continue
    const img=await createImageBitmap(await r.blob(),{resizeWidth:512,resizeHeight:512,imageOrientation:'from-image'})
    try{
     if(control.signal.aborted)return
     ctx.drawImage(img,i%n*celda,Math.floor(i/n)*celda,celda,celda)
     map.needsUpdate=true;lote.visible=true
    }finally{img.close()}
   }catch{if(!control.signal.aborted)console.warn('Foto omitida',f.archivo)}
  }
 }
 cargar();cargar()
 return ()=>{control.abort();mat.dispose();map.dispose();canvas.width=canvas.height=1}
}
