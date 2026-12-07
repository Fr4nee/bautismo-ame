# Conectar la invitación con Google Sheets

Con esto, las confirmaciones y los mensajes del libro de firmas se guardan en una planilla de Google. Lleva unos 5 minutos y es gratis.

## 1. Crear la planilla
1. Entrá a https://sheets.new (con tu cuenta de Google).
2. Ponele un nombre, por ejemplo **"Invitación Ame - Respuestas"**.

## 2. Pegar el código
1. En la planilla: **Extensiones → Apps Script**.
2. Borrá todo lo que aparece en el editor y pegá el contenido de [`Code.gs`](Code.gs).
3. Tocá el ícono de **guardar** 💾.

## 3. Publicarlo como aplicación web
1. Arriba a la derecha: **Implementar → Nueva implementación**.
2. En el engranaje ⚙️ elegí **Aplicación web**.
3. Completá:
   - **Ejecutar como:** Yo (tu cuenta)
   - **Quién tiene acceso:** **Cualquier persona**
4. Tocá **Implementar**.
5. Google te va a pedir permisos: **Autorizar acceso** → elegí tu cuenta → si aparece "Google no verificó esta app", tocá **Configuración avanzada → Ir a … (no seguro)** → **Permitir**. Es normal: la "app" es tu propio script.
6. Copiá la **URL de la aplicación web** (termina en `/exec`).

## 4. Pasarla a la web
Pegá la URL en `js/config.js`, en `rsvp.appsScriptUrl`:

```js
appsScriptUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

(o pasásela a Claude y lo hace él).

## Cómo se usa después
- Las hojas **Confirmaciones** y **Mensajes** se crean solas con la primera respuesta.
- Para **ocultar un mensaje** del libro de firmas, cambiá su columna **Visible** a `FALSE`.
- Si alguna vez modificás `Code.gs`, tenés que ir a **Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión → Implementar** para que el cambio tome efecto (la URL no cambia).
