# Conectar la invitaciÃ³n con Google Sheets

Con esto, los mensajes del libro de firmas se guardan en una planilla de Google. Lleva unos 5 minutos y es gratis.

## 1. Crear la planilla
1. EntrÃ¡ a https://sheets.new (con tu cuenta de Google).
2. Ponele un nombre, por ejemplo **"InvitaciÃ³n Ame - Respuestas"**.

## 2. Pegar el cÃ³digo
1. En la planilla: **Extensiones â†’ Apps Script**.
2. BorrÃ¡ todo lo que aparece en el editor y pegÃ¡ el contenido de [`Code.gs`](Code.gs).
3. TocÃ¡ el Ã­cono de **guardar** ðŸ’¾.

## 3. Publicarlo como aplicaciÃ³n web
1. Arriba a la derecha: **Implementar â†’ Nueva implementaciÃ³n**.
2. En el engranaje âš™ï¸ elegÃ­ **AplicaciÃ³n web**.
3. CompletÃ¡:
   - **Ejecutar como:** Yo (tu cuenta)
   - **QuiÃ©n tiene acceso:** **Cualquier persona**
4. TocÃ¡ **Implementar**.
5. Google te va a pedir permisos: **Autorizar acceso** â†’ elegÃ­ tu cuenta â†’ si aparece "Google no verificÃ³ esta app", tocÃ¡ **ConfiguraciÃ³n avanzada â†’ Ir a â€¦ (no seguro)** â†’ **Permitir**. Es normal: la "app" es tu propio script.
6. CopiÃ¡ la **URL de la aplicaciÃ³n web** (termina en `/exec`).

## 4. Pasarla a la web
PegÃ¡ la URL en `js/config.js`, en `rsvp.appsScriptUrl`:

```js
appsScriptUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

(o pasÃ¡sela a Claude y lo hace Ã©l).

## CÃ³mo se usa despuÃ©s
- La hoja **Mensajes** se crea sola con la primera firma.
- Para **ocultar un mensaje** del libro de firmas, cambiÃ¡ su columna **Visible** a `FALSE`.
- Si alguna vez modificÃ¡s `Code.gs`, tenÃ©s que ir a **Implementar â†’ Gestionar implementaciones â†’ âœï¸ â†’ VersiÃ³n: Nueva versiÃ³n â†’ Implementar** para que el cambio tome efecto (la URL no cambia).

