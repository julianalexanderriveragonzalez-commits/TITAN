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
// Vocabulario compartido por la tienda y el recorrido. La tienda valida nombres y precios.
const carta=["Pollo asado entero",
 "½ pollo asado",
 "¼ pollo asado",
 "Pollo broaster entero",
 "½ pollo broaster",
 "¼ pollo broaster",
 "Combo asado",
 "Combo broaster",
 "Pechuga a la plancha",
 "Pechuga en salsa agridulce",
 "Pechuga gratinada",
 "Arroz con pollo",
 "Bandeja con pollo",
 "Alitas BBQ",
 "Alitas miel mostaza",
 "Alitas maracuyá",
 "Churrasco",
 "Carne asada",
 "Carne en bistec",
 "Costillitas de cerdo (500 g)",
 "Lomo de cerdo",
 "Tabla mixta (2 carnes)",
 "Tabla mixta (3 carnes)",
 "Trucha a la plancha",
 "Trucha al ajillo",
 "Trucha gratinada",
 "Mojarra frita",
 "Consomé",
 "Menudencias",
 "Mondongo",
 "Ajiaco con pollo",
 "Hamburguesa sencilla",
 "Hamburguesa mixta",
 "Perro caliente",
 "Súper perro",
 "Chori perro",
 "Salchipapa",
 "Choripapa",
 "Mazorcada",
 "Ensalada",
 "Papa salada",
 "Papa a la francesa",
 "Yuca frita",
 "Patacón",
 "Maduro",
 "Arepa",
 "Arroz blanco",
 "Maduro con queso",
 "Limonada natural",
 "Jarra de limonada",
 "½ jarra de limonada",
 "Jugo natural en agua",
 "Jugo natural en leche",
 "Gaseosa 250 cc",
 "Gaseosa 350 cc",
 "Gaseosa Postobón 1,5 L",
 "Gaseosa Coca-Cola 1,5 L",
 "Gaseosa Go Pack",
 "Soda Hatsu",
 "Agua pequeña",
 "Agua mediana",
 "Agua grande",
 "Cola y Pola",
 "Cerveza en lata"]
