// ============================================================
// server.js  --  El corazon de la app
// ============================================================
// Este archivo es el "cerebro" de la aplicacion. Cuando alguien
// entra con su navegador, este servidor:
//   1. Le entrega las paginas (HTML, CSS, JS de la carpeta public)
//   2. Responde las peticiones de la API (registro, login,
//      ejercicios, reclamos, roles, etc.)
//   3. Delega el PvP en tiempo real a src/socket.js
//
// PARA LEVANTAR EL SERVIDOR:
//   En la terminal, dentro de la carpeta del proyecto:
//       npm start
//   Luego abrir el navegador en:  http://localhost:3000
//
// --------------------------------------------------------------
// QUE TOCAR AQUI:
//   - El PUERTO (3000) si otro programa lo ocupa
//   - La cantidad de estrellas que se ganan: esta en src/preguntas.js
// --------------------------------------------------------------

const express = require("express");
const http = require("http");
const crypto = require("crypto");
const path = require("path");
const { Server } = require("socket.io");

// Nuestros modulos (los archivos de la carpeta /src)
const db = require("./src/db");
const preguntas = require("./src/preguntas");
const lecciones = require("./src/lecciones");

const PUERTO = 3000; // numero de "puerto" donde escucha el servidor

// Cargamos la base de datos al arrancar
db.cargar();

// Creamos la app web y el servidor HTTP
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// ------------------------------------------------------------
// UTILIDADES DE SEGURIDAD
// ------------------------------------------------------------
// Guardamos las claves "haseadas": convertimos "hola123" en un
// codigo ilegible. Asi, si alguien ve la base de datos, no ve
// las claves reales.
function hashContrasena(clave) {
  const sal = crypto.randomBytes(16).toString("hex"); // "sal" aleatoria por usuario
  const hash = crypto.scryptSync(clave, sal, 32).toString("hex");
  return sal + ":" + hash;
}

function verificarContrasena(clave, almacenada) {
  const [sal, hash] = almacenada.split(":");
  const calculado = crypto.scryptSync(clave, sal, 32).toString("hex");
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), Buffer.from(calculado, "hex"));
}

// ------------------------------------------------------------
// SESIONES (quien esta logueado)
// ------------------------------------------------------------
// Cuando alguien entra, le damos un "token" (codigo secreto) en
// una cookie. Cada vez que pide algo, manda el token y el
// servidor sabe quien es.
function crearSesion(nombre) {
  const token = crypto.randomBytes(24).toString("hex");
  if (!db.base.sesiones) db.base.sesiones = {};
  db.base.sesiones[token] = nombre;
  db.guardar();
  return token;
}

function destruirSesion(token) {
  if (db.base.sesiones && db.base.sesiones[token]) {
    delete db.base.sesiones[token];
    db.guardar();
  }
}

// Devuelve el nombre del usuario logueado a partir de la cookie
function nombreDeCookie(req) {
  const cookies = (req.headers.cookie || "").split(";");
  for (const c of cookies) {
    const partes = c.trim().split("=");
    if (partes[0] === "sesion" && partes[1] && db.base.sesiones) {
      const nombre = db.base.sesiones[partes[1]];
      if (nombre) return nombre;
    }
  }
  return null;
}

// Verifica que el usuario exista y no este suspendido
function usuarioActivo(nombre) {
  const u = db.obtenerUsuario(nombre);
  if (!u) return null;
  if (u.estado === "suspendido_permanente") return null;
  if (u.estado === "suspendido_temporal" && u.finSuspension && Date.now() < u.finSuspension) return null;
  return u;
}

// ------------------------------------------------------------
// SERVIR PAGINAS
// ------------------------------------------------------------
// La carpeta "public" contiene todo el frontend (HTML, CSS, JS).
// Cualquier archivo de ahi se entrega solo al navegador.
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json()); // para poder recibir datos en formato JSON

// ------------------------------------------------------------
// API (las "instrucciones" que puede pedir el navegador)
// ------------------------------------------------------------

