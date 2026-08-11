// ============================================================
// trofeos.js  --  Logros que se desbloquean con estrellas
// ============================================================
// Misma idea que los logros de los videojuegos: al llegar a
// cierta cantidad de estrellas (o ELO) se desbloquea un trofeo.
//
// --------------------------------------------------------------
// COMO AGREGAR UN TROFEO NUEVO:
//   Copia una linea dentro de la lista "lista" y cambiale el
//   nombre, la descripcion y la cantidad de estrellas necesaria.
// --------------------------------------------------------------

// Todos los trofeos posibles que existen
const lista = [
  { id: "primeros-pasos", nombre: "Primeros pasos", descripcion: "Consigue tu primera estrella", estrellas: 1 },
  { id: "matemago", nombre: "Matemago", descripcion: "10 estrellas acumuladas", estrellas: 10 },
  { id: "calculadora-humana", nombre: "Calculadora humana", descripcion: "25 estrellas acumuladas", estrellas: 25 },
  { id: "genio", nombre: "Genio", descripcion: "50 estrellas acumuladas", estrellas: 50 },
  { id: "duro-de-matar", nombre: "Duro de matar", descripcion: "100 estrellas acumuladas", estrellas: 100 },
];

// ------------------------------------------------------------
// revisarTrofeos(usuario)
// Mira si el usuario ya puede desbloquear trofeos nuevos.
// Devuelve la lista de trofeos recien desbloqueados.
// ------------------------------------------------------------
function revisarTrofeos(usuario) {
  const nuevos = [];
  for (const trofeo of lista) {
    const yaTiene = usuario.trofeos.includes(trofeo.id);
    const puedeDesbloquear = usuario.estrellas >= trofeo.estrellas;
    if (!yaTiene && puedeDesbloquear) {
      usuario.trofeos.push(trofeo.id);
      nuevos.push(trofeo);
    }
  }
  return nuevos;
}

module.exports = { lista, revisarTrofeos };
