;(async()=>{
 const pause=()=>new Promise(r=>setImmediate(r))
 change(12,1,0);change(12,1,1);$('review').onclick();$('review').listeners.click();await pause()
 $('cash').checked=true;$('district').value='Centro';$('address').value='Calle Prueba 123';$('phone').value='3111234567'
 $('nameJL').value='Prueba Interna';$('refJL').value='Puerta azul'
 $('answerJL').value='7';$('correctJL').checked=true
 await $('send').onclick();assert(!state)
 $('manualJL').onclick();$('correctJL').checked=true;await $('send').onclick();assert(!state)
 $('consentJL').checked=true;$('answerJL').value='8';await $('send').onclick();assert(!state)
 $('answerJL').value='7';await $('send').onclick();assert.equal(state.total,39500)
 const msg=()=>new URL(window.location.href).searchParams.get('text')
 assert.match(msg(),/Broaster/);assert.match(msg(),/Asado/);assert.match(msg(),/Confirmaré/)
 Object.defineProperty(globalThis,'navigator',{value:{geolocation:{getCurrentPosition(f){f({coords:{latitude:5.826,longitude:-73.045,accuracy:6}})}}}})
 $('gpsJL').onclick();$('correctJL').checked=true;await $('retryJL').onclick();$('answerJL').value='7';await $('send').onclick();assert.match(msg(),/maps\?q=5.826000,-73.045000/)
 $('mode').selectedIndex=1;$('mode').onchange();await $('retryJL').onclick();$('answerJL').value='7';$('correctJL').checked=true;await $('send').onclick()
 assert.equal(state.total,34000);assert.doesNotMatch(msg(),/maps|Calle Prueba|3111234567/)
 $('reset').onclick();assert.equal($('nameJL').value,'');assert.equal(total(),0)
 console.log('Front-end OK')
})()
