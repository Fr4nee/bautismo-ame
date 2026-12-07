// ============================================================
//  DATOS DE LA INVITACIÓN — todo lo editable está acá.
//  Los valores marcados con "EJEMPLO" hay que reemplazarlos.
//  Si dejás una lista vacía ([]), esa sección se oculta sola.
// ============================================================
const CONFIG = {
  nombreBebe: "Ame",
  titulo: "Mi Bautismo y mi primer añito",
  frase: "Con mucha alegría queremos compartir con vos este día tan especial.", // EJEMPLO

  // Fecha/hora de referencia para la cuenta regresiva (formato ISO con zona horaria de Argentina -03:00)
  fechaCuentaRegresiva: "2027-01-09T12:30:00-03:00", // fecha real; hora EJEMPLO

  eventos: [
    {
      id: "festejo",
      titulo: "Festejo de cumple",
      lugar: "Salón Los Globitos", // EJEMPLO
      direccion: "Calle Falsa 456, Buenos Aires", // EJEMPLO
      inicio: "2027-01-09T12:30:00-03:00", // fecha real; hora EJEMPLO
      fin: "2027-01-09T17:00:00-03:00", // fecha real; hora EJEMPLO
      nota: "",
      mostrarMapa: true,
    },
  ],

  // Confirmación de asistencia: el botón abre WhatsApp con el mensaje armado
  rsvp: {
    fechaLimite: "2 de enero", // EJEMPLO (texto libre)
    whatsapp: "5491100000000", // EJEMPLO: código de país + número, sin + ni espacios
    // URL de la app web de Google Apps Script (ver apps-script/README.md).
    // Se usa para el libro de firmas; si queda vacía, muestra un aviso.
    appsScriptUrl: "",
  },

  musica: {
    archivo: "assets/audio/cancion.mp3", // poner el mp3 en esa carpeta
    titulo: "Canción de ejemplo",
  },

  // Fotos: poner los archivos en assets/img/ y listarlos acá.
  // Si "src" está vacío se muestra un recuadro de ejemplo.
  galeria: [
    { src: "assets/img/galeria-1.svg", texto: "Recién nacida" }, // EJEMPLO
    { src: "assets/img/galeria-2.svg", texto: "Primer baño" }, // EJEMPLO
    { src: "assets/img/galeria-3.svg", texto: "Primera sonrisa" }, // EJEMPLO
    { src: "assets/img/galeria-4.svg", texto: "Primeros pasitos" }, // EJEMPLO
  ],

  lineaDeTiempo: [
    { cuando: "Enero 2026", titulo: "¡Llegué al mundo!", texto: "Pesé 3,2 kg y llené la casa de amor.", src: "assets/img/momento-1.svg" }, // EJEMPLO
    { cuando: "Marzo 2026", titulo: "Mi primera sonrisa", texto: "Y desde ahí no paré de sonreír.", src: "" }, // EJEMPLO
    { cuando: "Julio 2026", titulo: "Me senté solita", texto: "¡Ahora veo todo desde arriba!", src: "" }, // EJEMPLO
    { cuando: "Enero 2027", titulo: "¡Cumplo 1 año!", texto: "Y lo quiero festejar con vos.", src: "assets/img/momento-4.svg" }, // EJEMPLO
  ],

  padrinos: [
    { rol: "Madrina", nombre: "Lucía Fernández", src: "assets/img/padrino-1.svg" }, // EJEMPLO
    { rol: "Padrino", nombre: "Martín González", src: "assets/img/padrino-2.svg" }, // EJEMPLO
  ],

  cierre: "¡Te esperamos!",
};
