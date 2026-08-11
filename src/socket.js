// ============================================================
// socket.js  --  El PvP (multijugador) en tiempo real
// ============================================================
// Este archivo maneja los duelos 1 vs 1. Para que dos jugadores
// jueguen "en vivo" en navegadores distintos, usamos socket.io.
//
// IDEA DEL PvP:
//   1. El jugador pulsa "Buscar rival" -> se anota en la cola
//   2. Cuando hay dos en la cola, se crea una partida
//   3. Ambos reciben las mismas preguntas
//   4. Responde bien = puntos; responde rapido = puntos extra
//   5. Al final gana el que mas puntos tenga y el ELO se actualiza
//
// --------------------------------------------------------------
// QUE TOCAR AQUI:
//   - CANTIDAD_PREGUNTAS: cuantas preguntas tiene cada duelo
//   - TIEMPO_LIMITE_PREGUNTA: segundos por pregunta
//   - TIEMPO_MINIMO_PREGUNTA: segundos minimos antes de poder
//     responder (antitrampa para evitar el "tateti")
// --------------------------------------------------------------

const preguntas = require("./preguntas");
const db = require("./db");
const { calcularELO } = require("./elo");

// ------------------ CONFIGURACION DEL PvP ------------------
const CANTIDAD_PREGUNTAS = 5;
const TIEMPO_LIMITE_PREGUNTA = 30000; // 30 segundos
const TIEMPO_MINIMO_PREGUNTA = 1000;  // 1 segundo minimo (antitrampa)
const PUNTOS_CORRECTA = 100;          // puntos base por responder bien
// ------------------------------------------------------------

// La cola de espera: guardamos los sockets que buscan rival
const cola = [];

// Las partidas activas: { id, jugadores, preguntas, ... }
const partidas = [];

// Guardamos aqui el objeto "io" para poder usarlo en las
// funciones de emparejamiento (crearPartida, etc.) que estan
// definidas mas abajo, fuera de configurarSocket.
let ioGlobal = null;

// Devuelve el nombre de usuario asociado a un socket
function nombreDeSocket(socket) {
  return socket.data.nombre || null;
}

// Devuelve el objeto de la partida donde esta un socket
function partidaDeSocket(socket) {
  return partidas.find((p) => p.jugadorA.socket === socket || p.jugadorB.socket === socket);
}

// ------------------------------------------------------------
// configurarSocket(io)  --  se ejecuta al arrancar el servidor
// Aqui se registran todos los "eventos" que puede mandar el
// navegador (buscarRival, respuesta, etc.)
// ------------------------------------------------------------
module.exports = function configurarSocket(io) {
  ioGlobal = io; // guardamos io para las funciones de mas abajo

  // "connection" se ejecuta cada vez que un navegador se conecta
  io.on("connection", (socket) => {
    console.log("Cliente conectado:", socket.id);

    // El navegador nos avisa quien es (manda su nombre)
    socket.on("identificar", (nombre) => {
      socket.data.nombre = String(nombre || "").toLowerCase();
    });

    // ---- Buscar rival para jugar ----
    socket.on("buscarRival", (tema) => {
      const nombre = nombreDeSocket(socket);
      const usuario = db.obtenerUsuario(nombre);
      if (!usuario || usuario.estado !== "activo") {
        socket.emit("errorBuscar", "Debes iniciar sesión para jugar");
        return;
      }
      if (partidaDeSocket(socket)) {
        socket.emit("errorBuscar", "Ya estás en una partida");
        return;
      }

      // Nos guardamos en la cola
      cola.push({ socket, nombre, tema: tema || "azar" });
      socket.emit("buscando", { espera: cola.filter((c) => c.tema === (tema || "azar")).length });

      // Intentamos emparejar
      intentarEmparejar();
    });

    // ---- Cancelar la busqueda de rival ----
    socket.on("cancelarBusqueda", () => {
      const indice = cola.findIndex((c) => c.socket === socket);
      if (indice >= 0) cola.splice(indice, 1);
    });

    // ---- El jugador responde una pregunta ----
    socket.on("respuesta", (datos) => {
      const partida = partidaDeSocket(socket);
      if (!partida) return;
      const lado = partida.jugadorA.socket === socket ? "jugadorA" : "jugadorB";
      const jugador = partida[lado];
      if (jugador.respondio) return; // ya respondio esta pregunta

      const pregunta = partida.preguntas[partida.indice];
      if (!pregunta) return;
      // Si la pregunta ya se cerro (se acabo el tiempo o ya
      // respondieron ambos), ignoramos la respuesta tardia.
      if (pregunta.cerrada) return;
      // Si la pregunta todavia no se envio (venimos de una
      // respuesta que llego tarde y quedo colgada), la ignoramos.
      if (!pregunta.enviadaEn) return;

      // ---------- ANTITRAMPA ----------
      // Si respondio antes del tiempo minimo, no le contamos la
      // respuesta (evita el famoso "tateti" de marcar sin pensar).
      const tiempoUsado = Date.now() - pregunta.enviadaEn;
      if (tiempoUsado < TIEMPO_MINIMO_PREGUNTA) {
        socket.emit("aviso", "Respuesta demasiado rápida, espera un momento...");
        return;
      }

      // Aplicamos el tiempo: responde bien + rapido = mas puntos
      const tiempoRestante = Math.max(0, TIEMPO_LIMITE_PREGUNTA - tiempoUsado);
      const esCorrecta = datos.eleccion === pregunta.respuesta;
      jugador.respondio = true;

      if (esCorrecta) {
        jugador.puntos += PUNTOS_CORRECTA + Math.floor(tiempoRestante / 100); // bonus por velocidad
      }

      // Avisamos al jugador si acerto o no (sin decir el rival)
      socket.emit("resultadoPregunta", { correcta: esCorrecta, correctaEs: pregunta.respuesta });
      // Y revisamos si la pregunta quedo cerrada (ambos respondieron)
      revisarPregunta(io, partida);
    });

    // ---- El jugador se desconecta (cierro la pestaña) ----
    socket.on("disconnect", () => {
      // Lo sacamos de la cola
      const enCola = cola.findIndex((c) => c.socket === socket);
      if (enCola >= 0) cola.splice(enCola, 1);

      // Si estaba en una partida, su rival gana por abandono
      const partida = partidaDeSocket(socket);
      if (partida) {
        const rival = partida.jugadorA.socket === socket ? partida.jugadorB : partida.jugadorA;
        rival.socket.emit("aviso", "Tu rival se desconectó. ¡Ganas la partida!");
        terminarPartida(io, partida, partida.jugadorA.socket === socket ? "jugadorB" : "jugadorA");
      }
    });
  });
};

