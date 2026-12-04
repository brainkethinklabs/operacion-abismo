# ABISMO 1.7.2 — portada, identidad y ajustes finales

## Video de portada

Se mantiene el MP4 original `Arte/preview-videos/01-menu-pacifico.mp4`, sin reexportarlo ni sustituirlo por una imagen animada. El mismo elemento video reproduce y decodifica la película. Una superficie canvas opaca, colocada por encima del reproductor nativo únicamente en el menú, dibuja sus fotogramas y evita incorporar los controles superpuestos de Safari a la composición. Conserva el poster existente mientras carga el primer fotograma. Al salir del menú se detiene este dibujo y se usa el controlador normal del descenso.

Se mantienen autoplay silencioso, playsinline, ausencia de controles y recuperación por visibilidad. También se reintenta desde `touchend` y `click`, además de `pointerdown`. Si el dispositivo rechaza la reproducción automática, no se inventa movimiento ni se sustituye el video: se conserva el MP4 y se reintenta al primer gesto. La política de autoplay del dispositivo no puede garantizarse desde la página. Referencia: [WebKit, políticas de video inline y reproducción](https://webkit.org/blog/6784/new-video-policies-for-ios/).

## Iconos y ajustes

- Nuevo isotipo vectorial basado en el submarino del sistema visual y la curva de fosa del logo actual, en azul y menta. Exportaciones: favicon 32 px, Apple touch 180 px, app 192 y 512 px. Rutas nuevas `abismo-*-v172` y manifiesto versionado para evitar reutilizar el icono antiguo de la A. Los originales se conservan.
- Partículas en paradas: de 1,3 a 2 veces la cantidad base, con deriva y opacidad ligeramente mayores. La cantidad durante el descenso se conserva; máximo 136 partículas en canvas.
- Memorice: `MEMORY_LIMIT=20`, usado en instrucciones, reloj y validación de la última jugada. Los 20 segundos comienzan al terminar la cuenta 3, 2, 1; conserva pausa al ocultarse la página, reintento y seis pares.

## Pruebas reales

- `tests/ajustes_171.py` actualizado: autoplay sin gesto en Edge, canastilla, plazo real de 20 segundos, derrota con un par pendiente, limpieza de temporizadores, reintento, victoria y salida. Pasó.
- `tests/video_portada_172.py`: MP4 original decodificado, fotogramas distintos en la superficie, ausencia de sustituto animado, iconos versionados, bloqueo simulado de play() y recuperación al tocar, hold de estación y regreso al menú. Pasó en Edge y en WebKit 27.2 de Playwright sobre Windows con viewport táctil de 390×844. Las capturas de ambos se inspeccionaron.
- Para WebKit se sirvió por HTTP local: el primer intento con file:// agotó la espera de carga. La captura requería desactivar solo la espera de fuentes del arnés con `PW_TEST_SCREENSHOT_NO_FONTS_READY=1`; la reproducción y las comprobaciones del juego no se omiten. El servidor de prueba registró conexiones canceladas al abandonar videos, sin errores JS en la página.
- `node --check` en módulos modificados y scripts inline; `git diff --check`.

WebKit de escritorio no equivale a Safari en un iPhone físico. Queda la comprobación del usuario en su dispositivo y sus ajustes de reproducción. No se modificó Unity ni se alteraron las siete estaciones, catorce descubrimientos o veintiún desafíos.
