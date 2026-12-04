# ABISMO 1.7.1

Cambios limitados a los cuatro ajustes solicitados:

- Portada: `src`, `autoplay`, `muted`, `playsinline` y precarga declarados desde el HTML inicial. El controlador no interrumpe esa primera carga. Sin controles nativos ni overlay de reproducción de WebKit; reintento al disponer de datos, al volver a la página y con el primer gesto si el navegador lo exige. Las estaciones conservan el modo de video detenido.
- Canastilla: intervalo de emisión baja de 0,66 a 0,42 s (aproximadamente 57 % más objetos por segundo), con una primera muestra al comenzar. Conserva tamaños/velocidades variados, distractores, meta de cinco y penalización de una muestra.
- Memorice: 15 segundos de juego, después del 3, 2, 1. Reloj visible, acento de color durante los últimos cinco segundos, rechazo de jugadas fuera de plazo y pantalla de reintento. El temporizador se pausa si la página queda oculta, como el del plancton. La victoria requiere los seis pares y solo incrementa una vez el progreso. No se añaden desafíos.
- Paradas: 30 % más partículas y balanceo lento de ±0,5 grados y unos pocos píxeles. El movimiento reducido conserva la nave sin animación. No se cambian los clips ni sus tiempos de profundidad.

## Pruebas

`tests/ajustes_171.py` pasó en Edge con viewport móvil 390×844. Captura el primer evento `playing` antes de que el test evalúe JavaScript, porque una evaluación CDP puede activar la página y falsear una comprobación posterior de `userActivation`. Se verificó autoplay real sin gesto, más objetos simultáneos, plazo real de 15 segundos excluyendo cuenta inicial, pausa por visibilidad simulada, derrota durante un par no coincidente, reintento limpio, victoria y regreso al video detenido.

Se ejecutaron comprobaciones de sintaxis en los módulos modificados y scripts inline, y `git diff --check`. No equivale a una prueba en teléfonos físicos. El autoplay sigue sujeto a las restricciones del dispositivo/navegador: [políticas de video de WebKit](https://webkit.org/blog/6784/) y [documentación de Apple](https://developer.apple.com/documentation/webkit/delivering-video-content-for-safari).

La suite medios_16.py también pasó: seis estaciones con sus fotogramas detenidos, reloj de descenso sincronizado, tres videos de visor decodificados y avanzando, regreso al fotograma correcto y recuperación ante video ausente.
