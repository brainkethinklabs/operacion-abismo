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
