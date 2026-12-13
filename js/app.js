/*
  UniGo · lógica de la aplicación
  Navegación por hash (#/inicio, #/rutas, ...), estado guardado en localStorage
  y una función de "pintado" por cada pantalla del wireframe (W-01 a W-13).
*/

/* ---------- Estado ---------- */
const CLAVE = "unigo-estado-v1";

function copia(obj) { return JSON.parse(JSON.stringify(obj)); }

// En la vista previa de la página del proyecto se usa una sesión de ejemplo que no se guarda
const VISTA_PREVIA = new URLSearchParams(location.search).has("vista-previa");

function cargarEstado() {
  if (VISTA_PREVIA) {
    return { ...copia(DATOS_INICIALES), usuario: { nombre: "Karen Ortegón", correo: "karen.ortegon@upb.edu.co",
      programa: "Ingeniería de Sistemas", rol: "Pasajera", rutaFavorita: "R1", jornada: "Nocturna" } };
  }
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado) return JSON.parse(guardado);
  } catch (e) { /* el navegador no permite guardar: se usa la memoria */ }
  return { ...copia(DATOS_INICIALES), usuario: null };
}

let estado = cargarEstado();

/* Modo noche (v1.1): usa la preferencia guardada o la del sistema */
function aplicarTema() {
  const oscuroSistema = window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  const tema = estado.tema || (oscuroSistema ? "oscuro" : "claro");
  document.documentElement.dataset.tema = tema;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = tema === "oscuro" ? "#0E1726" : "#1E3A5F";
  return tema;
}
aplicarTema();

/* Cuenta las navegaciones dentro de la app para que «Volver» no saque del sitio */
let navegacionesInternas = 0;

function guardar() {
  if (VISTA_PREVIA) return;
  try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) { /* sin almacenamiento */ }
}

function restablecer() {
  const { usuario, tema } = estado;
  estado = { ...copia(DATOS_INICIALES), usuario, tema };
  guardar();
}

/* ---------- Utilidades ---------- */
const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

