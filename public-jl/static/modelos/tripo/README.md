# Modelos Tripo de Duitama

Rama `jl/realismo-2` de TITAN. Guarda aquí GLB autocontenidos con nombres simples (letras sin tildes, números, guiones y guion bajo). La publicación estática usa `public-jl/` como raíz. Evita incluir personas identificables o placas sin permiso.

1. Para probar la fachada, nombra el archivo `surtidora_jl_hero.glb`. Usa solo el frente del local, ancho objetivo 9,66 m. El salón, la terraza, las colisiones, los vecinos y los pisos superiores compartidos continúan en el mapa.
2. Abre [el editor](https://jl-realismo-2.onrender.com/experiencia-3d/barrio-jl.html?editor=1&vista=esquina&v=23) y pulsa **Tripo 3D**. Selecciona la entrada y pulsa **Probar archivo** para una vista previa local desde el teléfono. Si el GLB ya está en el servidor, basta con marcar **Activo**. Para un archivo nuevo ya subido, **+ GLB** registra su nombre. El servidor estático no enumera carpetas.
3. Usa **Tocar suelo** y toca la parte visible del andén, ajusta X, Y, Z, giro en grados y escala. **Al piso** usa la altura de calle o andén. El pivote se centra al pie de la caja envolvente. El botón Guardar JSON del otro editor corresponde a fotos.
4. **Exportar JSON** descarga el catálogo entero. Súbelo a `public-jl/static/datos/modelos_tripo.json` junto con los GLB activos en esta carpeta. La vista previa no escribe en GitHub. Para restaurar el original, desactiva la entrada y vuelve a exportar.

## Referencias del catálogo

- `posicion` = [X,Y,Z] en metros de la escena, Y hacia arriba. Para GPS, omite posicion y usa `lat`, `lon` WGS84 y opcionalmente `y`. Se respeta el eje y desplazamiento del mapa. Si hay ambas formas gana posicion.
- `reemplaza` = false para mobiliario. Usa "auto" para un edificio con el centro dentro de su huella, o su ID OSM exacto si el centro cae sobre el andén. "JL" sustituye específicamente el frente del asadero. El mapa mantiene las colisiones anteriores.
- `tipo` = "vehiculo" con `ancla` "buseta" o "moto" sustituye la carrocería del vehículo existente. Posición y giro son relativos a su eje de marcha +X. Usa solo una entrada activa por ancla. Para moto, exporta sin piloto ni cajón. Se mantienen el control, la ruta y las sombras existentes. No se animan por separado las ruedas integradas en una única malla de Tripo. Sin ancla el vehículo queda estacionado.
- Para móviles exporta con pocos materiales, texturas de 1024 px, geometría reducida y compresión Draco o Meshopt. El límite de textura de la escena no reduce la descarga ni los triángulos. Usa mipmaps si comprimes texturas KTX2. Prueba con `&medir=1` durante 30 segundos en Android.
