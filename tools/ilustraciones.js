// Genera las ilustraciones SVG de la invitación en el estilo de referencia:
// dibujo de línea fina, monocromo, sin colores de relleno (el relleno es el color
// del fondo para tapar los cruces, como en un dibujo a mano).
//   node tools/ilustraciones.js
// Para cambiar el color de línea o el grosor, editá LINEA / GROSOR y volvé a correrlo.
const fs = require("fs");
const path = require("path");

const LINEA = "#2f2a26"; // color de línea (casi negro, como la referencia)
const FONDO = "#fefce9"; // relleno = color de fondo de la web
const GROSOR = 1.6;
const SALIDA = path.join(__dirname, "..", "assets", "img");

// Aleatorio con semilla: mismo resultado cada vez que se genera
let semilla = 7;
const rand = () => ((semilla = (semilla * 9301 + 49297) % 233280) / 233280);
const entre = (a, b) => a + rand() * (b - a);
const f = (n) => Number(n.toFixed(2));
const trazo = (g = GROSOR) => `stroke="${LINEA}" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round"`;

// ---------- Piezas ----------
// Margarita vista de frente: pétalos largos y finos + centro con puntitos
function margarita(cx, cy, R, { petalos = 18, puntos = true, g = GROSOR } = {}) {
  let s = "";
  const rc = R * 0.24;
  for (let i = 0; i < petalos; i++) {
    const ang = (i * 360) / petalos + entre(-4, 4);
    const largo = R * entre(0.72, 0.8);
    const ancho = R * entre(0.1, 0.13);
    const dist = rc + largo / 2 - R * 0.04;
    s += `<ellipse cx="${f(cx)}" cy="${f(cy - dist)}" rx="${f(ancho)}" ry="${f(largo / 2)}" transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})" fill="${FONDO}" ${trazo(g)}/>`;
  }
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rc)}" fill="${FONDO}" ${trazo(g)}/>`;
  if (puntos) {
    for (let i = 0; i < 6; i++) {
      const a = entre(0, Math.PI * 2), d = entre(0, rc * 0.55);
      s += `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" r="${f(Math.max(0.7, R * 0.025))}" fill="${LINEA}"/>`;
    }
  }
  return s;
}

// Margarita chiquita de pocos pétalos (para la pradera)
function florcita(cx, cy, R, petalos = 7) {
  let s = "";
  for (let i = 0; i < petalos; i++) {
    const ang = (i * 360) / petalos + entre(-6, 6);
    s += `<ellipse cx="${f(cx)}" cy="${f(cy - R * 0.55)}" rx="${f(R * 0.22)}" ry="${f(R * 0.45)}" transform="rotate(${f(ang)} ${f(cx)} ${f(cy)})" fill="${FONDO}" ${trazo(1.2)}/>`;
  }
  s += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(R * 0.2)}" fill="${FONDO}" ${trazo(1.2)}/>`;
  return s;
}

// Punto y tangente sobre una curva cuadrática
function cuad(p0, p1, p2, t) {
  const x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0];
  const y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]);
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
  return { x, y, ang: (Math.atan2(dy, dx) * 180) / Math.PI };
}
const curva = (p0, p1, p2, g = GROSOR) => `<path d="M${f(p0[0])} ${f(p0[1])} Q${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])}" fill="none" ${trazo(g)}/>`;

// Ramita de lavanda: tallo + capullos alternados hacia la punta
function lavanda(base, ctrl, punta, { capullos = 9, tam = 1, g = GROSOR } = {}) {
  let s = curva(base, ctrl, punta, g);
  // capullos en pares (uno a cada lado), más chicos hacia la punta
  for (let i = 0; i < capullos; i++) {
    const t = 0.4 + (i / capullos) * 0.58;
    const p = cuad(base, ctrl, punta, t);
    const k = tam * (1.25 - i / (capullos * 1.4));
    for (const lado of [-1, 1]) {
      const rot = p.ang + 90 + lado * 42;
      s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(2.4 * k)}" ry="${f(4.8 * k)}" transform="rotate(${f(rot)} ${f(p.x)} ${f(p.y)}) translate(0 ${f(-4.2 * k)})" fill="${FONDO}" ${trazo(g * 0.85)}/>`;
    }
  }
  const p = cuad(base, ctrl, punta, 1);
  s += `<ellipse cx="${f(p.x)}" cy="${f(p.y)}" rx="${f(2.4 * tam)}" ry="${f(4.6 * tam)}" transform="rotate(${f(p.ang + 90)} ${f(p.x)} ${f(p.y)}) translate(0 ${f(-3.5 * tam)})" fill="${FONDO}" ${trazo(g * 0.85)}/>`;
  return s;
}

