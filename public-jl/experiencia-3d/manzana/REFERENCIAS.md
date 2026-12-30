# Carrera 9 · Barrio Boyacá

La prueba se abre desde barrio-jl.html en el servidor estático. recorrido.js coordina el joystick, la cámara, las colisiones, la carga de recursos y los diálogos. Los ejes están en metros aproximados. El centro de la puerta está en (0, 0, 0). La avenida sigue el eje X y el salón se extiende hacia Z negativo. Antes de modificar medidas, probar el recorrido de frente y la vista desde ambos extremos del andén.

## Distribución del trabajo

- calle.js usa 2866 para los pisos en obra y Kike’s, 2861 para el costado y las casas, 2898 para vitrinas, 2899 para el pavimento y 3395 para el aviso, la entrada y las losas.
- detalles.js coloca el separador arbolado a partir de 2861  y la colisión del auto estacionado.
- salon.js usa 3398 para la nevera roja y la mesa, 3399 para el horno, las bebidas y el acero. Se conservan referencias anteriores en fotos para el mural, vistas lejanas y detalles.

## Recorrido continuo

La vía principal es Avenida Calle 4 y el cruce inmediato, Carrera 9. El enlace de Google Maps abre una panorámica en 5.8262877, -73.0452957. La panorámica sirve para orientación. No se distribuyen imágenes de Street View. El frente de JL procede de las fotos del propietario.

red.js contiene vías y polígonos derivados de © OpenStreetMap contributors bajo ODbL 1.0. Véanse https://www.openstreetmap.org/copyright y https://opendatacommons.org/licenses/odbl/1-0/. La base transformada se ofrece en el propio archivo público red.js. Extracción de https://api.openstreetmap.org/api/0.6/map?bbox=-73.0505,5.8215,-73.0400,5.8315 . Proyección plana local girada, desplazada para encajar JL. Se recortan las vías, se omiten pasos y accesos de servicio sin nombre, se estiman anchos con buffers y se ajusta el frente. El perímetro jugable mide 910 × 870 metros. No es una delimitación administrativa. El minimapa indica la dirección de JL en línea recta.

Versión 11. La escena dejó de usar comercios.webp y casas.webp. El archivo costados.webp contiene ocho celdas de 640 × 384 con márgenes. Por filas se usan 2865 y 2868, 2868 y 2864, 2900 y 2867, 2863 y 2869. Las celdas segunda y octava incluyen recortes adicionales de 2868 y 2898. Los recortes se proyectan sobre las superficies respectivas. Sin relleno generativo. Los volúmenes de contexto sin referencia se muestran neutros. Solo JL tiene salón visitable.

## Modelos de la versión 14
Los recursos originales se distribuyen como CC0 en tevy. Se incluyen los niveles de detalle indicados.

- protagonista.glb y mesero.glb proceden de https://tevy.dev/models/casual-walker (LOD 1 y 2). Ambos comparten personaje base. El mesero incorpora un clip servir que combina la mirada original y una trayectoria de bandeja propia. El gesto no procede de captura de servicio ni se atribuye a Mixamo.
- taxi_amarillo.glb procede de https://tevy.dev/models/yellow-taxi (LOD 1).
- camion_estacas.glb procede de https://tevy.dev/models/pickup-truck (LOD 1). El código agrega estacas a la caja de carga.
- auto.glb procede de https://tevy.dev/models/family-sedan (LOD 2).
- moto.glb procede de https://tevy.dev/models/sport-motorcycle (LOD 2). El conductor con casco es una pieza propia adicional.
- https://creativecommons.org/publicdomain/zero/1.0/
