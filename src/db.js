// ============================================================
// db.js  --  "Base de datos" del proyecto
// ============================================================
// IMPORTANTE: Esto NO es una base de datos de verdad (como MySQL).
// Guardamos todo en un archivo JSON simple (data/db.json).
// Es perfecto para una expotecnia: facil de leer, facil de
// entender y facil de revisar a mano.
//
// Estructura del archivo db.json:
//   {
//     "usuarios": { "nombre_usuario": { ...datos del usuario... } },
//     "reclamos": [ { ...un reclamo de un ejercicio... } ],
//     "mensajes": [ { ...un mensaje de la moderacion... } ]
//   }
//
// -----------------------------------------------
// QUE TOCAR AQUI:
//   - La cantidad de estrellas iniciales (ESTRELLAS_INICIALES)
//   - El ELO inicial (ELO_INICIAL)
//   - El archivo donde se guarda (ARCHIVO_DB)
// -----------------------------------------------
const fs = require("fs");
const path = require("path");

// Constantes de configuracion que se pueden cambiar facil
const ARCHIVO_DB = path.join(__dirname, "..", "data", "db.json");
const ESTRELLAS_INICIALES = 0;
const ELO_INICIAL = 1500;

// Esta variable contiene TODOS los datos en memoria.
// Cada vez que cambia algo, llamamos a guardar() para escribir el archivo.
let base = {
  usuarios: {},  // los jugadores registrados
  reclamos: [],  // los reclamos que esperan al moderador
  mensajes: [],  // los mensajes de la moderacion para cada usuario
  sesiones: {},  // quien tiene la sesion abierta (token -> usuario)
};

// ------------------------------------------------------------
// cargar()
// Lee el archivo db.json al arrancar el servidor.
// Si el archivo no existe o esta roto, empezamos de cero.
//
// IMPORTANTE: no hacemos "base = ..." (reemplazar el objeto)
// porque el resto del codigo usa "db.base" que apunta al objeto
// original. Aca copiamos los datos DENTRO del objeto original.
// ------------------------------------------------------------
function cargar() {
  try {
    if (fs.existsSync(ARCHIVO_DB)) {
      const contenido = fs.readFileSync(ARCHIVO_DB, "utf8");
      const datos = JSON.parse(contenido);
      base.usuarios = datos.usuarios || {};
      base.reclamos = datos.reclamos || [];
      base.mensajes = datos.mensajes || [];
      base.sesiones = datos.sesiones || {};
    } else {
      guardar();
    }
  } catch (error) {
    console.error("No se pudo leer la base de datos, empezando de cero:", error.message);
    base.usuarios = {};
    base.reclamos = [];
    base.mensajes = [];
    base.sesiones = {};
  }
}

// ------------------------------------------------------------
// guardar()
// Escribe el estado actual en el archivo db.json.
// Se llama despues de cada cambio importante.
// (Crea la carpeta data/ automaticamente si no existe)
// ------------------------------------------------------------
function guardar() {
  fs.mkdirSync(path.dirname(ARCHIVO_DB), { recursive: true });
  fs.writeFileSync(ARCHIVO_DB, JSON.stringify(base, null, 2), "utf8");
}

// ------------------------------------------------------------
// crearUsuario(nombre, contrasenaHash)
// Crea un usuario nuevo con los valores iniciales.
// Devuelve el objeto usuario creado.
// ------------------------------------------------------------
function crearUsuario(nombre, contrasenaHash) {
  const usuario = {
    contrasena: contrasenaHash,          // hash = codigo seguro, nunca la clave en texto plano
    rol: "casual",                        // casual, moderador o supermoderador
    estrellas: ESTRELLAS_INICIALES,       // premio de ejercicios single player
    elo: ELO_INICIAL,                     // ranking del PvP (chess.com usa 1500 de inicio)
    estado: "activo",                     // activo, suspendido_temporal, suspendido_permanente
    finSuspension: null,                  // fecha (en ms) hasta cuando esta suspendido
    trofeos: [],                          // ids de trofeos desbloqueados
    personalizacion: { titulo: "Novato", color: "verde" },
    fechaRegistro: Date.now(),            // milisegundos desde 1970
    // Historial: guardamos las ultimas partidas para el perfil
    historial: [],
  };
  base.usuarios[nombre] = usuario;
  guardar();
  return usuario;
}

// ------------------------------------------------------------
// obtenerUsuario(nombre)
// Devuelve el usuario o null si no existe.
// ------------------------------------------------------------
function obtenerUsuario(nombre) {
  return base.usuarios[nombre] || null;
}

// ------------------------------------------------------------
// usuarioPublico(nombre)
// Devuelve una "copia segura" del usuario (sin la contrasena)
// para mandarsela al navegador. Nunca enviamos la clave.
// ------------------------------------------------------------
function usuarioPublico(nombre) {
  const u = base.usuarios[nombre];
  if (!u) return null;
  return {
    nombre,
    rol: u.rol,
    estrellas: u.estrellas,
    elo: u.elo,
    estado: u.estado,
    finSuspension: u.finSuspension,
    trofeos: u.trofeos,
    personalizacion: u.personalizacion,
    fechaRegistro: u.fechaRegistro,
    historial: u.historial,
  };
}

// ------------------------------------------------------------
// agregarReclamo(reclamo)
// Agrega un reclamo a la cola de moderacion.
// ------------------------------------------------------------
function agregarReclamo(reclamo) {
  base.reclamos.push(reclamo);
  guardar();
  return reclamo;
}

// ------------------------------------------------------------
// agregarMensaje(para, de, texto)
// Agrega un mensaje a la bandeja de un usuario (por ejemplo,
// cuando un moderador responde un reclamo o suspende a alguien).
// ------------------------------------------------------------
function agregarMensaje(para, de, texto) {
  const mensaje = {
    id: Math.random().toString(36).slice(2, 8),
    para: para.toLowerCase(),
    de: de,
    texto: String(texto || ""),
    fecha: Date.now(),
    leido: false,
  };
  base.mensajes.push(mensaje);
  guardar();
  return mensaje;
}

// ------------------------------------------------------------
// mensajesDe(nombre)
// Devuelve los mensajes de un usuario, de mas nuevo a mas viejo.
// ------------------------------------------------------------
function mensajesDe(nombre) {
  return base.mensajes
    .filter((m) => m.para === nombre)
    .sort((a, b) => b.fecha - a.fecha);
}

// Funciones de acceso rapido (exportaciones) para el resto del codigo
module.exports = {
  base,
  cargar,
  guardar,
  crearUsuario,
  obtenerUsuario,
  usuarioPublico,
  agregarReclamo,
  agregarMensaje,
  mensajesDe,
  ARCHIVO_DB,
};
