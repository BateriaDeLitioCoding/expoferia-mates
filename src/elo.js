// ============================================================
// elo.js  --  Sistema de ranking ELO para el PvP
// ============================================================
// El ELO es el mismo sistema que usa chess.com o CS2:
//   - Ganas contra alguien fuerte  -> subes mucho
//   - Pierdes contra alguien débil -> bajas mucho
//   - Se sube/baja poco cuando el rival tiene un ELO parecido
//
// La formula es un poquito matematica, pero no hay que tocarla.
// Si quieres partidas que suban/bajen mas rapido, sube la
// constante K (por ejemplo a 50). Con 32 va bien.
// --------------------------------------------------------------

const K = 32; // "velocidad" con la que cambia el ELO

// ------------------------------------------------------------
// calcularELO(eloJugador, eloRival, resultado)
// resultado: 1 = gano, 0.5 = empate, 0 = perdi
// Devuelve el nuevo ELO del jugador (un numero entero)
// ------------------------------------------------------------
function calcularELO(eloJugador, eloRival, resultado) {
  // 1. Probabilidad esperada de ganar segun la diferencia de ELO
  const esperado = 1 / (1 + Math.pow(10, (eloRival - eloJugador) / 400));

  // 2. Nuevo ELO = viejo + K x (resultado - esperado)
  const nuevo = eloJugador + K * (resultado - esperado);

  return Math.round(nuevo);
}

module.exports = { calcularELO };