function normalizar(text){
 return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/\b1[.,]5\s*(?:litros?\b|l\b)?|\b(?:un |1 )?litro y medio\b|\buno punto cinco litros?\b/g,' grande ')
  .replace(/\b1\/2\b|½/g,' medio ').replace(/\b1\/4\b|¼/g,' cuarto ')
  .replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim()
  .replace(/\b(?:amburguesa|hamburgueza|amburgueza|hamburgesa)s?\b/g,'hamburguesa')
  .replace(/\b(?:sensilla|sencila)s?\b/g,'sencilla')
  .replace(/\bpollo (?:sado|a sado|azado)\b/g,'pollo asado')
  .replace(/\bde grande\b/g,'grande').replace(/\bfamiliares\b/g,'familiar')
  .replace(/\bpatacones\b/g,'patacon').replace(/\bconsomes\b/g,'consome')
  .replace(/\bnaturales\b/g,'natural').replace(/\bmedias? jarra(s?)\b/g,'medio jarra')
  .replace(/\bcocacola\b/g,'coca cola').replace(/\bbro(?:sther|ster|aster|asteres|sters|astes|asters)\b/g,'broaster')
  .replace(/\b(doscientos cincuenta|trescientos cincuenta|quinientos)\b/g,x=>x==='quinientos'?'500':x.startsWith('dos')?'250':'350')
  .replace(/\bgramos?\b/g,'g').replace(/\b(mililitros?|ml|centimetros cubicos)\b/g,'cc')
  .replace(/\b(tablas?(?: mixtas?)? (?:de |con )?)(dos|tres) carnes?\b/g,(_,prefix,n)=>prefix+(n==='dos'?2:3)+' carnes')
  .replace(/\b(pollo|asado|papa|salada|arepa|yuca|gaseosa|colombiana|combo|cuarto|medio|francesa|entero|pechuga|gratinada|agridulce|bandeja|churrasco|carne|asada|costilla|lomo|tabla|mixta|trucha|mojarra|frita|mondongo|ajiaco|hamburguesa|sencilla|perro|caliente|salchipapa|choripapa|mazorcada|ensalada|maduro|platano|limonada|jarra|jugo|soda|agua|pequena|mediana|grande|cerveza|lata|sopa|porcion)s\b/g,'$1')
}
const aliases={
 'Hamburguesa sencilla':['hamburguesa sencilla de carne','hamburguesa de carne sencilla','hamburguesa de carne','hamburguesa sencilla de res','hamburguesa sencilla de carne de res','hamburguesa de res sencilla','hamburguesa simple','hamburguesa sencilla con papas','hamburguesa sencilla de carne con papas','hamburguesa sencilla con papas a la francesa'],
 'Hamburguesa mixta':['hamburguesa mixta con papas','hamburguesa mixta con papas a la francesa'],
 'Pollo asado entero':['pollo entero asado','pollo asado a las finas hierbas'],
 'Pollo broaster entero':['pollo entero broaster'],
 'Pechuga a la plancha':['pechuga de pollo a la plancha','pechuga plancha'],
 'Pechuga gratinada':['pechuga de pollo gratinada'],
 'Trucha al ajillo':['trucha al ajo'],
 'Trucha a la plancha':['trucha plancha'],
 'Carne asada':['carne de res asada','carne asada de res'],
 'Perro caliente':['perro sencillo','perro caliente sencillo'],
 'Yuca frita':['yuquita frita','yuquitas fritas','yuquita','yuquitas'],
 'Papa salada':['papita salada','papitas saladas'],
 'Pechuga en salsa agridulce':['pechuga agridulce','pechuga de pollo agridulce','pechuga de pollo en salsa agridulce'],
 'Alitas BBQ':['alitas a la bbq','alitas a la barbacoa','alitas barbecue','alitas barbacoa','alitas en salsa bbq','alitas be be cu'],
 'Alitas miel mostaza':['alitas en miel mostaza','alitas de miel mostaza','alitas miel y mostaza'],
 'Alitas maracuyá':['alitas de maracuya','alitas en salsa de maracuya'],
 'Carne en bistec':['carne en bistek','bistec'],
 'Costillitas de cerdo (500 g)':['costillitas','costilla de cerdo','costillitas de cerdo','costilla'],
 'Mojarra frita':['mojarra'],'Consomé':['consome de pollo'],'Menudencias':['sopa de menudencias','sopa de menudencia'],
 'Mondongo':['sopa de mondongo'],'Ajiaco con pollo':['ajiaco'],'Chori perro':['choriperro','choriperros'],
 'Súper perro':['superperro'],'Papa a la francesa':['papitas a la francesa','papitas francesas','papa a la francesa','francesa','a la francesa','papa frita'],'Maduro con queso':['platano con queso'],
 'Maduro':['platano asado'],'Limonada natural':['limonada'],'½ jarra de limonada':['media jarra de limonada','medio jarra limonada'],
 'Jugo natural en agua':['jugo en agua'],'Jugo natural en leche':['jugo en leche'],
 'Gaseosa 250 cc':['gaseosa de 250 cc','gaseosa de 250'],'Gaseosa 350 cc':['gaseosa de 350 cc','gaseosa de 350'],
 'Gaseosa Go Pack':['go pack','gaseosa gopack','go pac'],'Soda Hatsu':['hatsu','soda atsu'],
 'Cola y Pola':['colaypola'],'Cerveza en lata':['cerveza','cerveza de lata']
}
const exactas=carta.flatMap(name=>[name,...(aliases[name]||[])].map(x=>[normalizar(x),name]))
 .sort(([a],[b])=>b.length-a.length)
