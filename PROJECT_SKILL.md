# Surtidora de Aves JL · Ruta 2

Visita opcional al Barrio Boyacá en Duitama, Colombia. El recorrido es una representación relativa en metros. La puerta es el origen y el interior se extiende hacia −Z. Las dimensiones deben ajustarse con las fotos y medidas del local. La elección de plato es una dramatización sin costos ni pedidos automáticos.

## Cómo probar la rama

El sitio estático surtidora-de-aves-jl en Render publica public-jl desde main. Mantén el comando de compilación actual y el directorio publicado. La rama jl/experiencia-3d-ruta2 es independiente. Para validar desde una copia de esa rama, en la raíz con Python 3 ejecuta en macOS o Linux

```sh
mkdir -p public-jl && cp index.html public-jl/
python3 -m http.server 8080 --bind 127.0.0.1 --directory public-jl
```

En PowerShell

```powershell
Copy-Item index.html public-jl/index.html
py -m http.server 8080 --bind 127.0.0.1 --directory public-jl
```

Abre http://127.0.0.1:8080/ o http://127.0.0.1:8080/experiencia-3d/ con conexión a internet para los módulos. Evita abrir los HTML directamente como archivos. Prueba el móvil con una vista HTTPS de la rama. No confirmes pedidos de prueba en el servicio comercial. No incluyas la copia local de public-jl/index.html en el commit.

## Archivos y contratos

- index.html de la raíz conserva la carta. Tras la portada añade el acceso y un diálogo. Al abrir, crea un iframe. Al cerrar, lo elimina. Los mensajes volver y domicilio se aceptan solo del iframe propio y del mismo origen. Domicilio pulsa el selector original y vuelve a la carta. El botón de la carta puede abrirse en una pestaña independiente si el navegador carece de diálogo.
- public-jl/experiencia-3d/index.html y visita.css contienen controles independientes. El mapa de importación fija Three.js 0.175.0 y sus complementos en jsDelivr. Ninguna dependencia 3D se importa en la carta.
- visita.js controla tiempo, calidad, decisiones, voz y recuperación. El modo interactivo espera al cliente en el segundo 7. Un equipo con ahorro de datos, hasta 2 GB de memoria informada o hasta dos procesadores lógicos, o sin WebGL 2, pasa al recorrido fotográfico. A los 14 segundos de espera del motor se activa el respaldo. Durante la grabación se conserva el personaje articulado si tarda el GLB.
- barrio.js prepara la iluminación, calle, texturas, puerta, comedor y video. En Móvil usa sombras de 512 y razón de píxeles máxima 1. Alto y Ultra emplean 2048 y límites de 1,4 y 2. Cambiar el nivel no vuelve a descargar los medios ya abiertos.
- personajes.js carga GLB con GLTFLoader y DRACOLoader. Usa animaciones en el sitio, +Y arriba y mirada hacia +Z. Cliente con Walk, Idle, Sit y Eat. Mesero con Walk e Idle. También admite Talk, Carry y Wave. Exportar las animaciones dentro de cada GLB sin desplazamiento de raíz. Faltantes o archivos inválidos mantienen los personajes articulados.
- cine.js controla cámara, subtítulos, cierre, PNG y MediaRecorder. La voz SpeechSynthesis se escucha en el dispositivo. sonido.js mezcla las voces sintéticas y un acompañamiento de notas con Web Audio. La grabación requiere una pista de audio. No hay micrófono ni subida automática.
- Los enlaces comerciales reutilizan el WhatsApp 321 561 1353 y la ficha Maps de la carta. Waze toma 5.8263041, -73.0455308 de la ficha estructurada del restaurante. Confirmar el punto sobre el terreno.

## Visita y medios de esta versión

Pulsa Iniciar visita o Caminar. Usa W/S para avanzar y retroceder y A/D para girar, las flechas o los cuatro botones. Arrastra con Órbita. El botón Sentarme se activa cerca del borde delantero de la mesa central. El recorrido manual usa paseo.js y el guiado usa la curva de personajes.js.

Los archivos en public-jl/static/modelos incluyen las dos fotografías de la tabla y los siguientes medios.

- horno_jl.mp4 es un recorte H.264 de 7 segundos de 1000788651.mp4 para la pantalla junto al mostrador.
- saludo_jl.mp3, mesero_jl.mp3, servido_jl.mp3 y gracias_jl.mp3 son interpretaciones sintéticas para el video. La voz en vivo usa es-CO si está instalada.
- Opcionales por añadir en la misma carpeta, voz_siga_vecinitos.mp3 (hasta 1,9 segundos) sustituye el saludo y musica_jl.mp3 sustituye el acompañamiento. Usar audio autorizado.
- No se encontró el recorrido continuo, ni el plano fijo del comedor en video, ni los dos modelos de la tabla. Hay una galería de 20 vistas en public-jl/experiencia-3d/fotos, con frente-original.webp como vista 13.