// ---- Registro de usuario nuevo ----
app.post("/api/registro", (req, res) => {
  const nombre = String(req.body.nombre || "").trim().toLowerCase();
  const contrasena = String(req.body.contrasena || "");

  if (!nombre || !contrasena) return res.json({ ok: false, error: "Faltan datos" });
  if (nombre.length < 3) return res.json({ ok: false, error: "El nombre debe tener al menos 3 letras" });
  if (contrasena.length < 4) return res.json({ ok: false, error: "La contraseña debe tener al menos 4 caracteres" });
  if (!/^[a-z0-9_.]+$/.test(nombre)) return res.json({ ok: false, error: "Solo letras, números, punto y guion bajo" });
  if (db.obtenerUsuario(nombre)) return res.json({ ok: false, error: "Ese nombre ya existe" });

  db.crearUsuario(nombre, hashContrasena(contrasena));
  res.cookie("sesion", crearSesion(nombre), { httpOnly: true });
  res.json({ ok: true, usuario: db.usuarioPublico(nombre) });
});

// ---- Iniciar sesion ----
app.post("/api/login", (req, res) => {
  const nombre = String(req.body.nombre || "").trim().toLowerCase();
  const contrasena = String(req.body.contrasena || "");
  const usuario = db.obtenerUsuario(nombre);

  if (!usuario || !verificarContrasena(contrasena, usuario.contrasena)) {
    return res.json({ ok: false, error: "Usuario o contraseña incorrectos" });
  }
  // Si estaba suspendido temporalmente y ya paso el tiempo, se reactiva solo
  if (usuario.estado === "suspendido_temporal" && usuario.finSuspension && Date.now() >= usuario.finSuspension) {
    usuario.estado = "activo";
    usuario.finSuspension = null;
    db.guardar();
  }
  res.cookie("sesion", crearSesion(nombre), { httpOnly: true });
  res.json({ ok: true, usuario: db.usuarioPublico(nombre) });
});

// ---- Cerrar sesion ----
app.post("/api/logout", (req, res) => {
  const cookies = (req.headers.cookie || "").split(";");
  for (const c of cookies) {
    const partes = c.trim().split("=");
    if (partes[0] === "sesion") destruirSesion(partes[1]);
  }
  res.clearCookie("sesion");
  res.json({ ok: true });
});

// ---- Quien soy (para saber si estas logueado) ----
app.get("/api/yo", (req, res) => {
  const nombre = nombreDeCookie(req);
  if (!nombre) return res.json({ ok: true, usuario: null });
  const u = usuarioActivo(nombre);
  if (!u) return res.json({ ok: true, usuario: null });
  res.json({ ok: true, usuario: db.usuarioPublico(nombre) });
});

// ---- Lista de temas disponibles ----
app.get("/api/temas", (req, res) => {
  res.json({ ok: true, temas: preguntas.temas });
});

// ---- Lista de lecciones ----
app.get("/api/lecciones", (req, res) => {
  res.json({ ok: true, lecciones });
});

// ---- Pedir ejercicios (una tanda aleatoria) ----
// El navegador elige tema y dificultad, y el servidor devuelve
// preguntas al azar con sus opciones y la explicacion.
app.get("/api/ejercicios", (req, res) => {
  const tema = req.query.tema || "azar";
  const dificultad = req.query.dificultad || "azar";
  const cantidad = Math.min(Number(req.query.cantidad) || 5, 10);
  const preguntasTanda = preguntas.obtenerPreguntas(tema, dificultad, cantidad);
  res.json({ ok: true, preguntas: preguntasTanda });
});

