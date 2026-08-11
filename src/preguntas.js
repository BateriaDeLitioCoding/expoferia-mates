// ============================================================
// preguntas.js  --  Banco de ejercicios de la app
// ============================================================
// Cada ejercicio es un objeto con esta forma:
//   {
//     enunciado: "Texto de la pregunta",
//     opciones:  ["a", "b", "c", "d"],   // SOLO para PvP (seleccion multiple)
//     respuesta: 2,                       // indice (posicion) de la opcion correcta
//     procedimiento: "Explicacion breve", // lo que mostramos cuando fallas
//     tema: "aritmetica",                 // a que tema pertenece
//     dificultad: "facil"                 // facil, media o dificil
//   }
//
// --------------------------------------------------------------
// COMO AGREGAR MAS EJERCICIOS:
//   Copia una linea tipo { ... } dentro del array del tema que
//   quieras y cambia el texto. Eso es todo.
// --------------------------------------------------------------

// Contamos cuantas opciones hay para saber como barajarlas
const CANTIDAD_OPCIONES = 4;

// Generador de ejercicios aleatorios de aritmetica.
// Asi no hay que escribir a mano cientos de sumas/restas.
function generarAritmetica() {
  const a = 10 + Math.floor(Math.random() * 90);   // numero entre 10 y 99
  const b = 10 + Math.floor(Math.random() * 90);
  const casos = [
    {
      texto: `${a} + ${b} = ?`,
      valor: a + b,
      tema: "aritmetica",
      dificultad: "facil",
      procedimiento: `Suma columna por columna empezando por la derecha: ${a} + ${b} = ${a + b}.`,
    },
    {
      texto: `${a} - ${b} = ?`,
      valor: a - b, // puede dar negativo, esta bien para practicar
      tema: "aritmetica",
      dificultad: "facil",
      procedimiento: `Resta normal: ${a} - ${b} = ${a - b}.`,
    },
    {
      texto: `${Math.floor(a / 10)} x ${Math.floor(b / 10)} = ?`,
      valor: Math.floor(a / 10) * Math.floor(b / 10),
      tema: "aritmetica",
      dificultad: "media",
      procedimiento: "Multiplicar es sumar varias veces. Usa la tabla del 1 al 9.",
    },
  ];
  const caso = casos[Math.floor(Math.random() * casos.length)];
  return hacerPregunta(caso.texto, caso.valor, caso.tema, caso.dificultad, caso.procedimiento);
}

// ------------------------------------------------------------
// hacerPregunta(texto, valorCorrecto, tema, dificultad, proc)
// Crea el objeto pregunta armando 4 opciones a partir del
// valor correcto (agrega 3 distractores parecidos).
// ------------------------------------------------------------
function hacerPregunta(texto, valorCorrecto, tema, dificultad, proc) {
  const opciones = new Set([String(valorCorrecto)]);
  // Generamos opciones incorrectas que se parezcan al resultado
  while (opciones.size < CANTIDAD_OPCIONES) {
    const desvio = Math.floor(Math.random() * 9) + 1;
    const alternativas = [valorCorrecto + desvio, valorCorrecto - desvio, valorCorrecto + desvio * 10, valorCorrecto - desvio * 10];
    opciones.add(String(alternativas[Math.floor(Math.random() * alternativas.length)]));
  }
  // Barajamos para que la correcta no este siempre en la misma posicion
  const opcionesArray = [...opciones].sort(() => Math.random() - 0.5);
  return {
    enunciado: texto,
    opciones: opcionesArray,
    respuesta: opcionesArray.indexOf(String(valorCorrecto)),
    procedimiento: proc,
    tema,
    dificultad,
  };
}