## Material que se puede agregar

Los recursos nuevos son opcionales. Añadirlos en **public-jl/static/modelos/** en la rama. El servidor los expone en **/static/modelos/**. Las ausencias pueden producir respuestas 404 de estos recursos opcionales durante la visita. Ya se usan /entrada-jl.jpg y /comedor-jl.webp.

| Nombre exacto | Contenido y peso recomendado |
|---|---|
| fachada_surtidora.jpg | 1001002845.webp en JPEG. La proyección UV ajusta la perspectiva de vidrios, letrero y hojas por separado. |
| interior_surtidora.mp4 | H.264, 16:9, 960 × 540, 24 fps, 6–10 s en bucle sin audio, 1–3 MB. Hasta 1920 × 1080 solo para Alto y Ultra. |
| interior_surtidora.jpg | 1001002968.webp en JPEG. Fondo real activo. |
| recorrido_surtidora.mp4 | Respaldo sin WebGL, H.264, preferiblemente 540 × 960, 12–18 s, 2–4 MB, inicio rápido. |
| avatar_cliente.glb | Viajero JL, Draco, 1–3 MB y texturas integradas de 1024. |
| mesero.glb | Uniforme de JL, Draco, 1–3 MB y texturas integradas de 1024. |

Límite por personaje de 8 000 000 bytes. Usar modelos propios o autorizados. Comprobar las licencias antes de distribuir. Las texturas de los GLB deben limitarse al exportar. El video interior demasiado grande activa la foto. Mantén las rutas en minúsculas sin espacios. Evita caras de clientes sin permisos, placas y datos de pago. Toma la fachada desde enfrente, con los dos extremos visibles y el celular nivelado. Graba una toma fija del comedor y otra entrando hasta la mesa. Una foto de cada plato y las medidas del ancho de la fachada y la puerta ayudarán a ajustar proporciones.

### Rectificación local opcional

Con Python y OpenCV instala los paquetes y proporciona ocho valores en píxeles, comenzando por la esquina superior izquierda y siguiendo por superior derecha, inferior derecha e inferior izquierda. El ejemplo usa una foto hipotética de 2000 × 1000. Sustituye todos los números según la foto real.

```sh
python -m pip install numpy opencv-python-headless
python tools/fachada_jl.py foto.jpg 20 40 1960 80 1950 880 40 870
```

El programa crea la fachada en la carpeta publicada y rehúsa sobrescribir una versión existente. Revisa el alineamiento con la puerta. Ajusta los planos en barrio.js si la abertura tiene otra proporción.

## Grabar desde Android

1. Abre la visita en Chrome. Si se activa el respaldo fotográfico, usa un equipo con WebGL 2 y desactiva el ahorro de datos solo si lo deseas.
2. Prueba una vuelta interactiva. Al saludar el mesero, selecciona un plato. Los botones finales permiten volver a la carta o contactar al restaurante.
3. Abre Modo Cine / Grabar video. Elige 9:16 · Vertical, el plato y los subtítulos. Activa la voz únicamente para escucharla en vivo.
4. Pulsa Grabar 18 s. Permanece en la ventana hasta el cierre. La toma automática pasa por calle, puerta, mesa, servicio, conversación y nombre del restaurante.
5. Pulsa Guardar video antes de cerrar. La salida es 720 × 1280 o 1280 × 720, a 30 fps solicitados. Se selecciona MP4 o WebM según el navegador. Si necesitas MP4 a partir de WebM puedes convertir una copia local.

```sh
ffmpeg -i visita.webm -c:v libx264 -pix_fmt yuv420p -movflags +faststart visita.mp4
```

Capturar PNG descarga el fotograma actual. Si el navegador bloquea descargas en el diálogo abre /experiencia-3d/ en una pestaña independiente.

## Pruebas antes de publicar

- En la pestaña Red, comprobar que no se solicita Three.js ni /experiencia-3d/ al ver únicamente la carta. Añadir un plato, entrar y regresar, confirmar cantidades y total.
- Verificar en el celular el cruce de puerta, las cuatro decisiones, la mesa, el cierre, los dos encuadres, el PNG, el archivo reproducible de 18 s y el comportamiento al girar la pantalla.
- Desactivar WebGL y comprobar las fotos y enlaces. Probar entrada directa y dentro del diálogo, abrir y cerrar tres veces. Comprobar la ruta de Waze. Probar también con los modelos definitivos.
- La revisión de código y la simulación de estados no acreditan rendimiento, códecs ni imagen en un dispositivo. Si todo está validado, integrar la rama en main activa el despliegue automático de Render. No cambiar las variables ni el servicio jl-pedidos-seguros. Para revertir, revertir el commit de integración.
