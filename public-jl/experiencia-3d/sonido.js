// La síntesis del navegador no se enruta a captureStream. Usamos pistas propias en cine.
const base='/static/modelos/'
export async function mezcla(){
 const ac=new AudioContext()
 try{
 await ac.resume()
 const out=ac.createMediaStreamDestination(),bus=ac.createGain()
 bus.connect(out);bus.connect(ac.destination)
 async function clip(name,optional=false){
   try{
    const r=await fetch(base+name+'.mp3',{signal:AbortSignal.timeout(optional?2000:9000)})
    if(!r.ok)throw Error(name)
    return await ac.decodeAudioData(await r.arrayBuffer())
   }catch(e){if(!optional)throw e}
 }
 const [own,hello,welcome,serve,thanks,music]=await Promise.all([clip('voz_siga_vecinitos',true),clip('saludo_jl'),clip('mesero_jl'),clip('servido_jl'),clip('gracias_jl'),clip('musica_jl',true)])
 return {track:out.stream.getAudioTracks()[0],close:()=>ac.close(),play(){
   const t=ac.currentTime
   function cue(buf,offset,span,volume=1,loop=false){
     const source=ac.createBufferSource(),gain=ac.createGain()
     source.buffer=buf;source.loop=loop;gain.gain.value=volume
     if(!loop)source.playbackRate.value=Math.max(1,buf.duration/span)
     source.connect(gain).connect(bus);source.start(t+offset);source.stop(t+offset+span)
   }
   cue(own||hello,3,1.97);cue(welcome,5,3.1);cue(serve,11,2);cue(thanks,13.35,2)
   if(music)cue(music,0,18,.13,true)
   else {
     // Acompañamiento instrumental original de notas pulsadas.
     const notes=[196,247,294,392,330,294,220,262,330,392,330,262]
     for(let i=0;i<36;i++){
       const osc=ac.createOscillator(),g=ac.createGain(),at=t+i*.5
       osc.frequency.value=notes[i%12];osc.type='triangle'
       g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.036,at+.018)
       g.gain.exponentialRampToValueAtTime(.0001,at+.87)
       osc.connect(g).connect(bus);osc.start(at);osc.stop(at+.9)
     }
   }
   bus.gain.setValueAtTime(.88,t+17.5);bus.gain.linearRampToValueAtTime(0,t+18)
 }}
 }catch(e){ac.close();throw e}
}
