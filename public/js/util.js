// ============================================================
// util.js  --  Herramientas comunes que usan todas las paginas
// ============================================================
// Aca estan las funciones que se repiten en cada pagina:
//   - pedir()     : llamar a la API del servidor
//   - cargarNav() : dibujar la barra de arriba con tu usuario
//   - salir()     : cerrar sesion
//   - escapar()   : evitar que texto con < > rompa la pagina
//   - mostrarError() / mostrarOk() : mostrar mensajes
// --------------------------------------------------------------
// QUE TOCAR AQUI:
//   - Si agregas una pagina nueva, tenes que agregarla al menu
//     en la funcion cargarNav().
// --------------------------------------------------------------

// Variable global con los datos del usuario logueado
let USUARIO = null;

// ------------------------------------------------------------
// TEMA CLARO / OSCURO
// El tema se guarda en localStorage ("tema": "oscuro" | "claro")
// y se aplica poniendo el atributo data-tema en <html>.
// ------------------------------------------------------------
function temaActual() {
  return localStorage.getItem("tema") || "oscuro";
}

function aplicarTema(tema) {
  document.documentElement.setAttribute("data-tema", tema);
}

function actualizarBotonesTema() {
  Array.prototype.forEach.call(document.querySelectorAll("[data-tema-btn]"), function (b) {
    b.textContent = temaActual() === "oscuro" ? "[ MODO CLARO ]" : "[ MODO OSCURO ]";
  });
}

function alternarTema() {
  const nuevo = temaActual() === "oscuro" ? "claro" : "oscuro";
  localStorage.setItem("tema", nuevo);
  aplicarTema(nuevo);
  actualizarBotonesTema();
}

// Aplicamos el tema apenas se carga la pagina (evita el parpadeo)
(function () {
  aplicarTema(temaActual());
})();

// ------------------------------------------------------------
// NERD FONT (iconos)
// Registra la fuente "JetBrainsMono NF" (con todos los iconos)
// con la API FontFace de JavaScript. Elegimos JS y no @font-face
// en el CSS porque algunos antivirus / proxys de aula bloquean
// la carga de fuentes por CSS pero dejan pasar la API JS.
// ------------------------------------------------------------
function cargarNerdFont() {
  if (!window.FontFace) return;

  var archivos = [
    { nombre: 'JetBrainsMonoNerdFont-Regular.ttf', peso: 400 },
    { nombre: 'JetBrainsMonoNerdFont-Bold.ttf', peso: 700 },
  ];
  var promesas = archivos.map(function (a) {
    var face = new FontFace('JetBrainsMono NF', 'url(fonts/' + a.nombre + ')', { weight: a.peso });
    return face.load().then(function (f) { document.fonts.add(f); });
  });
  Promise.all(promesas).then(function () {
    document.documentElement.classList.add('nf-listo');
    window.dispatchEvent(new CustomEvent('nerdfont-listo'));
  }).catch(function () {});
}

cargarNerdFont();

// Actualiza la etiqueta de los botones de tema (tambien en paginas
// que no usan la barra de navegacion, como el login)
(function () {
  function ejecutar() { actualizarBotonesTema(); }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", ejecutar);
  } else {
    ejecutar();
  }
})();

// ------------------------------------------------------------
// pedir(ruta, datos)
// Llama a la API del servidor.
//   ruta : "/api/..." (a donde va la peticion)
//   datos: opcional, si es un objeto lo manda como JSON
// Devuelve la respuesta del servidor ya convertida en objeto.
// ------------------------------------------------------------
async function pedir(ruta, datos) {
  const opciones = {
    method: datos ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
  };
  if (datos) opciones.body = JSON.stringify(datos);
  const respuesta = await fetch(ruta, opciones);
  return respuesta.json();
}

