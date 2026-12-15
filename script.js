/* =====================================================
   DATOS QUE PUEDES CAMBIAR
   Si dejas "whatsapp" vacío, su botón no aparece.
   ===================================================== */
const DATOS = {
  inicio: "2026-12-17T18:30:00-04:00", // hora de Bolivia
  fin: "2026-12-17T21:30:00-04:00",    // hora estimada, para el calendario y la cuenta regresiva
  lugar: "Final Siglo XX, Nro. 113",
  mapa: "https://maps.app.goo.gl/rY6RoYhX2BPUcTtF9", // enlace "Compartir" de Google Maps
  coordenadas: "-17.4312671,-66.127772",             // punto que se marca en el mapa
  notaMapa: "El mapa marca la avenida Siglo XX. La casa es el Nro. 113, al final de la avenida.",
  whatsapp: "",  // con código de país y sin espacios, ej.: "59170000000"
  mensajeWhatsapp: "¡Hola! Confirmo mi asistencia a la graduación de María Nery 🎓"
};

const $ = (id) => document.getElementById(id);
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");

/* ---------- Invitación con nombre: agrega ?para=Tía Rosa al enlace ---------- */
const invitado = new URLSearchParams(location.search).get("para");
if (invitado && invitado.trim()) {
  $("para").textContent = "Para " + invitado.trim().slice(0, 60);
  $("para").hidden = false;
}

/* ---------- Botones ---------- */
const inicio = new Date(DATOS.inicio);
const fin = new Date(DATOS.fin);

function mostrarEnlace(id, url) {
  $(id).href = url;
  $(id).hidden = false;
}

const formatoCalendario = (fecha) => fecha.toISOString().replace(/[-:]|\.\d{3}/g, "");
mostrarEnlace("calendario", "https://calendar.google.com/calendar/render?" + new URLSearchParams({
  action: "TEMPLATE",
  text: "Graduación de María Nery 🎓",
  dates: formatoCalendario(inicio) + "/" + formatoCalendario(fin),
  location: DATOS.lugar
}));
if (DATOS.mapa) mostrarEnlace("mapa", DATOS.mapa);
if (DATOS.coordenadas) {
  $("marco").src = "https://www.google.com/maps?q=" + encodeURIComponent(DATOS.coordenadas) + "&z=16&hl=es&output=embed";
  $("nota").textContent = DATOS.notaMapa;
  $("ubicacion").hidden = false;
}
if (DATOS.whatsapp) {
  mostrarEnlace("whatsapp", "https://wa.me/" + DATOS.whatsapp.replace(/\D/g, "") +
    "?text=" + encodeURIComponent(DATOS.mensajeWhatsapp));
}

/* ---------- Cuenta regresiva ---------- */
let reloj;
function actualizarCuenta() {
  const ahora = Date.now();
  const falta = inicio - ahora;

  if (falta <= 0) {
    clearInterval(reloj);
    $("cuenta").hidden = true;
    $("estado").hidden = false;
    $("estado").textContent = ahora < fin
      ? "¡Ya estamos celebrando!"
      : "¡Gracias por acompañarnos!";
    return;
  }

  const s = Math.floor(falta / 1000);
  const dos = (n) => String(n).padStart(2, "0");
  $("dias").textContent = Math.floor(s / 86400);
  $("horas").textContent = dos(Math.floor(s / 3600) % 24);
  $("minutos").textContent = dos(Math.floor(s / 60) % 60);
  $("segundos").textContent = dos(s % 60);
  $("cuenta").hidden = false;
}
reloj = setInterval(actualizarCuenta, 1000);
actualizarCuenta();

/* ---------- Confeti ---------- */
const lienzo = $("confeti");
const ctx = lienzo.getContext("2d");
const COLORES = ["#ffbe2e", "#ff9db5", "#ffffff", "#e0356f", "#ff7a59", "#b98cff"];
let piezas = [];
let animando = false;
let anterior = 0;

function ajustarLienzo() {
  const escala = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = innerWidth * escala;
  lienzo.height = innerHeight * escala;
  ctx.setTransform(escala, 0, 0, escala, 0, 0);
}
addEventListener("resize", ajustarLienzo);
ajustarLienzo();

function lanzarConfeti(x, y, cantidad = 130) {
  if (sinMovimiento) return;
  const fuerza = Math.min(innerHeight, 900) / 55;
  for (let i = 0; i < cantidad; i++) {
    const angulo = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
    const velocidad = fuerza * (0.4 + Math.random() * 0.8);
    piezas.push({
      x, y,
      vx: Math.cos(angulo) * velocidad,
      vy: Math.sin(angulo) * velocidad,
      giro: Math.random() * 6.28,
      vgiro: (Math.random() - 0.5) * 0.25,
      tam: 6 + Math.random() * 8,
      color: COLORES[i % COLORES.length],
      petalo: i % 2 === 0
    });
  }
  if (piezas.length > 600) piezas = piezas.slice(-600);
  if (!animando) {
    animando = true;
    anterior = performance.now();
    requestAnimationFrame(dibujar);
  }
}

function dibujar(ahora) {
  const paso = Math.min(Math.max((ahora - anterior) / 16.7, 0), 3);
  anterior = ahora;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  piezas = piezas.filter((p) => p.y < innerHeight + 30);

  for (const p of piezas) {
    p.vx *= Math.pow(0.985, paso);
    p.vy = Math.min(p.vy + 0.28 * paso, 4.5);
    p.giro += p.vgiro * paso;
    p.x += (p.vx + Math.sin(p.giro) * 0.8) * paso;
    p.y += p.vy * paso;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.giro);
    ctx.scale(1, 0.35 + Math.abs(Math.cos(p.giro * 1.7)) * 0.65);
    ctx.fillStyle = p.color;
    if (p.petalo) {
      ctx.beginPath();
      ctx.moveTo(-p.tam, 0);
      ctx.quadraticCurveTo(0, -p.tam, p.tam, 0);
      ctx.quadraticCurveTo(0, p.tam, -p.tam, 0);
      ctx.fill();
    } else {
      ctx.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2);
    }
    ctx.restore();
  }

  if (piezas.length) {
    requestAnimationFrame(dibujar);
  } else {
    animando = false;
  }
}

function confetiDesde(elemento) {
  const r = elemento.getBoundingClientRect();
  lanzarConfeti(r.left + r.width / 2, r.top + r.height / 2);
}

/* ---------- Birrete ---------- */
let abierta = false;
$("birrete").addEventListener("click", () => {
  confetiDesde($("birrete"));
  if (abierta) return;
  abierta = true;
  $("portada").classList.add("graduada");
  $("pista").textContent = "¡Graduada! Baja para ver la invitación";
  // Baja sola después del festejo, salvo que la persona ya haya bajado
  setTimeout(() => {
    if (scrollY < 40) $("mensaje").scrollIntoView();
  }, 3000);
});
$("lanzar").addEventListener("click", () => confetiDesde($("lanzar")));

/* ---------- Textos que aparecen al bajar ---------- */
const textos = document.querySelectorAll(".aparece");
if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver((entradas) => {
    for (const e of entradas) {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observador.unobserve(e.target);
      }
    }
  }, { threshold: 0.15 });
  textos.forEach((t) => observador.observe(t));
} else {
  textos.forEach((t) => t.classList.add("visible"));
}