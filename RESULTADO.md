# RESULTADO.md — App de Matemática para la Expotecnia

> Documento para el equipo: qué se hizo, cómo funciona, qué se puede tocar y qué no.

## Cómo poner en marcha la app (para la feria)

1. **Tener Node.js instalado** (es gratuito, https://nodejs.org).
2. Abrir una terminal **dentro de la carpeta del proyecto** y escribir:
   ```
   npm install
   npm start
   ```
3. Abrir el navegador en: `http://localhost:3000`

`npm install` se hace **una sola vez** (descarga las librerías). `npm start` es el que levanta el servidor; hay que ejecutarlo cada vez que quieras mostrar la app.

**Para probar la moderación:** creá una cuenta, cerrá el servidor (Ctrl+C), y en la terminal escribí:
```
node super.js TU_USUARIO
```
Luego `npm start` de nuevo. Ese usuario ya es SuperModerador y ve el panel de moderación.

---

## Qué es cada archivo

### La estructura (el "mapa" del proyecto)
```
proyecto/
│
├── server.js          ← EL CEREBRO (arranca todo, API)
├── super.js           ← herramienta para crear SuperModeradores
├── package.json       ← lista de librerías (no se toca casi nunca)
│
├── src/               ← el servidor (lógica en Node.js)
│   ├── db.js          ← "base de datos" (archivo JSON)
│   ├── preguntas.js   ← banco de ejercicios
│   ├── lecciones.js   ← contenido de las lecciones
│   ├── elo.js         ← cálculo del ranking
│   ├── trofeos.js     ← logros por estrellas
│   └── socket.js      ← PvP en tiempo real
│
├── public/            ← el "diseño" (lo que ve el navegador)
│   ├── index.html     ← pantalla de login/registro
│   ├── app.html       ← página de inicio
│   ├── lecciones.html ← ver teoría
│   ├── ejercicios.html← práctica individual (estrellas)
│   ├── pvp.html       ← duelo 1 vs 1
│   ├── perfil.html    ← tus datos, trofeos, historial
│   ├── moderacion.html← bandeja de reclamos (solo moderadores)
│   ├── css/terminal.css ← el estilo "terminal" (colores, fuente)
│   └── js/util.js     ← herramientas que usan todas las páginas
│
└── data/              ← se crea sola: guarda usuarios (db.json)
```

---

## Qué podés tocar sin miedo (y cómo)

### 1. Agregar ejercicios → `src/preguntas.js`
Cada ejercicio es una línea como esta:
```js
{ enunciado: "2 + 2 = ?", opciones: ["3","4","5"], respuesta: 1, procedimiento: "2+2=4", tema: "basica", dificultad: "facil" },
```
Copiá una línea, cambiale el texto. La `respuesta` es la **posición** de la opción correcta (empieza en 0: la primera opción es 0, la segunda 1...). Ojo: todos los ejercicios deben tener **4 opciones** para el PvP.

### 2. Agregar lecciones → `src/lecciones.js`
Cada lección es un bloque `{ id, titulo, tema, resumen, contenido }`. El `contenido` es HTML normal. Copiá un bloque entero, cambiale el `id` (que no se repita) y el texto. Podés poner imágenes (`<img>`) o videos de YouTube.

### 3. Cambiar los colores / la estética → `public/css/terminal.css`
Al principio del archivo hay variables como `--verde`, `--fondo`, `--acento`. Cambiar `--verde: #33ff66;` por otro color cambia TODO el tema. La fuente es JetBrains Mono (se importa de Google Fonts; si no hay internet usa Consolas).

### 4. Textos y mensajes → los archivos `.html` de `public/`
Todo lo que se ve (títulos, botones, explicaciones) está escrito en los HTML, en texto plano fácil de leer.

### 5. Cuántas preguntas por duelo, tiempos → `src/socket.js` (arriba del archivo)
```
CANTIDAD_PREGUNTAS = 5      (preguntas por partida PvP)
TIEMPO_LIMITE_PREGUNTA = 30000  (30 seg por pregunta)
TIEMPO_MINIMO_PREGUNTA = 3000   (no se puede responder antes de 3 seg = antitrampa)
```

### 6. Cuántas estrellas se ganan → `src/preguntas.js` (función `estrellasPorDificultad`)
Fácil = 1★, Media = 2★, Difícil = 3★. Ahí mismo se puede cambiar.

### 7. Trofeos → `src/trofeos.js`
Cada trofeo es una línea con el nombre y la cantidad de estrellas necesarias.

### 8. SuperModerador → `super.js`
Leé la explicación en "Cómo poner en marcha".

---

## Qué NO tocar (o tocar con mucho cuidado)

- **`src/db.js`** — Maneja la base de datos. Si se rompe, se pierde todo. **Solo** hay que tocar las constantes marcadas al inicio (`ESTRELLAS_INICIALES`, `ELO_INICIAL`). No tocar `cargar()`, `guardar()` ni `base`.
- **`src/socket.js`** — La lógica del PvP es delicada (tiempos, emparejamiento, abandono). Se pueden cambiar **solo los números de configuración de arriba**. No tocar las funciones de abajo.
- **`server.js`** — Es el cerebro. Podés cambiar el `PUERTO` (3000) si otro programa lo usa, nada más.
- **`node_modules/`** — Es lo que descargó `npm install`. **No se toca nunca**. (Si borrás el proyecto, no lo borres a mano... bueno, se puede, pero después hay que volver a `npm install`.)
- **`data/db.json`** — Se genera solo. Se puede abrir para *ver* los usuarios, pero si lo editás a mano, asegurate de mantener el formato JSON válido. Para borrar todos los datos de prueba, simplemente borrá este archivo.

---

## Cómo está pensado el sistema (resumen simple)

| Pieza | Idea |
|---|---|
| **Estrellas** | Premio de los ejercicios. Más dificultad = más estrellas. Desbloquean trofeos. |
| **ELO** | Ranking del PvP (como chess.com). Ganas → sube, perdés → baja. |
| **Reclamos** | Si un jugador cree que una respuesta estaba mal, manda un reclamo que llega a la bandeja del moderador. El moderador aprueba/rechaza con justificación. |
| **Roles** | Casual (todos), Moderador (bandeja + suspender), SuperModerador (además asigna roles). |

---

## Limitaciones conocidas (a propósito, para que no sorprendan)

1. **La verificación de ejercicios la hace el navegador.** En esta versión el navegador avisa al servidor si acertaste (para que sea fácil de entender). En una versión futura el servidor debería verificar el ejercicio él mismo.
2. **La "IA" que analiza procedimientos NO está implementada.** Está en el plan, pero requiere servicios con costo. Por ahora el camino es: ejercicios de opción múltiple + reclamo al moderador.
3. **Los datos se guardan en un archivo JSON**, no en una base de datos de verdad. Sirve perfecto para la expotecnia; si el proyecto creciera mucho, habría que migrar.
4. **El PvP necesita que ambos jugadores estén conectados al mismo servidor.** Para la feria (una sola PC/red) está perfecto.

---

## Bugs que se encontraron y se arreglaron (para que el equipo aprenda)

1. **La carpeta `data/` no existía** y el servidor fallaba al guardar. Se arregló para que `db.js` cree la carpeta sola.
2. **`db.base` quedaba apuntando a un objeto viejo** cuando se recargaba el archivo de datos: las peticiones que escribían funcionaban pero las que leían daban vacío. Se arregló en `cargar()` para que modifique el objeto original en vez de reemplazarlo.
3. **`io is not defined`** en el PvP: `crearPartida` usaba una variable que estaba fuera de su alcance. Se arregló guardando `io` en `ioGlobal`.

Lección para el equipo: **cuando algo "no da resultado", el error casi siempre está en el código y hay que leer el mensaje de error del servidor** (la consola donde corre `npm start` muestra los errores en rojo). Repetir la prueba sin mirar el error es perder tiempo.