// ------------------------------------------------------------
// intentarEmparejar()
// Junta de a dos jugadores que busquen el mismo tema.
// ------------------------------------------------------------
function intentarEmparejar() {
  for (let i = 0; i < cola.length - 1; i++) {
    for (let j = i + 1; j < cola.length; j++) {
      if (cola[i].tema === cola[j].tema) {
        const [a, b] = [cola[i], cola[j]];
        // Los sacamos de la cola (del mas nuevo al mas viejo)
        cola.splice(j, 1);
        cola.splice(i, 1);
        crearPartida(a, b);
        return;
      }
    }
  }
}

// ------------------------------------------------------------
// crearPartida(a, b)
// Crea una partida nueva entre dos jugadores y la inicia.
// ------------------------------------------------------------
function crearPartida(a, b) {
  const partida = {
    id: Math.random().toString(36).slice(2, 8),
    tema: a.tema,
    preguntas: preguntas.obtenerPreguntas(a.tema, "azar", CANTIDAD_PREGUNTAS),
    indice: 0,
    jugadorA: { nombre: a.nombre, socket: a.socket, puntos: 0, respondio: false },
    jugadorB: { nombre: b.nombre, socket: b.socket, puntos: 0, respondio: false },
    empieza: Date.now(),
  };
  partidas.push(partida);

  // Les avisamos a ambos que encontro rival
  const datosInicio = {
    rivalA: b.nombre,
    rivalB: a.nombre,
    total: CANTIDAD_PREGUNTAS,
  };
  a.socket.emit("partidaIniciada", { rival: b.nombre, total: CANTIDAD_PREGUNTAS });
  b.socket.emit("partidaIniciada", { rival: a.nombre, total: CANTIDAD_PREGUNTAS });
  console.log("Partida iniciada:", a.nombre, "vs", b.nombre, "(" + partida.tema + ")");

  // Enviamos la primera pregunta
  enviarPregunta(ioGlobal, partida);
}

// ------------------------------------------------------------
// enviarPregunta(io, partida)
// Envia la pregunta actual a ambos jugadores y arranca el timer.
// ------------------------------------------------------------
function enviarPregunta(io, partida) {
  const pregunta = partida.preguntas[partida.indice];

  // Reiniciamos el estado de respuesta de ambos
  partida.jugadorA.respondio = false;
  partida.jugadorB.respondio = false;
  pregunta.enviadaEn = Date.now();

  const datos = {
    numero: partida.indice + 1,
    total: partida.preguntas.length,
    enunciado: pregunta.enunciado,
    opciones: pregunta.opciones,
    tema: pregunta.tema,
  };

  partida.jugadorA.socket.emit("pregunta", datos);
  partida.jugadorB.socket.emit("pregunta", datos);

  // Despues del tiempo limite, cerramos la pregunta automaticamente
  // (si es que todavia no la cerraron respondiendo los dos)
  setTimeout(() => {
    if (!partidas.includes(partida)) return;      // la partida termino
    if (pregunta.cerrada) return;                 // ya fue cerrada
    revisarPregunta(io, partida, true);           // forzamos el cierre
  }, TIEMPO_LIMITE_PREGUNTA);
}

