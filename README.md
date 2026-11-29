# Triveni (landing)

Landing de Triveni (Club Kongzhi UNMSM). Sitio estático, sin build.

- Tres capítulos: I Presentación, II Los volúmenes, III El departamento.
- Dirección visual "Digital Luxury": el hero es una superficie de piedra clara y limpia (logo, lema en serif, "Descender"). Bajo ella hay un grabado procedural (paisaje con sol, montañas, pagoda y agua, distinto en cada carga) que nunca se ve entero: el puntero lo revela en relieve donde pasa y, de vez en cuando, caen gotas y trazos que lo descubren un poco (tope de revelado .8). Shader WebGL en `assets/hero.js`; colores del papel, la tinta y el surco en `--hp/--hk/--hg` de `palette.js`, que cambia en cada carga. Sin WebGL queda el papel liso; con movimiento reducido queda un cuadro fijo. La cabecera es oscura sobre el hero y sólida al salir de él.
- `assets/fx.js`: cursor propio (solo puntero fino, con etiquetas `data-cursor`), barra de progreso, textos `.scrub` cuyas palabras se encienden con el scroll, `[data-draw]` que traza líneas según el avance, y el reloj de Lima del pie.
- Idea central: experiencia de lujo asiática. Caracteres en serif japonesa autoalojada y recortada a 13 glifos (`assets/fonts/noto-serif-jp-sub.css`, licencia OFL): 亜細亜 y 中日韓 en el pie y 中・日・韓 en el hero, numerales 一二三 en los capítulos y 一〜五 en las capacidades, y un sello tipo hanko por volumen (典 Nalanda, 鍛 Forja, 魂 Alma). Líneas verticales tipo shoji detrás de cada sección, ondas donde confluyen los tres ríos y revelados más lentos. Si añades otro carácter, hay que volver a generar el subconjunto de la fuente.
- Alma tiene lámina propia (loto y círculos sobre jade, formato cuadrado), igual que Nalanda y Forja.
- Estructura: I Presentación (hero, enunciado, pila líquida), II Los volúmenes (tres escenas asimétricas con hover), III El departamento (capacidades, manifiesto, equipo y datos).
- Los capítulos se separan sin efecto de transición; el cambio de color entre ellos lo hace la mezcla de paletas.
- Los colores de acento (`--sun0..2`) y el vino cambian en cada carga, dentro de las familias definidas en `assets/palette.js`.
- Mezcla de paletas (`assets/blend.js`): cada sección declara `data-bg`, `data-fg`, `data-body`, `data-muted` (y opcional `data-at`, `data-span`). Cada frontera tiene su propio valor 0-1, nunca mayor que el de la anterior, y el color de la página es la suma: fondo, titulares y texto cambian juntos.
- Transiciones entre sitios (`assets/transiciones.js`, misma copia en Nalanda, Forja y Alma; `data-ink` fija el color de tinta de cada sitio): **humo** al entrar a un nivel más profundo (nace donde se hizo clic), **puerta** al volver o ir de lado (cuadrado oscuro que gira sobre las esquinas inferiores, con la marca de Triveni al centro). Los tiempos están en el objeto `CFG` del archivo. Los cuadernos entre sí conservan View Transitions.
- Pila líquida (`assets/goo.js`) en el capítulo I: los tres volúmenes forman un solo contorno que se redibuja en cada frame. Opciones en `#goo`: `data-corner` (round|square), `data-neck` (wide|pinched), `data-pull` (px para romper), `data-ease` (wobbly|calm), `data-axis` (auto|row|col). Al pasar el cursor los vecinos se apartan; al arrastrar se estira, se adelgaza y se corta; luego vuelve a crecer. Pasa a columna en pantallas angostas.
- Publicar: Settings > Pages > Deploy from branch > main / (root).
- Fuentes autoalojadas en assets/fonts.