function esc(texto) {
  return String(texto ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function pesos(valor) {
  return "$" + Number(valor).toLocaleString("es-CO");
}

function primerNombre() {
  return (estado.usuario?.nombre || "Estudiante").split(" ")[0];
}

function iniciales(nombre) {
  return nombre.split(" ").filter(Boolean).slice(0, 2).map(p => p[0].toUpperCase()).join("");
}

function ir(ruta) { location.hash = "#/" + ruta; }

let temporizadorToast;
function aviso(texto, tipo = "ok") {
  const t = $("#toast");
  t.innerHTML = icono(tipo === "ok" ? "check" : "info") + `<span>${esc(texto)}</span>`;
  t.className = "toast visible " + tipo;
  clearTimeout(temporizadorToast);
  temporizadorToast = setTimeout(() => { t.className = "toast"; }, 4000);
}

function insigniaEstado(estadoRuta) {
  const mapa = {
    "A tiempo": ["ok", "check"],
    "Retrasada": ["warn", "clock"],
    "Sin servicio": ["muted", "x"],
    "Pendiente": ["info", "clock"],
    "Aceptada": ["ok", "check"],
    "Rechazada": ["danger", "x"]
  };
  const [clase, ic] = mapa[estadoRuta] || ["muted", "info"];
  return `<span class="badge badge-${clase}">${icono(ic)}${esc(estadoRuta)}</span>`;
}

function verificado(texto = "Verificado UPB") {
  return `<span class="badge badge-ok badge-soft">${icono("shield")}${esc(texto)}</span>`;
}

function barraSuperior(titulo, volver = true, extra = "") {
  return `<header class="topbar">
    ${volver ? `<button class="icon-btn" data-accion="volver" aria-label="Volver">${icono("back")}</button>` : ""}
    <h1 class="topbar-title">${esc(titulo)}</h1>
    ${extra}
  </header>`;
}

function bannerAlerta(alerta, conAccion = true) {
  if (!alerta) return "";
  const ic = alerta.tipo === "Retraso" ? "alert" : alerta.tipo === "Desvío" ? "bus" : "info";
  return `<article class="alert-banner ${alerta.activa ? "" : "alert-old"}" role="status">
    ${icono(ic, "alert-icon")}
    <div>
      <p class="alert-title">${esc(alerta.titulo)}</p>
      <p class="alert-meta">${esc(alerta.meta)}</p>
      ${conAccion && alerta.activa ? `<a class="link-strong" href="#/viajes">Buscar un viaje compartido ${icono("chevron")}</a>` : ""}
    </div>
  </article>`;
}

function tarjetaViaje(v) {
  return `<a class="card trip-card" href="#/viaje/${v.id}">
    <div class="trip-head">
      <span class="avatar">${esc(v.iniciales)}</span>
      <div class="trip-who">
        <p class="trip-name">${esc(v.conductor.split(" ")[0])} ${esc(v.conductor.split(" ")[1]?.[0] || "")}. ${verificado("Verificado")}</p>
        <p class="muted small">${esc(v.programa)}</p>
      </div>
      <p class="trip-time">${esc(v.hora)}</p>
    </div>
    <div class="trip-meta">
      <span>${icono("pin")}${esc(v.zona)}</span>
      <span>${icono("users")}${v.cuposLibres} ${v.cuposLibres === 1 ? "cupo" : "cupos"}</span>
      <span>${icono("cash")}${pesos(v.aporte)}</span>
    </div>
  </a>`;
}

function tarjetaRuta(r) {
  return `<a class="card route-card" href="#/ruta/${r.id}">
    <div class="route-head">
      <h3>${esc(r.nombre)}</h3>
      ${insigniaEstado(r.estado)}
    </div>
    <p class="route-dir">${esc(r.origen)} → ${esc(r.destino)}</p>
    <div class="route-meta">
      <span>${icono("clock")}Próxima: ${esc(r.proxima)}</span>
      <span class="chip-static">${esc(r.jornada)}</span>
    </div>
  </a>`;
}

/* ---------- Pantallas ---------- */
const PANTALLAS = {};
const SIN_NAVEGACION = ["login", "registro", "verificar"];

/* W-01 Inicio de sesión */
PANTALLAS.login = () => `
  <section class="screen screen-auth">
    <div class="auth-hero">
      <span class="logo-mark">${icono("bus")}</span>
      <p class="logo-text">UniGo</p>
      <p class="auth-tagline">Tu movilidad en la UPB, en un solo lugar</p>
    </div>
    <form class="card auth-card" id="form-login" novalidate>
      <h1 class="h2">Inicia sesión</h1>
      <div class="field">
        <label for="correo">Correo institucional</label>
        <input id="correo" name="correo" type="email" inputmode="email" autocomplete="username" placeholder="nombre.apellido@upb.edu.co" required>
        <p class="field-error" id="error-correo" hidden>${icono("alert")}<span>Usa tu correo institucional @upb.edu.co</span></p>
      </div>
      <div class="field">
        <label for="clave">Contraseña</label>
        <div class="input-icon">
          <input id="clave" name="clave" type="password" autocomplete="current-password" required>
          <button type="button" class="icon-btn" data-accion="ver-clave" aria-label="Mostrar contraseña">${icono("eye")}</button>
        </div>
        <p class="field-error" id="error-clave" hidden>${icono("alert")}<span>Escribe tu contraseña</span></p>
      </div>
      <button class="btn btn-primary btn-block" type="submit" id="btn-ingresar">Ingresar</button>
      <button type="button" class="btn btn-text btn-block" data-accion="olvide">¿Olvidaste tu contraseña?</button>
      <p class="auth-foot">¿Aún no tienes cuenta? <a href="#/registro" class="link-strong">Crear cuenta</a></p>
    </form>
    <p class="demo-note">${icono("info")} Prototipo académico: ingresa con cualquier correo @upb.edu.co y cualquier contraseña.</p>
  </section>`;

PANTALLAS.login.alMontar = () => {
  $("#form-login").addEventListener("submit", e => {
    e.preventDefault();
    const correo = $("#correo").value.trim().toLowerCase();
    const clave = $("#clave").value;
    const correoOk = /^[^\s@]+@upb\.edu\.co$/.test(correo);
    $("#error-correo").hidden = correoOk;
    $("#correo").classList.toggle("is-error", !correoOk);
    $("#error-clave").hidden = clave.length > 0;
    $("#clave").classList.toggle("is-error", clave.length === 0);
    if (!correoOk || !clave) return;

    const btn = $("#btn-ingresar");
    btn.disabled = true;
    btn.innerHTML = `<span class="spinner"></span>Validando…`;
    setTimeout(() => {
      const nombre = estado.usuario?.correo === correo ? estado.usuario.nombre : nombreDesdeCorreo(correo);
      estado.usuario = {
        nombre, correo,
        programa: estado.usuario?.programa || "Ingeniería de Sistemas",
        rol: estado.usuario?.rol || "Pasajera",
        rutaFavorita: "R1", jornada: "Nocturna"
      };
      guardar();
      ir("inicio");
    }, 700);
  });
};

function nombreDesdeCorreo(correo) {
  const base = correo.split("@")[0].split(/[._-]/).filter(Boolean);
  if (!base.length) return "Estudiante UPB";
  return base.slice(0, 2).map(p => p[0].toUpperCase() + p.slice(1)).join(" ");
}

/* W-02 Registro */
PANTALLAS.registro = () => `
  <section class="screen">
    ${barraSuperior("Crear cuenta")}
    <form class="content stack" id="form-registro" novalidate>
      <div class="field">
        <label for="r-nombre">Nombre completo</label>
        <input id="r-nombre" autocomplete="name" required>
      </div>
      <div class="field">
        <label for="r-correo">Correo institucional</label>
        <input id="r-correo" type="email" inputmode="email" autocomplete="email" required>
        <p class="field-help">Solo se aceptan correos @upb.edu.co</p>
        <p class="field-error" id="r-error-correo" hidden>${icono("alert")}<span>Usa tu correo institucional @upb.edu.co</span></p>
      </div>
      <div class="field">
        <label for="r-programa">Programa académico</label>
        <select id="r-programa">${PROGRAMAS.map(p => `<option>${esc(p)}</option>`).join("")}</select>
      </div>
      <fieldset class="field">
        <legend>¿Cómo vas a usar UniGo?</legend>
        <div class="role-grid">
          <label class="role-card"><input type="radio" name="rol" value="Pasajera" checked>${icono("bus")}<span>Pasajero</span></label>
          <label class="role-card"><input type="radio" name="rol" value="Conductora">${icono("car")}<span>Conductor</span></label>
        </div>
      </fieldset>
      <div class="field">
        <label for="r-clave">Contraseña</label>
        <input id="r-clave" type="password" autocomplete="new-password" required>
        <ul class="rules" id="reglas">
          <li data-regla="largo">${icono("check")}Mínimo 8 caracteres</li>
          <li data-regla="numero">${icono("check")}Al menos un número</li>
          <li data-regla="mayus">${icono("check")}Al menos una mayúscula</li>
        </ul>
      </div>
      <button class="btn btn-primary btn-block" type="submit" id="btn-crear" disabled>Crear cuenta</button>
    </form>
  </section>`;

PANTALLAS.registro.alMontar = () => {
  const clave = $("#r-clave");
  const reglas = {
    largo: v => v.length >= 8,
    numero: v => /\d/.test(v),
    mayus: v => /[A-ZÁÉÍÓÚÑ]/.test(v)
  };
  const revisar = () => {
    const v = clave.value;
    let todas = true;
    for (const [nombre, prueba] of Object.entries(reglas)) {
      const ok = prueba(v);
      $(`[data-regla="${nombre}"]`).classList.toggle("ok", ok);
      todas = todas && ok;
    }
    const listo = todas && $("#r-nombre").value.trim().length > 2 && $("#r-correo").value.trim().length > 0;
    $("#btn-crear").disabled = !listo;
  };
  ["#r-clave", "#r-nombre", "#r-correo"].forEach(s => $(s).addEventListener("input", revisar));

  $("#form-registro").addEventListener("submit", e => {
    e.preventDefault();
    const correo = $("#r-correo").value.trim().toLowerCase();
    const ok = /^[^\s@]+@upb\.edu\.co$/.test(correo);
    $("#r-error-correo").hidden = ok;
    $("#r-correo").classList.toggle("is-error", !ok);
    if (!ok) return;
    estado.usuario = {
      nombre: $("#r-nombre").value.trim(), correo,
      programa: $("#r-programa").value,
      rol: $('input[name="rol"]:checked').value,
      rutaFavorita: "R1", jornada: "Nocturna", pendienteVerificar: true
    };
    guardar();
    ir("verificar");
  });
};

/* W-02b Verificación de correo */
PANTALLAS.verificar = () => `
  <section class="screen screen-center">
    <span class="big-icon">${icono("mail")}</span>
    <h1 class="h2">Revisa tu correo</h1>
    <p class="muted center">Te enviamos un enlace a <strong>${esc(estado.usuario?.correo || "tu correo institucional")}</strong> para verificar tu cuenta institucional.</p>
    <button class="btn btn-primary btn-block" data-accion="verificado">Ya verifiqué mi correo</button>
  </section>`;

/* W-03 Inicio (panel principal) */
PANTALLAS.inicio = () => {
  const activa = estado.alertas.find(a => a.activa);
  const fav = estado.rutas.find(r => r.id === (estado.usuario?.rutaFavorita || "R1"));
  const nAlertas = estado.alertas.filter(a => a.activa).length;
  return `
  <section class="screen">
    <div class="content stack">
      <div class="greeting">
        <div>
          <h1 class="h1">Hola, ${esc(primerNombre())}</h1>
          ${verificado()}
        </div>
        <a class="icon-btn bell" href="#/alertas" aria-label="Centro de alertas">${icono("bell")}${nAlertas ? `<span class="dot">${nAlertas}</span>` : ""}</a>
      </div>
      <div class="home-grid">
        <div class="stack">
          ${activa ? bannerAlerta(activa) : `<article class="alert-banner alert-ok">${icono("check", "alert-icon")}<div><p class="alert-title">Servicio normal en todas las rutas</p><p class="alert-meta">No hay alertas activas en este momento</p></div></article>`}
          <a class="card next-card" href="#/ruta/${fav.id}">
            <p class="muted">Tu próxima salida</p>
            <p class="next-time">${esc(fav.proxima)}</p>
            <div class="next-foot">
              <p class="strong">${esc(fav.nombre)} · ${esc(fav.origen)} → ${esc(fav.destino)}</p>
              ${insigniaEstado(fav.estado)}
            </div>
          </a>
          <nav class="quick" aria-label="Accesos rápidos">
            <a class="card quick-item" href="#/rutas">${icono("bus")}<span>Rutas</span></a>
            <a class="card quick-item" href="#/viajes">${icono("car")}<span>Buscar viaje</span></a>
            <a class="card quick-item" href="#/paradas">${icono("pin")}<span>Paradas</span></a>
          </nav>
        </div>
        <div class="stack">
          <div class="section-head">
            <h2 class="h3">Viajes que salen pronto</h2>
            <a class="link-strong" href="#/viajes">Ver todos</a>
          </div>
          ${estado.viajes.slice(0, 2).map(tarjetaViaje).join("")}
        </div>
      </div>
    </div>
  </section>`;
};

/* W-03b Centro de alertas */
PANTALLAS.alertas = () => {
  const activas = estado.alertas.filter(a => a.activa);
  const recientes = estado.alertas.filter(a => !a.activa);
  return `
  <section class="screen">
    ${barraSuperior("Centro de alertas")}
    <div class="content stack">
      <p class="overline">Activas</p>
      ${activas.length ? activas.map(a => bannerAlerta(a)).join("") : `<p class="muted">No hay alertas activas.</p>`}
      <p class="overline">Recientes</p>
      ${recientes.map(a => bannerAlerta(a, false)).join("")}
    </div>
  </section>`;
};

/* W-04 Rutas institucionales */
let filtroJornada = "Todas";
let textoBusqueda = "";

PANTALLAS.rutas = () => `
  <section class="screen">
    <div class="content stack">
      <h1 class="h1">Rutas institucionales</h1>
      <div class="field">
        <label for="buscar-ruta">Buscar ruta</label>
        <div class="input-icon left">
          ${icono("search")}
          <input id="buscar-ruta" type="search" placeholder="Buscar por barrio o estación" value="${esc(textoBusqueda)}">
        </div>
      </div>
      <div class="field">
        <p class="label">Filtrar por jornada</p>
        <div class="chips" role="group" aria-label="Filtrar por jornada">
          ${["Todas", "Diurna", "Nocturna"].map(j => `<button type="button" class="chip ${filtroJornada === j ? "active" : ""}" data-jornada="${j}" aria-pressed="${filtroJornada === j}">${j}</button>`).join("")}
        </div>
      </div>
      <p class="muted" id="conteo-rutas"></p>
      <div class="stack" id="lista-rutas"></div>
    </div>
  </section>`;

PANTALLAS.rutas.alMontar = () => {
  const pintar = () => {
    const t = textoBusqueda.toLowerCase();
    const lista = estado.rutas.filter(r =>
      (filtroJornada === "Todas" || r.jornada === filtroJornada) &&
      (!t || [r.nombre, r.origen, r.destino, ...r.paradas.map(p => p.nombre)].join(" ").toLowerCase().includes(t))
    );
    const n = lista.length;
    const jornada = filtroJornada === "Todas" ? "" : " " + filtroJornada.toLowerCase() + (n === 1 ? "" : "s");
    $("#conteo-rutas").textContent = `Mostrando ${n} ${n === 1 ? "ruta" : "rutas"}${jornada}`;
    $("#lista-rutas").innerHTML = lista.length ? lista.map(tarjetaRuta).join("") :
      `<div class="empty">${icono("search")}<p>No encontramos rutas con ese filtro.</p></div>`;
  };
  $$(".chip[data-jornada]").forEach(b => b.addEventListener("click", () => {
    filtroJornada = b.dataset.jornada;
    $$(".chip[data-jornada]").forEach(x => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", x === b); });
    pintar();
  }));
  $("#buscar-ruta").addEventListener("input", e => { textoBusqueda = e.target.value; pintar(); });
  pintar();
};

/* W-05 Detalle de ruta */
PANTALLAS.ruta = (id) => {
  const r = estado.rutas.find(x => x.id === id) || estado.rutas[0];
  const alerta = estado.alertas.find(a => a.activa && a.ruta === r.id);
  const esFavorita = estado.usuario?.rutaFavorita === r.id;
  const estrella = `<button class="icon-btn fav-btn" data-accion="favorita" data-id="${r.id}" aria-pressed="${esFavorita}"
      aria-label="${esFavorita ? "Ruta favorita" : "Marcar como ruta favorita"}" title="${esFavorita ? "Es tu ruta favorita" : "Marcar como favorita"}">${icono("star")}</button>`;
  return `
  <section class="screen">
    ${barraSuperior(r.nombre, true, estrella)}
    <div class="content stack">
      ${alerta ? `<article class="alert-banner" role="status">${icono("alert", "alert-icon")}<div><p class="alert-title">${esc(alerta.titulo)}</p><p class="alert-meta">Vigente hasta las ${esc(alerta.vigente || "—")}</p></div></article>` : ""}
      <article class="card">
        <p class="muted small">Recorrido</p>
        <div class="route-head">
          <h2 class="h3">${esc(r.origen)} → ${esc(r.destino)}</h2>
          <span class="chip-static">${esc(r.jornada)}</span>
        </div>
        <p class="muted small icon-line">${icono("clock")}${esc(r.frecuencia)}</p>
        <ol class="timeline">
          ${r.paradas.map(p => `<li class="${p.nota ? "key" : ""}">
              <div><p class="stop-name">${esc(p.nombre)}</p>${p.nota ? `<p class="muted small">${esc(p.nota)}</p>` : ""}</div>
              <span class="stop-time">${esc(p.hora)}</span>
            </li>`).join("")}
        </ol>
      </article>
      <a class="btn btn-secondary btn-block" href="#/paradas">Ver paradas de transporte público</a>
      <a class="btn btn-text btn-block" href="#/viajes">¿Prefieres un viaje compartido?</a>
    </div>
  </section>`;
};

/* W-11 Paradas cercanas */
PANTALLAS.paradas = () => `
  <section class="screen">
    ${barraSuperior("Paradas cercanas al campus")}
    <div class="content stack">
      <figure class="campus-map" aria-label="Esquema del campus con tres accesos">
        <svg viewBox="0 0 340 180" role="img">
          <rect x="1" y="1" width="338" height="178" rx="12" class="map-bg"/>
          <path d="M0 60 H340 M0 130 H340 M90 0 V180 M250 0 V180" class="map-road"/>
          <rect x="120" y="70" width="100" height="50" rx="8" class="map-campus"/>
          <text x="170" y="100" text-anchor="middle" class="map-label">Campus UPB</text>
          <g class="map-pin"><circle cx="60" cy="40" r="13"/><text x="60" y="45" text-anchor="middle">1</text></g>
          <g class="map-pin"><circle cx="290" cy="95" r="13"/><text x="290" y="100" text-anchor="middle">2</text></g>
          <g class="map-pin"><circle cx="170" cy="155" r="13"/><text x="170" y="160" text-anchor="middle">3</text></g>
        </svg>
      </figure>
      ${estado.paradasCercanas.map(p => `
        <article class="card stop-card">
          <span class="stop-n">${p.n}</span>
          <div class="grow"><p class="strong">${esc(p.nombre)}</p><p class="muted small">${esc(p.acceso)} · ${esc(p.tipo)}</p></div>
          <div class="stop-actions">
            <span class="walk">${icono("walk")}${p.minutos} min</span>
            <a class="link-strong small" href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${encodeURIComponent(p.mapa || p.nombre)}" target="_blank" rel="noopener">Cómo llegar ${icono("external")}<span class="sr-only"> (abre Google Maps)</span></a>
          </div>
        </article>`).join("")}
      <p class="muted small">Tiempos estimados a pie desde cada acceso. «Cómo llegar» abre la ruta caminando en Google Maps.</p>
    </div>
  </section>`;

/* W-06 Buscar viaje */
let filtroZona = "";

PANTALLAS.viajes = () => {
  const pendientes = estado.misSolicitudes.filter(s => s.estado === "Pendiente").length;
  return `
  <section class="screen">
    <div class="content stack">
      <div class="section-head">
        <h1 class="h1">Viajes compartidos</h1>
        <a class="btn btn-secondary btn-sm" href="#/mis-viajes">Mis viajes ${pendientes ? `<span class="count">${pendientes}</span>` : ""}</a>
      </div>
      <form class="card stack" id="form-buscar" role="search">
        <div class="field">
          <label for="zona">¿Hacia dónde vas?</label>
          <input id="zona" list="zonas" placeholder="Ej.: Laureles – Estadio" value="${esc(filtroZona)}">
          <datalist id="zonas">${[...new Set(estado.viajes.map(v => v.zona))].map(z => `<option value="${esc(z)}">`).join("")}</datalist>
        </div>
        <div class="field">
          <label for="hora">Hora de salida</label>
          <select id="hora"><option value="">Cualquier hora</option><option>6:30 p. m.</option><option>7:00 p. m.</option><option>7:30 p. m.</option></select>
        </div>
        <button class="btn btn-primary btn-block" type="submit">Buscar viajes</button>
      </form>
      <div class="section-head">
        <h2 class="h3" id="conteo-viajes"></h2>
        <a class="link-strong" href="#/publicar">¿Tienes carro? Publica</a>
      </div>
      <div class="stack" id="lista-viajes"></div>
    </div>
  </section>`;
};

PANTALLAS.viajes.alMontar = () => {
  const pintar = () => {
    const z = $("#zona").value.trim().toLowerCase();
    const h = $("#hora").value;
    const lista = estado.viajes.filter(v =>
      (!z || v.zona.toLowerCase().includes(z.split(/[–-]/)[0].trim())) && (!h || v.hora === h));
    $("#conteo-viajes").textContent = `${lista.length} ${lista.length === 1 ? "viaje disponible" : "viajes disponibles"}`;
    $("#lista-viajes").innerHTML = lista.length ? lista.map(tarjetaViaje).join("") :
      `<div class="empty">${icono("car")}<p>No hay viajes para esa búsqueda.</p><a class="btn btn-secondary btn-sm" href="#/publicar">Publica el tuyo</a></div>`;
  };
  $("#form-buscar").addEventListener("submit", e => { e.preventDefault(); filtroZona = $("#zona").value; pintar(); });
  pintar();
};

/* W-07 Detalle de viaje */
PANTALLAS.viaje = (id) => {
  const v = estado.viajes.find(x => x.id === id) || estado.viajes[0];
  const yaPedido = estado.misSolicitudes.some(s => s.viajeId === v.id && s.estado !== "Cancelada");
  return `
  <section class="screen">
    ${barraSuperior("Detalle del viaje")}
    <div class="content stack">
      <article class="card">
        <div class="driver">
          <span class="avatar avatar-lg">${esc(v.iniciales)}</span>
          <div>
            <h2 class="h3">${esc(v.conductor)}</h2>
            <p class="muted">${esc(v.programa)} · Conductor</p>
            ${verificado()}
            <p class="muted small">Validó su identidad con el correo @upb.edu.co</p>
          </div>
        </div>
        <ul class="rows">
          <li>${icono("pin")}<div><p class="strong">Punto de encuentro</p><p class="muted">${esc(v.encuentro)}</p></div></li>
          <li>${icono("clock")}<div><p class="strong">${esc(v.dia)}, ${esc(v.hora)}</p><p class="muted">Hacia ${esc(v.zona)}</p></div></li>
          <li>${icono("users")}<div><p class="strong">${v.cuposLibres} de ${v.cuposTotal} cupos libres</p></div></li>
          <li>${icono("cash")}<div><p class="strong">${pesos(v.aporte)} aporte sugerido</p><p class="muted">Se acuerda en persona con el conductor</p></div></li>
        </ul>
      </article>
      <p class="privacy">${icono("lock")}Por tu seguridad, UniGo no muestra teléfonos ni direcciones. Solo verás el nombre, el programa y el punto de encuentro.</p>
      <button class="btn btn-primary btn-block" data-accion="pedir-cupo" data-id="${v.id}" ${yaPedido || v.cuposLibres === 0 ? "disabled" : ""}>
        ${yaPedido ? "Ya enviaste una solicitud" : v.cuposLibres === 0 ? "Sin cupos disponibles" : "Solicitar cupo"}
      </button>
    </div>
  </section>`;
};

/* W-08a Confirmar solicitud (ventana superpuesta) */
function abrirConfirmacion(id) {
  const v = estado.viajes.find(x => x.id === id);
  const modal = $("#modal");
  modal.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="titulo-modal">
      <span class="sheet-grip"></span>
      <h2 class="h2" id="titulo-modal">¿Solicitar un cupo?</h2>
      <p class="muted">Le enviaremos tu solicitud a ${esc(v.conductor.split(" ")[0])}. Te avisaremos cuando la acepte o la rechace.</p>
      <ul class="rows compact">
        <li>${icono("clock")}<p class="strong">${esc(v.dia)}, ${esc(v.hora)}</p></li>
        <li>${icono("pin")}<p class="strong">${esc(v.encuentro)}</p></li>
      </ul>
      <div class="sheet-actions">
        <button class="btn btn-secondary" data-accion="cerrar-modal">Cancelar</button>
        <button class="btn btn-primary" data-accion="confirmar-cupo" data-id="${v.id}">Confirmar</button>
      </div>
    </div>`;
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add("open"));
  $('[data-accion="confirmar-cupo"]', modal).focus();
}

function cerrarModal() {
  const modal = $("#modal");
  modal.classList.remove("open");
  setTimeout(() => { modal.hidden = true; modal.innerHTML = ""; }, 180);
}

/* W-08 Solicitud enviada */
PANTALLAS.enviada = (id) => {
  const v = estado.viajes.find(x => x.id === id) || estado.viajes[0];
  return `
  <section class="screen screen-center">
    <span class="big-icon ok">${icono("check")}</span>
    <h1 class="h2">Solicitud enviada</h1>
    ${insigniaEstado("Pendiente")}
    <p class="muted center">${esc(v.conductor.split(" ")[0])} recibirá tu solicitud. Mientras tanto, el cupo queda apartado para ti por 10 minutos.</p>
    <a class="btn btn-primary btn-block" href="#/mis-viajes">Ir a mis viajes</a>
    <a class="btn btn-text btn-block" href="#/inicio">Volver al inicio</a>
  </section>`;
};

/* W-09 Publicar viaje */
PANTALLAS.publicar = () => `
  <section class="screen">
    ${barraSuperior("Publicar viaje")}
    <form class="content" id="form-publicar" novalidate>
      <div class="card stack">
        <div class="field">
          <label for="p-encuentro">Punto de encuentro</label>
          <select id="p-encuentro">${PUNTOS_ENCUENTRO.map(p => `<option>${esc(p)}</option>`).join("")}</select>
        </div>
        <div class="field">
          <label for="p-zona">Destino o zona</label>
          <input id="p-zona" placeholder="Ej.: Laureles – Estadio" required>
          <p class="field-error" id="p-error-zona" hidden>${icono("alert")}<span>Escribe hacia dónde vas</span></p>
        </div>
        <div class="field two">
          <div>
            <label for="p-dia">Día</label>
            <select id="p-dia"><option>Hoy</option><option selected>Mañana</option></select>
          </div>
          <div>
            <label for="p-hora">Hora de salida</label>
            <input id="p-hora" type="time" value="18:30" required>
          </div>
        </div>
        <div class="field">
          <p class="label" id="lbl-cupos">Cupos disponibles</p>
          <div class="stepper" role="group" aria-labelledby="lbl-cupos">
            <button type="button" class="icon-btn boxed" data-paso="-1" aria-label="Quitar un cupo">${icono("minus")}</button>
            <output id="p-cupos" aria-live="polite">3</output>
            <button type="button" class="icon-btn boxed" data-paso="1" aria-label="Agregar un cupo">${icono("plus")}</button>
            <span class="muted small">De 1 a 4</span>
          </div>
        </div>
        <div class="field">
          <label for="p-aporte">Aporte sugerido (COP)</label>
          <input id="p-aporte" type="number" min="0" step="500" value="4000" inputmode="numeric">
          <p class="field-help">Se acuerda en persona; UniGo no procesa pagos.</p>
        </div>
        <button class="btn btn-primary btn-block" type="submit">Publicar viaje</button>
      </div>
    </form>
  </section>`;

PANTALLAS.publicar.alMontar = () => {
  let cupos = 3;
  $$("[data-paso]").forEach(b => b.addEventListener("click", () => {
    cupos = Math.min(4, Math.max(1, cupos + Number(b.dataset.paso)));
    $("#p-cupos").textContent = cupos;
    $('[data-paso="-1"]').disabled = cupos === 1;
    $('[data-paso="1"]').disabled = cupos === 4;
  }));
  $("#form-publicar").addEventListener("submit", e => {
    e.preventDefault();
    const zona = $("#p-zona").value.trim();
    $("#p-error-zona").hidden = !!zona;
    $("#p-zona").classList.toggle("is-error", !zona);
    if (!zona) return;
    const [hh, mm] = $("#p-hora").value.split(":").map(Number);
    const hora = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, "0")} ${hh < 12 ? "a. m." : "p. m."}`;
    estado.misViajes.unshift({
      id: "M" + Date.now(), dia: $("#p-dia").value, hora, zona, cupos,
      aporte: Number($("#p-aporte").value || 0), encuentro: $("#p-encuentro").value
    });
    guardar();
    aviso("Tu viaje quedó publicado");
    ir("mis-viajes/conductor");
  });
};

/* W-10 Mis viajes y solicitudes */
PANTALLAS["mis-viajes"] = (pestana) => {
  const tab = pestana === "conductor" ? "conductor" : (pestana === "pasajero" ? "pasajero" : (estado.misSolicitudes.length ? "pasajero" : "conductor"));
  const pasajero = estado.misSolicitudes.length ? estado.misSolicitudes.map(s => {
    const v = estado.viajes.find(x => x.id === s.viajeId);
    return `<article class="card stack-sm">
      <div class="trip-head">
        <span class="avatar">${esc(v.iniciales)}</span>
        <div class="trip-who"><p class="strong">${esc(v.conductor)}</p><p class="muted small">${esc(v.dia)}, ${esc(v.hora)} · ${esc(v.zona)}</p></div>
        ${insigniaEstado(s.estado)}
      </div>
      ${s.estado === "Pendiente" ? `<button class="btn btn-danger btn-sm" data-accion="cancelar-solicitud" data-id="${s.id}">Cancelar solicitud</button>` : ""}
    </article>`;
  }).join("") : `<div class="empty">${icono("inbox")}<p>Aún no has solicitado cupos.</p><a class="btn btn-secondary btn-sm" href="#/viajes">Buscar un viaje</a></div>`;

  const pendientes = estado.solicitudesRecibidas.filter(s => s.estado === "Pendiente");
  const resueltas = estado.solicitudesRecibidas.filter(s => s.estado !== "Pendiente");
  const proximo = estado.misViajes[0];
  const conductor = `
    <p class="overline">Solicitudes pendientes${proximo ? ` · ${esc(proximo.dia)} ${esc(proximo.hora)}` : ""}</p>
    ${pendientes.length ? pendientes.map(s => `
      <article class="card stack-sm">
        <div class="trip-head">
          <span class="avatar">${esc(s.iniciales)}</span>
          <div class="trip-who"><p class="strong">${esc(s.nombre)} ${verificado()}</p><p class="muted small">${esc(s.programa)}</p></div>
        </div>
        <div class="two-actions">
          <button class="btn btn-secondary" data-accion="responder" data-id="${s.id}" data-respuesta="Rechazada">Rechazar</button>
          <button class="btn btn-primary" data-accion="responder" data-id="${s.id}" data-respuesta="Aceptada">Aceptar</button>
        </div>
      </article>`).join("") : `<p class="muted">No tienes solicitudes pendientes.</p>`}
    ${resueltas.length ? `<p class="overline">Respondidas</p>${resueltas.map(s => `
      <article class="card row-between"><div><p class="strong">${esc(s.nombre)}</p><p class="muted small">${esc(s.programa)}</p></div>${insigniaEstado(s.estado)}</article>`).join("")}` : ""}
    <p class="overline">Viajes publicados</p>
    ${estado.misViajes.map(m => `
      <a class="card" href="#/publicar">
        <p class="strong">${esc(m.dia)}, ${esc(m.hora)} · ${esc(m.zona)}</p>
        <p class="muted small">${m.cupos} ${m.cupos === 1 ? "cupo" : "cupos"} · ${pesos(m.aporte)} sugerido · ${esc(m.encuentro)}</p>
      </a>`).join("")}
    <a class="btn btn-secondary btn-block" href="#/publicar">${icono("plus")}Publicar otro viaje</a>`;

  return `
  <section class="screen">
    ${barraSuperior("Mis viajes y solicitudes")}
    <div class="tabs" role="tablist">
      <a role="tab" href="#/mis-viajes/pasajero" class="${tab === "pasajero" ? "active" : ""}" aria-selected="${tab === "pasajero"}">Como pasajero</a>
      <a role="tab" href="#/mis-viajes/conductor" class="${tab === "conductor" ? "active" : ""}" aria-selected="${tab === "conductor"}">Como conductor</a>
    </div>
    <div class="content stack">${tab === "pasajero" ? pasajero : conductor}</div>
  </section>`;
};

/* W-12 Perfil */
PANTALLAS.perfil = () => {
  const u = estado.usuario;
  const fav = estado.rutas.find(r => r.id === u.rutaFavorita) || estado.rutas[0];
  return `
  <section class="screen">
    <div class="content stack">
      <div class="profile-head">
        <span class="avatar avatar-xl">${esc(iniciales(u.nombre))}</span>
        <h1 class="h2">${esc(u.nombre)}</h1>
        <p class="muted">${esc(u.programa)} · ${esc(u.rol)}</p>
        ${verificado()}
      </div>
      <ul class="card rows">
        <li>${icono("mail")}<div><p class="muted small">Correo</p><p>${esc(u.correo)}</p></div></li>
        <li>${icono("bus")}<div><p class="muted small">Ruta favorita</p><p>${esc(fav.nombre)} · ${esc(fav.destino)}</p></div></li>
        <li>${icono("clock")}<div><p class="muted small">Jornada</p><p>${esc(u.jornada)}</p></div></li>
      </ul>
      <div class="card switch-row">
        <div><p class="strong">Modo noche</p><p class="muted small">Colores oscuros para usar la app de noche sin encandilarse</p></div>
        <label class="switch"><input type="checkbox" id="tema-oscuro" ${document.documentElement.dataset.tema === "oscuro" ? "checked" : ""} aria-label="Modo noche"><span></span></label>
      </div>
      <button class="btn btn-secondary btn-block" data-accion="editar-perfil">Editar perfil</button>
      <a class="btn btn-text btn-block" href="#/admin">${icono("speaker")}Ver panel del coordinador (demo)</a>
      <button class="btn btn-text btn-block muted" data-accion="restablecer">${icono("refresh")}Restablecer datos de ejemplo</button>
      <button class="btn btn-danger btn-block" data-accion="salir">${icono("logout")}Cerrar sesión</button>
      <a class="btn btn-text btn-block" href="index.html">${icono("info")}Página del proyecto</a>
      <p class="version">UniGo v${VERSION}</p>
    </div>
  </section>`;
};

PANTALLAS.perfil.alMontar = () => {
  $("#tema-oscuro").addEventListener("change", e => {
    estado.tema = e.target.checked ? "oscuro" : "claro";
    guardar();
    aplicarTema();
    aviso(e.target.checked ? "Modo noche activado" : "Modo noche desactivado");
  });
};

/* W-13 Publicar alerta (coordinador) */
PANTALLAS.admin = () => `
  <section class="screen">
    ${barraSuperior("Panel del coordinador")}
    <div class="content admin-grid">
      <form class="card stack" id="form-alerta" novalidate>
        <h2 class="h3">Nueva alerta</h2>
        <div class="field">
          <label for="a-tipo">Tipo</label>
          <select id="a-tipo"><option>Retraso</option><option>Desvío</option><option>Informativa</option></select>
        </div>
        <div class="field">
          <label for="a-ruta">Ruta afectada</label>
          <select id="a-ruta">${estado.rutas.map(r => `<option value="${r.id}">${esc(r.nombre)} · ${esc(r.destino)}</option>`).join("")}</select>
        </div>
        <div class="field">
          <label for="a-mensaje">Mensaje <span class="muted" id="a-contador">(0/90)</span></label>
          <input id="a-mensaje" maxlength="90" placeholder="Ej.: Retraso de 10-15 min por lluvia en sector Laureles" required>
          <p class="field-error" id="a-error" hidden>${icono("alert")}<span>Escribe el mensaje de la alerta</span></p>
        </div>
        <div class="field">
          <label for="a-vigencia">Vigente hasta</label>
          <input id="a-vigencia" type="time" value="20:00">
        </div>
        <p class="label">Vista previa</p>
        <div id="a-preview"></div>
        <button class="btn btn-primary btn-block" type="submit">Publicar alerta</button>
      </form>
      <div class="stack">
        <h2 class="h3">Alertas activas</h2>
        <div class="stack" id="a-activas"></div>
      </div>
    </div>
  </section>`;

PANTALLAS.admin.alMontar = () => {
  const hora12 = v => { const [h, m] = v.split(":").map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "a. m." : "p. m."}`; };
  const vista = () => {
    const msg = $("#a-mensaje").value.trim();
    const ruta = estado.rutas.find(r => r.id === $("#a-ruta").value);
    $("#a-contador").textContent = `(${$("#a-mensaje").value.length}/90)`;
    $("#a-preview").innerHTML = bannerAlerta({
      tipo: $("#a-tipo").value, activa: true,
      titulo: msg || "El mensaje aparecerá aquí",
      meta: `${ruta.nombre} · Ahora`
    }, false);
  };
  const activas = () => {
    const lista = estado.alertas.filter(a => a.activa);
    $("#a-activas").innerHTML = lista.length ? lista.map(a => `
      <article class="card stack-sm">
        <p class="strong">${esc(a.titulo)}</p>
        <p class="muted small">${esc(a.meta)}</p>
        <button class="btn btn-secondary btn-sm" data-accion="retirar-alerta" data-id="${a.id}">Retirar alerta</button>
      </article>`).join("") : `<p class="muted">No hay alertas activas.</p>`;
  };
  ["#a-tipo", "#a-ruta", "#a-mensaje"].forEach(s => $(s).addEventListener("input", vista));
  $("#form-alerta").addEventListener("submit", e => {
    e.preventDefault();
    const msg = $("#a-mensaje").value.trim();
    $("#a-error").hidden = !!msg;
    $("#a-mensaje").classList.toggle("is-error", !msg);
    if (!msg) return;
    const ruta = estado.rutas.find(r => r.id === $("#a-ruta").value);
    const ahora = new Date();
    const horaPub = hora12(`${ahora.getHours()}:${ahora.getMinutes()}`);
    estado.alertas.forEach(a => { if (a.ruta === ruta.id) a.activa = false; });
    estado.alertas.unshift({
      id: "A" + Date.now(), tipo: $("#a-tipo").value, ruta: ruta.id, titulo: msg, activa: true,
      meta: `${ruta.nombre} · Publicado a las ${horaPub} por Transporte UPB`,
      vigente: hora12($("#a-vigencia").value || "20:00")
    });
    if ($("#a-tipo").value === "Retraso") ruta.estado = "Retrasada";
    guardar();
    aviso("Alerta publicada. Ya la ven los estudiantes.");
    ir("inicio");
  });
  $("#a-activas").addEventListener("click", e => {
    const b = e.target.closest('[data-accion="retirar-alerta"]');
    if (!b) return;
    const a = estado.alertas.find(x => x.id === b.dataset.id);
    a.activa = false;
    const ruta = estado.rutas.find(r => r.id === a.ruta);
    if (ruta && ruta.estado === "Retrasada") ruta.estado = "A tiempo";
    guardar();
    aviso("La alerta se retiró");
    activas();
  });
  vista();
  activas();
};

/* ---------- Acciones generales (delegación de eventos) ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-accion]");
  if (!b) return;
  const accion = b.dataset.accion;

  if (accion === "volver") { navegacionesInternas > 0 ? history.back() : ir("inicio"); }
  if (accion === "favorita") {
    estado.usuario.rutaFavorita = b.dataset.id;
    guardar();
    const r = estado.rutas.find(x => x.id === b.dataset.id);
    aviso(`${r.nombre} quedó como tu ruta favorita`);
    pintar();
  }
  if (accion === "ver-clave") {
    const input = $("#clave");
    const ver = input.type === "password";
    input.type = ver ? "text" : "password";
    b.innerHTML = icono(ver ? "eyeOff" : "eye");
    b.setAttribute("aria-label", ver ? "Ocultar contraseña" : "Mostrar contraseña");
  }
  if (accion === "olvide") aviso("La recuperación de contraseña llegará en la siguiente versión.", "info");
  if (accion === "verificado") {
    if (estado.usuario) delete estado.usuario.pendienteVerificar;
    guardar();
    aviso("Cuenta verificada. Ahora inicia sesión.");
    ir("login");
  }
  if (accion === "pedir-cupo") abrirConfirmacion(b.dataset.id);
  if (accion === "cerrar-modal") cerrarModal();
  if (accion === "confirmar-cupo") {
    estado.misSolicitudes.unshift({ id: "P" + Date.now(), viajeId: b.dataset.id, estado: "Pendiente" });
    guardar();
    cerrarModal();
    ir("enviada/" + b.dataset.id);
  }
  if (accion === "cancelar-solicitud") {
    estado.misSolicitudes = estado.misSolicitudes.filter(s => s.id !== b.dataset.id);
    guardar();
    aviso("Cancelaste la solicitud", "info");
    pintar();
  }
  if (accion === "responder") {
    const s = estado.solicitudesRecibidas.find(x => x.id === b.dataset.id);
    s.estado = b.dataset.respuesta;
    guardar();
    aviso(s.estado === "Aceptada" ? `Aceptaste a ${s.nombre.split(" ")[0]}. Le avisaremos.` : `Rechazaste la solicitud de ${s.nombre.split(" ")[0]}.`, s.estado === "Aceptada" ? "ok" : "info");
    pintar();
  }
  if (accion === "editar-perfil") aviso("La edición del perfil llegará en la siguiente versión.", "info");
  if (accion === "restablecer") { restablecer(); aviso("Se restablecieron los datos de ejemplo"); pintar(); }
  if (accion === "salir") { estado.usuario = null; guardar(); ir("login"); }
});

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !$("#modal").hidden) cerrarModal();
});

$("#modal").addEventListener("click", e => { if (e.target.id === "modal") cerrarModal(); });

/* ---------- Enrutador ---------- */
function pintar() {
  if (!$("#modal").hidden) { $("#modal").hidden = true; $("#modal").classList.remove("open"); $("#modal").innerHTML = ""; }
  const [nombre = "", parametro] = location.hash.replace(/^#\//, "").split("/");
  let pantalla = PANTALLAS[nombre] ? nombre : (estado.usuario ? "inicio" : "login");

  // Sin sesión solo se ven las pantallas de acceso
  if (!estado.usuario && !SIN_NAVEGACION.includes(pantalla)) pantalla = "login";
  if (estado.usuario && !estado.usuario.pendienteVerificar && pantalla === "login" && nombre !== "login") pantalla = "inicio";

  const vista = $("#vista");
  vista.innerHTML = PANTALLAS[pantalla](parametro);
  vista.dataset.pantalla = pantalla;
  if (PANTALLAS[pantalla].alMontar) PANTALLAS[pantalla].alMontar(parametro);

  const conNav = !SIN_NAVEGACION.includes(pantalla);
  document.body.classList.toggle("sin-nav", !conNav);
  const seccion = { inicio: "inicio", alertas: "inicio", rutas: "rutas", ruta: "rutas", paradas: "rutas",
    viajes: "viajes", viaje: "viajes", enviada: "viajes", publicar: "viajes", "mis-viajes": "viajes",
    perfil: "perfil", admin: "perfil" }[pantalla];
  // Contador en la pestaña Viajes: solicitudes que esperan respuesta del conductor
  const pendientes = estado.solicitudesRecibidas.filter(s => s.estado === "Pendiente").length;
  const tabViajes = $('[data-tab="viajes"]');
  $(".nav-badge", tabViajes)?.remove();
  if (pendientes && estado.usuario) tabViajes.insertAdjacentHTML("beforeend", `<i class="nav-badge" aria-label="${pendientes} solicitudes pendientes">${pendientes}</i>`);

  $$("[data-tab]").forEach(t => {
    const activa = t.dataset.tab === seccion;
    t.classList.toggle("active", activa);
    if (activa) t.setAttribute("aria-current", "page"); else t.removeAttribute("aria-current");
  });

  const titulo = { login: "Inicia sesión", registro: "Crear cuenta", verificar: "Verifica tu correo", inicio: "Inicio",
    alertas: "Alertas", rutas: "Rutas", ruta: "Detalle de ruta", paradas: "Paradas cercanas", viajes: "Viajes compartidos",
    viaje: "Detalle del viaje", enviada: "Solicitud enviada", publicar: "Publicar viaje", "mis-viajes": "Mis viajes",
    perfil: "Perfil", admin: "Panel del coordinador" }[pantalla];
  document.title = `${titulo} · UniGo`;
  window.scrollTo(0, 0);
  const h = vista.querySelector("h1");
  if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
}

window.addEventListener("hashchange", () => { navegacionesInternas++; pintar(); });
pintar();
