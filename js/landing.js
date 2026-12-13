/* UniGo · página del proyecto: menú móvil, datos del proyecto y video */

// Menú en móvil
const botonMenu = document.querySelector(".menu-btn");
const menu = document.getElementById("menu");
botonMenu.addEventListener("click", () => {
  const abierto = botonMenu.getAttribute("aria-expanded") === "true";
  botonMenu.setAttribute("aria-expanded", String(!abierto));
  botonMenu.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
  menu.classList.toggle("open", !abierto);
});
menu.addEventListener("click", e => {
  if (e.target.closest("a")) {
    menu.classList.remove("open");
    botonMenu.setAttribute("aria-expanded", "false");
  }
});

// Datos del proyecto (vienen de js/config.js)
document.getElementById("dato-autora").textContent = UNIGO_CONFIG.autora;
document.getElementById("dato-curso").textContent = UNIGO_CONFIG.curso;
document.getElementById("dato-universidad").textContent = UNIGO_CONFIG.universidad;
document.getElementById("pie-anio").textContent = UNIGO_CONFIG.anio;
document.getElementById("link-figma").href = UNIGO_CONFIG.figmaPrototipo;
if (UNIGO_CONFIG.tableroKanban) document.getElementById("link-tablero").href = UNIGO_CONFIG.tableroKanban;
if (UNIGO_CONFIG.registroErrores) document.getElementById("link-issues").href = UNIGO_CONFIG.registroErrores;

// Video: acepta enlaces de YouTube, Google Drive u OneDrive (código o enlace de "Insertar")
function urlParaInsertar(url) {
  if (!url) return null;
  const iframe = url.match(/src="([^"]+)"/);   // si se pega el código <iframe> completo de OneDrive
  if (iframe) url = iframe[1].replace(/&amp;/g, "&");
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtu.be")) return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (u.hostname.includes("youtube.com")) {
      const id = u.searchParams.get("v") || u.pathname.split("/").pop();
      return `https://www.youtube-nocookie.com/embed/${id}`;
    }
    if (u.hostname.includes("drive.google.com")) {
      const partes = u.pathname.split("/");
      const id = partes[partes.indexOf("d") + 1];
      return `https://drive.google.com/file/d/${id}/preview`;
    }
    if (u.pathname.includes("embed") || u.searchParams.has("embed")) return u.href;  // OneDrive / SharePoint
  } catch (e) { /* URL mal escrita */ }
  return null;
}

const esVideoPropio = url => /\.(mp4|webm)(\?.*)?$/i.test(url);

function reproductorPropio(url, portada) {
  const tipo = url.toLowerCase().includes(".webm") ? "video/webm" : "video/mp4";
  const poster = portada ? ` poster="${encodeURI(portada)}"` : "";
  return `<video controls playsinline preload="metadata" loading="lazy" width="1920" height="1080"${poster} aria-label="Video: así construí UniGo">
    <source src="${encodeURI(url)}" type="${tipo}">
    <a href="${encodeURI(url)}">Descargar el video</a>
  </video>`;
}

const caja = document.getElementById("video-box");
const fuente = urlParaInsertar(UNIGO_CONFIG.videoUrl);
if (esVideoPropio(UNIGO_CONFIG.videoUrl)) {
  caja.innerHTML = reproductorPropio(UNIGO_CONFIG.videoUrl, UNIGO_CONFIG.videoPortada);
} else if (fuente) {
  caja.innerHTML = `<iframe src="${fuente}" title="Video: así construí UniGo" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>`;
} else if (UNIGO_CONFIG.videoUrl) {
  // Enlace que no se puede insertar (por ejemplo, un enlace corto de OneDrive): se muestra un botón
  caja.classList.add("pendiente");
  caja.innerHTML = `<div><svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg><p>Video de demostración</p><a class="btn btn-light" href="${encodeURI(UNIGO_CONFIG.videoUrl)}" target="_blank" rel="noopener">Ver el video</a></div>`;
} else {
  caja.classList.add("pendiente");
  caja.innerHTML = `<div><svg class="icon" aria-hidden="true"><use href="#i-play"></use></svg><p>El video de demostración aparecerá aquí.</p></div>`;
}

// Resalta en el menú la sección visible
const enlaces = [...menu.querySelectorAll('a[href^="#"]')];
const observador = new IntersectionObserver(entradas => {
  entradas.forEach(en => {
    if (en.isIntersecting) {
      enlaces.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section[id]").forEach(s => observador.observe(s));
