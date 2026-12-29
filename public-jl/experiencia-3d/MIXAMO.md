# Animaciones sin Blender

Sube los recursos propios o autorizados en public-jl/static/modelos/ en la rama jl/realismo-2. Respeta las licencias de publicación de los archivos. El sitio estático permite que cualquiera descargue los archivos publicados.

Elige un personaje por rol y descarga la primera animación Idle de Mixamo como FBX Binary con piel (With Skin), texturas incorporadas. Renombra el archivo viajero.fbx o mesero.fbx. También se admite un GLB monolítico con clips nombrados y el esqueleto compatible. Se prueba primero el GLB, después FBX y por último el antiguo avatar_cliente.glb para el cliente.

Descarga las demás animaciones del mismo personaje como FBX Binary sin piel (Without Skin), 30 fps. Activa In Place para caminar. Usa estos nombres en minúsculas en la misma carpeta.

| Viajero | Mesero |
|---|---|
| viajero_idle.fbx | mesero_idle.fbx |
| viajero_caminar.fbx | mesero_caminar.fbx |
| viajero_saludar.fbx | mesero_saludar.fbx |
| viajero_sentarse.fbx | mesero_servir.fbx |
| viajero_comer.fbx | mesero_hablar.fbx |
| viajero_hablar.fbx | mesero_saludar.fbx |

Usa Talk y Eat sentados para el viajero. Para servir usa marcha con bandeja. La pista idle separada es opcional si ya está en el modelo. Los clips integrados con nombre tienen prioridad. Un rig diferente puede requerir adaptar los huesos. Límite de 16 MB por archivo, recomendado menos de 4 MB y texturas de 1024. Evita FBX con enlaces a carpetas de tu PC.

Sin modelos locales, se comparte la descarga temporal desde https://threejs.org/examples/models/gltf/Soldier.glb y se clona el esqueleto para cada actor. Es una demostración técnica con armadura. Idle y Walk vienen en el GLB. Los otros gestos se aproximan por código. Si falla la red se conserva el respaldo geométrico.

Prueba la portada normal y el botón, o entra directo solo en el sitio de prueba con /experiencia-3d/?prueba=2. Verifica marcha, saludo, asiento, entrega, audio, botón de volver y conservación del pedido antes de publicar en la tienda.
