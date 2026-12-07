# Criterios de diseño

Indicaciones de la diseñadora. Todo cambio visual de la invitación tiene que respetar esto.
Si algo no está definido acá, se consulta antes de inventar.

## Paleta
| Uso | Color |
|---|---|
| Fondo | `#FEFCE9` |
| Títulos | `#D4515F` |
| Textos | `#4A4039` (se mantiene el original) |
| Botones | se mantienen como estaban (`#C98F8F`) |

## Tipografías (Google Fonts)
- **Títulos:** Oooh Baby (manuscrita fina, peso 400), un poco más grande que el resto por ser fina.
  Títulos de sección, "Para: …" del sobre, frase de cierre y "¡Llegó el día!".
- **WindSong 500** (cursiva caligráfica, siempre grande): el nombre "Ame" (inicio y cierre) y la firma "Mamá y Papá" de la carta.
- **Textos:** Inter (variable 100–900, `font-optical-sizing: auto`). También para números, etiquetas y botones.

## Estilo general
- **Ilustrado, con margaritas, minimalista.**
- Mucho aire, pocas decoraciones por pantalla.

## Ilustraciones
Referencia de la diseñadora: `referencias/estilo-ilustraciones.jpeg` (fuera del repo).
- Dibujo de **línea fina, monocromo, casi negro** (`#2F2A26`), trazo parejo y redondeado.
- **Sin colores de relleno**: el interior es el color del fondo (tapa los cruces, como dibujo a mano).
- Motivos: **margaritas** de pétalos largos y finos (centro liso o con puntitos), **lavanda** con capullos en pares,
  **hojas dentadas**, **ramos atados** con tallos que se cruzan, **pradera** de florcitas silvestres.
- Se generan con `node tools/ilustraciones.js` (color y grosor se cambian ahí).

## Elementos que se repiten
- **Secciones de color (bandas):** Faltan, Mi primer año, Mis padrinos y ¿Venís? van en rosa `#C98F8F` a todo el ancho,
  con borde ondulado a mano (arriba y abajo, sin rulitos). Adentro: títulos y dibujos en crema, texto marrón oscuro,
  botón crema. Dibujos: margaritas de línea y moño (Mi primer año va sin dibujos) (referencia: `referencias/secciones-color.jpeg`).
  Entre secciones crema sigue el separador con margarita.
- **Marco ondulado a mano, sin relleno** (línea rosa #C98F8F, 2 px): en "Pedí un deseo para Amelia".
  Se agrega a cualquier bloque con el atributo data-marco.
- **Fondo:** color base `#FEFCE9` con margaritas pintadas (pétalo blanco, centro amarillo) en las posiciones
  de la imagen de la diseñadora (`referencias/fondo-original.jpeg`). Opacidad 30 % y se mecen muy despacio (±7°).
  Se generan con `tools/ilustraciones.js`; posiciones en `FLORES_FONDO` (js/main.js).
- **Separadores entre secciones:** minimalistas, línea fina con una margarita chiquita al centro.

## Botones y tarjetas
- Se mantienen como están: botones redondeados (píldora), tarjetas blancas con bordes redondeados y sombra suave.

## Movimiento
- **Animaciones suaves:** apariciones lentas (fade + desplazamiento corto), nada brusco.
- En vez de confeti, pétalos de margarita (línea, sin color) que caen despacio.

## Pendiente de definir (sección por sección)
- Portada / sobre
- Cada sección en particular
- Imagen para compartir por WhatsApp (1200 × 630)