// ------------------------------------------------------------
// revisarPregunta(io, partida, forzado)
// Cuando ambos respondieron (o se agoto el tiempo) pasamos a la
// siguiente pregunta o terminamos la partida.
// ------------------------------------------------------------
function revisarPregunta(io, partida, forzado) {
  // Si uno de los dos todavia no respondio y no es forzado, esperamos
  if (!forzado && (!partida.jugadorA.respondio || !partida.jugadorB.respondio)) return;

  // Cerramos la pregunta para que el timer no la cierre dos veces
  const pregunta = partida.preguntas[partida.indice];
  pregunta.cerrada = true;
  const datoSolucion = { correctaEs: pregunta.respuesta };
  partida.jugadorA.socket.emit("solucion", datoSolucion);
  partida.jugadorB.socket.emit("solucion", datoSolucion);

  // Pasamos a la siguiente pregunta
  partida.indice++;
  if (partida.indice < partida.preguntas.length) {
    setTimeout(() => enviarPregunta(io, partida), 1200); // pausita entre preguntas
  } else {
    terminarPartida(io, partida);
  }
}

// ------------------------------------------------------------
// terminarPartida(io, partida, ganadorPorAbandono)
// Calcula el ganador, actualiza el ELO y guarda el historial.
// ------------------------------------------------------------
function terminarPartida(io, partida, ganadorPorAbandono) {
  const a = partida.jugadorA;
  const b = partida.jugadorB;

  let resultadoA;
  let resultadoB;
  let nombreGanador;

  if (ganadorPorAbandono === "jugadorA") {
    resultadoA = 1;
    resultadoB = 0;
    nombreGanador = a.nombre;
  } else if (ganadorPorAbandono === "jugadorB") {
    resultadoA = 0;
    resultadoB = 1;
    nombreGanador = b.nombre;
  } else if (a.puntos > b.puntos) {
    resultadoA = 1;
    resultadoB = 0;
    nombreGanador = a.nombre;
  } else if (b.puntos > a.puntos) {
    resultadoA = 0;
    resultadoB = 1;
    nombreGanador = b.nombre;
  } else {
    resultadoA = 0.5; // empate
    resultadoB = 0.5;
    nombreGanador = "empate";
  }

  // Aplicamos el ELO a ambos jugadores
  const uA = db.obtenerUsuario(a.nombre);
  const uB = db.obtenerUsuario(b.nombre);
  const eloA = uA ? uA.elo : 1500;
  const eloB = uB ? uB.elo : 1500;
  const nuevoA = calcularELO(eloA, eloB, resultadoA);
  const nuevoB = calcularELO(eloB, eloA, resultadoB);

  if (uA) {
    uA.elo = nuevoA;
    uA.historial.unshift({ rival: b.nombre, resultado: resultadoA === 1 ? "ganó" : resultadoA === 0.5 ? "empate" : "perdió", elo: nuevoA, fecha: Date.now() });
    uA.historial = uA.historial.slice(0, 10);
  }
  if (uB) {
    uB.elo = nuevoB;
    uB.historial.unshift({ rival: a.nombre, resultado: resultadoB === 1 ? "ganó" : resultadoB === 0.5 ? "empate" : "perdió", elo: nuevoB, fecha: Date.now() });
    uB.historial = uB.historial.slice(0, 10);
  }
  db.guardar();

  // Mandamos el resultado final a ambos
  const resultado = {
    ganador: nombreGanador,
    puntosA: a.puntos,
    puntosB: b.puntos,
    eloA: nuevoA,
    eloB: nuevoB,
    empate: nombreGanador === "empate",
  };
  a.socket.emit("partidaFin", { ...resultado, soy: "jugadorA" });
  b.socket.emit("partidaFin", { ...resultado, soy: "jugadorB" });

  // Sacamos la partida de la lista de activas
  const indice = partidas.indexOf(partida);
  if (indice >= 0) partidas.splice(indice, 1);
  console.log("Partida terminada:", a.nombre, a.puntos, "-", b.puntos, b.nombre);
}