const sabores=['Carne de res','Cerdo','Trucha','Pechuga']
function variante(s){
 const bandeja=/^bandeja (?:(?:de |con )?pollo )?(asado|asada|broaster)(?: |$)/.exec(s)
 if(bandeja)return {name:'Bandeja con pollo',choice:bandeja[1]==='broaster'?'Broaster':'Asado',rest:s.slice(bandeja[0].length)}
 if(/^bandeja\b/.test(s))return {error:'Di bandeja con pollo asado o bandeja con pollo broaster.'}
 const tabla=/^tabla(?: mixta)?(?: (?:de |con )?([23]) carne)?(?: |$)/.exec(s)
 if(!tabla)return
 let rest=s.slice(tabla[0].length)
 const selected=new Set()
 while(selected.size<Number(tabla[1]||3)){
  const hit=/^(?:(?:de|con|y|mas) )?(?:carne de )?(res|cerdo|trucha|pechuga)(?: |$)/.exec(rest)
  if(!hit)break
  selected.add(hit[1]==='res'?sabores[0]:hit[1][0].toUpperCase()+hit[1].slice(1))
  rest=rest.slice(hit[0].length)
 }
 if(selected.size<2||tabla[1]&&selected.size!==Number(tabla[1]))return {error:'Indica las carnes de la tabla. Elige dos o tres entre res, cerdo, trucha y pechuga.'}
 return {name:'Tabla mixta ('+selected.size+' carnes)',choice:sabores.filter(x=>selected.has(x)).join(' + '),rest}
}
export function parse(text){
 let s=normalizar(text).replace(/\b(?:whats app|wasap|watsapp|whatsap)\b/g,'whatsapp')
 s=s.replace(/\bde grande\b/g,'grande').replace(/^(por favor |quiero |me regala |regaleme |me da |dame |quisiera )+/,'').replace(/ por favor$/,'')
 if(/^(?:ir|vamos|llevame) a la iglesia$/.test(s))return {nav:'iglesia'}
 if(/^(?:subir|subirme|subete|montar|montarme) (?:a |en )?la moto$/.test(s))return {nav:'moto'}
 if(/^(?:activar )?modo cine$/.test(s))return {nav:'cine'}
 if(/^(vaciar|vacia|borrar|borra) (el )?(carrito|pedido)$/.test(s))return {clear:true}
 const finish=/(?:^| )(?:(?:enviar|envia|confirmar|confirma|mandar|manda|pasar|pasa) (?:el |mi )?pedido(?: (?:a|por) whatsapp)?|(?:enviar|envia|mandar|manda|pasar|pasa|ir) (?:a|por) whatsapp)$/
 const confirm=finish.test(s)
 s=s.replace(finish,'').replace(/ y$/,'').trim()
 const ops=[]
 while(s){
  s=s.replace(/^(?:y |con |mas |agrega |agregar |anade |otra |otro |de |tambien |quiero |me regala |me das |dame |regalame |por favor )+/,'')
  const remove=/^(quitar|quita|eliminar|elimina|sacar|saca) /.test(s)
  s=s.replace(/^(quitar|quita|eliminar|elimina|sacar|saca) (la |el |los |las )?/,'')
  const q=s.split(' ')[0],n=Object.hasOwn(counts,q)?counts[q]:/^\d+$/.test(q)?Number(q):null
  if(n!==null)s=s.slice(q.length).trim()
  s=s.replace(/^por[cs]ion(?:es)? (?:de )?/,'')
  const special=variante(s)
  if(special?.error)return special
  const literal=exactas.find(([key])=>s===key||s.startsWith(key+' '))
  const hit=rules.find(([re])=>re.test(s))
  if(!hit&&!literal&&!special){
   const opciones={alitas:'BBQ, miel mostaza o maracuyá',trucha:'a la plancha, gratinada o al ajillo',pechuga:'a la plancha, agridulce o gratinada',hamburguesa:'sencilla o mixta',jugo:'en agua o en leche',agua:'pequeña, mediana o grande'}
   const key=s.split(' ')[0]
   if(Object.hasOwn(opciones,key))return {error:'Especifica la opción de '+key+' ('+opciones[key]+'). Edita el pedido y toca Aplicar texto.'}
   // Ofrecer coincidencias para corregir el dictado, sin cobrar un plato aproximado.
   const matches=carta.filter(name=>normalizar(name).startsWith(key+' '))
   if(matches.length)return {error:'Elige entre '+matches.slice(0,4).join(', ')+'. Edita el pedido completo y toca Aplicar texto.'}
   return {error:'No reconocí «'+s.split(' ').slice(0,5).join(' ')+'». Revisa esa parte y toca Aplicar texto. No cambié el carrito.'}
  }
  if(n===0||n>99||ops.length>=15)return {error:'Revisa las cantidades y los productos. No cambié el carrito.'}
  if(special){
   const {rest,...op}=special
   ops.push({...op,n:n??1,remove});s=rest;continue
  }
  if(literal&&(!hit||literal[0].length>=s.match(hit[0])[0].trim().length)){
   ops.push({name:literal[1],n:n??1,remove});s=s.slice(literal[0].length).trim();continue
  }
  const [re,name]=hit
  ops.push({name,n:n??1,remove})
  s=s.replace(re,'').trim()
 }
 return ops.length||confirm?{ops,confirm}:{error:'Di un producto y su cantidad.'}
}
