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
  fechaCuentaRegresiva: "2027-01-09T18:00:00-03:00",

  eventos: [
    {
      id: "festejo",
      titulo: "1er cumple de Ame", // nombre del evento en el calendario
      lugar: "Salón Puro Cuento",
      direccion: "Nueva York 4975, Villa Devoto, Capital Federal",
      inicio: "2027-01-09T18:00:00-03:00",
      fin: "2027-01-09T22:00:00-03:00",
      nota: "",
      mostrarMapa: true,
    },
  ],

  // Confirmación de asistencia: el botón abre WhatsApp con el mensaje armado
  rsvp: {
    aviso: "Por favor, confirmá lo antes posible.", // texto arriba del botón ("" = no se muestra)
    whatsapp: "5491162841804", // código de país + número, sin + ni espacios
    // URL de la app web de Google Apps Script (ver apps-script/README.md).
    // Se usa para el libro de firmas; si queda vacía, muestra un aviso.
    appsScriptUrl: "https://script.google.com/macros/s/AKfycbw1FTbGbDPzZhiuLnpE5oFBBG2t7Yt9UjvHcLwCaJsjHazY5q9CxW6j8a-Fgpdb9ZGl/exec",
  },

  musica: {
    archivo: "assets/audio/cancion.mp3", // poner el mp3 en esa carpeta
    titulo: "Canción de ejemplo",
  },

  // Fotos: poner los archivos en assets/img/ y listarlos acá.
  // Si "src" está vacío se muestra un recuadro de ejemplo.
  galeria: [
    { src: "assets/img/nacimiento.jpeg", texto: "Recién nacida" },
    { src: "assets/img/primerasonrisa.jpeg", texto: "Mi primera sonrisa" },
    { src: "assets/img/primeracomida.jpeg", texto: "Mi primera comida" },
    { src: "assets/img/mispapis.jpeg", texto: "Con mis papis" },
  ],

  // Carta de los papás. Dejá una línea en blanco entre párrafos.
  carta: {
    titulo: "Para Amelia",
    texto: `
Hace un año llegaste y nos cambiaste la vida para siempre. Cada sonrisa tuya, cada descubrimiento y cada abrazo nos enseñaron una forma nueva de amar.

Hoy queremos celebrar con las personas que más queremos este primer año tan lleno de ternura.
`, // EJEMPLO
    firma: "Mamá y Papá", // EJEMPLO
  },

  padrinos: [
    { rol: "Madrina", nombre: "Rocío", src: "assets/img/madrina.jpeg" },
    { rol: "Padrino", nombre: "Martín", src: "assets/img/padrino.jpeg" },
  ],

  cierre: "¡Te esperamos!",
};