// ------------------------------------------------------------
// escapar(texto)
// Convierte caracteres como < > en codigo seguro. Sirve para que
// un usuario no pueda escribir codigo HTML que se "ejecute" y
// rompa la pagina de otro. (se llama seguridad web)
// ------------------------------------------------------------
function escapar(texto) {
  return String(texto || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ------------------------------------------------------------
// mostrarError(idElemento, mensaje)
// Pone un mensaje de error en el elemento con ese id.
// ------------------------------------------------------------
function mostrarError(idElemento, mensaje) {
  const el = document.getElementById(idElemento);
  if (!el) return;
  el.classList.remove("oculto");
  el.innerHTML = "ERROR: " + escapar(mensaje);
}

// ------------------------------------------------------------
// mostrarOk(idElemento, mensaje)
// Pone un mensaje de exito en el elemento con ese id.
// ------------------------------------------------------------
function mostrarOk(idElemento, mensaje) {
  const el = document.getElementById(idElemento);
  if (!el) return;
  el.classList.remove("oculto");
  el.innerHTML = "OK: " + escapar(mensaje);
}

// ------------------------------------------------------------
// ocultarMensaje(idElemento)
// Esconde un mensaje (despues de unos segundos, por ejemplo).
// ------------------------------------------------------------
function ocultarMensaje(idElemento) {
  const el = document.getElementById(idElemento);
  if (el) el.classList.add("oculto");
}

// ------------------------------------------------------------
// cargarUsuario()
// Pide al servidor quien esta logueado y guarda el resultado.
// Devuelve el usuario (o null si nadie inicio sesion).
// ------------------------------------------------------------
async function cargarUsuario() {
  const respuesta = await pedir("/api/yo");
  USUARIO = respuesta.usuario;
  return USUARIO;
}

// ------------------------------------------------------------
// cargarNav()
// Dibuja la barra de navegacion superior y el nombre del usuario.
// Se llama al abrir cada pagina.
// ------------------------------------------------------------
async function cargarNav() {
  await cargarUsuario();

  // Si nadie inicio sesion, lo mandamos a la pantalla de login
  if (!USUARIO) {
    window.location.href = "index.html";
    return;
  }

  const nav = document.getElementById("nav");

  // La pagina actual (para resaltar su enlace en el menu)
  const paginaActual = (window.location.pathname.split("/").pop() || "app.html").toLowerCase();

  // El rol tiene un color distinto segun sea casual/moderador/super
  let rolTexto = "";
  if (USUARIO.rol === "supermoderador") rolTexto = '<span class="rol">SUPER MOD</span>';
  else if (USUARIO.rol === "moderador") rolTexto = '<span class="rol">MOD</span>';

  const colorPerfil = USUARIO.personalizacion && USUARIO.personalizacion.color;
  const estiloColor = colorPerfil && colorPerfil !== "verde" ? ' style="color:var(--' + colorPerfil + ')"' : "";

  function enlace(pagina, etiqueta, icono) {
    const activa = pagina === paginaActual ? " class=\"activo\"" : "";
    const ic = icono ? '<span class="' + icono + '"></span>' : "";
    return '<a href="' + pagina + '"' + activa + ">" + ic + etiqueta + "</a>";
  }

  nav.innerHTML =
    '<span class="logo">MATH$_TERMINAL</span>' +
    enlace("app.html", "INICIO", "i-inicio") +
    enlace("lecciones.html", "LECCIONES", "i-lecciones") +
    enlace("ejercicios.html", "EJERCICIOS", "i-ejercicios") +
    enlace("pvp.html", "PVP", "i-pvp") +
    enlace("mensajes.html", "MENSAJES<span id=\"navNoLeidos\" class=\"nav-badge oculto\">0</span>", "i-mensajes") +
    enlace("perfil.html", "PERFIL", "i-perfil") +
    (USUARIO.rol === "moderador" || USUARIO.rol === "supermoderador" ? enlace("moderacion.html", "MODERACIÓN", "i-moderacion") : "") +
    '<span class="usuario" id="navUsuario">' + rolTexto + " " +
    '<span' + estiloColor + ">@" + escapar(USUARIO.nombre) + "</span>" +
    ' <span class="chico">★ ' + USUARIO.estrellas + " · ELO " + USUARIO.elo + "</span>" +
    ' <button data-tema-btn onclick="alternarTema()" style="margin-left:8px"></button>' +
    ' <button class="segundo" onclick="salir()" style="margin-left:6px">[ SALIR ]</button></span>';

  actualizarBotonesTema();

  // Mostramos cuantos mensajes sin leer tiene (si alguno)
  pedir("/api/mensajes").then(function (r) {
    if (!r.ok || !r.noLeidos) return;
    const badge = document.getElementById("navNoLeidos");
    if (badge) {
      badge.textContent = r.noLeidos;
      badge.classList.remove("oculto");
    }
  }).catch(function () {});

  // Pie de pagina (se crea una sola vez, como la ultima linea de una consola)
  if (!document.getElementById("pie")) {
    const pie = document.createElement("div");
    pie.id = "pie";
    pie.className = "pie";
    pie.innerHTML =
      '<span class="i-terminal"></span><span>MATH$_TERMINAL v1.0 :: estrellas y ELO</span>' +
      '<span>consola: ACTIVA</span>';
    document.body.appendChild(pie);
  }
}

// ------------------------------------------------------------
// salir()
// Cierra la sesion y vuelve a la pantalla de login.
// ------------------------------------------------------------
async function salir() {
  await pedir("/api/logout", {});
  window.location.href = "index.html";
}

// ------------------------------------------------------------
// refrescarNav()
// Vuelve a pedir el usuario y redibuja la barra (por ejemplo,
// despues de ganar estrellas para que se actualicen).
// ------------------------------------------------------------
async function refrescarNav() {
  await cargarNav();
}

// ------------------------------------------------------------
// nombreLindo(nombre)
// Le pone la primera letra en mayuscula a un nombre.
// ------------------------------------------------------------
function nombreLindo(nombre) {
  return escapar(nombre.charAt(0).toUpperCase() + nombre.slice(1));
}