// Hoja dentada (como las del ramo de referencia), sale de (x,y) con un ángulo
function hojaDentada(x, y, ang, largo, ancho) {
  const arriba = [], abajo = [];
  const dientes = 5;
  for (let i = 0; i <= dientes; i++) {
    const t = i / dientes;
    const w = Math.sin(Math.PI * Math.min(1, t * 1.1)) * ancho;
    arriba.push([t * largo, -w]);
    if (i < dientes) arriba.push([(t + 0.6 / dientes) * largo, -w * 0.55]);
    abajo.push([t * largo, w * 0.75]);
  }
  const pts = [...arriba, [largo, 0], ...abajo.reverse()];
  const d = "M" + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L") + " Z";
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><path d="${d}" fill="${FONDO}" ${trazo(GROSOR * 0.9)}/><path d="M0 0 L${f(largo * 0.85)} 0" fill="none" ${trazo(GROSOR * 0.7)}/></g>`;
}

// Hojita simple (para tallos finos)
const hojita = (x, y, ang, l = 10) =>
  `<path d="M0 0 Q${f(l * 0.5)} ${f(-l * 0.4)} ${f(l)} 0 Q${f(l * 0.5)} ${f(l * 0.4)} 0 0Z" transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})" fill="${FONDO}" ${trazo(1.1)}/>`;

