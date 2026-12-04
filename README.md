# ABISMO

Una expedición científica interactiva a 8.000 metros bajo Chile. Elige un sumergible, acompaña a la Dra. Valentina y explora siete estaciones. El viaje incluye 14 descubrimientos, 18 preguntas, tres minijuegos y un diploma descargable.

[Jugar en el celular](https://brainkethinklabs.github.io/operacion-abismo/)

<img src="abismo-qr.png" width="180" height="180" alt="Código QR para abrir el juego">

## Probar una actualización

GitHub Pages sirve la raíz de la rama `main`. Cada vez que se sube un commit a esa rama, GitHub publica la actualización en la misma dirección. Cuando el despliegue termine, vuelve a abrir el enlace o recarga la portada. La línea bajo «Iniciar expedición» muestra la versión.

Para probar en local, abre `index.html` o ejecuta `python -m http.server 8000` en la carpeta del proyecto y abre `http://localhost:8000`.

## Imagen y sonido

La versión 1.1.1 incorpora recreaciones visuales de la superficie del Pacífico y el talud, así como un ambiente de cabina sintetizado que cambia con la profundidad. El primer toque habilita el sonido. Las señales de captura, muestreo y análisis acompañan los controles táctiles. Los fondos de los visores conservan la iluminación y las partículas animadas mientras se preparan los videos de Seedance.

## Versión 1.2.0

La escotilla conserva la curva de sus esquinas al cambiar de tamaño. El juego bloquea el desplazamiento y el zoom táctil de la página. Los controles del canastillo y del laboratorio reciben sus propios gestos.

El plancton responde al primer contacto y registra rachas. La nieve marina sigue una corriente lateral y la bandeja muestra cada resto recogido. En el laboratorio puedes deslizar entre muestras, tocar para ampliar un detalle y analizarlo. Las transiciones de descenso se ajustan a la distancia y preparan el siguiente fondo durante el viaje.

Las cuatro poses de la investigadora están disponibles en [PNG transparente](Retratos/). El juego carga las copias comprimidas desde la carpeta de arte.

## Previsualización de videos por escena · v1.3.1

La prueba usa los seis clips optimizados en `Arte/preview-videos/`. La portada repite el Pacífico; el tramo de 7.680–7.902 m usa la escena 09 y el tramo desde 7.902 m usa la escena 10. Los tres minijuegos muestran en el visor sus fondos de plancton, nieve marina y laboratorio hadal.

Los MP4 publicados no contienen pista de audio. Los videos se asignan bajo demanda con `preload="none"`; al abandonar una escena, se pausa y se suelta el origen. La portada intenta autoplay y vuelve a intentarlo al primer toque o al regresar a la pestaña. El JPG correspondiente sirve de poster/fallback. Las escenas 02–08 conservan el arte actual hasta recibir sus videos.

Para revisar la publicación: abrir la página en el celular, pulsar **Iniciar expedición**, avanzar hasta 7.680 m para la escena 09, y abrir los visores de 200 m, 1.000 m y 7.902 m. La portada permite comprobar el clip 01. Los videos van mudos para permitir autoplay móvil; el audio de la experiencia sigue separado y los controles del juego quedan por encima del fondo.

## Pulido del recorrido y minijuegos · v1.4.0

La entrada ahora pasa a un fondo oceánico limpio: elimina la foto del barco y la caída duplicada del submarino. La ola queda para entrar y salir de los visores y el cierre. La inmersión suma tres capas ligeras de partículas con velocidades distintas.

El plancton dura 10 segundos y pide cinco capturas válidas; incluye plástico, detrito, roca y burbujas como distractores. La canastilla se mueve directamente con el dedo y debe recoger cinco partículas orgánicas de tamaños y velocidades variadas. El laboratorio hadal reemplaza el escaneo por memoria: 12 láminas para encontrar seis pares.

## Identidad e instrumentos · v1.5.0

Los objetos incorrectos descuentan un punto en plancton y una muestra en la canastilla, con mínimo cero. El memorice usa tarjetas blancas con un submarino azul tenue al reverso. El menú incorpora un logo mate de investigación y una recreación del Fendouzhe basada en fotografías reales; botones en verde agua y descenso con aceleración y frenado más suaves.

La consola combina profundidad, zona oceánica y un manómetro de presión exterior estimada: aproximadamente 805 bar a 8.000 m con el modelo de densidad constante. No es telemetría real ni presión de cabina. [Fuentes, supuestos y pruebas reproducibles](docs/IDENTIDAD_E_INSTRUMENTOS_15.md).

La escena 2 incorpora el video entregado de descenso: 2,07 MB, sin audio, con entrada al agua y dos tramos sincronizados con el medidor. El final estable se sostiene en la estación de 200 m. Los siguientes fondos de profundidad siguen provisionales hasta recibir el resto de la secuencia.

## Recorrido audiovisual completo · v1.6.0

Los cuatro videos entregados forman ahora un descenso continuo de 200 a 8.000 m, con tres empalmes breves y pausas sincronizadas con los descubrimientos y estaciones. La copia móvil pesa 7,3 MB y no contiene audio. Se corrigió la asignación de videos de los tres visores: ahora reproducen sus fondos mientras el recorrido principal permanece detenido.

La profundidad oscurece gradualmente el ambiente; las partículas tienen posiciones irregulares y paralaje. Se suavizaron el movimiento del casco, el motor y los efectos de interacción. La investigadora aparece más grande, el logo usa el PNG transparente aprobado y desaparecen los contadores de descubrimientos de las tarjetas. [Mapa de montaje, detalles y verificación](docs/RECORRIDO_AUDIOVISUAL_16.md).
## Versión 1.7.0 — inmersión y diploma

Tarjetas de lectura a ancho completo con la acción separada; agua y partículas activas durante las paradas; estelas y burbujas suavizadas. La ola oculta el cambio bajo un velo de agua, manteniendo WebM y fallback WebP. Diploma blanco con colaboradores negros transparentes, fauna hadal y submarinos delineados. Detalles, prompts y pruebas en `docs/INMERSION_DIPLOMA_17.md`.
