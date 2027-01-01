const counts={un:1,uno:1,una:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10}
const rules=[
 ['combo (?:familiar )?(?:de )?(?:pollo )?broaster','Combo broaster'],
 ['combo (?:familiar )?(?:de )?(?:pollo )?asado','Combo asado'],
 ['combo(?: familiar)?','combo'],
 ['medio (?:pollo )?broaster','½ pollo broaster'],['cuarto (?:de )?(?:pollo )?broaster','¼ pollo broaster'],
 ['medio pollo(?: asado)?','½ pollo asado'],['cuarto (?:de )?pollo(?: asado)?','¼ pollo asado'],
 ['(?:pollo )?broaster(?: entero)?','Pollo broaster entero'],['pollo(?: asado)?(?: entero)?','Pollo asado entero'],
 ['papa (?:a la )?francesa','Papa a la francesa'],['papa(?: salada)?','Papa salada'],['yuca(?: frita)?','Yuca frita'],
 ['arepa','Arepa'],['(?:platano )?maduro|platano','Maduro'],['arroz con pollo','Arroz con pollo'],
 ['(?:gaseosa )?coca cola(?: grande)?','Gaseosa Coca-Cola 1,5 L'],
 ['gaseosa 250(?: cc)?','Gaseosa 250 cc'],['gaseosa 350(?: cc)?','Gaseosa 350 cc'],
 ['(?:gaseosa )?colombiana(?: grande)?','colombiana'],
 ['(?:gaseosa )?postobon(?: grande)?|gaseosa grande','Gaseosa Postobón 1,5 L'],['gaseosa','bebida']
].map(([pattern,key])=>[new RegExp('^(?:'+pattern+')(?: |$)'),key])
export function parse(text){
 let s=text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/\b1[.,]5\s*(?:litros?|l)?|\b(?:un |1 )?litro y medio\b|\buno punto cinco litros?\b/g,' grande ')
  .replace(/\b1\/2\b|½/g,' medio ').replace(/\b1\/4\b|¼/g,' cuarto ')
  .replace(/[^a-z0-9]+/g,' ').replace(/\b(broster|broaster|broasteres|brosters|broastes|brosther)\b/g,'broaster')
  .replace(/\b(pollo|asado|papa|salada|arepa|yuca|gaseosa|colombiana|combo|familiar|cuarto|medio|francesa|entero)s\b/g,'$1')
  .replace(/\bcocacola\b/g,'coca cola').replace(/\s+/g,' ').trim()
 s=s.replace(/\bde grande\b/g,'grande').replace(/^(por favor |quiero |me regala |regaleme |me da |dame |quisiera )+/,'').replace(/ por favor$/,'')
 if(/^(?:ir|vamos|llevame) a la iglesia$/.test(s))return {nav:'iglesia'}
 if(/^(?:subir|subirme|subete|montar|montarme) (?:a |en )?la moto$/.test(s))return {nav:'moto'}
 if(/^(?:activar )?modo cine$/.test(s))return {nav:'cine'}
 if(/^(vaciar|vacia|borrar|borra) (el )?(carrito|pedido)$/.test(s))return {clear:true}
 const finish=/(?:^| )(?:enviar|envia|confirmar|confirma) (?:el |mi )?pedido$/
 const confirm=finish.test(s)
 s=s.replace(finish,'').replace(/ y$/,'').trim()
 const ops=[]
 while(s){
  s=s.replace(/^(?:y |con |mas |agrega |agregar |anade |otra |de )+/,'')
  const remove=/^(quitar|quita|eliminar|elimina|sacar|saca) /.test(s)
  s=s.replace(/^(quitar|quita|eliminar|elimina|sacar|saca) (la |el |los |las )?/,'')
  const q=s.split(' ')[0],n=Object.hasOwn(counts,q)?counts[q]:/^\d+$/.test(q)?Number(q):null
  if(n!==null)s=s.slice(q.length).trim()
  const hit=rules.find(([re])=>re.test(s))
  if(!hit||n===0||n>99||ops.length>=15)return {error:'Revisa las cantidades y los productos. No cambié el carrito.'}
  const [re,name]=hit
  ops.push({name,n:n??1,remove})
  s=s.replace(re,'').trim()
 }
 return ops.length||confirm?{ops,confirm}:{error:'Di un producto y su cantidad.'}
}
