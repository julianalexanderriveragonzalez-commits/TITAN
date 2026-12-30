// Frente oriental de JL. Las proporciones proceden del recorte casas.webp.
export function laterales({T,box,plane,tex,texture,basic}){
 const hierro=0x303738,marfil=0xd8cebb
 const cortes=[0,.29,.67,1]
 const cristal=basic(texture(128,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,30,h)
   g.addColorStop(0,'#91afc5');g.addColorStop(.54,'#4b6575');g.addColorStop(.56,'#344b50');g.addColorStop(1,'#191d24')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#ffffff15';c.fillRect(12,0,5,h)
 }),{transparent:true,opacity:.44,depthWrite:false})
 for(let i=0;i<3;i++){
   const a=7.22+13*cortes[i],w=13*(cortes[i+1]-cortes[i]),x=a+w/2
   const h=[7.14,7.45,7.7][i],z=[-.17,-.04,-.22][i],color=[0x496154,0x405c7b,0x69403b][i]
   const map=tex.casas.map.clone()
   map.offset.x=cortes[i];map.repeat.x=w/13
   const frente=plane(x,h/2,z,w,h,basic(map))
   frente.material.color.setRGB(.91,.87,.79)
   box(x,h/2,z-2.55,w,h,5,marfil)
   for(const y of [.18,3.64,h]){
     box(x,y,z+.08,w,.17,.38,color)
     box(x,y+.115,z+.1,w,.06,.45,marfil)
   }
   for(const s of [-1,1])box(x+s*(w/2-.07),h/2,z+.04,.14,h,.22,marfil)
   // Dos paños con dintel, alféizar, divisiones y reflejo gradual
   for(const s of [-1,1]){
     const cx=x+s*w*.222,b=w*.415,cy=h-1.55
     plane(cx,cy,z+.02,b,2.29,cristal)
     for(const t of [-.5,0,.5])box(cx+b*t,cy,z+.064,.048,2.34,.086,hierro)
     for(const dy of [-1.15,.72,1.15])box(cx,cy+dy,z+.065,b,.046,.09,hierro)
     box(cx,cy-1.23,z+.088,b+.1,.12,.33,marfil)
   }
   if(i!==1){
     box(x,3.83,z+.36,w-.24,.16,.91,marfil)
     for(const y of [4,4.81])box(x,y,z+.8,w-.26,.045,.05,hierro)
     for(let k=0;k<=16;k++)box(a+.14+(w-.28)*k/16,4.4,z+.8,.023,.84,.028,hierro)
     for(const s of [-1,1])box(x+s*(w/2-.14),4.81,z+.41,.05,.05,.8,hierro)
   }else{
     for(let k=0;k<12;k++)box(a+.23+(w-.46)*k/11,3.42,z+.37,.043,.035,.8,hierro).rotation.x=.18
     box(x,3.49,z+.34,w,.084,.86,color).rotation.x=.18
   }
   // Acceso de acero con vidrio superior y panel inferior acanalado
   const puerta=x+(i===2?-.19:.08)*w
   box(puerta,1.47,z+.055,1.24,2.87,.075,hierro)
   for(const lado of [-1,1]){
     const cx=puerta+lado*.299
     box(cx,.59,z+.104,.55,.91,.036,color)
     for(let k=-2;k<=2;k++)box(cx+.094*k,.59,z+.131,.016,.84,.018,hierro)
     plane(cx,1.94,z+.104,.54,1.65,cristal)
     for(const k of [-1,0,1])box(cx+.14*k,1.94,z+.144,.024,1.65,.027,0x747877)
     box(puerta+lado*.088,1.24,z+.173,.035,.34,.046,marfil)
   }
   box(puerta,.064,z+.17,1.38,.128,.38,0x978f81)
   for(const lado of [-1,1]){
     const limite=x+lado*(w/2-.15),b=Math.abs(limite-puerta)-.66
     if(b>.1){
       const centro=limite-lado*b/2
       box(centro,.44,z+.035,b,.79,.068,color)
       plane(centro,1.95,z+.082,b,2.15,cristal)
       box(centro,.85,z+.08,b,.084,.25,marfil)
       box(centro,3.23,z+.05,b,.36,.14,color)
     }
   }
   for(const t of [.09,.17,.25,.75,.83,.91])box(a+t*w,1.93,z+.07,.025,2.34,.045,hierro)
   for(const y of [3.1])box(x,y,z+.07,w-.23,.045,.05,hierro)
   box(a+.23,h*.5,z+.15,.076,h,.077,0x87877e)
 }
 // Vano lateral sobre la carrera y cerrajería de Altacava
 for(let i=0;i<4;i++){
   const y=5.12+3.04*i
   for(const z of [-2.5,-7.5]){
     box(-26.64,y,z,.1,1.73,3.18,hierro)
     plane(-26.57,y,z,3.1,1.68,cristal,Math.PI/2)
     for(const d of [-1.55,-.63,.63,1.55])box(-26.53,y,z+d,.09,1.77,.055,marfil)
     box(-26.57,y-.92,z,.39,.135,3.38,marfil)
   }
 }
 for(let k=0;k<32;k++)box(-48.83+.25*k,1.47,.14,.033,2.55,.05,0x536670)
}
