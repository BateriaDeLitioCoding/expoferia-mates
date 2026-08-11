// ============================================================
// super.js  --  Hacer a un usuario SuperModerador (desarrollador)
// ============================================================
// El rol "supermoderador" esta pensado para desarrolladores y
// gente de confianza. Como no queremos que cualquiera pueda
// autoproclamarse supermoderador, no hay boton en la web.
// Se hace desde la terminal con este script:
//
//   node super.js NOMBRE_DE_USUARIO
//
// Ejemplo:
//   node super.js carlitos
// ============================================================

const db = require("./src/db");

db.cargar();

const nombre = (process.argv[2] || "").trim().toLowerCase();
const usuario = db.obtenerUsuario(nombre);

if (!nombre || !usuario) {
  console.log("No se encontro al usuario. Uso:");
  console.log("   node super.js NOMBRE_DE_USUARIO");
  process.exit(1);
}

usuario.rol = "supermoderador";
db.guardar();
console.log("OK: @" + nombre + " ahora es supermoderador.");
console.log("Reinicia el servidor para que el cambio tome efecto (o volve a iniciar sesion).");
