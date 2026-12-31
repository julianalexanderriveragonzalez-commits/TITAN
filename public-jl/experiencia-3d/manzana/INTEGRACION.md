# Duitama 3D JL · Intersección 15

Para una instalación independiente, conserva la estructura del paquete y sirve public-jl por HTTP. Desde la carpeta descomprimida ejecuta `python -m http.server 8080 --directory public-jl` y abre http://localhost:8080/experiencia-3d/barrio-jl.html?v=14 . Requiere WebGL 2 e Internet para Three.js 0.175.0 y sus complementos de jsDelivr. En el proyecto existente se publica solo la rama jl/realismo-2. No reemplaces la página de pedidos.

## Integración

barrio-jl.html importa recorrido.js, que prepara cámara, controles, luz y renderizador. En init se espera a cargarFachadas(tex) junto con el avatar y las texturas. build conserva una única red de colisiones, con la puerta en el origen. calle.js y avenida.js construyen las fachadas. hero.js añade estructura, terraza, Altacava, luz y montañas. salon.js crea el interior transitable. transito.js anima tres vehículos y sintetiza el ruido del motor y la vía mediante Web Audio tras pulsar Sonido.

Los seis archivos en public-jl/static/texturas son WebP de 1024 × 512. Para sustituir una toma, rectifica las cuatro esquinas del plano, sin cielo ni margen, y ajusta el recorte al lienzo completo sin añadir bandas. La geometría recupera la proporción del plano. Al cambiar a PNG actualiza la extensión en cargarFachadas. Las mallas ya incluyen la proyección UV.

| Archivo | Recorte | Aplicación |
|---|---|---|
| aviso.webp | Letrero JL de borde a borde | 9,66 × 1,40 m |
| frente.webp | Entrada completa debajo del aviso, incluidas las columnas | 9,66 × 2,92 m. Mantener la puerta entre 7,5 % y 43 % del ancho para el corte móvil |
| kikes.webp | Módulo de esquina con aviso y vitrina | 4,50 × 4,16 m |
| obra.webp | Tres niveles sobre el comercio | 21,23 × 9,54 m |
| turquesa.webp | Cinco pisos hasta el andén | 14 × 15,84 m |
| altacava.webp | Fachada del bar y planta alta | 8,50 × 7,60 m |

## Comprobación

Visita la esquina, cruza después del taxi y camina hasta el mural. Cambia la cámara con Mis ojos. Para comparar dispositivos mantén la misma vista durante 30 segundos y observa FPS. La resolución cambia cada dos segundos según la cadencia. No hay SSAO ni Bloom. El contador representa cuadros de navegador y no mide la latencia táctil. Las distancias, el relieve y el tráfico son aproximaciones.

Los modelos en modelos/ requieren WebGL 2. modelos.js configura GLTFLoader, Draco, Meshopt y KTX2. Usa clips idle, walk, wave y servir para el mesero. Ver REFERENCIAS.md para procedencia.

## Versión 11
En Vistas, las cámaras tercera a quinta permiten examinar las casas junto a JL, los comercios al frente y el costado de Altacava en primera persona. laterales.js utiliza las coordenadas de cada foto en costados.webp. Las fachadas visibles se proyectan con una homografía por paño. Los colores dependen de la luz original. Se conservan algunas oclusiones y se dejan sin detallar las superficies sin referencia. La altura, el ancho y el fondo de cada volumen son aproximados. La textura de Altacava en static/texturas queda como archivo histórico. La toma activa está en costados.webp.

Abre barrio-jl.html?v=14&medir=1 y camina durante 30 s tras los tres segundos iniciales. Al ocultar la página o abrir la ayuda se reinicia la toma. El promedio incluye la resolución adaptativa. P95 es el tiempo de cuadro que no supera el 95 % de las muestras. A 50 FPS el presupuesto por cuadro es de 20 ms. Prueba por separado cada vista en el teléfono de destino.

## Versión 12
Usa el botón de clima para pasar de sol a atardecer y lluvia. El agua y el cielo son simulados. La sombra solar cambia con el modo. Se puede iniciar con ?v=14&vista=avenida&clima=lluvia o cambiar lluvia por tarde o sol. Añade &medir=1 para observar la cadencia durante 30 segundos. Sonido habilita motor, calle y lluvia. La mezcla baja de volumen dentro de JL.

