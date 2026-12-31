// Mide cuadros presentados por el bucle de la aplicación en primer plano.
export function medicion(render){
 if(!new URLSearchParams(location.search).has('medir'))return ()=>{}
 const panel=document.createElement('output');panel.id='medidaJL'
 panel.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:28%;background:#122326e6;color:white;padding:9px 15px;border-radius:14px;font:600 13px system-ui;text-align:center;width:max-content;max-width:85%;pointer-events:none'
 document.body.append(panel)
 const datos=()=>{const {calls,triangles}=render.info.render
  return calls+' dibujos · '+triangles.toLocaleString('es-CO')+' triángulos · '+render.domElement.width+' × '+render.domElement.height}
 const carga=(performance.getEntriesByName('calle-lista')[0].startTime/1000).toFixed(2)
 let inicio,previo,fin=false,segundo=-1
 const tiempos=[]
 function reiniciar(){inicio=undefined;segundo=-1;tiempos.length=0}
 document.addEventListener('visibilitychange',reiniciar)
 return (ahora,pausa)=>{
  if(fin)return
  if(pausa||document.hidden){reiniciar();panel.textContent='En pausa';return}
  if(inicio===undefined){inicio=ahora+3000;previo=undefined}
  if(ahora<inicio){panel.textContent='Calle lista en '+carga+' s · Corre por el barrio';return}
  if(previo===undefined){inicio=previo=ahora;panel.textContent='Caminata · 30 s';return}
  tiempos.push(ahora-previo);previo=ahora
  const t=(ahora-inicio)/1000
  if(t>=30){
   fin=true
   tiempos.sort((a,b)=>a-b)
   const fps=tiempos.length/t,p95=tiempos[Math.ceil(tiempos.length*.95)-1]
   panel.textContent='30 s · '+fps.toFixed(1)+' FPS promedio · P95 '+p95.toFixed(1)+' ms · '+datos()+' · Inicio '+carga+' s'
   setTimeout(()=>panel.remove(),45000)
  }else if(Math.floor(t)!==segundo){segundo=Math.floor(t);panel.textContent='Caminata · '+(30-segundo)+' s · '+datos()}
 }
}
