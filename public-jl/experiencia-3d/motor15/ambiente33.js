// Extensión del barrio 33. Comparte el reloj, los actores y las mallas originales.
const reducido=matchMedia('(prefers-reduced-motion: reduce)')
const viento={value:0}, vecinos=new WeakMap()
let tiempo=0,ultimoSaludo=-20
export function avanzar(dt){
  tiempo+=dt
  if(!reducido.matches)viento.value+=dt
}
export function hojas(material){
  if(reducido.matches)return
  const previo=material.onBeforeCompile
  material.onBeforeCompile=function(shader,renderer){
    previo.call(this,shader,renderer)
    shader.uniforms.jlViento=viento
    shader.vertexShader='uniform float jlViento;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        float faseJL=instanceMatrix[3].x*.41+instanceMatrix[3].z*.17;
        float rafagaJL=sin(jlViento*1.55+faseJL+position.y*.45);
        float hojaJL=sin(jlViento*4.1+position.x*2.3+position.z*1.9+faseJL);
        transformed.xz+=smoothstep(1.3,5.,position.y)*vec2(.087*rafagaJL+.021*hojaJL,.036*rafagaJL);
      #endif
    `)
  }
  material.customProgramCacheKey=()=> 'jl-hojas-33a'
}
function orientar(root,angulo,dt){
  const delta=angulo-root.rotation.y
  root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-7*dt))
}
export function vecino(actor,indice,dt,jugador,distancia){
  let estado=vecinos.get(actor)
  if(!estado){estado={cerca:false,espera:0};vecinos.set(actor,estado)}
  const root=actor.root,p=root.position
  if(distancia>3.5)estado.cerca=false
  if(distancia<2.2&&jugador.z>=0){
    orientar(root,Math.atan2(jugador.x-p.x,jugador.z-p.z),dt)
    if(!estado.cerca&&!reducido.matches&&tiempo-ultimoSaludo>9){
      actor.saludar();ultimoSaludo=tiempo
    }
    estado.cerca=true;actor.step(dt,0);return true
  }
  if((p.x>=6.7&&actor.dir>0)||(p.x<=-11&&actor.dir<0)){
    actor.dir*=-1;estado.espera=.68
  }
  estado.espera=Math.max(0,estado.espera-dt)
  const destino=actor.dir*Math.PI/2
  orientar(root,destino,dt)
  const ritmo=(indice?.88:1.09)*(1+.085*Math.sin(tiempo*1.3+indice*3))
  const paso=estado.espera?0:dt*ritmo*Math.max(0,Math.cos(destino-root.rotation.y))
  p.x+=actor.dir*paso
  actor.step(dt,paso)
  return false
}
export function trafico(auto,dt){
  if(reducido.matches)return
  const v=Math.abs(auto.vel),antes=auto.anterior??v
  auto.anterior=v
  const freno=Math.max(-3,Math.min(6,(antes-v)/Math.max(.001,dt)))
  const carroceria=auto.g.children[0]
  if(!carroceria?.userData.carroceria)return
  const bache=.003*Math.min(1,v/3)*Math.sin(auto.g.position.x*1.17+auto.z)
  carroceria.position.y=bache
  auto.g.rotation.z+=(-.003*freno-auto.g.rotation.z)*(1-Math.exp(-6*dt))
}
