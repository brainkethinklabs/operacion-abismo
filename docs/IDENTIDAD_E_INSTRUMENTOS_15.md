# Identidad e instrumentos · 1.5.0

Actualización del 4 de diciembre de 2026, solicitada por el usuario sobre el juego web vigente. Los originales de Cinematic 0.4 y los assets anteriores se conservan. Las instrucciones actuales del usuario sustituyen la regla histórica de minijuegos sin penalización.

## Escena 2 recibida

Origen preservado: `Downloads/descenso_marino(1).mp4`, 720×1280, 24 fps, 14,08 s, 7.584.819 bytes con audio. Copia web H.264 CRF 25, faststart, sin pista de audio: 14,0417 s y 2.069.484 bytes (reducción aproximada del 73%).

Montaje: entrada 0–4 s; primer descenso 4–8 s; llegada 8–13,95 s. El último fotograma del tramo estable queda pausado para la estación de 200 m, conservando las partículas superpuestas. El reloj del video gobierna el avance del medidor durante estos descensos; una pausa de buffering también pausa el progreso. Un fallo o bloqueo de 7 s activa la imagen de respaldo para permitir continuar. La correspondencia entre segundos y metros es narrativa: el clip muestra una recreación visual, no una medición de profundidad. Los tramos posteriores siguen provisionales y no se generaron videos nuevos.

## Cambios

- Plancton: un distractor resta un punto, sin valores negativos; el resultado depende del puntaje final al terminar los 10 segundos. No se duplica un toque entre pointerdown y click.
- Canastilla: un objeto incorrecto resta una muestra y retira la última de la bandeja; cinco muestras netas completan la actividad. El dedo sigue actuando directamente sobre la canastilla.
- Memoria: doce tarjetas blancas con un submarino azul tenue al reverso, seis pares; mezcla Fisher–Yates. No se alteran el número de desafíos ni las preguntas.
- Botones en verde agua, menú reducido, logo de investigación azul mate y Fendouzhe nuevo. Los dos assets publicados en WebP suman aproximadamente 178 KB.
- Descenso con aceleración/frenado suave, ajuste de inclinación e inercia lateral; se conserva el movimiento reducido y la duración comprimida del viaje. El desplazamiento es ilustrativo, no una simulación de la velocidad de operación real del sumergible.

## Instrumento de inmersión

Lecturas simultáneas de profundidad (metros), zona oceánica y presión exterior **absoluta estimada** (bar y atm). El dial abarca 0–900 bar. No representa la presión interior de la cabina. No se muestran temperatura ni oxígeno inventados.

Modelo hidrostático educativo: `p = 101325 + 1025 × 9,80665 × h`, en Pa, con `h` en metros; `bar = p / 100000`; `atm = p / 101325`. Se asume densidad constante de 1025 kg/m³ y gravedad estándar. A 0 m: 1,01325 bar = 1 atm; a 8.000 m: aproximadamente 805 bar absolutos = 795 atm. Es un modelo simplificado: no incluye compresibilidad, perfiles de salinidad/temperatura ni variación local de gravedad. No equivale a datos oceanográficos medidos en la Fosa de Atacama.

Referencia divulgativa primaria: [NOAA, cómo cambia la presión con la profundidad](https://oceanservice.noaa.gov/facts/pressure.html). NOAA explica el aumento aproximado de una atmósfera por cada 10,06 m; el modelo usa su propia densidad constante declarada, por lo que no reproduce exactamente esa regla redondeada.

## Referencias reales del Fendouzhe

- [IDSSE / Chinese Academy of Sciences: HOV Fendouzhe](https://english.idsse.cas.cn/pf/uv/202412/t20241219_895465.html): fotografía oficial y dimensiones publicadas, 10,3 × 3,2 × 4,4 m. Referencia de forma, casco blanco/verde, cubierta naranja, puertos de observación y equipo frontal.
- [Xinhua / Gobierno de China, Wellington, marzo de 2025](https://english.www.gov.cn/news/202503/23/content_WS67df5bb9c6d0868f4e8f1129.html): detalle frontal de los visores y del equipamiento.

Las fotografías se guardaron como referencias locales fuera del repositorio publicado. La nave del juego es una recreación generada, no una fotografía ni un modelo técnico certificado. Se omitieron inscripciones y logos conforme a la solicitud del usuario.

Los PNG maestros, fotografías consultadas y capturas de QA están en la carpeta hermana `14_IDENTIDAD_15`. Assets de ejecución: `Arte/fendouzhe-real-v15.webp`, `Arte/abismo-investigacion-v15.webp`, `Arte/submarino-isotipo.svg`. Generación con la herramienta integrada de imágenes, sin CLI. Los prompts se conservan en `PROMPTS_ASSETS_15.md`.

## Reproducción de pruebas

Requiere Python, Pillow, Playwright y Chromium/Edge. `ABISMO_CHROMIUM` permite indicar un ejecutable; `ABISMO_URL` permite probar una publicación. Ejecutar desde la raíz del juego:

```powershell
python tests/experiencia_15.py
python tests/visor_movil.py
python tests/recorrido_15.py
```

`experiencia_15.py` configura estados de prueba para verificar límites de puntuación, recogida y memoria; `recorrido_15.py` avanza mediante los controles y consulta los datos para elegir respuestas/objetivos. No son pruebas con jugadores humanos. La simulación móvil de Edge no sustituye Safari/iOS o Android físicos. Unity no se modifica ni se compila en esta entrega.

El logo se presenta sin panel en la portada, en blanco sobre video, y en azul sobre el papel del diploma. La plantilla del diploma fue editada con generación de imágenes para retirar el logo anterior; el nuevo logo se compone con alpha. `diploma-v15.js` encapsula ambas imágenes y se carga solo al finalizar, evitando la restricción de canvas al abrir archivos locales. Los originales permanecen disponibles.

Pruebas ejecutadas: sintaxis JavaScript y `git diff --check`; puntuación con descuentos, mínimo cero y doble toque; arrastre de canastilla; seis pares y bloqueo de cartas; unidades y valores de presión; menú/instrumentos en 320×568, 360×640, 390×844, 430×932, 768×1024 y 844×390; visores, esquinas y gestos en esos tamaños; descarga PNG con logo transparente. Se detectó y corrigió la exportación local del diploma al incorporar imágenes desde archivos. Las capturas finales se guardaron en `14_IDENTIDAD_15/qa`.
