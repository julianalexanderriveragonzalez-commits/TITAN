import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Siluetas estáticas de respaldo. Una malla y una llamada de dibujo por persona.
export function civil(staff){
 const parts=[]
 function add(g,x,y,z,w,h,d,color){
   const geo=g.toNonIndexed().scale(w,h,d).translate(x,y,z)
   const rgb=new T.Color(color),n=geo.attributes.position.count,data=new Float32Array(n*3)
   for(let i=0;i<n;i++)rgb.toArray(data,i*3)
   geo.setAttribute('color',new T.BufferAttribute(data,3));parts.push(geo)
 }
 const oval=(...p)=>add(new T.SphereGeometry(.5,12,8),...p)
 const tube=(k,...p)=>add(new T.CylinderGeometry(k,.5,1,14),...p)
 const skin=0xb97750,hair=0x251814,shirt=staff?0xf6eee2:0x65504a,pants=staff?0x28242a:0x2e4257
 for(const s of [-1,1]){
   tube(.61,s*.102,.49,0,.148,.83,.18,pants)
   oval(s*.102,.067,.04,.164,.134,.285,hair)
   oval(s*.239,1.334,0,.174,.145,.17,shirt)
   tube(.68,s*.255,1.12,0,.116,.46,.14,shirt)
   oval(s*.255,.835,.012,.094,.21,.115,skin)
 }
 tube(.53,0,1.111,0,.43,.54,.28,shirt)
 oval(0,1.34,0,.53,.19,.3,shirt)
 tube(.5,0,1.44,0,.144,.15,.14,skin)
 oval(0,1.587,.018,.251,.336,.264,skin)
 oval(0,1.681,-.012,.265,.184,.287,hair)
 oval(0,1.57,.146,.046,.07,.045,skin)
 oval(0,1.515,.132,.067,.012,.012,0x783c32)
 for(const s of [-1,1]){
   oval(s*.05,1.608,.14,.023,.013,.012,hair)
   oval(s*.05,1.632,.14,.046,.01,.011,hair)
   oval(s*.122,1.59,0,.041,.075,.044,skin)
 }
 if(staff){
   tube(.44,0,.795,0,.472,.44,.325,0x45252a)
   add(new T.BoxGeometry(),0,1.209,.15,.266,.38,.025,0x732229)
   add(new T.BoxGeometry(),.06,1.30,.168,.085,.034,.012,0xffdd98)
 }else{
   // Ruana, franjas tejidas y sombrero de ala ancha.
   tube(.31,0,1.14,0,.686,.533,.414,0x635149)
   for(const y of [.907,.932,.964])tube(.49,0,y,0,.681-(y-.9)*.5,.014,.417-(y-.9)*.3,0xdcc7a6)
   tube(.5,0,1.705,0,.49,.024,.45,0xbb945d)
   tube(.415,0,1.754,0,.293,.116,.293,0xd5b17b)
   tube(.48,0,1.73,0,.296,.035,.296,hair)
 }
 const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshLambertMaterial({vertexColors:true}))
 mesh.castShadow=true
 return mesh
}
