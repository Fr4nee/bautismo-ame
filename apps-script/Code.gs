/**
 * Libro de firmas de la invitación (Google Apps Script pegado a una planilla).
 * Ver apps-script/README.md para instalarlo.
 */

const HOJA = "Mensajes";
const ENCABEZADOS = ["Fecha", "Nombre", "Mensaje", "Visible"];

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let hoja = libro.getSheetByName(HOJA);
  if (!hoja) {
    hoja = libro.insertSheet(HOJA);
    hoja.appendRow(ENCABEZADOS);
    hoja.setFrozenRows(1);
    hoja.getRange(1, 1, 1, ENCABEZADOS.length).setFontWeight("bold");
  }
  return hoja;
}

// Evita que un texto empiece con = + - @ y se interprete como fórmula
function limpiar_(valor, max) {
  let t = String(valor == null ? "" : valor).trim().slice(0, max);
  if (/^[=+\-@]/.test(t)) t = "'" + t;
  return t;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Guarda un mensaje nuevo. "Visible" = TRUE; para ocultarlo, cambialo a FALSE en la planilla.
function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.tipo !== "mensaje" || !p.nombre || !p.mensaje) return json_({ ok: false });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    hoja_().appendRow([new Date(), limpiar_(p.nombre, 80), limpiar_(p.mensaje, 600), true]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Devuelve los mensajes visibles, los más nuevos primero.
function doGet(e) {
  const filas = hoja_().getDataRange().getValues().slice(1);
  const mensajes = filas
    .filter((f) => f[3] === true || String(f[3]).toUpperCase() === "TRUE")
    .reverse()
    .map((f) => ({ nombre: String(f[1]).replace(/^'/, ""), mensaje: String(f[2]).replace(/^'/, "") }));
  return json_({ mensajes: mensajes });
}