// ------------------------------------------------------------
// BANCO FIJO DE PREGUNTAS
// Las preguntas de algebra, geometria y trigonometria son
// escritas a mano porque necesitan explicacion propia.
// ------------------------------------------------------------
const banco = [
  // ---------- MATEMATICA BASICA ----------
  { enunciado: "¿Cuál es el siguiente número primo después del 7?", opciones: ["8", "9", "11", "13"], respuesta: 2, procedimiento: "Los primos son: 2,3,5,7,11,13... El 8 y el 9 no son primos.", tema: "basica", dificultad: "facil" },
  { enunciado: "¿Qué número es la mitad de 48?", opciones: ["22", "24", "26", "20"], respuesta: 1, procedimiento: "48 ÷ 2 = 24", tema: "basica", dificultad: "facil" },
  { enunciado: "¿Cuál es el resultado de 2 + 2 x 3?", opciones: ["12", "8", "10", "6"], respuesta: 1, procedimiento: "Primero se multiplica (2x3=6) y luego se suma: 2+6=8. ¡Recuerda el orden de las operaciones!", tema: "basica", dificultad: "media" },

  // ---------- ALGEBRA ----------
  { enunciado: "Si x + 5 = 12, ¿cuánto vale x?", opciones: ["17", "7", "6", "5"], respuesta: 1, procedimiento: "Restamos 5 a ambos lados: x = 12 - 5 = 7", tema: "algebra", dificultad: "facil" },
  { enunciado: "Si 3x = 21, ¿cuánto vale x?", opciones: ["18", "7", "24", "6"], respuesta: 1, procedimiento: "Dividimos ambos lados entre 3: x = 21 / 3 = 7", tema: "algebra", dificultad: "facil" },
  { enunciado: "Simplifica: 2x + 3x", opciones: ["5x", "6x", "5x²", "x"], respuesta: 0, procedimiento: "Los terminos con la misma variable se suman: 2+3 = 5, entonces 5x", tema: "algebra", dificultad: "media" },
  { enunciado: "¿Cuánto vale x en x² = 49?", opciones: ["7", "24", "49", "9"], respuesta: 0, procedimiento: "La raiz cuadrada de 49 es 7 (y tambien -7)", tema: "algebra", dificultad: "media" },

  // ---------- GEOMETRIA ----------
  { enunciado: "¿Cuántos grados suman los ángulos internos de un triángulo?", opciones: ["90°", "180°", "360°", "270°"], respuesta: 1, procedimiento: "Todos los triangulos suman siempre 180°.", tema: "geometria", dificultad: "facil" },
  { enunciado: "¿Cuál es el área de un cuadrado de lado 5?", opciones: ["20", "10", "25", "15"], respuesta: 2, procedimiento: "Area = lado x lado = 5 x 5 = 25", tema: "geometria", dificultad: "facil" },
  { enunciado: "Un rectángulo mide 4 de ancho y 6 de alto. ¿Cuál es su perímetro?", opciones: ["20", "24", "10", "48"], respuesta: 0, procedimiento: "Perimetro = 2 x (ancho + alto) = 2 x 10 = 20", tema: "geometria", dificultad: "media" },
  { enunciado: "¿Cuál es el área de un círculo de radio 3? (usando π ≈ 3.14)", opciones: ["9.42", "18.84", "28.26", "9"], respuesta: 2, procedimiento: "Area = π x r² = 3.14 x 9 = 28.26", tema: "geometria", dificultad: "dificil" },

  // ---------- TRIGONOMETRIA ----------
  { enunciado: "En un triángulo rectángulo, sen(θ) es igual a:", opciones: ["cateto opuesto / hipotenusa", "cateto adyacente / hipotenusa", "cateto opuesto / cateto adyacente", "hipotenusa / opuesto"], respuesta: 0, procedimiento: "Recuerda SOH: Seno = Opuesto / Hipotenusa", tema: "trigonometria", dificultad: "media" },
  { enunciado: "¿Cuánto vale sen(90°)?", opciones: ["0", "1", "0.5", "√2/2"], respuesta: 1, procedimiento: "En el circulo trigonometrico, sen(90°) = 1", tema: "trigonometria", dificultad: "media" },
  { enunciado: "¿Cuánto vale cos(0°)?", opciones: ["0", "1", "0.5", "√3/2"], respuesta: 1, procedimiento: "cos(0°) = 1, es el punto mas a la derecha del circulo unitario", tema: "trigonometria", dificultad: "media" },
];

// ------------------------------------------------------------
// obtenerPreguntas(tema, dificultad, cantidad)
// Devuelve preguntas aleatorias de un tema.
// - tema "azar" elige de todos los temas
// - dificultad "azar" elige de todas las dificultades
// ------------------------------------------------------------
function obtenerPreguntas(tema, dificultad, cantidad) {
  const elegibles = [];

  // Aritmetica siempre agrega generadas aleatoriamente
  if (tema === "azar" || tema === "aritmetica") {
    for (let i = 0; i < cantidad; i++) {
      elegibles.push(generarAritmetica());
    }
  }

  // Las del banco fijo que coincidan con el filtro
  for (const p of banco) {
    const mismoTema = tema === "azar" || p.tema === tema;
    const mismaDificultad = dificultad === "azar" || p.dificultad === dificultad;
    if (mismoTema && mismaDificultad) elegibles.push(p);
  }

  // Mezclamos y devolvemos la cantidad pedida (o menos si no hay)
  const mezcladas = elegibles.sort(() => Math.random() - 0.5);
  return mezcladas.slice(0, cantidad);
}

// ------------------------------------------------------------
// TEMAS disponibles (para los selectores de la interfaz)
// ------------------------------------------------------------
const temas = [
  { id: "basica", nombre: "Matemática básica" },
  { id: "aritmetica", nombre: "Aritmética" },
  { id: "algebra", nombre: "Álgebra" },
  { id: "geometria", nombre: "Geometría" },
  { id: "trigonometria", nombre: "Trigonometría" },
];

// ------------------------------------------------------------
// estrellasPorDificultad(dificultad)
// Cuantas estrellas se ganan por ejercicio resuelto bien.
// (misma idea de Geometry Dash: mas dificil = mas premio)
// ------------------------------------------------------------
function estrellasPorDificultad(dificultad) {
  if (dificultad === "facil") return 1;
  if (dificultad === "media") return 2;
  if (dificultad === "dificil") return 3;
  return 1;
}

module.exports = { obtenerPreguntas, temas, estrellasPorDificultad, CANTIDAD_OPCIONES };
