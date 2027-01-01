import {parse} from './voiceCartParser.js?v=31'
// Copia de las descripciones para el barrio independiente, sin precios ni red.
const respaldo=[
 [
  "Pollo asado",
  "Incluye papa salada, plátano y arepa.",
  [
   [
    "Pollo asado entero",
    null,
    ""
   ],
   [
    "½ pollo asado",
    null,
    ""
   ],
   [
    "¼ pollo asado",
    null,
    ""
   ]
  ]
 ],
 [
  "Pollo broaster",
  "Incluye papa francesa y yuca.",
  [
   [
    "Pollo broaster entero",
    null,
    ""
   ],
   [
    "½ pollo broaster",
    null,
    ""
   ],
   [
    "¼ pollo broaster",
    null,
    ""
   ]
  ]
 ],
 [
  "Combos",
  "",
  [
   [
    "Combo asado",
    null,
    "Papa, arepa y gaseosa de 1,5 L"
   ],
   [
    "Combo broaster",
    null,
    "Papa francesa, yuca y gaseosa de 1,5 L"
   ]
  ]
 ],
 [
  "Platos con pollo",
  "Incluyen papa francesa, yuca, patacón, arroz y ensalada.",
  [
   [
    "Pechuga a la plancha",
    null,
    ""
   ],
   [
    "Pechuga en salsa agridulce",
    null,
    ""
   ],
   [
    "Pechuga gratinada",
    null,
    ""
   ],
   [
    "Arroz con pollo",
    null,
    ""
   ],
   [
    "Bandeja con pollo",
    null,
    ""
   ],
   [
    "Alitas BBQ",
    null,
    ""
   ],
   [
    "Alitas miel mostaza",
    null,
    ""
   ],
   [
    "Alitas maracuyá",
    null,
    ""
   ]
  ]
 ],
 [
  "Carnes",
  "Incluyen papa francesa, yuca, patacón y ensalada.",
  [
   [
    "Churrasco",
    null,
    ""
   ],
   [
    "Carne asada",
    null,
    ""
   ],
   [
    "Carne en bistec",
    null,
    ""
   ],
   [
    "Costillitas de cerdo (500 g)",
    null,
    ""
   ],
   [
    "Lomo de cerdo",
    null,
    ""
   ],
   [
    "Tabla mixta (2 carnes)",
    null,
    ""
   ],
   [
    "Tabla mixta (3 carnes)",
    null,
    ""
   ]
  ]
 ],
 [
  "Pescados",
  "Incluyen papa francesa, yuca, patacón y ensalada.",
  [
   [
    "Trucha a la plancha",
    null,
    ""
   ],
   [
    "Trucha al ajillo",
    null,
    ""
   ],
   [
    "Trucha gratinada",
    null,
    ""
   ],
   [
    "Mojarra frita",
    null,
    ""
   ]
  ]
 ],
 [
  "Sopas",
  "El precio cambia según elijas mesa o para llevar. El domicilio usa el precio para llevar.",
  [
   [
    "Consomé",
    null,
    ""
   ],
   [
    "Menudencias",
    null,
    ""
   ],
   [
    "Mondongo",
    null,
    "Sábados y domingos"
   ],
   [
    "Ajiaco con pollo",
    null,
    "Solo festivos · Incluye pollo desmenuzado, aguacate y arroz blanco"
   ]
  ]
 ],
 [
  "Comidas rápidas",
  "",
  [
   [
    "Hamburguesa sencilla",
    null,
    "Incluye papas a la francesa"
   ],
   [
    "Hamburguesa mixta",
    null,
    "Incluye papas a la francesa"
   ],
   [
    "Perro caliente",
    null,
    ""
   ],
   [
    "Súper perro",
    null,
    ""
   ],
   [
    "Chori perro",
    null,
    ""
   ],
   [
    "Salchipapa",
    null,
    ""
   ],
   [
    "Choripapa",
    null,
    ""
   ],
   [
    "Mazorcada",
    null,
    ""
   ]
  ]
 ],
 [
  "Porciones",
  "",
  [
   [
    "Ensalada",
    null,
    ""
   ],
   [
    "Papa salada",
    null,
    ""
   ],
   [
    "Papa a la francesa",
    null,
    ""
   ],
   [
    "Yuca frita",
    null,
    ""
   ],
   [
    "Patacón",
    null,
    ""
   ],
   [
    "Maduro",
    null,
    "Plátano asado"
   ],
   [
    "Arepa",
    null,
    ""
   ],
   [
    "Arroz blanco",
    null,
    ""
   ],
   [
    "Maduro con queso",
    null,
    ""
   ]
  ]
 ],
 [
  "Bebidas",
  "",
  [
   [
    "Limonada natural",
    null,
    ""
   ],
   [
    "Jarra de limonada",
    null,
    ""
   ],
   [
    "½ jarra de limonada",
    null,
    ""
   ],
   [
    "Jugo natural en agua",
    null,
    ""
   ],
   [
    "Jugo natural en leche",
    null,
    ""
   ],
   [
    "Gaseosa 250 cc",
    null,
    ""
   ],
   [
    "Gaseosa 350 cc",
    null,
    ""
   ],
   [
    "Gaseosa Postobón 1,5 L",
    null,
    ""
   ],
   [
    "Gaseosa Coca-Cola 1,5 L",
    null,
    ""
   ],
   [
    "Gaseosa Go Pack",
    null,
    ""
   ],
   [
    "Soda Hatsu",
    null,
    ""
   ],
   [
    "Agua pequeña",
    null,
    ""
   ],
   [
    "Agua mediana",
    null,
    ""
   ],
   [
    "Agua grande",
    null,
    ""
   ],
   [
    "Cola y Pola",
    null,
    "Solo mayores de edad"
   ],
   [
    "Cerveza en lata",
    null,
    "Solo mayores de edad"
   ]
  ]
 ]
]

