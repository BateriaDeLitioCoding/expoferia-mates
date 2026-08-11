// ============================================================
// lecciones.js  --  Contenido de las lecciones (teoria)
// ============================================================
// Cada leccion es un objeto:
//   {
//     id:      "nombre-unico",
//     titulo:  "Titulo visible",
//     tema:    "basica" (para agrupar),
//     resumen: "Una linea que se ve en el listado",
//     contenido: "HTML que se muestra cuando abres la leccion"
//   }
//
// El contenido es HTML normal. Puedes agregar texto, <ul> para
// listas, <table>, imagenes <img> e incluso <iframe> de YouTube
// si quieres un video. Todo lo que pongas se muestra tal cual.
//
// --------------------------------------------------------------
// COMO AGREGAR UNA LECCION:
//   1. Copia un bloque { ... } completo
//   2. Cambiale el id (que no se repita), titulo y contenido
//   3. Listo, aparece sola en la pagina de lecciones
// --------------------------------------------------------------
const lecciones = [
  // ------------------------------------------------------------
  // MATEMATICA BASICA
  // ------------------------------------------------------------
  {
    id: "numeros-primos",
    titulo: "Los números primos",
    tema: "basica",
    resumen: "¿Por qué el 2 es el único número primo par?",
    contenido: `
      <p>Un número <strong>primo</strong> es aquel que solo se puede dividir por
      <strong>1</strong> y por <strong>sí mismo</strong>, dando resto cero.</p>
      <p>Ejemplos: <code>2, 3, 5, 7, 11, 13, 17...</code></p>
      <p>El número 1 <strong>no</strong> es primo (no cumple la regla), y el 2 es el
      único primo par.</p>
      <h3>¿Para qué sirven?</h3>
      <ul>
        <li>Son los "ladrillos" de todos los números (teorema fundamental de la aritmética).</li>
        <li>Protegen las contraseñas de internet (criptografía RSA).</li>
      </ul>
      <h3>Video explicativo (opcional)</h3>
      <p>Si tienes un video de YouTube sobre el tema, pega el enlace así:</p>
      <pre>&lt;iframe width="560" height="315"
  src="https://www.youtube.com/embed/CODIGO_DEL_VIDEO"
  title="video" frameborder="0" allowfullscreen&gt;&lt;/iframe&gt;</pre>
    `,
  },
  {
    id: "orden-operaciones",
    titulo: "El orden de las operaciones (PEMDAS)",
    tema: "basica",
    resumen: "¿Cuánto da 2 + 2 × 3? No es lo que crees.",
    contenido: `
      <p>Para que todos lleguen al mismo resultado, las matemáticas usan un orden fijo:</p>
      <ol>
        <li><strong>P</strong>aréntesis</li>
        <li><strong>E</strong>xponentes</li>
        <li><strong>M</strong>ultiplicación y <strong>D</strong>ivisión (de izquierda a derecha)</li>
        <li><strong>A</strong>dición y <strong>S</strong>ustracción (de izquierda a derecha)</li>
      </ol>
      <div class="demo">
        <p>Ejemplo: <code>2 + 2 × 3</code></p>
        <p>Primero la multiplicación: <code>2 × 3 = 6</code></p>
        <p>Luego la suma: <code>2 + 6 = 8</code> [OK]</p>
      </div>
    `,
  },

  // ------------------------------------------------------------
  // ARITMETICA
  // ------------------------------------------------------------
  {
    id: "suma-resta",
    titulo: "Suma y resta",
    tema: "aritmetica",
    resumen: "La base de toda la aritmética",
    contenido: `
      <p>Sumar es <strong>juntar</strong>, restar es <strong>quitar</strong>.</p>
      <div class="demo">
        <p><code>5 + 3 = 8</code> — juntamos 5 y 3 cosas, quedan 8</p>
        <p><code>8 - 3 = 5</code> — de 8 cosas quitamos 3, quedan 5</p>
      </div>
      <h3>Consejo para sumar rápido</h3>
      <p>Separa los números en decenas y unidades:
      <code>27 + 35 = (20+30) + (7+5) = 50 + 12 = 62</code></p>
    `,
  },
  {
    id: "multiplicar-dividir",
    titulo: "Multiplicación y división",
    tema: "aritmetica",
    resumen: "Multiplicar es sumar muchas veces",
    contenido: `
      <p>Multiplicar es una <strong>suma repetida</strong>: <code>4 × 3 = 3+3+3+3 = 12</code></p>
      <p>Dividir es <strong>repartir</strong>: <code>12 ÷ 4 = 3</code> (¿cuántas veces cabe el 4 en el 12?)</p>
      <h3>Reglas rápidas</h3>
      <ul>
        <li>Todo número × 0 = 0</li>
        <li>Todo número × 1 = el mismo número</li>
        <li>Para dividir entre 10, corre la coma un lugar a la izquierda</li>
      </ul>
    `,
  },

  // ------------------------------------------------------------
  // ALGEBRA
  // ------------------------------------------------------------
  {
    id: "ecuaciones",
    titulo: "Ecuaciones de primer grado",
    tema: "algebra",
    resumen: "Descubre el valor de la incógnita x",
    contenido: `
      <p>Una <strong>ecuación</strong> es una balanza: lo que está de un lado pesa lo mismo que lo del otro.</p>
      <div class="demo">
        <p><code>x + 5 = 12</code></p>
        <p>Quitamos 5 de ambos lados (la balanza sigue equilibrada):</p>
        <p><code>x = 12 - 5 = <strong>7</strong></code> [OK]</p>
      </div>
      <h3>Regla de oro</h3>
      <p>Lo que haces de un lado, <strong>hazlo del otro</strong>. Así siempre mantienes el equilibrio.</p>
    `,
  },
  {
    id: "potencias",
    titulo: "Potencias y raíces",
    tema: "algebra",
    resumen: "Multiplicar un número por sí mismo",
    contenido: `
      <p><code>x²</code> se lee "x al cuadrado" y significa <code>x × x</code>.</p>
      <div class="demo">
        <p><code>5² = 5 × 5 = 25</code></p>
        <p><code>2³ = 2 × 2 × 2 = 8</code></p>
      </div>
      <p>La <strong>raíz cuadrada</strong> es lo contrario:
      <code>√25 = 5</code> porque <code>5² = 25</code>.</p>
    `,
  },

  // ------------------------------------------------------------
  // GEOMETRIA
  // ------------------------------------------------------------
  {
    id: "triangulos",
    titulo: "El triángulo y sus ángulos",
    tema: "geometria",
    resumen: "Los ángulos internos siempre suman 180°",
    contenido: `
      <p>Un triángulo es una figura de 3 lados. Sus 3 ángulos internos
      <strong>siempre</strong> suman <strong>180°</strong>.</p>
      <div class="figure">
        <svg viewBox="0 0 200 140" width="200" height="140">
          <polygon points="100,10 190,130 10,130" fill="none" stroke="currentColor" stroke-width="2"/>
          <text x="100" y="30" fill="currentColor" font-size="13" text-anchor="middle">60°</text>
          <text x="150" y="122" fill="currentColor" font-size="13" text-anchor="middle">80°</text>
          <text x="45" y="122" fill="currentColor" font-size="13" text-anchor="middle">40°</text>
        </svg>
      </div>
      <p>60° + 80° + 40° = 180° [OK]</p>
      <h3>Tipos</h3>
      <ul>
        <li><strong>Equilátero:</strong> 3 lados iguales, 3 ángulos de 60°</li>
        <li><strong>Isósceles:</strong> 2 lados iguales</li>
        <li><strong>Rectángulo:</strong> tiene un ángulo de 90° (aquí entra Pitágoras)</li>
      </ul>
    `,
  },
  {
    id: "areas",
    titulo: "Áreas y perímetros",
    tema: "geometria",
    resumen: "Cuánto mide por dentro y por fuera",
    contenido: `
      <p><strong>Perímetro:</strong> la suma de todos los lados (el "cerco" de la figura).</p>
      <p><strong>Área:</strong> cuánto espacio hay adentro.</p>
      <div class="figure">
        <svg viewBox="0 0 220 130" width="220" height="130">
          <rect x="10" y="20" width="100" height="80" fill="none" stroke="currentColor" stroke-width="2"/>
          <text x="60" y="75" fill="currentColor" font-size="13" text-anchor="middle">Cuadrado: lado × lado</text>
          <rect x="130" y="20" width="80" height="60" fill="none" stroke="currentColor" stroke-width="2"/>
          <text x="170" y="60" fill="currentColor" font-size="13" text-anchor="middle">Rectángulo: base × alto</text>
        </svg>
      </div>
      <div class="demo">
        <p>Cuadrado de lado 5 → área = 5 × 5 = <strong>25</strong></p>
        <p>Rectángulo 4 × 6 → perímetro = 2×(4+6) = <strong>20</strong></p>
      </div>
    `,
  },

  // ------------------------------------------------------------
  // TRIGONOMETRIA
  // ------------------------------------------------------------
  {
    id: "triangulo-rectangulo",
    titulo: "Seno, coseno y tangente (SOH-CAH-TOA)",
    tema: "trigonometria",
    resumen: "Las tres razones más famosas de la trigonometría",
    contenido: `
      <p>En un triángulo rectángulo definimos tres razones entre los lados:</p>
      <div class="figure">
        <svg viewBox="0 0 260 150" width="260" height="150">
          <polygon points="20,130 220,130 20,20" fill="none" stroke="currentColor" stroke-width="2"/>
          <rect x="20" y="110" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5"/>
          <text x="120" y="125" fill="currentColor" font-size="13" text-anchor="middle">adyacente</text>
          <text x="15" y="80" fill="currentColor" font-size="13" text-anchor="middle">opuesto</text>
          <text x="115" y="55" fill="currentColor" font-size="13" text-anchor="middle">hipotenusa</text>
          <text x="35" y="110" fill="currentColor" font-size="12">θ</text>
        </svg>
      </div>
      <ul>
        <li><code>sen(θ) = opuesto / hipotenusa</code></li>
        <li><code>cos(θ) = adyacente / hipotenusa</code></li>
        <li><code>tan(θ) = opuesto / adyacente</code></li>
      </ul>
      <p>Para recordarlas: <strong>SOH-CAH-TOA</strong>.</p>
      <div class="demo">
        <p><code>sen(30°) = 0.5</code> — la mitad de la hipotenusa</p>
        <p><code>sen(90°) = 1</code></p>
      </div>
    `,
  },
];

module.exports = lecciones;
