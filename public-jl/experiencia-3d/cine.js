import * as T from 'three'

// Tiempo, ojo (XYZ), objetivo (XYZ), campo vertical en horizontal y en vertical.
// En el umbral se conserva X cerca del eje de la puerta.
const original = [
  [0, 1.2,2.15,9.4, 0,1.82,2.1, 46,65],
  [1.8, .38,1.65,5.85, 0,1.24,1.65, 52,68],
  [3.4, .08,1.58,3.3, 0,1.17,-.2, 56,70],
  [4.95, .04,1.61,1.65, 0,1.12,-2.9, 56,70],
  [5.65, .65,1.61,-1.4, .05,1.15,-3.9, 53,67],
  [7, 2.8,1.52,-3.05, .39,1.15,-5.06, 43,59],
  [8.5, 2.97,1.56,-3.28, .3,1.12,-5, 40,56],
  [10.4, 3.15,1.87,-3.25, .36,1.11,-5.1, 43,62],
  [11.9, 1.74,1.65,-4.02, .17,.96,-5.17, 36,56],
  [13.65, 2.23,1.38,-4.0, .12,1.12,-4.95, 38,53],
  [16, 2.86,1.52,-3.68, .43,1.19,-5, 39,58],
  [18, 3.05,1.57,-3.44, .43,1.19,-5, 40,59]
]
// Abrir el plano de mesa para mantener visibles a ambos personajes.
const tour4=original.map(row=>{
  if(row[0]===0)return [0,.36,2.02,10.3,0,1.68,2.1,46,73]
  if(row[0]<7)return row
  return [row[0],2.06,1.58,-2.32,.4,1.01,-5.12,45,65]
})
const clamp = x => Math.max(0,Math.min(1,x))
function positionCamera(camera,time,procedural){
  const shots=procedural?tour4:original
  let i=0
  while(i<shots.length-2 && shots[i+1][0]<time)i++
  const a=shots[Math.max(0,i-1)], b=shots[i], c=shots[i+1], d=shots[Math.min(shots.length-1,i+2)]
  const dt=c[0]-b[0], u=clamp((time-b[0])/dt)
  // Hermite con tangentes ponderadas por intervalo, sin saltos de velocidad.
  function k(j){
    const m=(c[j]-a[j])*dt/(c[0]-a[0]), n=(d[j]-b[j])*dt/(d[0]-b[0])
    return b[j]+(c[j]-b[j])*u*u*(3-2*u)+u*(1-u)*((1-u)*m-u*n)
  }
  camera.position.set(k(1),k(2),k(3))
  camera.lookAt(k(4),k(5),k(6))
  camera.fov=T.MathUtils.lerp(k(7),k(8),clamp((1.5-camera.aspect)/.94))
  if(procedural&&camera.aspect<.76){
    // Ajustar al ancho del teléfono incluso en pantallas 20:9.
    const width=1.07*(1-T.MathUtils.smoothstep(time,0,1.65))+.78*T.MathUtils.smoothstep(time,5.7,7)
    camera.fov=Math.max(camera.fov,2*Math.atan(width/(2*camera.aspect))*180/Math.PI)
  }
  camera.updateProjectionMatrix()
}

