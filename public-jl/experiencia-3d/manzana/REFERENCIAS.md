# Carrera 9 · Barrio Boyacá

La prueba se abre desde barrio-jl.html en el servidor estático. recorrido.js coordina el joystick, la cámara, las colisiones, la carga de recursos y los diálogos. Los ejes están en metros aproximados. El centro de la puerta está en (0, 0, 0). La avenida sigue el eje X y el salón se extiende hacia Z negativo. Antes de modificar medidas, probar el recorrido de frente y la vista desde ambos extremos del andén.

## Distribución del trabajo

- calle.js usa 2866 para los pisos en obra y Kike’s, 2861 para el costado y las casas, 2898 para vitrinas, 2899 para el pavimento y 3395 para el aviso, la entrada y las losas.
- detalles.js coloca el separador arbolado a partir de 2861 y un carro estacionado con perfil lateral de 2898. El techo, frente y reverso del vehículo son aproximaciones.
- salon.js usa 3398 para la nevera roja y la mesa, 3399 para el horno, las bebidas y el acero. Se conservan referencias anteriores en fotos para el mural, vistas lejanas y detalles.
- peatones.js controla la mezcla de reposo y marcha. El modelo ana.glb deriva de [HVGirl de Babylon.js Assets](https://assets.babylonjs.com/meshes/HVGirl.glb), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Se soldaron vértices, se suavizó y subdividió la malla en Blender 4.3.2, se adaptó el vestuario y se conservaron Idle y Walking. El código ajusta escala, cabeza y materiales.

## Alcance

Las texturas fueron rectificadas por perspectiva con ImageMagick. La ubicación de los planos y volúmenes se estimó visualmente. Los reflejos de las vitrinas y los fondos están fijos. El sector caminable mide aproximadamente 32,5 m a lo largo de la vía. Las versiones anteriores usan archivos independientes.