clima.js controla la iluminación, la precipitación y el reflejo planar de 288 × 288. Con menos de 48 FPS reduce las gotas y la frecuencia del reflejo. Dentro del restaurante se suspende el reflejo y se excluye el volumen cubierto de las gotas. transito.js construye y anima los vehículos. El auto plata estacionado se genera con la misma malla base que el taxi. Los archivos auto.webp y cielo.webp se mantienen como referencias sin cargar. Los vehículos son interpretaciones originales. Los obstáculos fotografiados que forman parte de las texturas permanecen fijos.

## Versión 13

?v=14&vista=vitrina abre la vista de la Calle 4 y ?v=14&vista=asador abre el salón. Las puertas se separan automáticamente al acercarte al centro de la entrada. La opacidad del vidrio es 0.35. Las bandas esmeriladas tienen opacidad independiente. El horno combina recortes de la foto y ocho piezas 3D en dos varillas. Son aproximaciones visuales. El giro se calcula con tiempo de simulación y las ruedas usan distancia recorrida dividida por el radio en metros.

InstancedMesh agrupa el mobiliario interior y exterior, bolardos y topellantas. Se reutiliza una textura radial para las sombras. El límite de resolución es 1.75 con reducción adaptativa. No se usa SSAO ni Bloom. 60 FPS es un objetivo por verificar en teléfono físico.

## Versión 14

La tienda principal apunta desde jlVisitaLink al recorrido alojado por separado. El iframe se crea al pulsar Ver 3D y se elimina al cerrar. El HTML de la tienda está fuera de public-jl. Para probar solo la escena sirve public-jl como se indica arriba. Para una integración en otra tienda, usa el fragmento boton.html y cambia la URL según el servidor de destino.

arquitectura.js modela los paños visibles, las columnas, los forjados y los vanos a partir de la perspectiva de las fotos. Las medidas y los rebajes son estimaciones. El interior usa recortes, geometría animada y luz local. Los reflejos usan una panorámica sintética con recortes del sector filtrada con PMREM. No hay captura 360 ni volumetría atmosférica física. El agua emplea un reflejo planar de resolución reducida. La posición de vehículos, señal y mobiliario no es topográfica.

Para evaluar el teléfono usa ?v=14&vista=esquina&medir=1 y repite con &clima=lluvia. Anota modelo, orientación, FPS y P95. La medición permite comparar la misma escena en cada dispositivo.

El vidrio físico de las hojas automáticas se usa a menos de 12 m del centro del frente. Cuando cae la cadencia bajo 52 FPS se reserva para los 7 m más cercanos. Más lejos se usa vidrio reflectante simplificado. El cambio evita renderizar la transmisión lejos de la entrada.

## Versión 15

La página carga el paquete local motor15/juego.js. Después del primer render se cargan los seis GLB por pares. Las texturas Basis y el motor se sirven desde el mismo sitio. El decodificador Draco externo se reserva para posibles sustituciones de modelos. Para recompilar desde experiencia-3d instala three@0.175.0 y esbuild@0.28.2 y ejecuta sh motor15/crear.sh con esbuild en PATH.

El control táctil alcanza 5,6 m/s al empujar hasta el borde. Para caminar desliza hasta la mitad. El teclado corre por defecto y Mayús permite caminar. La animación existente se acelera con un límite de cadencia. Las comprobaciones de colisión subdividen el desplazamiento en tramos máximos de 10,5 cm.

En pantalla táctil se conservan sombras de contacto y se reducen resolución, filtrado y reflejos. Se omiten la transmisión física, el mapa de sombras y el entorno PMREM en modo ligero. Añade &calidad=alta a una URL con ?v=15 para recuperar esos efectos.

## Versión 16
El botón abre barrio-jl.html?v=16&vista=esquina y el módulo local motor15/juego16.js. Se compila como en v15. No se necesita CDN para estos seis modelos. El atlas16.webp conserva seis regiones de las fotos 04, 06 y frente-original. Barra, bebidas y nevera roja se solicitan tras la primera imagen. Cada vehículo se incorpora al terminar su descarga.

