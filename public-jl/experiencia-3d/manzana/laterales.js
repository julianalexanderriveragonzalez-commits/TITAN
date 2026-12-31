import {fotoPBR} from './fotografias.js'
// Puntos en los recortes originales, sentido horario desde arriba a la izquierda.
// Cada paño conserva su perspectiva por homografía. No se sintetizan ventanas.
export function laterales({T,tex,add,box}){
 const mapa=tex.costados.map
 mapa.anisotropy=4
 const material=fotoPBR(mapa,{emissiveMap:mapa,emissive:0xffffff,emissiveIntensity:.22})
 const pos=[],uv=[],indices=[]
 function pano(n,x,z,x2,z2,h,[a,b,c,d,e,f,g,k],base=0){
  const A=c-e,B=g-e,C=d-f,D=k-f,E=a-c+e-g,F=b-d+f-k
  const det=A*D-B*C,p=(E*D-B*F)/det,q=(A*F-E*C)/det
  const ox=(n-1)%2*640,oy=Math.floor((n-1)/2)*384
  const offset=pos.length/3,N=12
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
   const s=i/N,t=j/N,u=s*(1+p),v=t*(1+q),w=1+p*s+q*t
   const U=ox+a+((c-a)*u+(g-a)*v)/w,V=oy+b+((d-b)*u+(k-b)*v)/w
   uv.push(U/1280,1-V/1536)
   pos.push(x+(x2-x)*s,h+(base-h)*t,z+(z2-z)*s)
   if(i<N&&j<N){const m=offset+j*(N+1)+i;indices.push(m,m+N+1,m+1,m+1,m+N+1,m+N+2)}
  }
 }
 // 2865. La toma de la otra acera conserva el aviso circular y la bandera.
 function frente(n,x,r,h,p,base=0){
  pano(n,x,0,r,0,h,p,base)
  box((x+r)/2,h/2,-2.53,r-x,h,5,0x292727)
 }
 frente(1,7.22,11.28,8.8,[21,14,128,50,116,218,10,218],1.70)
 frente(1,11.28,15.65,8.62,[128,57,211,85,199,214,117,214],2.20)
 frente(1,15.65,20.2,9.05,[211,77,261,93,264,207,201,203],2.98)
 // Los perfiles acompañan los paños del frente contiguo a JL.
 const aluminio=new T.MeshStandardMaterial({color:0x424341,metalness:.62,roughness:.34})
 const cristal=new T.MeshStandardMaterial({color:0x9bb4bc,envMapIntensity:1.4,roughness:.14,metalness:.66,opacity:.26,transparent:true,depthWrite:false})
 for(const [a,b,y] of [[7.22,11.28,8.8],[11.28,15.65,8.62],[15.65,20.2,9.05]]){
  const w=b-a,m=(a+b)/2
  box(m,y-.06,.13,w,.12,.38,0x5a4940)
  for(const h of [3.09,5.92]){
   box(m,h,.14,w,.13,.38,0x82786e)
   for(const x of [a+.065,b-.065,m])box(x,h+1.24,.063,.062,2.44,.12,aluminio)
   box(m,h+1.23,.027,w-.15,2.34,.012,cristal)
  }
 }
 // Acera en primer plano, 2869. Ventanales contiguos bajo el voladizo.
 // Ventana verde en 2898 y parte inferior contigua en 2868.
 pano(8,7.22,.012,9.66,.012,2.86,[390,36,589,33,589,267,390,259],.22)
 pano(2,9.66,.012,11.28,.012,2.77,[346,15,383,20,382,91,348,61],.54)
 pano(2,11.28,.012,14.18,.012,2.41,[383,22,448,25,448,78,383,97],.32)
 pano(8,14.18,.012,15.65,.012,2.20,[25,99,82,124,80,276,26,272],.31)
 pano(8,15.65,.012,20.20,.012,2.98,[82,124,256,180,253,341,78,351],.03)
 // 2868. Al otro lado del camión termina la cobertura.
 frente(2,20.2,25.5,6.6,[32,42,87,70,90,178,34,178],1.14)
 frente(2,25.5,32.9,6.1,[88,74,140,93,140,194,91,198])
 frente(2,32.9,39.4,5.95,[141,95,177,107,177,194,141,194])
 // 2864 y 2863. Continuidad desde la vivienda blanca y azul hasta Altacava.
 frente(4,-63.3,-56.9,3.88,[73,117,247,110,246,228,73,229])
 frente(4,-56.9,-49.2,4.14,[248,105,492,99,492,230,247,230])
 frente(7,-49.2,-40.7,7.6,[29,12,276,24,264,342,3,328])
 // 2867. La casa con ladrillo pertenece a la transversal detrás de Kike’s.
 pano(6,-14.18,-15.9,-14,-10.3,6.55,[115,63,176,40,178,293,114,288])
 // Frente opuesto. El eje horizontal de la imagen avanza hacia X decreciente.
 function opuesto(n,x,r,h,p,base=0){
  const z=a=>26.99-(a+16.5)*.5/115.2
  pano(n,x,z(x),r,z(r),h,p,base)
  box((x+r)/2,h/2,z(x)+2.55,x-r,h,5,0x292727)
 }
 opuesto(3,40,34,5.4,[42,149,94,132,94,264,42,273],1.22)
 opuesto(3,34,24,6.1,[95,129,222,106,223,264,95,264],1.55)
 opuesto(3,24,16,6.62,[223,109,382,44,382,351,223,330])
 opuesto(3,16,9,6.84,[383,39,547,1,547,362,383,354])
 opuesto(5,-30,-44,5.95,[40,56,259,53,260,234,40,248])
 opuesto(5,-44,-53,5.96,[260,55,418,67,418,216,260,234])
 opuesto(5,-53,-59,6.51,[419,51,515,56,515,207,419,216])
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 add(geo,material,0,0,0).name='Frentes fotografiados'
}
