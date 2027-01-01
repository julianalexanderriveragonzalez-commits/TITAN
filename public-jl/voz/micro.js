// Audio mono, 16 kHz. Bloques de 128 ms para evitar mensajes por cada quantum.
class MicroJL extends AudioWorkletProcessor{
 constructor(){super();this.block=new Float32Array(2048);this.n=0;this.phase=0;this.sum=0;this.samples=0}
 process(inputs){
  for(const x of inputs[0]?.[0]||[]){
   this.sum+=x;this.samples++;this.phase+=16000
   if(this.phase>=sampleRate){
    this.phase-=sampleRate;this.block[this.n++]=this.sum/this.samples;this.sum=this.samples=0
    if(this.n===2048){this.port.postMessage(this.block.buffer,[this.block.buffer]);this.block=new Float32Array(2048);this.n=0}
   }
  }
  return true
 }
}
registerProcessor('micro-jl',MicroJL)