function clean(t){
 return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
  .replace(/[^a-z0-9½¼]+/g,' ').trim().replace(/\bpollo (?:sado|a sado)\b/g,'pollo asado')
}
const topics=new Map([
 ['trucha','Trucha a la plancha'],['alitas','Alitas BBQ'],['pechuga','Pechuga a la plancha'],
 ['hamburguesa','Hamburguesa sencilla'],['tabla mixta','Tabla mixta (2 carnes)'],
 ['bandeja','Bandeja con pollo'],['pollo entero','Pollo asado entero']
])
const common={
 'trucha':'Las truchas','alitas':'Las alitas','pechuga':'Las pechugas',
 'hamburguesa':'Las hamburguesas','tabla mixta':'Las tablas mixtas','bandeja':'La bandeja con pollo'
}
function describe([name,group,info,desc],subject){
 const extra=info.replace(/^Incluyen? /,'').replace(/\.$/,'')
 if(group==='Pollo asado'||group==='Pollo broaster')
  return 'El '+group.toLowerCase()+' viene con '+extra+'.'
 if(group==='Combos')return 'El '+name.toLowerCase()+' viene con '+desc[0].toLowerCase()+desc.slice(1).replace('1,5 L','litro y medio')+'.'
 if(['Platos con pollo','Carnes','Pescados'].includes(group)){
  const plural=name.startsWith('Alitas')||name.startsWith('Costillitas')
  const article=plural?'Las ': /^(Arroz|Churrasco|Lomo)/.test(name)?'El ':'La '
  const lead=common[subject]||article+name[0].toLowerCase()+name.slice(1).replace(' (500 g)',' de 500 gramos').replace(/ \(([23]) carnes\)/,' de $1 carnes')
  return lead+(lead.startsWith('Las ')?' vienen':' viene')+' con '+extra+'.'+
   (name.startsWith('Tabla')?' Puedes elegir las carnes entre res, cerdo, trucha y pechuga.':'')+
   (name==='Bandeja con pollo'?' Puedes elegir pollo asado o broaster.':'')
 }
 if(name.startsWith('Hamburguesa'))return 'Las hamburguesas sencilla y mixta vienen con papas a la francesa.'
 if(name==='Ajiaco con pollo')return 'El ajiaco viene con pollo desmenuzado, aguacate y arroz blanco. Solo se ofrece los festivos.'
 if(group==='Bebidas'||group==='Porciones')
  return name+'. '+(desc?desc+'. ':'')+'La carta lo ofrece por separado, sin acompañamientos indicados.'
 return name+'. '+(desc?desc+'. ':'')+'La carta no especifica los acompañamientos de este plato. Puedes consultarlos con el restaurante por WhatsApp.'
}
export function consulta(text){
 const s=clean(text)
 const cue=/\b(?:con que(?: (?:me |nos |lo |la |se )*(?:vienen? acompanad[oa]s?|vienen?|traen?|sirven?|acompanan?|dan|vendra|va|sale|viene acompanad[oa]s?))?|que (?:me |nos |le |se )*(?:traen?|incluyen?|llevan?|contienen?|tienen?|vienen? con|acompanamientos?|guarniciones?)|(?:cuales? son los |los )?(?:acompanamientos?|guarniciones?)|como (?:vienen?|sirven?|lo sirven|la sirven)|de que viene acompanad[oa])\b/
 const match=s.match(cue)
 if(!match)return null
 const trim=x=>x.trim().replace(/^(?:(?:el|la|las|los|un|una|unos|unas|de|del|para|con|trae|tiene|incluye|viene|acompanad[oa]s?|es|se|sirve|lo|la|dan) )+/,'').replace(/ (?:por favor|gracias|porfa)$/,'')
 const right=trim(s.slice(match.index+match[0].length)).replace(/^(por favor|porfa|gracias)$/,'')
 const left=trim(s.slice(0,match.index).replace(/^(?:y |dime |me dices )/,''))
 const subject=(right||left).replace(/^(?:y |me dices |dime )/,'').replace(/^((?:trucha|pechuga|hamburguesa|tabla mixta|bandeja))s$/,'$1')
 const menu=typeof groups==='undefined'?respaldo:groups
 const entries=menu.flatMap(([group,info,items])=>items.map(([name,,desc])=>[name,group,info,desc]))
 // Para preguntar por la tabla basta el tamaño. Solo al comprar se eligen las carnes.
 const lookup=subject.replace(/^tablas?(?: mixtas?)? (?:de |con )?(dos|tres|2|3) carnes?$/,(_,n)=>
  'tabla mixta '+(['dos','2'].includes(n)?2:3)+' carnes')
 const direct=entries.find(([name])=>clean(name)===lookup)
 const intent=parse(subject)
 const names=direct?[direct[0]]:topics.has(subject)?[topics.get(subject)]:intent.ops?.map(o=>o.name==='colombiana'?'Gaseosa Postobón 1,5 L':o.name)
 if(names?.includes('combo'))return '¿Te interesa el combo asado o el combo broaster? Pregunta qué incluye cada uno.'
 const rows=[...new Set(names)].map(n=>entries.find(([name])=>name===n))
 if(!rows.length||rows.some(x=>!x))return '¿Sobre qué plato quieres preguntar? Por ejemplo, ¿qué incluye la trucha al ajillo?'
 return rows.map(row=>describe(row,subject)).join(' ')
}
