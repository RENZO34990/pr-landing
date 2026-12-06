# Triveni (landing)

Landing de Triveni (Club Kongzhi UNMSM). Sitio estático, sin build.

- Tres capítulos: I Presentación, II Los volúmenes, III El departamento.
- Dirección visual: el hero es una superficie de piedra clara con tinte rosado donde TRIVENI, el lema y los tres caracteres (亚 chino, 아 coreano, 亜 japonés) bajan en cadena. Bajo la piedra hay cinco grabados procedurales (`assets/engravings.js`: Asia, China, Japón, Corea y los tres ríos; empieza siempre por Asia y se funden de uno a otro). El cursor los revela en relieve y de vez en cuando aparecen trazos; nunca se ven completos (`assets/hero.js`, WebGL). Colores de piedra, tinta y surco en `--hp/--hk/--hg` (`palette.js`, cambian en cada carga). El menú (flor de sakura) reúne Nalanda, Forja, Alma, El Club e Instagram. Escena 2 fija con scroll (GSAP): "Tres ríos…" entra por la izquierda, "En la India…", y "Tres maneras de leer Asia" se abre desde el centro con luz rosa. Con movimiento reducido todo queda estático.
- `assets/fx.js`: cursor propio (solo puntero fino, con etiquetas `data-cursor`), barra de progreso, textos `.scrub` cuyas palabras se encienden con el scroll, `[data-draw]` que traza líneas según el avance, y el reloj de Lima del pie.
- Idea central: experiencia de lujo asiática. Caracteres en serif japonesa autoalojada y recortada a 13 glifos (`assets/fonts/noto-serif-jp-sub.css`, licencia OFL): 亜細亜 y 中日韓 en el pie y 中・日・韓 en el hero, numerales 一二三 en los capítulos y 一〜五 en las capacidades, y un sello tipo hanko por volumen (典 Nalanda, 鍛 Forja, 魂 Alma). Líneas verticales tipo shoji detrás de cada sección, ondas donde confluyen los tres ríos y revelados más lentos. Si añades otro carácter, hay que volver a generar el subconjunto de la fuente.
- Alma tiene lámina propia (loto y círculos sobre jade, formato cuadrado), igual que Nalanda y Forja.
- Estructura: I Presentación (hero, enunciado, pila líquida), II Los volúmenes (tres escenas asimétricas con hover), III El departamento (capacidades, manifiesto, equipo y datos).
- Los capítulos se separan sin efecto de transición; el cambio de color entre ellos lo hace la mezcla de paletas.
- Los colores de acento (`--sun0..2`) y el vino cambian en cada carga, dentro de las familias definidas en `assets/palette.js`.
- Mezcla de paletas (`assets/blend.js`): cada sección declara `data-bg`, `data-fg`, `data-body`, `data-muted` (y opcional `data-at`, `data-span`). Cada frontera tiene su propio valor 0-1, nunca mayor que el de la anterior, y el color de la página es la suma: fondo, titulares y texto cambian juntos.
- Transiciones entre sitios (`assets/transiciones.js`, misma copia en Nalanda, Forja y Alma; `data-ink` fija el color de tinta de cada sitio): **humo** al entrar a un nivel más profundo (nace donde se hizo clic), **puerta** al volver o ir de lado (cuadrado oscuro que gira sobre las esquinas inferiores, con la marca de Triveni al centro). Los tiempos están en el objeto `CFG` del archivo. Los cuadernos entre sí conservan View Transitions.
- Publicar: Settings > Pages > Deploy from branch > main / (root).
- Fuentes autoalojadas en assets/fonts.