Running_A de Kay Lousberg, KayKit Character Animations 1.1, CC0. Adaptación previa de rotaciones y altura para el esqueleto casual-walker. No es Mixamo. Archivo Rig_Medium_MovementBasic.glb, Git blob 08b16c9239fd020b7f503238a7bccdf10a57ea30 en https://github.com/NoLimitNexus/game-models/tree/d188ebf93ceb3c4b95ba9bc6b1856cd1fd34915d/library/animations y licencia en licenses/kaykit-character-animations.txt. En ejecución AnimationMixer mezcla idle, walk y run. Los peatones utilizan el mismo esqueleto y cambian de geometría a 20 m y 17 m.

El medidor &medir=1 presenta el tiempo hasta calle-lista desde navegación, resolución, llamadas y triángulos del último render y tras 30 s el P95 de intervalos del bucle. No mide latencia del botón de la tienda ni tiempo físico de GPU. Repetir con &clima=lluvia y &calidad=alta.

## Versión 17 · Calle 4
Abrir /experiencia-3d/barrio-jl.html?v=17&vista=vecinos y pulsar Sonido. Para el mostrador, usar vista=asador. Se conserva medir=1 para pruebas. Compilar con Three 0.175.0 y esbuild 0.28.2 mediante sh motor15/crear.sh con esbuild en PATH. Servir public-jl en la raíz.

Los vehículos de modelos/ se convirtieron de Meshopt a Draco con glTF Transform, método sequential. Conservar los pivotes wheel_FL, wheel_FR, wheel_RL y wheel_RR, o wheel_F y wheel_R en la moto. Los modelos humanos conservan las pistas idle, walk y wave y la malla casual-walker. Hablar se genera a partir de las articulaciones. KTX2 está integrado en los GLB. El decodificador Draco de Three usa WebAssembly local.
Los mapas JPG a 512 px son Red Brick y Concrete Wall 007 de Poly Haven, CC0. https://polyhaven.com/a/red_brick y https://polyhaven.com/a/concrete_wall_007
El entorno usa static/modelos/venice_256.hdr. Los avisos y vitrinas mantienen las fotografías locales.
En static/audios/dialogos/dialogos.json, cambio indica el segundo en que habla el segundo personaje. Las dos voces son sintéticas. Al editar textos hay que sustituir también los MP3 para cambiar lo que se escucha. Mantener id y servir audio mono.

## Versión 18 · GIS

Abrir /experiencia-3d/barrio-jl.html?v=18&vista=barrio para ver Calle 3A o cambiar barrio por esquina para ver JL. El juego usa el archivo /static/datos/barrio_boyaca_mapa.json en vez de red.js. No solicita mapas remotos.

Desde la raíz de TITAN, ejecutar python tools/barrio_boyaca.py con curl, shapely 2 y pyproj 3. También admite como argumento el JSON de la respuesta map de OSM. Los identificadores de las vías de anclaje deben revisarse si se modifica el cruce. El hash SHA-256 corresponde a la descarga. Los conteos pueden variar con futuras ediciones de OSM. Actualizar también la ayuda del recorrido. Instalar three@0.175.0 y esbuild@0.28.2, ejecutar node tools/validar_gis.mjs con Node 24 y compilar con sh public-jl/experiencia-3d/motor15/crear.sh con esbuild en PATH.

La proyección azimutal equidistante sobre WGS84 usa la posición solicitada como centro. X sigue la avenida, Z apunta al otro lado de la calle. Para pasar del archivo a la escena sumar offsetJL en metros. El cruce sur está en (-21.8, 5) en la escena y la puerta sigue en (0,0). Puntos redondeados al centímetro, sin garantía de precisión topográfica. Vías recortadas al círculo, edificios completos cuando lo intersectan, incluidos patios. Un anillo exterior seguido por huecos forma cada polígono.

