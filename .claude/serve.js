// Servidor estático mínimo para probar la invitación en local: node .claude/serve.js
const http = require("http");
const fs = require("fs");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const tipos = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".mp3": "audio/mpeg", ".json": "application/json" };

// Simulación del Apps Script para probar en local (appsScriptUrl: "/__mock")
const mensajesMock = [{ nombre: "Abuela Marta", mensaje: "¡Te queremos mucho, Ame!" }];
http.createServer((req, res) => {
  if (req.url.startsWith("/__mock")) {
    if (req.method === "POST") {
      let cuerpo = "";
      req.on("data", (c) => (cuerpo += c));
      req.on("end", () => {
        const p = Object.fromEntries(new URLSearchParams(cuerpo));
        console.log("POST mock:", JSON.stringify(p));
        if (p.tipo === "mensaje") mensajesMock.unshift({ nombre: p.nombre, mensaje: p.mensaje });
        res.writeHead(200, { "Content-Type": "application/json" }).end('{"ok":true}');
      });
      return;
    }
    return res.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify({ mensajes: mensajesMock }));
  }
  let ruta = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  const archivo = path.join(raiz, ruta);
  if (!archivo.startsWith(raiz)) return res.writeHead(403).end();
  fs.readFile(archivo, (err, datos) => {
    if (err) return res.writeHead(404).end("No encontrado");
    res.writeHead(200, { "Content-Type": tipos[path.extname(archivo).toLowerCase()] || "application/octet-stream" });
    res.end(datos);
  });
}).listen(5500, "127.0.0.1", () => console.log("http://localhost:5500"));
