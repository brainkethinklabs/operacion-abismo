# Recorrido audiovisual · 1.6.0

4 de diciembre de 2026. Se integran los cuatro archivos entregados por el usuario, preservando los originales de Downloads: q1.mp4, Q2.mp4, q3.mp4 y Q4.mp4. No se generan nuevas escenas ni se cambia la progresión de 7 estaciones, 14 descubrimientos y 21 desafíos.

## Montaje

Los cuatro originales son verticales, 720×1280, 24 fps y contienen audio. La copia de ejecución `Arte/preview-videos/03-recorrido-200-8000-v16.mp4` contiene exclusivamente video H.264, 39,208333 s y 7.296.873 bytes, frente a 24.037.567 bytes de los originales (aproximadamente 70% menos). Se usa CRF 24, límite de 2,2 Mbps, GOP de 24 cuadros, y faststart. Las tres uniones tienen disolución de 8 cuadros (aproximadamente 0,333 s) con offsets 9,708334; 19,416668 y 29,125002 s. No hay transiciones de ola dentro del recorrido. La introducción a 200 m conserva su clip existente.

El video del descenso es único para evitar reinicios de archivo entre estaciones. El motor reproduce un intervalo y mantiene su fotograma final durante la lectura. El medidor sigue el reloj real del video, por lo que no avanza durante buffering. Los puntos de parada son anclas narrativas, no mediciones oceanográficas. Si el video falla o se atasca durante siete segundos, continúa con el fondo de respaldo; una pestaña oculta pausa el video sin consumir ese plazo. Al cambiar entre portada, entrada y recorrido se conserva un fotograma de la imagen anterior mientras carga la siguiente y se hace un fundido breve.

| Profundidad | Tiempo del nuevo recorrido |
|---|---:|
| 200 m | 0 s |
| 600 m | 4,7 s |
| 1.000 m | 9,45 s |
| 2.500 m | 14,3 s |
| 4.000 m | 19,16 s |
| 5.000 m | 21,3 s |
| 6.000 m | 23,2 s |
| 6.840 m | 26,1 s |
| 7.680 m | 28,86 s |
| 7.791 m | 31,25 s |
| 7.902 m | 33,8 s |
| 7.951 m | 36,3 s |
| 8.000 m | 39,08 s |

## Presentación y sonido

- Gradación progresiva de brillo/saturación del entorno y velo de agua profundo; los textos y controles mantienen su contraste. No se presenta esta corrección artística como atenuación óptica medida.
- Partículas de distribución irregular en canvas, hasta 68, con paralaje y velocidades distintas. Resolución limitada a 1,5× para contener coste en móvil; sin filtros de desenfoque de canvas. Se respeta movimiento reducido y se suspende el bucle al ocultar la página.
- Se reutiliza directamente el PNG transparente del logo científico aprobado. La investigadora aumenta de tamaño con reglas específicas para pantallas pequeñas y horizontales. Se eliminan ambos contadores sobre sus tarjetas; el registro interno de descubrimientos y la bitácora siguen intactos.
- Movimiento del casco suavizado, luz y estela discretas según profundidad. Ambiente con ruido filtrado menos áspero, motor con entrada y salida gradual, efectos de captura/acierto más suaves y señal diferenciada para errores. Todos los videos permanecen mudos. El sonido se habilita al primer gesto conforme al navegador.

## Corrección de visores

El selector anterior usaba `m.depth`, inexistente en los datos de minijuegos, por lo que nunca asignaba sus MP4. Ahora se selecciona por `DATA.stages[stage].depth`, usando los videos 11, 12 y 13 existentes. Se verifica reproducción real mediante avance de currentTime y fotogramas decodificados. La entrada al visor pausa el fondo principal y lo conserva; la salida restaura su posición. El video del visor se descarga del elemento al cerrar.

## Verificación

Comandos: `node --check` para módulos e inline scripts, `git diff --check`, `python tests/experiencia_15.py`, `python tests/visor_movil.py`, `python tests/medios_16.py`, `python tests/recorrido_15.py`.

Los tests de estados utilizan datos internos para alcanzar situaciones reproducibles; el recorrido opera los controles y consulta las respuestas/objetivos. `medios_16.py` verifica sincronía, holds que sobreviven a toques, seek de seis estaciones, reproducción de tres visores, regreso a la película, ausencia de video y señal de audio. El cambio de visibilidad se simula en la prueba del handler. No equivale a una prueba física de suspensión en iOS.

Capturas y contacto de montaje se guardan en la carpeta hermana `16_PULIDO_FINAL/qa`. La emulación de Edge no sustituye pruebas en Safari/iPhone o Android físicos. Unity no se modifica ni se compila.

Resultado local: las cuatro suites pasaron. Recorrido completo con Fendouzhe a 390×844 y Limiting Factor a 320×568 con movimiento reducido; 21 desafíos, 14 descubrimientos, diploma y reinicio. Los seis tamaños de layout y gestos pasaron. Los tres visores mostraron MP4 decodificados y avanzando; se verificó pausa y recuperación del video principal. La señal de audio tuvo un pico de 0,0608 en la muestra capturada, sin clipping en esa muestra (no es una medición de toda la sesión ni una revisión acústica en teléfono).
