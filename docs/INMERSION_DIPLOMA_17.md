# ABISMO 1.7 — lectura, agua y diploma

## Cambios

- La investigadora acompaña al título; el cuerpo ocupa todo el ancho de la tarjeta (15–18 px según altura y orientación). La acción principal y la bitácora quedan fuera de la tarjeta. Se conserva la máquina de escribir y se puede completar tocando el texto.
- Partículas con deriva irregular también en estaciones detenidas, luz ambiental oscilante y una deriva muy leve del encuadre. El reloj del video sigue detenido: estos efectos no avanzan la profundidad. Estelas difuminadas ligadas al casco y microburbujas más suaves; intensidad menor en profundidad. No representan una simulación física de cavitación.
- Ola original en WebM con alfa, 1,2 s, con un velo opaco durante el cambio para ocultar las discontinuidades. Alternativa WebP para Safari/sin VP9, 1,375 s. Un fallo de ambos medios conserva el velo y desbloquea la interfaz. Doble toque protegido; movimiento reducido omite la ola.
- Diploma blanco exportado a 2304×1536. Tipografía y nombre dibujados a resolución final, logo transparente aprobado, cuatro colaboradores en negro con alfa y bordes ilustrados: anfípodo, copépodo, pez caracol, holoturias, relieve y ambos submarinos. Ilustraciones evocativas, no láminas taxonómicas ni mediciones batimétricas.
- `diploma.js` separa la exportación. Los assets embebidos se cargan solo al llegar al final o descargar, evitando problemas de canvas local. Los originales y versiones anteriores se conservan.

## Recursos y referencias

Generación con herramienta integrada `image_gen`, según habilidad imagegen, sin CLI/API externa. Logos: `Arte/colaboradores-negro-v17.png` (RGBA, alfa 0–255), a partir de la imagen entregada por el usuario. Se inspeccionaron sobre el diploma blanco; el área de alfa útil se coloca sin el margen transparente exterior. Marco: `Arte/diploma-fosa-v17.webp`, compresión WebP calidad 90 del PNG generado. Bundle local: `Arte/diploma-v17.js`. Maestros PNG originales conservados en la carpeta de imágenes generadas de Codex.

Referencias biológicas consultadas: [WHOI: Dulcibella camanchaca](https://www.whoi.edu/press-room/news-release/dulcibella-camanchaca/), [descripción de Paraliparis selti](https://link.springer.com/article/10.1007/s12526-022-01294-0). La decoración no coloca vegetación fotosintética en el fondo hadal.

## Prompts de los assets

### Colaboradores — edición con fondo transparente

Edit the supplied image. Background extraction and monochrome conversion only. Preserve all FOUR collaborator logos exactly, with exact original typography, geometry, relative order and proportions: CONGRESO FUTURO; the dot logo with CRTIC; ACHIPEC and its small association lettering; EL MERCURIO innovación. Remove the black background AND all magenta/pink swooshes completely. Turn every originally white logo pixel into solid BLACK ink on actual transparent alpha. Keep antialiased edges. Horizontal strip, four separated logos, all fully visible with comfortable transparent outer padding. No new writing, no redesign, no shadows, no gray panels, no white backdrop. This is a black monochrome transparent PNG logo lockup for a white diploma.

### Marco — referencias de los dos submarinos del juego

Create landscape 3:2 diploma BORDER ART ONLY for ABISMO, a refined scientific exploration diploma about Chile's Atacama Trench. Pure white paper background. Very fine clean navy blue engraved line drawing, delicate scientific copperplate style, no metallic textures. Sparse elegant double-line rectangular border inset 3%. All illustration strictly confined to outer LEFT and RIGHT 17% margins and bottom corners, center 66% from top to bottom absolutely blank white for typeset text, logo and collaborators added later. Left top corner: anatomically plausible segmented amphipod with antennae and articulated legs, small copepod. Right top: small rounded-headed hadal snailfish with tapering soft tail, no anglerfish lure or huge teeth. Left lower margin: detailed fine OUTLINE ONLY of the long Fendouzhe submersible from reference image1 (geometry preserved, no lettering). Right lower margin: fine outline of compact rounded Limiting Factor submarine from reference2. Bottom left and right corner: thin bathymetric contour lines and trench slopes receding toward the blank center, a small sea cucumber at edge. No whales, no tropical coral, no kelp or rooted plants in hadal depths, no volcanic plumes, no mountains on land, no bubbles in the central blank area. No words, no typography, no medal, no logos, no labels, no people. Understated professional museum certificate border, lots of white space, sharp print-ready linework.

## Verificación

- `node --check diploma.js`, `node --check oceano.js`, sintaxis de scripts inline y `git diff --check`.
- `tests/experiencia_15.py`: seis tamaños; instrumento, puntuación, canastillo, memorice y exportación PNG. Pasó sin errores JS. Diploma y tarjeta inspeccionados visualmente.
- `tests/presentacion_17.py`: las 14 tarjetas en cinco tamaños, cuerpo completo visible, acción separada, instrumento sin superposición; partículas cambian durante el hold sin avanzar el video. Ola y fallback: cambio bajo opacidad completa, bloqueo de doble toque y desbloqueo final.
- Primer intento concurrente de recorrido: timeout al tocar Comenzar desafío. Prueba aislada del mismo botón respondió correctamente; el recorrido se repite aisladamente para distinguir un bloqueo real de una espera del entorno.

No se han probado teléfonos físicos ni Safari real. No se ha modificado ni compilado Unity.

Resultado: el recorrido aislado pasó con ambos vehículos (Fendouzhe normal, Limiting Factor con movimiento reducido), 7 estaciones, 14 descubrimientos, 21 desafíos, diploma y reinicio. Una comprobación intermitente de opacidad motivó vincular el cambio al final de la animación de cobertura en lugar de un temporizador independiente.

La ola final pasó tres repeticiones con WebM y tres con fallback WebP sobre un visor activo: callback único, opacidad 1 exacta al cambiar, limpieza del medio y controles desbloqueados.