export function cine(renderer,scene,camera){
  let frameTime=0,scale=1,fx,loading=false,failed=false
  function draw(){
    if(scene.userData.quality==='mobile'){
      if(fx){fx.dispose();fx=null}
    }else if(!failed){
      if(fx){
        try{return fx.draw()}catch(e){failed=true;renderer.setRenderTarget(null);scene.overrideMaterial=null;console.warn(e)}
      }else if(!loading){
        loading=true
        import('./efectos.js').then(({efectos})=>{
          if(scene.userData.quality!=='mobile')fx=efectos(renderer,scene,camera)
        }).catch(e=>{failed=true;console.warn(e)}).finally(()=>loading=false)
      }
    }
    renderer.render(scene,camera)
  }
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d',{alpha:false})
  let active=null, last=[0,'','',true]
  function compose(){
    const [t,dish,text,enabled]=last
    const w=canvas.width,h=canvas.height,s=Math.min(w,h)
    ctx.drawImage(renderer.domElement,0,0,w,h)
    ctx.save()
    ctx.textAlign='center';ctx.textBaseline='middle'
    const line=(label,y,px,color,weight=700)=>{
      ctx.fillStyle=color
      ctx.font=weight+' '+Math.round(px)+'px system-ui, sans-serif'
      ctx.fillText(label,w*.5,y,w*.84)
    }
    if(t>=15.85){
      ctx.globalAlpha=clamp((t-15.85)*3)
      ctx.fillStyle='rgba(31,13,7,.78)';ctx.fillRect(0,0,w,h)
      line('SURTIDORA DE AVES JL',h*.455,s*.069,'#fff9ed',900)
      line('Barrio Boyacá, Duitama',h*.455+s*.085,s*.041,'#ffcc68')
      line('WhatsApp 321 561 1353 · Encuéntranos en Maps',h*.455+s*.17,s*.034,'white')
    }else if(enabled && text){
      const px=Math.round(.043*s)
      ctx.font='700 '+px+'px system-ui, sans-serif'
      const lines=['']
      for(const word of String(text).trim().split(/\s+/)){
        const i=lines.length-1,tmp=(lines[i]+' '+word).trim()
        if(lines[i] && ctx.measureText(tmp).width>w*.8)lines.push(word)
        else lines[i]=tmp
      }
      const step=px*1.28,top=h*.83-step*lines.length
      ctx.fillStyle='rgba(16,10,5,.78)'
      ctx.fillRect(w*.06,top-px*.33,w*.88,step*lines.length+px*.66)
      lines.forEach((l,i)=>line(l,top+step*(i+.5),px,'#fffaf0'))
    }
    ctx.restore()
  }
  function render(t,dish,subtitle,subtitlesOn=true,free=false){
    last=[t,dish,subtitle,subtitlesOn]
    if(active){
      camera.aspect=canvas.width/canvas.height
      // El lienzo final mantiene 720p y los subtítulos a resolución completa.
      if(scene.userData.jl4&&scene.userData.quality==='mobile'){
        if(frameTime&&t-frameTime>.09&&scale>.25){
          scale=Math.max(.25,scale*.74)
          renderer.setPixelRatio(scale)
        }
        frameTime=t
      }
    }
    if(!free)positionCamera(camera,t,scene.userData.jl4)
    draw()
    if(active && !active.closing){
      try{compose()}catch{active.finish(null,'No se pudo copiar el fotograma. Revisa el origen de las texturas.')}
    }
  }
  function start(aspect,onFinish,mix,mobile){
    if(active){onFinish(null,'Ya hay una grabación en curso.');return false}
    if(!ctx||!canvas.captureStream||!globalThis.MediaRecorder){
      onFinish(null,'Este navegador no admite grabación. Prueba Chrome o captura un PNG.');return false
    }
    const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio(),prev=camera.aspect
    const parts=[]
    const job={closing:false}
    active=job
    job.finish=(blob,reason='')=>{
      if(active!==job)return
      active=null
      clearTimeout(job.watch)
      job.stream?.getTracks().forEach(track=>track.stop())
      renderer.setPixelRatio(ratio);renderer.setSize(size.x,size.y,false)
      camera.aspect=prev;camera.updateProjectionMatrix()
      onFinish(blob,reason)
    }
    try{
      const portrait=aspect==='9:16'
      canvas.width=portrait?720:1280;canvas.height=portrait?1280:720
      frameTime=0;scale=mobile?(scene.userData.jl4 ? .52:.68):1;renderer.setPixelRatio(scale);renderer.setSize(canvas.width,canvas.height,false)
      const mimeType=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm','video/mp4']
        .find(m=>MediaRecorder.isTypeSupported?.(m))
      job.stream=canvas.captureStream(30)
      job.stream.addTrack(mix.track)
      const recorder=job.recorder=new MediaRecorder(job.stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:4500000})
      recorder.ondataavailable=e=>{if(e.data?.size)parts.push(e.data)}
      recorder.onerror=()=>job.finish(null,'El dispositivo interrumpió la grabación.')
      recorder.onstop=()=>{
        const type=recorder.mimeType||parts[0]?.type
        if(!parts.length||!type)job.finish(null,'Grabación vacía. Prueba calidad Móvil.')
        else job.finish(new Blob(parts,{type}))
      }
      render(0,last[1],'',last[3])
      if(active!==job)return false
      recorder.start(1000);mix.play()
      job.watch=setTimeout(()=>job.finish(null,'Tiempo agotado. Mantén abierta la escena al grabar.'),30000)
      return true
    }catch{
      job.finish(null,'No se pudo iniciar el codificador. Prueba calidad Móvil u otro navegador.')
      return false
    }
  }
  function stop(){
    if(!active||active.closing)return
    const job=active
    job.closing=true
    if(job.recorder.state!=='inactive')job.recorder.stop()
  }
  async function png(){
    if(!ctx)throw Error('No hay lienzo disponible.')
    if(!active){
      canvas.width=renderer.domElement.width;canvas.height=renderer.domElement.height
      draw()
      compose()
    }
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
    if(!blob)throw Error('No se pudo crear el PNG.')
    const url=URL.createObjectURL(blob),a=document.createElement('a')
    a.href=url;a.download='Surtidora-JL-'+Date.now()+'.png'
    document.body.append(a);a.click();a.remove()
    setTimeout(()=>URL.revokeObjectURL(url),60000)
    return blob
  }
  return {render,start,stop,png}
}