const svg = (w, h, cuerpo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${cuerpo}</svg>\n`;
const guardar = (nombre, contenido) => fs.writeFileSync(path.join(SALIDA, nombre), contenido);

// ---------- 1) Margarita sola ----------
semilla = 3;
guardar("margarita.svg", svg(100, 100, margarita(50, 50, 46, { petalos: 20, g: 2 })));

// ---------- 2) Ramo (inicio): 2 margaritas + 3 lavandas + 2 hojas, tallos atados ----------
semilla = 11;
{
  const nudo = [120, 250];
  let s = "";
  // tallos que se cruzan en el nudo y siguen hacia abajo
  const tallos = [
    { arriba: [78, 128], abajo: [112, 330] },
    { arriba: [168, 178], abajo: [128, 332] },
    { arriba: [112, 40], abajo: [124, 334] },
    { arriba: [146, 46], abajo: [118, 331] },
    { arriba: [178, 78], abajo: [132, 328] },
  ];
  for (const t of tallos.slice(0, 2)) {
    s += curva(t.arriba, [(t.arriba[0] + nudo[0]) / 2 + entre(-6, 6), (t.arriba[1] + nudo[1]) / 2], nudo);
    s += curva(nudo, [(nudo[0] + t.abajo[0]) / 2, (nudo[1] + t.abajo[1]) / 2], t.abajo);
  }
  // hojas dentadas a los costados
  s += hojaDentada(116, 236, 205, 62, 15);
  s += hojaDentada(124, 236, -25, 56, 14);
  // lavandas
  s += lavanda([120, 250], [114, 150], tallos[2].arriba, { capullos: 8, tam: 1.05 });
  s += lavanda([120, 250], [138, 150], tallos[3].arriba, { capullos: 8, tam: 1.05 });
  s += lavanda([120, 250], [156, 170], tallos[4].arriba, { capullos: 7, tam: 0.95 });
  for (const t of tallos.slice(2)) s += curva(nudo, [(nudo[0] + t.abajo[0]) / 2, 290], t.abajo);
  // margaritas encima
  s += margarita(78, 118, 44, { petalos: 20, puntos: false });
  s += margarita(168, 170, 34, { petalos: 18, puntos: false });
  guardar("ramo.svg", svg(240, 340, s));
}

// ---------- 3) Separador minimalista: línea fina + margarita chiquita ----------
semilla = 5;
{
  let s = "";
  s += `<path d="M40 20 L104 20" fill="none" ${trazo(1)}/>`;
  s += `<path d="M136 20 L200 20" fill="none" ${trazo(1)}/>`;
  s += margarita(120, 20, 11, { petalos: 12, puntos: false, g: 1 });
  guardar("separador.svg", svg(240, 40, s));
}

// ---------- 4) Pradera (cierre / bordes): florcitas y ramitas silvestres ----------
semilla = 21;
{
  const W = 360, H = 130;
  let s = "";
  for (let i = 0; i < 26; i++) {
    const x = 10 + (i / 25) * (W - 20) + entre(-5, 5);
    const centro = 1 - Math.abs(x - W / 2) / (W / 2);
    const alto = 30 + centro * 70 + entre(-12, 12);
    const top = [x + entre(-8, 8), H - alto];
    const ctrl = [x + entre(-6, 6), H - alto * 0.5];
    const tipo = rand();
    if (tipo < 0.35) {
      s += curva([x, H], ctrl, top, 1.2);
      s += hojita(ctrl[0], ctrl[1] + 6, rand() < 0.5 ? -40 : -140, 9);
      s += florcita(top[0], top[1], entre(7, 11), Math.round(entre(6, 9)));
    } else if (tipo < 0.7) {
      s += curva([x, H], ctrl, top, 1.1);
      for (let k = 1; k <= 5; k++) {
        const p = cuad([x, H], ctrl, top, 0.3 + k * 0.13);
        s += hojita(p.x, p.y, p.ang + (k % 2 ? 40 : -40) - 0, 7 - k * 0.6);
      }
    } else {
      s += lavanda([x, H], ctrl, top, { capullos: 6, tam: 0.7, g: 1.1 });
    }
  }
  guardar("pradera.svg", svg(W, H, s));
}

console.log("Ilustraciones generadas en", SALIDA);

// ---------- 5) Flecha "seguí bajando" (inicio): tallito con hojitas y punta de flecha ----------
semilla = 9;
{
  let s = "";
  // tallo apenas ondulado, de arriba hacia la punta
  s += `<path d="M24 8 Q19 26 24 42 Q29 58 24 76" fill="none" ${trazo(1.5)}/>`;
  // hojitas alternadas, como en las ramitas de la pradera
  s += hojita(22.5, 24, 205, 11);
  s += hojita(25.5, 42, -25, 12);
  s += hojita(25, 58, 215, 9);
  // capullo en la punta de arriba
  s += `<ellipse cx="24" cy="5.5" rx="2.6" ry="4.4" fill="${FONDO}" ${trazo(1.3)}/>`;
  // punta de flecha abierta, trazo a mano
  s += `<path d="M14.5 66 Q19.5 71.5 24 77 Q28.5 71.5 33.5 66" fill="none" ${trazo(1.6)}/>`;
  guardar("flecha.svg", svg(48, 82, s));
}

// ---------- 6) Margaritas del fondo (pintadas: pétalo blanco, centro amarillo) ----------
// Copian el estilo de la imagen de fondo que pasó la diseñadora; van sueltas para
// poder rotarlas una por una.
function margaritaPintada(petalos, anchoPetalo, semillaPropia) {
  semilla = semillaPropia;
  const C = 100, R = 96, rc = R * 0.27;
  let s = "";
  for (let i = 0; i < petalos; i++) {
    const ang = (i * 360) / petalos + entre(-7, 7);
    const L = R * entre(0.88, 1), W = R * anchoPetalo * entre(0.9, 1.1);
    const d = `M0 0 C${f(-W * 0.3)} ${f(-L * 0.3)} ${f(-W * 0.62)} ${f(-L * 0.72)} ${f(-W * 0.36)} ${f(-L * 0.96)} Q0 ${f(-L * 1.04)} ${f(W * 0.36)} ${f(-L * 0.96)} C${f(W * 0.62)} ${f(-L * 0.72)} ${f(W * 0.3)} ${f(-L * 0.3)} 0 0Z`;
    s += `<path d="${d}" transform="translate(${C} ${C}) rotate(${f(ang)})" fill="#ffffff" stroke="#efecd6" stroke-width="1.2"/>`;
  }
  // centro apenas irregular, como pintado
  const pts = [];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2, r = rc * entre(0.93, 1.05);
    pts.push(`${f(C + Math.cos(a) * r)} ${f(C + Math.sin(a) * r)}`);
  }
  s += `<path d="M${pts.join(" L")}Z" fill="#f6ca7f" stroke="#efbd6c" stroke-width="1.2" stroke-linejoin="round"/>`;
  for (let i = 0; i < 5; i++) {
    const a = entre(0, Math.PI * 2), r = entre(0, rc * 0.6);
    s += `<circle cx="${f(C + Math.cos(a) * r)}" cy="${f(C + Math.sin(a) * r)}" r="1.6" fill="#eab463"/>`;
  }
  return svg(200, 200, s);
}
guardar("margarita-fondo.svg", margaritaPintada(9, 0.5, 21));
guardar("margarita-fondo-chica.svg", margaritaPintada(10, 0.36, 33));

// ---------- 7) Piezas para las secciones de color ----------
// Se usan como "máscara" en CSS (forma en negro) para pintarlas del color que haga falta
// (crema sobre el rosa). Por eso van en negro y sin rellenos.
const M = (g = 2) => `stroke="#000" stroke-width="${g}" stroke-linecap="round" stroke-linejoin="round" fill="none"`;

// Borde ondulado dibujado a mano, con rulitos (arriba de cada banda de color). Se repite a lo ancho.
semilla = 41;
{
  const W = 400, base = 30;
  const y = (x) => base + 3.2 * Math.sin((x / 100) * Math.PI * 2) + 1.2 * Math.sin((x / 37) * Math.PI * 2 + 1);
  let d = `M0 ${f(y(0))}`;
  for (let x = 4; x <= W; x += 4) d += ` L${x} ${f(y(x))}`;
  let s = `<path d="${d} L${W} 48 L0 48Z" fill="#000"/>`;
  // rulitos que salen del borde
  for (const x of [70, 255]) {
    const y0 = y(x);
    s += `<path d="M${x - 10} ${f(y0)} C${x - 4} ${f(y0 - 14)} ${x + 12} ${f(y0 - 16)} ${x + 9} ${f(y0 - 6)} C${x + 6} ${f(y0 + 2)} ${x - 6} ${f(y0 - 2)} ${x - 2} ${f(y0 - 10)} C${x + 2} ${f(y0 - 16)} ${x + 16} ${f(y0 - 10)} ${x + 20} ${f(y0 + 1)}" ${M(2.2)}/>`;
  }
  guardar("borde.svg", svg(W, 48, s));
}

// Moño de cinta (sección ¿Venís?)
{
  let s = "";
  s += `<path d="M80 34 C64 10 30 6 26 22 C22 38 52 42 80 34Z" ${M(2.2)}/>`;
  s += `<path d="M80 34 C96 10 130 6 134 22 C138 38 108 42 80 34Z" ${M(2.2)}/>`;
  s += `<path d="M73 34 C73 28 87 28 87 34 C87 40 73 40 73 34Z" ${M(2.2)}/>`;
  s += `<path d="M76 38 C68 52 50 60 30 64 C18 66 8 62 4 56" ${M(2)}/>`;
  s += `<path d="M84 38 C92 54 112 62 132 62 C144 62 152 58 156 50" ${M(2)}/>`;
  guardar("mono.svg", svg(160, 72, s));
}

// Ramita con hojitas (galería, a los costados del título)
semilla = 43;
{
  let s = `<path d="M8 76 Q28 46 66 10" ${M(1.8)}/>`;
  for (let i = 0; i < 5; i++) {
    const t = 0.2 + i * 0.16;
    const p = cuad([8, 76], [28, 46], [66, 10], t);
    for (const lado of [-1, 1]) {
      const a = p.ang + lado * 48, l = 11 - i;
      s += `<path d="M0 0 Q${f(l * 0.5)} ${f(-l * 0.42)} ${f(l)} 0 Q${f(l * 0.5)} ${f(l * 0.42)} 0 0Z" transform="translate(${f(p.x)} ${f(p.y)}) rotate(${f(a)})" ${M(1.4)}/>`;
    }
  }
  s += `<ellipse cx="68" cy="7" rx="3" ry="5" transform="rotate(42 68 7)" ${M(1.5)}/>`;
  guardar("ramita.svg", svg(80, 80, s));
}

// Margarita solo línea (sin relleno) para pintar de cualquier color
semilla = 47;
{
  const cx = 50, cy = 50, R = 46, rc = R * 0.24;
  let s = "";
  for (let i = 0; i < 16; i++) {
    const ang = (i * 360) / 16 + entre(-4, 4);
    const largo = R * entre(0.66, 0.74), ancho = R * entre(0.11, 0.13);
    const dist = rc + largo / 2 + R * 0.03;
    s += `<ellipse cx="${cx}" cy="${f(cy - dist)}" rx="${f(ancho)}" ry="${f(largo / 2)}" transform="rotate(${f(ang)} ${cx} ${cy})" ${M(2)}/>`;
  }
  s += `<circle cx="${cx}" cy="${cy}" r="${f(rc)}" ${M(2)}/>`;
  guardar("margarita-linea.svg", svg(100, 100, s));
}
