/* ============================================================
   Invitación: lógica. Los datos salen de js/config.js.
   ============================================================ */
(() => {
  "use strict";

  const C = CONFIG;
  const ZONA = "America/Argentina/Buenos_Aires";
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- Utilidades ----------
  function el(tag, attrs = {}, ...hijos) {
    const nodo = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === "class") nodo.className = v;
      else if (k === "text") nodo.textContent = v;
      else if (k.startsWith("on")) nodo.addEventListener(k.slice(2), v);
      else nodo.setAttribute(k, v);
    }
    for (const h of hijos.flat()) if (h != null) nodo.append(h);
    return nodo;
  }

  // "Sábado 9 de enero 2027"
  const fmtFecha = (iso) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long", year: "numeric" })
        .formatToParts(new Date(iso)).map((x) => [x.type, x.value])
    );
    const dia = p.weekday.charAt(0).toUpperCase() + p.weekday.slice(1);
    return `${dia} ${p.day} de ${p.month} ${p.year}`;
  };
  const fmtHora = (iso) =>
    new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
  // Formato UTC para calendarios: 20270314T130000Z
  const fmtCal = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("visible"), 2800);
  }

  function placeholder(texto) {
    return el("div", { class: "placeholder-img", text: texto || "Foto" });
  }

  function imagenO(src, alt, textoPlaceholder) {
    return src ? el("img", { src, alt: alt || "", loading: "lazy" }) : placeholder(textoPlaceholder);
  }

  // ---------- Invitado personalizado (?invitado=Familia%20Pérez&cupos=4) ----------
  const params = new URLSearchParams(location.search);
  const invitado = (params.get("invitado") || "").trim().slice(0, 80);
  const cupos = parseInt(params.get("cupos"), 10) || 0;

  // ---------- Modo prueba (?prueba) ----------
  // Para revisar la web sin tocar lo real: las firmas van a la pestaña "Pruebas" de la
  // planilla (no al libro real) y el WhatsApp sale marcado como PRUEBA.
  const modoPrueba = params.has("prueba");
  function iniciarModoPrueba() {
    if (!modoPrueba) return;
    document.body.append(el("div", { class: "aviso-prueba", role: "status", text: "Modo prueba · firmas de prueba" }));
  }

  // ---------- Fondo de margaritas ----------
  // Posiciones y tamaños copiados de la imagen de fondo (737 × 1600 px).
  const FLORES_FONDO = [
    { x: 0, y: 220, d: 250, chica: false },
    { x: 715, y: 258, d: 370, chica: false },
    { x: 502, y: 514, d: 124, chica: true },
    { x: 150, y: 893, d: 200, chica: true },
    { x: 730, y: 965, d: 350, chica: false },
    { x: 60, y: 1465, d: 390, chica: false },
    { x: 543, y: 1406, d: 144, chica: true },
  ];
  function pintarFondo(contenedor) {
    const capa = el("div", { class: "fondo", "aria-hidden": "true" });
    FLORES_FONDO.forEach((fl, i) => {
      const img = el("img", { src: `assets/img/margarita-fondo${fl.chica ? "-chica" : ""}.svg`, alt: "" });
      // tamaño según el ancho (celular) sin pasarse en pantallas anchas
      img.style.width = `min(${((fl.d / 737) * 100).toFixed(2)}vw, ${((fl.d / 1600) * 100).toFixed(2)}vh)`;
      img.style.left = `${((fl.x / 737) * 100).toFixed(2)}%`;
      img.style.top = `${((fl.y / 1600) * 100).toFixed(2)}%`;
      img.style.setProperty("--giro", `${(i * 47) % 360}deg`);
      img.style.setProperty("--dur", `${9 + (i % 4) * 1.5}s`);
      img.style.setProperty("--retraso", `${-i * 2.3}s`);
      capa.append(img);
    });
    contenedor.prepend(capa);
  }

  // ---------- Marco ondulado (a mano, sin relleno) ----------
  // Dibuja un borde con ondas suaves alrededor del elemento, a su medida.
  function marcoOndulado(caja) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "marco__trazo");
    svg.setAttribute("aria-hidden", "true");
    const trazo = document.createElementNS(NS, "path");
    svg.append(trazo);
    caja.prepend(svg);
    const dibujar = () => {
      const w = caja.clientWidth, h = caja.clientHeight;
      if (!w || !h) return;
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      const m = 4, r = 18, A = 2.6; // margen, radio de esquina, alto de la onda
      // recorre el borde como un rectángulo redondeado y lo ondula
      const puntos = [];
      const lados = [
        [[m + r, m], [w - m - r, m]],
        [[w - m, m + r], [w - m, h - m - r]],
        [[w - m - r, h - m], [m + r, h - m]],
        [[m, h - m - r], [m, m + r]],
      ];
      const esquinas = [[w - m - r, m + r, -90], [w - m - r, h - m - r, 0], [m + r, h - m - r, 90], [m + r, m + r, 180]];
      lados.forEach(([p0, p1], k) => {
        const largo = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
        const n = Math.max(2, Math.round(largo / 6));
        const ondas = Math.max(1, Math.round(largo / 46));
        const nx = -(p1[1] - p0[1]) / largo, ny = (p1[0] - p0[0]) / largo;
        for (let i = 0; i <= n; i++) {
          const t = i / n, o = A * Math.sin(t * ondas * Math.PI * 2) * Math.sin(t * Math.PI);
          puntos.push([p0[0] + (p1[0] - p0[0]) * t + nx * o, p0[1] + (p1[1] - p0[1]) * t + ny * o]);
        }
        const [cx, cy, a0] = esquinas[k];
        for (let i = 1; i < 6; i++) {
          const a = ((a0 + (i / 6) * 90) * Math.PI) / 180;
          puntos.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
      });
      trazo.setAttribute("d", "M" + puntos.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L") + "Z");
    };
    dibujar();
    new ResizeObserver(dibujar).observe(caja);
  }

  // ---------- Textos generales ----------
  function pintarTextos() {
    document.querySelectorAll(".js-nombre").forEach((n) => (n.textContent = C.nombreBebe));
    $(".sobre__sello").textContent = (C.nombreBebe || "?").charAt(0);
    $("#hero-titulo").textContent = C.titulo;
    $("#hero-nombre").textContent = C.nombreBebe;
    $("#hero-frase").textContent = C.frase;
    if (C.eventos.length) $("#hero-fecha").textContent = fmtFecha(C.eventos[0].inicio);
    $("#cierre-texto").textContent = C.cierre;

    if (invitado) {
      $("#sobre-para").textContent = `Para: ${invitado}`;
      const s = $("#saludo");
      s.textContent = cupos
        ? `¡Hola ${invitado}! Reservamos ${cupos} ${cupos === 1 ? "lugar" : "lugares"} para ustedes.`
        : `¡Hola ${invitado}!`;
      s.hidden = false;
    }
  }

  // ---------- Portada / sobre ----------
  function iniciarSobre() {
    const portada = $("#portada");
    $("#abrir-sobre").addEventListener("click", () => {
      if (portada.classList.contains("abierta")) return;
      portada.classList.add("abierta");
      document.body.classList.remove("cerrado");
      iniciarMusica(true);
      setTimeout(() => confeti(70), 1200);
      setTimeout(() => portada.remove(), 2400);
    }, { once: true });
  }

  // ---------- Música ----------
  function iniciarMusica(reproducir) {
    const audio = $("#audio");
    const btn = $("#btn-musica");
    if (!C.musica || !C.musica.archivo) return;
    audio.src = C.musica.archivo;
    btn.hidden = false;

    const actualizar = () => {
      const sonando = !audio.paused;
      btn.setAttribute("aria-pressed", String(sonando));
      btn.setAttribute("aria-label", sonando ? "Pausar música" : "Reproducir música");
    };
    audio.addEventListener("play", actualizar);
    audio.addEventListener("pause", actualizar);
    audio.addEventListener("error", () => (btn.hidden = true)); // si falta el mp3, se oculta el botón
    btn.addEventListener("click", () => (audio.paused ? audio.play().catch(() => {}) : audio.pause()));
    if (reproducir) audio.play().catch(() => {});
  }

  // ---------- Cuenta regresiva ----------
  function iniciarCuenta() {
    const objetivo = new Date(C.fechaCuentaRegresiva).getTime();
    const nums = {};
    document.querySelectorAll(".cuenta__num").forEach((n) => (nums[n.dataset.unidad] = n));

    function tick() {
      const resto = objetivo - Date.now();
      if (resto <= 0) {
        $("#cuenta-regresiva").hidden = true;
        $("#cuenta-fin").hidden = false;
        $("#cuenta .titulo-seccion").hidden = true;
        return clearInterval(timer);
      }
      const s = Math.floor(resto / 1000);
      nums.dias.textContent = Math.floor(s / 86400);
      nums.horas.textContent = String(Math.floor((s % 86400) / 3600)).padStart(2, "0");
      nums.min.textContent = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
      nums.seg.textContent = String(s % 60).padStart(2, "0");
    }
    const timer = setInterval(tick, 1000);
    tick();
  }

  // ---------- Eventos, mapas y calendario ----------
  function linkGoogleCal(ev) {
    const p = new URLSearchParams({
      action: "TEMPLATE",
      text: ev.titulo,
      dates: `${fmtCal(ev.inicio)}/${fmtCal(ev.fin || ev.inicio)}`,
      location: `${ev.lugar}, ${ev.direccion}`,
      details: C.titulo,
    });
    return `https://calendar.google.com/calendar/render?${p}`;
  }

  function generarICS() {
    const esc = (t) => String(t).replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
    const ahora = fmtCal(new Date().toISOString());
    const lineas = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Invitacion//ES", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    C.eventos.forEach((ev) => {
      lineas.push(
        "BEGIN:VEVENT",
        `UID:${ev.id}-${fmtCal(ev.inicio)}@invitacion`,
        `DTSTAMP:${ahora}`,
        `DTSTART:${fmtCal(ev.inicio)}`,
        `DTEND:${fmtCal(ev.fin || ev.inicio)}`,
        `SUMMARY:${esc(ev.titulo)}`,
        `LOCATION:${esc(`${ev.lugar}, ${ev.direccion}`)}`,
        "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Recordatorio", "END:VALARM",
        "END:VEVENT"
      );
    });
    lineas.push("END:VCALENDAR");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(lineas.join("\r\n"));
  }

  function pintarEventos() {
    const cont = $("#lista-eventos");
    C.eventos.forEach((ev) => {
      const q = encodeURIComponent(`${ev.lugar}, ${ev.direccion}`);
      const mapsUrl = ev.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${q}`;
      const wazeUrl = `https://waze.com/ul?q=${q}&navigate=yes`;

      const mapa = ev.mostrarMapa
        ? el("div", { class: "evento__mapa" },
            el("iframe", { src: `https://maps.google.com/maps?q=${q}&output=embed`, loading: "lazy", title: `Mapa: ${ev.lugar}`, referrerpolicy: "no-referrer-when-downgrade" }))
        : null;

      cont.append(
        el("article", { class: "evento" },
          el("img", { class: "evento__icono", src: "assets/img/margarita.svg", alt: "" }),
          el("p", { class: "evento__hora", text: ev.fin ? `${fmtHora(ev.inicio)} a ${fmtHora(ev.fin)} hs` : `${fmtHora(ev.inicio)} hs` }),
          el("p", { class: "evento__lugar", text: ev.lugar }),
          el("p", { class: "evento__direccion", text: ev.direccion }),
          ev.nota ? el("p", { class: "evento__nota", text: ev.nota }) : null,
          mapa,
          el("div", { class: "botones" },
            el("a", { class: "btn btn--chico", href: mapsUrl, target: "_blank", rel: "noopener", text: "📍 Google Maps" }),
            el("a", { class: "btn btn--chico btn--secundario", href: wazeUrl, target: "_blank", rel: "noopener", text: "Waze" }),
            el("a", { class: "btn btn--chico btn--secundario", href: linkGoogleCal(ev), target: "_blank", rel: "noopener", text: "Agendar" })
          )
        )
      );
    });
    $("#btn-ics").href = generarICS();
  }

  // ---------- Velita ----------
  function iniciarVela() {
    const vela = $("#vela");
    vela.addEventListener("click", () => {
      const apagada = vela.classList.toggle("apagada");
      vela.setAttribute("aria-label", apagada ? "Volver a prender la velita" : "Soplar la velita");
      $("#vela-ayuda").textContent = apagada ? "¡Deseo pedido! 🎉 (tocá para prenderla otra vez)" : "Tocá la velita para soplarla";
      if (apagada) confeti(50);
    });
  }

  // ---------- Galería (carrusel + visor) ----------
  function pintarGaleria() {
    const fotos = C.galeria || [];
    if (!fotos.length) return ($("#galeria").hidden = true);
    const pista = $("#car-pista");
    const puntos = $("#car-puntos");

    fotos.forEach((f, i) => {
      const fig = el("figure", { class: "foto" }, imagenO(f.src, f.texto, f.texto), f.texto ? el("figcaption", { text: f.texto }) : null);
      if (f.src) fig.addEventListener("click", () => abrirVisor(f));
      pista.append(fig);
      puntos.append(el("button", { "aria-label": `Ir a la foto ${i + 1}`, onclick: () => irA(i) }));
    });

    const items = () => [...pista.children];
    // Desplazamiento lento y suave (el "smooth" del navegador es muy rápido)
    let animacion = 0;
    const frenar = () => {
      cancelAnimationFrame(animacion);
      pista.style.scrollSnapType = "";
    };
    const deslizar = (x) => {
      frenar();
      if (reducirMovimiento) return (pista.scrollLeft = x);
      const desde = pista.scrollLeft, dist = x - desde, t0 = performance.now(), dur = 1400;
      pista.style.scrollSnapType = "none"; // el "snap" pelea con la animación
      const paso = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
        pista.scrollLeft = desde + dist * e;
        if (k < 1) animacion = requestAnimationFrame(paso);
        else pista.style.scrollSnapType = "";
      };
      animacion = requestAnimationFrame(paso);
    };
    const irA = (i) => {
      const destino = items()[Math.max(0, Math.min(i, fotos.length - 1))];
      deslizar(destino.offsetLeft - pista.offsetLeft);
    };
    const actual = () => Math.round(pista.scrollLeft / (items()[0].offsetWidth + 16));
    const marcar = () => [...puntos.children].forEach((p, i) => p.setAttribute("aria-current", String(i === actual())));

    // Pasa solo cada unos segundos, mientras se ve la galería. Si la persona la toca,
    // espera un rato antes de seguir.
    let pausaHasta = 0, enPantalla = false;
    const pausar = () => (pausaHasta = Date.now() + 8000);
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach((ev) =>
      pista.addEventListener(ev, () => { frenar(); pausar(); }, { passive: true })
    );
    $("#car-prev").addEventListener("click", pausar);
    $("#car-next").addEventListener("click", pausar);
    puntos.addEventListener("click", pausar);
    new IntersectionObserver(([e]) => (enPantalla = e.isIntersecting), { threshold: 0.5 }).observe(pista);
    if (!reducirMovimiento && fotos.length > 1) {
      setInterval(() => {
        if (!enPantalla || document.hidden || !$("#visor").hidden || Date.now() < pausaHasta) return;
        irA((actual() + 1) % fotos.length);
      }, 4500);
    }

    $("#car-prev").addEventListener("click", () => irA(actual() - 1));
    $("#car-next").addEventListener("click", () => irA(actual() + 1));
    pista.addEventListener("scroll", () => requestAnimationFrame(marcar), { passive: true });
    pista.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") irA(actual() - 1);
      if (e.key === "ArrowRight") irA(actual() + 1);
    });
    marcar();
  }

  function abrirVisor(foto) {
    const v = $("#visor");
    $("#visor-img").src = foto.src;
    $("#visor-img").alt = foto.texto || "";
    $("#visor-texto").textContent = foto.texto || "";
    v.hidden = false;
    $("#visor-cerrar").focus();
  }
  function iniciarVisor() {
    const v = $("#visor");
    const cerrar = () => (v.hidden = true);
    $("#visor-cerrar").addEventListener("click", cerrar);
    v.addEventListener("click", (e) => e.target === v && cerrar());
    document.addEventListener("keydown", (e) => e.key === "Escape" && cerrar());
  }

  // ---------- Carta de los papás ----------
  function pintarCarta() {
    const c = C.carta;
    if (!c || !c.texto) return ($("#carta").hidden = true);
    $("#carta-titulo").textContent = c.titulo || "";
    // cada línea en blanco del texto separa un párrafo
    $("#carta-texto").replaceChildren(...c.texto.trim().split(/\n\s*\n/).map((p) => el("p", { text: p.trim() })));
    $("#carta-firma").textContent = c.firma || "";
  }

  // ---------- Padrinos ----------
  function pintarPadrinos() {
    const lista = C.padrinos || [];
    if (!lista.length) return ($("#padrinos").hidden = true);
    const cont = $("#lista-padrinos");
    lista.forEach((p) =>
      cont.append(
        el("div", { class: "padrino" },
          imagenO(p.src, p.nombre, p.rol),
          el("p", { class: "padrino__rol", text: p.rol }),
          el("p", { class: "padrino__nombre", text: p.nombre })
        )
      )
    );
  }

  // ---------- Envío a Google Sheets (Apps Script) ----------
  async function enviarASheets(datos) {
    if (modoPrueba) datos = { ...datos, prueba: "1" }; // va a la pestaña "Pruebas"
    // no-cors: Apps Script no devuelve cabeceras CORS en POST. No se puede leer la
    // respuesta, pero el envío llega. Si hay error de red, fetch lanza excepción.
    await fetch(C.rsvp.appsScriptUrl, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(datos),
    });
  }

  // ---------- Confirmar asistencia (WhatsApp) ----------
  function iniciarConfirmar() {
    const btn = $("#btn-confirmar");
    if (!C.rsvp.whatsapp) return ($("#rsvp").hidden = true);
    $("#rsvp-limite").textContent = C.rsvp.aviso || "";
    const quien = invitado ? `Somos ${invitado}. ` : "";
    const texto = `${modoPrueba ? "[PRUEBA] " : ""}¡Hola! ${quien}Confirmo asistencia al festejo de ${C.nombreBebe} 🎉`;
    btn.href = `https://wa.me/${C.rsvp.whatsapp}?text=${encodeURIComponent(texto)}`;
    btn.addEventListener("click", () => confeti(60));
  }

  // ---------- Libro de firmas ----------
  function tarjetaMensaje(m) {
    return el("article", { class: "mensaje" },
      el("p", { class: "mensaje__texto", text: m.mensaje }),
      el("p", { class: "mensaje__autor", text: `— ${m.nombre}` })
    );
  }

  async function cargarMensajes() {
    const cont = $("#lista-mensajes");
    if (!C.rsvp.appsScriptUrl) {
      cont.replaceChildren(el("p", { class: "mensajes__vacio", text: "(El libro de firmas se activa cuando se conecte la planilla de Google.)" }));
      return;
    }
    cont.replaceChildren(el("p", { class: "mensajes__vacio", text: "Cargando mensajes…" }));
    try {
      const r = await fetch(`${C.rsvp.appsScriptUrl}?accion=mensajes${modoPrueba ? "&prueba=1" : ""}`);
      const datos = await r.json();
      const lista = datos.mensajes || [];
      cont.replaceChildren(...(lista.length ? lista.map(tarjetaMensaje) : [el("p", { class: "mensajes__vacio", text: "¡Sé el primero en firmar!" })]));
    } catch {
      cont.replaceChildren(el("p", { class: "mensajes__vacio", text: "No se pudieron cargar los mensajes." }));
    }
  }

  function iniciarFirmas() {
    const form = $("#form-firma");
    const err = $("#firma-error");
    if (!C.rsvp.appsScriptUrl) {
      form.querySelectorAll("input, textarea, button").forEach((x) => (x.disabled = true));
    }
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      d.nombre = (d.nombre || "").trim();
      d.mensaje = (d.mensaje || "").trim();
      if (!d.nombre || !d.mensaje) {
        err.textContent = "Completá tu nombre y tu mensaje.";
        err.hidden = false;
        return;
      }
      err.hidden = true;
      const btn = form.querySelector("button");
      btn.disabled = true;
      try {
        await enviarASheets({ tipo: "mensaje", ...d });
        $("#lista-mensajes").prepend(tarjetaMensaje(d));
        $("#lista-mensajes .mensajes__vacio")?.remove();
        form.reset();
        toast("¡Gracias por tu mensaje! 💌");
      } catch {
        err.textContent = "No se pudo enviar. Probá de nuevo.";
        err.hidden = false;
      } finally {
        btn.disabled = false;
      }
    });
    cargarMensajes();
  }

  // ---------- Aparición al hacer scroll ----------
  function iniciarRevelar() {
    const elementos = document.querySelectorAll(".revelar");
    if (!("IntersectionObserver" in window)) return elementos.forEach((e) => e.classList.add("visible"));
    const obs = new IntersectionObserver(
      (entradas) => entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          obs.unobserve(en.target);
        }
      }),
      { threshold: 0.12 }
    );
    elementos.forEach((e) => obs.observe(e));
  }

  // ---------- Pétalos de margarita (en lugar de confeti) ----------
  function confeti(cantidad = 60) {
    if (reducirMovimiento) return;
    const canvas = $("#confeti");
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const linea = getComputedStyle(document.documentElement).getPropertyValue("--color-linea").trim() || "#2f2a26";
    const fondo = getComputedStyle(document.documentElement).getPropertyValue("--color-fondo").trim() || "#fefce9";
        const piezas = Array.from({ length: cantidad }, () => ({
      x: Math.random() * innerWidth,
      y: -20 - Math.random() * innerHeight * 0.6,
      vy: 0.6 + Math.random() * 0.9,
      fase: Math.random() * Math.PI * 2,
      amp: 0.4 + Math.random() * 0.8,
      largo: 7 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.02,
    }));
    const duracion = 7000;
    const inicio = performance.now();
    (function cuadro(t) {
      const pasado = t - inicio;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalAlpha = pasado > duracion - 1500 ? Math.max(0, (duracion - pasado) / 1500) : 1;
      piezas.forEach((p) => {
        p.fase += 0.02;
        p.x += Math.sin(p.fase) * p.amp;
        p.y += p.vy;
        p.rot += p.vr + Math.cos(p.fase) * 0.01;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.largo * 0.28, p.largo, 0, 0, Math.PI * 2);
        ctx.fillStyle = fondo;
        ctx.fill();
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = linea;
        ctx.stroke();
        ctx.restore();
      });
      if (pasado < duracion) requestAnimationFrame(cuadro);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(inicio);
  }

  // ---------- Arranque ----------
  // Fondo de margaritas desactivado (la diseñadora prefirió solo el color).
  // Para volver a ponerlo: pintarFondo(document.body); pintarFondo($("#portada"));
  document.querySelectorAll("[data-marco]").forEach(marcoOndulado);
  pintarTextos();
  iniciarSobre();
  iniciarCuenta();
  pintarEventos();
  iniciarVela();
  pintarGaleria();
  iniciarVisor();
  pintarCarta();
  pintarPadrinos();
  iniciarConfirmar();
  iniciarFirmas();
  iniciarRevelar();
  iniciarModoPrueba();
})();
