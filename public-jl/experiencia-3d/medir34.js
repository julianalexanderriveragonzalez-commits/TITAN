(()=>{
 const tag='jl-fps-34',classic=location.pathname.endsWith('barrio-jl.html')
 let log={}
 try{log=JSON.parse(localStorage.getItem(tag))||{}}catch{}
 window.jlSample=(fps,api,ratio)=>{
  if(document.hidden||!Number.isFinite(fps))return
  const key=classic?'Barrio anterior':'Circuito 34'
  const row={fps,api,ratio,w:innerWidth,h:innerHeight,time:Date.now()}
  log[key]=[...(log[key]||[]),row].slice(-30)
  try{localStorage.setItem(tag,JSON.stringify(log))}catch{}
 }
 window.jlSummary=()=>Object.entries(log).map(([k,a])=>{
  const last=a.at(-1),match=a.filter(s=>s.api===last.api&&s.w===innerWidth&&s.h===innerHeight&&s.time>Date.now()-86400000)
  return k+' · '+(match.length?Math.round(match.reduce((sum,s)=>sum+s.fps,0)/match.length)+' FPS ('+match.length+' muestras)':'sin datos en esta pantalla')
 }).join('\n')
 if(classic){
  const el=document.querySelector('#fps')
  new MutationObserver(()=>{const c=document.querySelector('canvas');window.jlSample(parseFloat(el.textContent),'WebGL 2',c?.width/innerWidth||1)}).observe(el,{childList:true})
 }
})()