- vias contiene id OSM, nombre, highway, ancho en metros, indicador de ancho explícito, puntos, oneway y lane_markings. El conteo calles usa nombres únicos de residential, secondary y tertiary. Los 205 tramos incluyen accesos y rutas peatonales. Solamente una escalera tiene width. Asfalto, anchos de calzada y andén, señales, pasos de cebra y demarcación son reconstrucciones. Los suelos son polígonos residuales de la red vial, no límites catastrales. No hay polígonos leisure=park en el radio.
- edificios contiene id con prefijo w o r, pisos registrados (0 si faltan), pisos representados, polígonos originales y polígonos visibles. null reutiliza el original y [] reserva el espacio para la escena personalizada. Se preservan los números originales de pisos aun al limitar el dibujo a cuatro. Las 1.391 referencias catastrales distintas no equivalen a edificios independientes. Los acabados y vanos son ilustrativos.
- La capa GIS agrupa por material en sectores de 54 m. Se crean al aproximarse y se liberan al alejarse. Las pruebas sin GPU validan colisiones y geometrías, no velocidad de fotogramas.
- google_maps_bridge.js se importa únicamente al solicitar una futura integración. conectarGoogle recibe un objeto con activar, GOOGLE_MAPS_API_KEY, mapa (JSON local), modo y visor. Se exige visor.atribucionesVisibles y visor.elemento para satelite o panorama. tiles delega en visor.cargarTiles(url, referencia), que debe implementar el renderizado georreferenciado y mostrar los créditos. No hay clave incluida ni cobertura comprobada.

Datos © OpenStreetMap contributors · ODbL 1.0. Base derivada disponible en /static/datos/barrio_boyaca_mapa.json bajo https://opendatacommons.org/licenses/odbl/1-0/ . Atribución en https://www.openstreetmap.org/copyright .

## Versión 19 · Nitidez, fotos y vista aérea

La caminata en barrio-jl.html?v=19 mantiene el JSON local y no importa el visor aéreo. Se solicita MSAA al crear WebGL, se usa el máximo de anisotropía para las superficies y se ajusta el búfer entre el 85 % y el 100 % del DPR. El valor real depende de la GPU. Usar &medir=1 para el promedio y P95. Se reduce la distancia de los sectores y se actualizan con menor frecuencia las sombras si caen los FPS. La zona de vanos y rejas detallados ocupa 74 m alrededor de JL. Estos detalles son ilustrativos.

Las fotos de la esquina mantienen la proyección de laterales.js. Los mapas de normales y rugosidad se derivan de la luminosidad de cada fotografía. No son mediciones de profundidad. Para los tres frentes de Calle 3A hay que cargar calle3a_01.jpg, calle3a_02.jpg y calle3a_03.jpg en public-jl/static/texturas/fachadas/, verificar la posición y poner activa en true para la entrada correspondiente de catalogo.json. Capturar de frente, encuadrando los dos pisos desde la acera hasta el techo, sin personas ni placas identificables. Se recomienda JPEG sRGB rectificado de 1024 a 1536 px. Las referencias de posición son los puntos medios en metros de la escena JL, en orden creciente de X. Las imágenes sustituyen únicamente ese paño conservando el alero y el zócalo. No usar capturas de Street View como texturas. La prueba tools/prueba_fachadas.mjs valida los tres vínculos geométricos sin fotos de sustitución.

El visor fotogrametria.html usa Three 0.175.0, 3d-tiles-renderer 0.5.5 y el complemento GoogleCloudAuthPlugin. El centro se orienta en radianes con una altura elipsoidal inicial aproximada de 2540 m. Es una vista orbital independiente. La disponibilidad de edificios depende de la cobertura de Google. El archivo google_maps_bridge.js de la versión anterior sigue disponible para sus consumidores. El visor nuevo usa directamente aereo.js.

La clave de navegador es visible para el cliente. Restringirla a Map Tiles API y al sitio https://jl-realismo-2.onrender.com/* y limitar la cuota en Google Cloud. Para uso puntual introducirla en el visor. El formulario no la persiste. Para uso permanente, en Render configurar GOOGLE_MAPS_API_KEY y añadir al final de Build Command el fragmento siguiente.

    && node tools/configurar_google.mjs

El comando escribe motor15/google.json únicamente en el despliegue. Conservar la copia vacía en Git. No publicar claves de servidor. Las solicitudes de pago comienzan al abrir Google Maps 3D. Para compilar instalar también 3d-tiles-renderer@0.5.5 y usar el mismo script de la versión 18.

Recursos CC0 de Poly Haven. Asphalt 04, https://polyhaven.com/a/asphalt_04, mapas JPEG a 768 px. Tree Small 02, https://polyhaven.com/a/tree_small_02, tronco y ramas simplificados con meshoptimizer. La copa utiliza planos en las posiciones agrupadas del follaje original y una máscara sobre el recorte local de hojas.webp. 34 instancias, alphaTest de 0.5, sin identificación botánica ni medición del arbolado individual.
