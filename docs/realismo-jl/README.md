# Surtidora de Aves JL · Realismo 2.0

Capturas anteriores de la vista previa local de la rama de desarrollo. Los personajes visibles son los de respaldo. Los dos GLB humanos aún no se han incorporado.

![Entrada, letrero fotográfico y andén](exterior.jpg)

![Servicio, mesa y video del asador en su mueble](servicio.jpg)

## Integración

La página principal sigue sirviendo la tienda. El botón existente monta la visita en un iframe. Las rutas directas de la visita redirigen a la tienda cuando se abren fuera del modal. Para probar, usa la raíz del servicio con esta rama y pulsa Experiencia 3D.

- public-jl/experiencia-3d/realismo.js genera las superficies con color, normales y rugosidad. Agrupa piezas estáticas por material. En Alto y Ultra el entorno de iluminación local es una reducción a 256 × 128 de [Venice Sunset de Poly Haven](https://polyhaven.com/a/venice_sunset), CC0. No es una panorámica de Duitama.
- barrio.js coloca las fotos y el video y controla las sombras. En Móvil usa 1024 y en Alto y Ultra usa 2048.
- visita.js ajusta la resolución móvil entre 55 y 100 % de las dimensiones CSS durante la visita. Cine conserva su resolución de exportación.
- cine.js importa efectos.js solo en Alto y Ultra. El compositor aplica SSAO, bloom y salida ACES. El mezclador de audio no cambia.
- paseo.js limita el movimiento junto al carro y las materas de entrada.
- personajes.js descarga cada GLB por separado, utiliza GLTFLoader con Draco y sincroniza los clips con el reloj de la visita. El respaldo sigue disponible para archivos ausentes, inválidos, sin clips requeridos, con más de 8 000 000 bytes o que excedan 12 segundos de espera.

## Archivos en public-jl/static/modelos/

| Nombre | Uso |
|---|---|
| avatar_cliente.glb | Falta. Idle, Walk, Wave, Sit, Eat, Talk. Sit empieza de pie y termina sentado. Eat y Talk se hacen sentado. |
| mesero.glb | Falta. Idle, Walk, Talk de pie. Se recomiendan Carry para llevar la bandeja y Wave para el saludo. |
| venice_256.hdr | Incluido en esta rama. |
| fachada_surtidora.jpg, interior_surtidora.jpg, horno_jl.mp4 | Archivos actuales. |
| saludo_jl.mp3, mesero_jl.mp3, servido_jl.mp3, gracias_jl.mp3 | Voces actuales de Cine. |
| voz_siga_vecinitos.mp3, musica_jl.mp3, interior_surtidora.mp4 | Opcionales. La visita ya tiene alternativas. |

### Preparar cada personaje

1. Selecciona un humano en [Mixamo](https://www.mixamo.com/) o importa un FBX propio autorizado. Un GLB de Ready Player Me guardado previamente se puede convertir a FBX con Blender. Respeta los derechos de uso y evita distribuir los archivos fuente por separado.
2. Descarga la primera animación FBX con piel (With Skin). Usa el mismo personaje para todas las demás sin piel (Without Skin). Marca In Place en la marcha si la opción aparece.
3. En [Blender](https://www.blender.org/) importa los FBX. En Action Editor asigna las acciones al esqueleto original y comprueba que los huesos coincidan. Conserva solo ese esqueleto y su malla. Pon cada acción en una pista NLA individual mediante Push Down. Nombra las pistas exactamente como en la tabla. Elimina el desplazamiento horizontal de raíz, conservando el movimiento vertical de la cadera. Ajusta las manos de Carry para una bandeja a 1,12 m de altura y a 52 cm delante del personaje. Comprueba la silla a 43 cm.
4. Exporta glTF 2.0 en GLB con animaciones en modo NLA Tracks, piel, materiales y texturas integradas de 1024 px. Draco es opcional. Busca 1 a 3 MB por persona, mirada hacia +Z en Three.js y +Y arriba. El cargador normaliza la altura a 1,78 m. Una malla sin clips no basta.
5. Sube ambos GLB en la rama de desarrollo. Si el repositorio es público, comprueba que la licencia permita publicar el activo en bruto o usa modelos propios. Verifica en Red que ambos respondan 200 y busca avisos de clips faltantes en la consola. Prueba el saludo a los 3 s, la silla a los 7 s, la entrega a los 11 s y la comida y respuesta a los 12–16 s. Las voces disparan gestos por tiempo, sin sincronización labial por fonemas.

## Validación antes de fusionar

- Abre la portada en Chrome Android, agrega un producto y selecciona domicilio. Verifica $5.500 de envío. Entra solo desde el botón 3D.
- En Móvil, recorre manualmente el andén y el salón. Mide FPS durante un minuto y luego tras cinco minutos. Objetivo de 50–60 FPS en el dispositivo real.
- Haz un pedido simulado, cambia de calidad y vuelve a Móvil. Graba un recorrido vertical y otro horizontal. Reproduce el archivo descargado y verifica duración de unos 18 s, movimiento continuo, voces completas y cierre. El renderizador de software de pruebas fue demasiado lento para validar cadencia y sincronía.
- Regresa a la carta y verifica cantidades, total, WhatsApp 321 561 1353, Maps y Waze con destino 5.8263041, -73.0455308. No envíes el pedido de prueba.
