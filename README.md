# Clínica Dra. Janet · sitio web con asistente virtual (React)

## Cómo abrirlo
- **Con avatar 3D (recomendado):** Windows -> doble clic en `iniciar.bat` (necesita Python). Mac/Linux -> `iniciar.command`.
  Deje esa ventana abierta mientras lo usa. Necesita Chrome o Edge de escritorio.
- **Sin servidor:** doble clic en `index.html`. Funciona igual pero con el avatar ilustrado (el 3D no puede cargar así).

## Diseño (React + paleta)
- Colores: variables al inicio de `css/styles.css` (azul marino, azul médico, azul suave, blanco, gris claro, gris oscuro).
- Animaciones, transparencias y desvanecidos: también en `css/styles.css` (se desactivan solas si el equipo pide menos movimiento).
- El código React está en `src/` (`main.jsx`, `inicio.jsx`, `vistas.jsx`, `ui.jsx`) y ya viene compilado en `js/app.bundle.js`.
  Solo si cambia algo dentro de `src/`: instale Node.js, ejecute `npm install` y luego `npm run build`.
- Textos de la página: `js/contenido.js`.

## Asistente (`js/config.js`)
- `CONFIG_ASISTENTE.respuestas = false` -> el asistente todavía NO responde (avisa que está en entrenamiento). Es lo que se usa por ahora.
- `true` -> usa reglas de palabras clave de `js/asistente.js` (no es un modelo entrenado).
- Avatar, uniforme, zoom de cámara y voz: también en `js/config.js`. Sin clave usa la voz femenina en español del navegador.

## Imágenes
Todo el sitio usa `.jpg`. Los nombres están definidos en `img/LEEME.txt`: reemplace el archivo con el mismo nombre y listo.

## Preparación de datos (`entrenamiento/`)
Necesita Node.js. Se ejecutan en orden, con doble clic (cada uno lee lo que dejó el anterior):
`procesar.bat` -> `normalizar.bat` -> `3_tokenizar.bat` -> `stopwords.bat` -> `vocabulario.bat`
Parten de `entrenamiento/datos/dataset.csv` y van generando en `datos/`: `dataset_normalizado.csv`, `dataset_tokens.json`, `dataset_limpio.json` y `vocabulario.json`.
Todavía no hay nada de entrenamiento del modelo.


## Novedades v11
- **Avatar animado 3D** (asistente dental estilo caricatura, creado con código: `src/toon/toon.js`). Funciona incluso abriendo `index.html` con doble clic. Para volver al modelo realista: `estilo: 'realista'` en `js/config.js` (requiere `iniciar.bat`). Color del uniforme: `uniforme` en `js/config.js`.
- Cambio de pantalla con deslizamiento, píldora deslizante en el menú, desvanecido progresivo al hacer scroll, burbujas de fondo, luz que sigue al cursor y brillo en tarjetas (`src/efectos.jsx`, `css/styles.css`). Con "reducir movimiento" del sistema todo se desactiva.
- Recompilar tras editar `src/`: `npm run build`.

## v13 · Personaje desde tu archivo .glb
- `avatars/asistente.glb` (VRoid) se carga y anima con `src/toon/vrm.js`: boca A-I-U-E-O sincronizada con la voz, parpadeo, expresiones y mirada. Necesita abrir con `iniciar.bat`.
- Si el .glb no carga (o abres con doble clic), se usa el personaje creado con código. Para forzar ese: `modelo: ''` en `js/config.js`.
- Para cambiar de personaje: reemplaza `avatars/asistente.glb` (mismo nombre) por otro .glb/.vrm de VRoid.

## v21 · Saludo con la mano y desvanecido global
- Al entrar, el avatar (GLB) saluda con la mano abierta; la cámara se aleja un momento para que se vea y vuelve. Ajustes en `CONFIG_AVATAR`: `opc.saludoZoom`, `saludoPan`, `saludoY`, `saludoA`, `saludoAy`, `saludoMano`.
- Toda la página se desvanece al subir/bajar (velos `.vela` arriba y abajo, ligados al scroll) además del desvanecido por bloque.

## v20 · Portada
- La foto del centro se quitó: ahora `assets/img/hero.jpg` cubre todo el recuadro de la portada (semitransparente, con zoom lento). El `hero.jpg` incluido es un fondo de ejemplo; reemplázalo por tu foto (mejor horizontal, ~1920×700).
- Letra de títulos: `--fuente-titulo` en `css/styles.css` (Playfair Display, se carga desde Google Fonts; sin internet usa Georgia). Se aplica al título de la portada y al nombre de la clínica.

## v28 · Entrenamiento: separar dataset y vocabulario nuevo
- `entrenamiento/separar_dataset.bat` + `js/separar_dataset.js` (del manual): divide `dataset_limpio.json` por dominio en 80 % entrenamiento / 20 % prueba (160 / 40).
- `js/vocabulario.js` (versión del manual) ahora construye el vocabulario solo con `entrenamiento/dataset_entrenamiento.json`; `vocabulario.bat` pasa a ser el Paso 06.
- Orden: procesar → normalizar → tokenizar → stopwords → separar_dataset → vocabulario.
- `entrenamiento/vectorizar.bat` + `js/vectorizar.js` (Paso 07): vectoriza entrenamiento **y prueba** con el vocabulario de entrenamiento (Bag of Words binario + One-Hot), valida datos, informa formas/conteos/palabras fuera de vocabulario y guarda `datos/vectores_entrenamiento.json` y `datos/vectores_prueba.json`. Mantiene los exports `X, y, vocabulario, dominios` para `entrenar.js` y añade `XPrueba, yPrueba`.

## v30 · Entrenamiento con TensorFlow.js
- `entrenamiento/js/entrenar.js` (Paso 08, 1 capa oculta de 32) y `entrenar_mejorado.js` (Paso 09, capas 32 y 16), tal cual los del manual, con sus `.bat`.
- `instalar_tensorflow.bat` (o `npm install` en `entrenamiento/`) instala `@tensorflow/tfjs` según `entrenamiento/package.json`.

## v31 · Modelo entrenado en la página
- `entrenar.js` / `entrenar_mejorado.js` ahora, al terminar, evalúan con la prueba y guardan `entrenamiento/modelo/` (`modelo.json`, `pesos.bin`, `vocabulario.json`, `dominios.json`) mediante `js/guardar_modelo.js`.
- `entrenamiento/copiar_a_pagina.bat` copia `modelo/` y `tf.min.js` a la raíz de la página (`modelo/`, `vendor/tfjs/`).
- `js/clasificador.js` (cargado en `index.html`) aplica el mismo preprocesamiento (normalizar, tokenizar, stopwords), vectoriza y llama a la red. El chat dice de qué tema parece la pregunta; si no hay modelo, muestra el aviso de siempre. `CONFIG_ASISTENTE.clasificar:false` lo desactiva. Requiere servidor local (`iniciar.bat`).

## v32 · Dataset ampliado y respuestas normales
- `entrenamiento/datos/dataset_ampliado.csv`: 2000 preguntas (500 por dominio, incluye «casos») con frases cortas, largas, informales y con saludos. Para usarlo: reemplaza `datos/dataset.csv` por este archivo (guarda antes el original) y repite los pasos 1 a 9 + `copiar_a_pagina.bat`.
- El asistente ya contesta normalmente (`CONFIG_ASISTENTE.respuestas: true`): la red neuronal detecta el tema y `js/asistente.js` elige la respuesta; sin modelo usa palabras clave, y si no entiende igual orienta al usuario. Se quitó el mensaje «parece ser sobre…».