// ---- Guardar el resultado de un ejercicio (ganar estrellas) ----
// NOTA: en esta version de la feria, el navegador ya sabe si acerto
// y le avisa al servidor. (En una version futura el servidor
// tendria que verificar el ejercicio por su cuenta, esto es un
// atajo pensado para que el codigo sea facil de seguir.)
app.post("/api/ejercicios/resolver", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u) return res.json({ ok: false, error: "Debes iniciar sesión" });

  const tema = String(req.body.tema || "");
  const dificultad = String(req.body.dificultad || "");
  const acerto = Boolean(req.body.acerto);

  // Validamos que el tema/dificultad existan para no regalar estrellas
  const temaValido = preguntas.temas.some((t) => t.id === tema);
  const difValida = ["facil", "media", "dificil"].includes(dificultad);
  if (!temaValido || !difValida) return res.json({ ok: false, error: "Tema o dificultad inválidos" });

  if (acerto) {
    const ganadas = preguntas.estrellasPorDificultad(dificultad);
    u.estrellas += ganadas;
    // Desbloqueamos trofeos al llegar a ciertos puntos (mira src/trofeos.js)
    const trofeos = require("./src/trofeos");
    const nuevos = trofeos.revisarTrofeos(u);
    db.guardar();
    return res.json({ ok: true, estrellas: ganadas, total: u.estrellas, nuevosTrofeos: nuevos });
  }
  res.json({ ok: true, estrellas: 0, total: u.estrellas, nuevosTrofeos: [] });
});

// ---- Crear un reclamo (queja sobre un ejercicio) ----
// Esto es lo que llega a la bandeja del moderador.
app.post("/api/reclamos", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u) return res.json({ ok: false, error: "Debes iniciar sesión" });

  const reclamo = {
    id: crypto.randomBytes(6).toString("hex"),
    autor: nombre,
    tipo: req.body.tipo || "ejercicio",
    enunciado: String(req.body.enunciado || ""),
    eleccion: String(req.body.eleccion || ""),
    correcta: String(req.body.correcta || ""),
    justificacion: String(req.body.justificacion || ""),
    estado: "pendiente", // pendiente -> aprobado | rechazado
    respuestaMod: "",
    fecha: Date.now(),
  };

  if (!reclamo.enunciado) return res.json({ ok: false, error: "Falta el enunciado" });
  db.agregarReclamo(reclamo);
  res.json({ ok: true, reclamo });
});

// ---- Bandeja de reclamos (solo moderadores y super) ----
app.get("/api/reclamos", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u || (u.rol !== "moderador" && u.rol !== "supermoderador")) {
    return res.json({ ok: false, error: "No tienes permisos de moderador" });
  }
  // Los pendientes primero, luego por fecha
  const ordenados = [...db.base.reclamos].sort((a, b) => (a.estado === b.estado ? b.fecha - a.fecha : a.estado === "pendiente" ? -1 : 1));
  res.json({ ok: true, reclamos: ordenados });
});

// ---- Resolver un reclamo (moderador) ----
app.post("/api/reclamos/resolver", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u || (u.rol !== "moderador" && u.rol !== "supermoderador")) {
    return res.json({ ok: false, error: "No tienes permisos de moderador" });
  }

  const reclamo = db.base.reclamos.find((r) => r.id === req.body.id);
  if (!reclamo) return res.json({ ok: false, error: "Reclamo no encontrado" });
  if (reclamo.estado !== "pendiente") return res.json({ ok: false, error: "Ese reclamo ya fue respondido" });

  // Un moderador no puede resolver su PROPIO reclamo: si lo hiciera
  // podria reclamarse a si mismo y auto-aprobarse.
  if (reclamo.autor === nombre) {
    return res.json({ ok: false, error: "No puedes resolver tu propio reclamo. Otro moderador debe revisarlo." });
  }

  reclamo.estado = req.body.decision === "aprobado" ? "aprobado" : "rechazado";
  reclamo.respuestaMod = String(req.body.justificacion || "");
  reclamo.revisadoPor = nombre;
  db.guardar();

  // Le avisamos al autor por la bandeja de mensajes
  const decision = reclamo.estado === "aprobado" ? "APROBADO" : "RECHAZADO";
  db.agregarMensaje(
    reclamo.autor,
    "moderacion",
    "Tu reclamo (" + reclamo.enunciado + ") fue " + decision + ". El moderador dijo: " + reclamo.respuestaMod
  );

  res.json({ ok: true, reclamo });
});

// ---- Bandeja de mensajes (del usuario logueado) ----
app.get("/api/mensajes", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u) return res.json({ ok: false, error: "Debes iniciar sesión" });

  const mensajes = db.mensajesDe(nombre);
  res.json({ ok: true, mensajes, noLeidos: mensajes.filter((m) => !m.leido).length });
});

