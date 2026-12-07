/**
 * Backend de la invitación (Google Apps Script pegado a una planilla).
 * Guarda confirmaciones y mensajes del libro de firmas.
 * Ver apps-script/README.md para instalarlo.
 */

const HOJA_RSVP = "Confirmaciones";
const HOJA_MENSAJES = "Mensajes";
const ENCABEZADOS_RSVP = ["Fecha", "Nombre", "Asistencia", "Adultos", "Niños", "Restricciones", "Mensaje", "Link personalizado"];
const ENCABEZADOS_MENSAJES = ["Fecha", "Nombre", "Mensaje", "Visible"];

function hoja_(nombre, encabezados) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(nombre);
  if (!hoja) {
    hoja = libro.insertSheet(nombre);
    hoja.appendRow(encabezados);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, encabezados.length).setFontWeight("bold");
  }
  return hoja;
}

// Evita que un texto empiece con = + - @ y se interprete como fórmula
function limpiar_(valor, max) {
  let t = String(valor == null ? "" : valor).trim().slice(0, max || 500);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const p = (e && e.parameter) || {};
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (p.tipo === "rsvp") {
      hoja_(HOJA_RSVP, ENCABEZADOS_RSVP).appendRow([
        new Date(),
        limpiar_(p.nombre, 100),
        limpiar_(p.asistencia, 10),
        Number(p.adultos) || 0,
        Number(p.ninos) || 0,
        limpiar_(p.restricciones, 200),
        limpiar_(p.mensaje, 600),
        limpiar_(p.invitadoLink, 100),
      ]);
    } else if (p.tipo === "mensaje") {
      if (!p.nombre || !p.mensaje) return json_({ ok: false });
      // "Visible" en TRUE: para ocultar un mensaje, cambialo a FALSE en la planilla
      hoja_(HOJA_MENSAJES, ENCABEZADOS_MENSAJES).appendRow([new Date(), limpiar_(p.nombre, 80), limpiar_(p.mensaje, 600), true]);
    } else {
      return json_({ ok: false, error: "tipo desconocido" });
    }
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const accion = e && e.parameter && e.parameter.accion;
  if (accion === "mensajes") {
    const filas = hoja_(HOJA_MENSAJES, ENCABEZADOS_MENSAJES).getDataRange().getValues().slice(1);
    const mensajes = filas
      .filter((f) => f[3] === true || String(f[3]).toUpperCase() === "TRUE")
      .reverse() // los más nuevos primero
      .map((f) => ({ nombre: String(f[1]).replace(/^'/, ""), mensaje: String(f[2]).replace(/^'/, "") }));
    return json_({ mensajes: mensajes });
  }
  return json_({ ok: true });
}
