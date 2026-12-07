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

  const fmtFecha = (iso) =>
    new Intl.DateTimeFormat("es-AR", { timeZone: ZONA, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));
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

  async function copiar(texto) {
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      const ta = el("textarea", { style: "position:fixed;opacity:0" });
      ta.value = texto;
      document.body.append(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    toast("¡Copiado!");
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
      $("#rsvp-nombre").value = invitado;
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
      setTimeout(() => confeti(120), 900);
      setTimeout(() => portada.remove(), 1900);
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
      text: `${ev.titulo} de ${C.nombreBebe}`,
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
        `SUMMARY:${esc(`${ev.titulo} de ${C.nombreBebe}`)}`,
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
          el("div", { class: "evento__icono", "aria-hidden": "true", text: ev.icono }),
          el("h3", { class: "evento__titulo", text: ev.titulo }),
          el("p", { class: "evento__hora", text: `${fmtHora(ev.inicio)} hs` }),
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
      if (apagada) confeti(160);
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
    const irA = (i) => {
      const destino = items()[Math.max(0, Math.min(i, fotos.length - 1))];
      pista.scrollTo({ left: destino.offsetLeft - pista.offsetLeft, behavior: reducirMovimiento ? "auto" : "smooth" });
    };
    const actual = () => Math.round(pista.scrollLeft / (items()[0].offsetWidth + 16));
    const marcar = () => [...puntos.children].forEach((p, i) => p.setAttribute("aria-current", String(i === actual())));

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

  // ---------- Línea de tiempo y padrinos ----------
  function pintarTimeline() {
    const items = C.lineaDeTiempo || [];
    if (!items.length) return ($("#linea-tiempo").hidden = true);
    const ol = $("#lista-timeline");
    items.forEach((it) =>
      ol.append(
        el("li", {},
          el("span", { class: "timeline__cuando", text: it.cuando }),
          el("h3", { class: "timeline__titulo", text: it.titulo }),
          it.texto ? el("p", { class: "timeline__texto", text: it.texto }) : null,
          it.src ? el("img", { src: it.src, alt: it.titulo, loading: "lazy" }) : null
        )
      )
    );
  }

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

  // ---------- Info y regalos ----------
  function pintarInfo() {
    const d = C.dressCode || {};
    const info = C.infoUtil || [];
    if (!d.texto && !info.length) return ($("#info").hidden = true);
    $("#dress-titulo").textContent = d.titulo || "Información útil";
    $("#dress-texto").textContent = d.texto || "";
    info.forEach((t) => $("#lista-info").append(el("li", { text: t })));
  }

  function pintarRegalos() {
    const r = C.regalos;
    if (!r || (!r.alias && !r.cbu && !r.listaUrl)) return ($("#regalos").hidden = true);
    $("#regalos-texto").textContent = r.texto || "";
    const cont = $("#datos-banco");
    const fila = (label, valor, copiable) =>
      el("div", { class: "dato" },
        el("div", {}, el("span", { class: "dato__label", text: label }), el("span", { class: "dato__valor", text: valor })),
        copiable ? el("button", { class: "btn btn--chico btn--secundario", text: "Copiar", onclick: () => copiar(valor) }) : null
      );
    if (r.alias) cont.append(fila("Alias", r.alias, true));
    if (r.cbu) cont.append(fila("CBU / CVU", r.cbu, true));
    if (r.titular) cont.append(fila("Titular", r.titular));
    if (r.banco) cont.append(fila("Banco", r.banco));
    if (!cont.children.length) cont.hidden = true;
    if (r.listaUrl) {
      $("#regalos-lista").href = r.listaUrl;
      $("#regalos-lista").hidden = false;
    }
  }

  // ---------- Envío a Google Sheets (Apps Script) ----------
  async function enviarASheets(datos) {
    // no-cors: Apps Script no devuelve cabeceras CORS en POST. No se puede leer la
    // respuesta, pero el envío llega. Si hay error de red, fetch lanza excepción.
    await fetch(C.rsvp.appsScriptUrl, {
      method: "POST",
      mode: "no-cors",
      body: new URLSearchParams(datos),
    });
  }

  // ---------- Confirmación de asistencia ----------
  function iniciarRSVP() {
    const form = $("#form-rsvp");
    const err = $("#rsvp-error");
    const hayScript = Boolean(C.rsvp.appsScriptUrl);
    $("#rsvp-limite").textContent = C.rsvp.fechaLimite ? `Por favor, confirmá antes del ${C.rsvp.fechaLimite}.` : "";

    // Sin planilla configurada: el botón principal manda por WhatsApp
    if (!hayScript) {
      $("#rsvp-enviar").hidden = true;
      $("#rsvp-whatsapp").classList.remove("btn--secundario");
    }
    if (!C.rsvp.whatsapp) $("#rsvp-whatsapp").hidden = true;

    const cantidades = $("#rsvp-cantidades");
    form.addEventListener("change", () => {
      cantidades.hidden = form.asistencia.value === "No";
    });

    function leer() {
      const d = Object.fromEntries(new FormData(form));
      d.nombre = (d.nombre || "").trim();
      d.adultos = d.asistencia === "Sí" ? Math.max(0, parseInt(d.adultos, 10) || 0) : 0;
      d.ninos = d.asistencia === "Sí" ? Math.max(0, parseInt(d.ninos, 10) || 0) : 0;
      return d;
    }
    function validar(d) {
      let msg = "";
      if (!d.nombre) msg = "Escribí tu nombre, por favor.";
      else if (d.asistencia === "Sí" && d.adultos + d.ninos < 1) msg = "Indicá cuántas personas vienen.";
      else if (cupos && d.asistencia === "Sí" && d.adultos + d.ninos > cupos)
        msg = `La invitación es para ${cupos} ${cupos === 1 ? "persona" : "personas"}.`;
      err.textContent = msg;
      err.hidden = !msg;
      return !msg;
    }
    function mostrarGracias(d, porWhatsapp) {
      form.hidden = true;
      $("#rsvp-gracias-texto").textContent =
        d.asistencia === "Sí"
          ? `¡Qué alegría, ${d.nombre}! Te esperamos.${porWhatsapp ? " Enviá el mensaje de WhatsApp para terminar." : ""}`
          : `Gracias por avisarnos, ${d.nombre}. ¡Te vamos a extrañar!${porWhatsapp ? " Enviá el mensaje de WhatsApp para terminar." : ""}`;
      $("#rsvp-gracias").hidden = false;
      if (d.asistencia === "Sí") confeti(200);
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const d = leer();
      if (!validar(d)) return;
      if (!hayScript) return enviarWhatsapp(d);
      const btn = $("#rsvp-enviar");
      btn.disabled = true;
      btn.textContent = "Enviando…";
      try {
        await enviarASheets({ tipo: "rsvp", invitadoLink: invitado, ...d });
        mostrarGracias(d, false);
      } catch {
        err.textContent = "No se pudo enviar. Probá de nuevo o confirmá por WhatsApp.";
        err.hidden = false;
      } finally {
        btn.disabled = false;
        btn.textContent = "Confirmar";
      }
    });

    function enviarWhatsapp(d) {
      let txt = `¡Hola! Soy ${d.nombre}. `;
      if (d.asistencia === "Sí") {
        txt += `Confirmo asistencia al bautismo y cumple de ${C.nombreBebe} 🎉\nAdultos: ${d.adultos}\nNiños: ${d.ninos}`;
        if (d.restricciones) txt += `\nRestricciones: ${d.restricciones}`;
      } else {
        txt += `Lamentablemente no voy a poder ir al bautismo y cumple de ${C.nombreBebe}.`;
      }
      if (d.mensaje) txt += `\n\n${d.mensaje}`;
      window.open(`https://wa.me/${C.rsvp.whatsapp}?text=${encodeURIComponent(txt)}`, "_blank", "noopener");
      mostrarGracias(d, true);
    }

    $("#rsvp-whatsapp").addEventListener("click", () => {
      const d = leer();
      if (validar(d)) enviarWhatsapp(d);
    });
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
      const r = await fetch(`${C.rsvp.appsScriptUrl}?accion=mensajes`);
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

  // ---------- Confeti ----------
  function confeti(cantidad = 150) {
    if (reducirMovimiento) return;
    const canvas = $("#confeti");
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const estilos = getComputedStyle(document.documentElement);
    const colores = ["--color-primario", "--color-secundario", "--color-sobre-osc"].map((v) => estilos.getPropertyValue(v).trim()).concat(["#ffd166", "#ffffff"]);
    const piezas = Array.from({ length: cantidad }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * innerWidth * 0.4,
      y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: -Math.random() * 12 - 4,
      w: 6 + Math.random() * 6,
      h: 8 + Math.random() * 8,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      color: colores[Math.floor(Math.random() * colores.length)],
    }));
    const inicio = performance.now();
    (function cuadro(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      piezas.forEach((p) => {
        p.vy += 0.3;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (t - inicio < 4000) requestAnimationFrame(cuadro);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })(inicio);
  }

  // ---------- Arranque ----------
  pintarTextos();
  iniciarSobre();
  iniciarCuenta();
  pintarEventos();
  iniciarVela();
  pintarGaleria();
  iniciarVisor();
  pintarTimeline();
  pintarPadrinos();
  pintarInfo();
  pintarRegalos();
  iniciarRSVP();
  iniciarFirmas();
  iniciarRevelar();
})();