// ---- Marcar mensajes como leidos ----
app.post("/api/mensajes/leer", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u) return res.json({ ok: false, error: "Debes iniciar sesión" });

  const id = String(req.body.id || "");
  db.base.mensajes.forEach((m) => {
    if (m.para === nombre && (!id || m.id === id)) m.leido = true;
  });
  db.guardar();
  res.json({ ok: true });
});

// ---- Asignar/quitar rol de moderador (solo supermoderador) ----
app.post("/api/roles", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u || u.rol !== "supermoderador") return res.json({ ok: false, error: "Solo el supermoderador puede cambiar roles" });

  const objetivo = db.obtenerUsuario(String(req.body.usuario || "").toLowerCase());
  if (!objetivo) return res.json({ ok: false, error: "Ese usuario no existe" });
  if (objetivo.rol === "supermoderador") return res.json({ ok: false, error: "No puedes cambiar el rol de otro supermoderador" });

  const nuevoRol = req.body.nuevoRol === "moderador" ? "moderador" : "casual";
  objetivo.rol = nuevoRol;
  db.guardar();
  res.json({ ok: true, usuario: db.usuarioPublico(String(req.body.usuario).toLowerCase()) });
});

// ---- Suspender un usuario (moderadores y super) ----
// tipo: "temporal" (x dias) o "permanente"
app.post("/api/suspender", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u || (u.rol !== "moderador" && u.rol !== "supermoderador")) {
    return res.json({ ok: false, error: "No tienes permisos de moderador" });
  }

  const objetivo = db.obtenerUsuario(String(req.body.usuario || "").toLowerCase());
  if (!objetivo) return res.json({ ok: false, error: "Ese usuario no existe" });
  if (objetivo.rol === "supermoderador") return res.json({ ok: false, error: "No puedes suspender al supermoderador" });
  const nombreObjetivo = String(req.body.usuario || "").toLowerCase();

  if (req.body.tipo === "permanente") {
    objetivo.estado = "suspendido_permanente";
    objetivo.finSuspension = null;
    db.agregarMensaje(nombreObjetivo, "moderacion", "Fuiste suspendido permanentemente por " + nombre + ".");
  } else {
    const dias = Math.max(1, Math.min(365, Number(req.body.dias) || 1));
    objetivo.estado = "suspendido_temporal";
    objetivo.finSuspension = Date.now() + dias * 24 * 60 * 60 * 1000;
    db.agregarMensaje(nombreObjetivo, "moderacion", "Fuiste suspendido por " + dias + " día(s) por " + nombre + ".");
  }
  db.guardar();
  res.json({ ok: true, usuario: db.usuarioPublico(nombreObjetivo) });
});

// ---- Clasificacion (ranking de ELO) ----
app.get("/api/clasificacion", (req, res) => {
  const lista = Object.keys(db.base.usuarios)
    .map((nombre) => db.usuarioPublico(nombre))
    .sort((a, b) => b.elo - a.elo)
    .slice(0, 20);
  res.json({ ok: true, clasificacion: lista });
});

// ---- Cambiar la personalizacion del perfil (titulo/color) ----
app.post("/api/perfil/personalizacion", (req, res) => {
  const nombre = nombreDeCookie(req);
  const u = usuarioActivo(nombre);
  if (!u) return res.json({ ok: false, error: "Debes iniciar sesión" });

  const titulo = String(req.body.titulo || "").slice(0, 30);
  const color = ["verde", "cian", "amarillo", "magenta"].includes(req.body.color) ? req.body.color : "verde";
  u.personalizacion = { titulo: titulo || "Novato", color };
  db.guardar();
  res.json({ ok: true, usuario: db.usuarioPublico(nombre) });
});

// ------------------------------------------------------------
// SOCKET.IO: el PvP en tiempo real (esta en su propio archivo)
// ------------------------------------------------------------
require("./src/socket")(io);

// ------------------------------------------------------------
// ARRANCAR EL SERVIDOR
// ------------------------------------------------------------
server.listen(PUERTO, () => {
  console.log("=====================================");
  console.log("  App de matematica lista!");
  console.log("  Abri el navegador en:");
  console.log("  http://localhost:" + PUERTO);
  console.log("=====================================");
});
