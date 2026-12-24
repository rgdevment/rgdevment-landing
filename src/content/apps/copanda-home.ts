export type Split = { lead: string; lift: string };

/** One key combination, as Windows and macOS write it. */
export type Keys = { win: string[]; mac: string[] };

/** One real form of Paste as…: what was copied, the form picked from the sheet, and what lands where you type. */
export type Transform = {
  kind: string;
  copied: string;
  form: string;
  pasted: string;
  /** How the copied text looks: plain, rich (bold shown as styling) or code. */
  look?: "rich" | "code";
};

export type CopandaHome = {
  kicker: string;
  tagline: Split;
  sub: { lead: string; tail: string };
  notes: string;
  ways: string;
  docs: string;
  getWin: string;
  getMac: string;
  repo: string;
  free: string;
  noAccount: string;
  noAds: string;
  review: { lead: string; title: string; url: string };
  story: {
    label: string;
    file: string;
    panda: string;
    search: string;
    pasteAs: string;
    foot: string;
    open: string;
    find: string;
    pick: string;
    form: string;
    forms: [string, string][];
    pasted: string;
    beats: [string, string, string];
  };
  steps: {
    eyebrow: string;
    title: Split;
    list: { title: string; body: string }[];
    plain: string;
    asCopied: string;
  };
  does: {
    eyebrow: string;
    title: Split;
    lede: string;
    history: { title: string; body: string };
    filter: { title: string; body: string };
    ocr: { title: string; body: string; shot: [string, string, string]; word: string };
    secret: { title: string; body: string; from: string; verdict: string };
    backup: { title: string; body: string; file: string; out: string; in: string };
    banner: { title: string; line: string; go: string };
  };
  pasteAs: { eyebrow: string; title: Split; lede: string; copied: string; pasted: string; all: string; label: string; transforms: Transform[] };
  screens: {
    eyebrow: string;
    title: string;
    label: string;
    stop: string;
    start: string;
    slides: { tab: string; image: string; width: number; height: number; alt: string; title: string; text: string }[];
  };
  band: {
    eyebrow: string;
    title: Split;
    lede: string;
    keysFor: string;
    global: { keys: Keys; what: string; note?: string }[];
    inPanel: string;
    local: { keys: Keys; what: string }[];
    all: string;
  };
  essence: { mascot: string };
  data: { eyebrow: string; title: Split; policy: string };
  start: { eyebrow: string; title: Split; lede: string; store: string; storeBody: string; storeGo: string; installer: string; brew: string; brewBody: string; releases: string; releasesBody: string; releasesGo: string; copy: string; copyOne: string; copied: string };
  manual: { eyebrow: string; title: string; all: string };
  closing: { title: Split; line: string };
};

const SHOT = { width: 564, height: 730 };
const WIDE = { width: 847, height: 592 };

const JSON_MIN = '{"name":"CoPanda","free":true,"platforms":["Windows","macOS"]}';
const JSON_PRETTY = '{\n  "name": "CoPanda",\n  "free": true,\n  "platforms": ["Windows", "macOS"]\n}';
const TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJjb3BhbmRhIiwibmFtZSI6IkNvUGFuZGEiLCJmcmVlIjp0cnVlfQ";
const TOKEN_CONTENTS = '{\n  "sub": "copanda",\n  "name": "CoPanda",\n  "free": true\n}';
const LINK = "https://github.com/rgdevment/CopyPaste";
const CODE = "        if (copied) {\n          keep(item);\n        }";
const CODE_FLAT = "if (copied) {\n  keep(item);\n}";

const OPEN: Keys = { win: ["Ctrl", "Alt", "V"], mac: ["⌃", "⌥", "V"] };

export const HOME_EN: CopandaHome = {
  kicker: "Clipboard manager for Windows and macOS",
  tagline: { lead: "An extra thumb for", lift: "your clipboard." },
  sub: { lead: "A searchable clipboard history on your own disk. Press", tail: ", find it and paste." },
  notes: "Release notes",
  ways: "Every way to install it",
  docs: "Documentation",
  getWin: "Download for Windows",
  getMac: "Download for macOS",
  repo: "Source code on GitHub",
  free: "Free and open source",
  noAccount: "No CoPanda account",
  noAds: "No ads",
  review: { lead: "Reviewed by MakeUseOf:", title: "Windows clipboard history forgets too much, so I replaced it", url: "https://www.makeuseof.com/windows-clipboard-history-forgets-too-much-so-i-replaced-it/" },
  story: {
    label: "CoPanda at work: Ctrl+Alt+V opens the panel, #color finds #1E90FF, and Paste as… pastes it as rgb(30, 144, 255) in a stylesheet",
    file: "styles.css",
    panda: "CoPanda's panda, holding on to what you copy",
    search: "Search, or filter with #",
    pasteAs: "Paste as",
    foot: "↵ paste · alt+enter: more forms",
    open: "Open the panel",
    find: "Type to find it",
    pick: "Paste as…",
    form: "In rgb()",
    forms: [["In hex", "#1E90FF"], ["In rgb()", "rgb(30, 144, 255)"], ["In hsl()", "hsl(210, 100%, 56%)"], ["By its name", "dodgerblue"]],
    pasted: "Pasted where you were typing",
    beats: ["Open it from any app", "Type to find it", "Paste it the way you need it"],
  },
  steps: {
    eyebrow: "Copy once, reuse in seconds",
    title: { lead: "It was ten minutes ago.", lift: "It's still here." },
    list: [
      { title: "Open with one shortcut", body: "The panel opens over the app you are in. Ctrl+V stays the normal paste." },
      { title: "Type to find it", body: "The search box always has the focus. A # turns a word into a filter." },
      { title: "Paste the way you need it", body: "What you choose lands where you were typing." },
    ],
    plain: "plain text",
    asCopied: "as you copied it",
  },
  does: {
    eyebrow: "What CoPanda does",
    title: { lead: "Copy anything.", lift: "Find it by what it says." },
    lede: "Fifteen kinds, recognised on their own, each with its icon, its filter and its own ways to be pasted.",
    history: { title: "A history that lasts", body: "Text, links, code and images on your disk, across restarts, with no 25-item cap." },
    filter: { title: "Filter with #", body: "Type #image, #link or #token and the word becomes a filter." },
    ocr: {
      title: "Text inside screenshots",
      body: "Search a word from a screenshot and the screenshot shows up. It is read on your computer, offline.",
      shot: ["Sync failed", "Connection timed out.", "Check your network and try again."],
      word: "timed",
    },
    secret: {
      title: "Secrets stay out",
      body: "What a password manager marks as secret is never read. A password copied from a text file is kept like any other text.",
      from: "1Password",
      verdict: "Marked secret · never kept",
    },
    backup: { title: "Yours to take along", body: "Export the history, images and settings as a backup file, and import it on another computer.", file: "Backup file", out: "Export", in: "Import" },
    banner: { title: "Your history stays on this computer.", line: "No cloud, no sync, no tracking.", go: "What stays on your disk" },
  },
  pasteAs: {
    eyebrow: "Paste as…",
    title: { lead: "Copy it once.", lift: "Paste it the way you need it." },
    lede: "The same card pasted in another form, without changing what is stored. Alt+Enter opens the forms; Enter pastes the one you pick.",
    copied: "Copied",
    pasted: "Pasted",
    all: "Every form, kind by kind",
    label: "Paste as…, one example per kind",
    transforms: [
      { kind: "JSON", copied: JSON_MIN, form: "Formatted", pasted: JSON_PRETTY, look: "code" },
      { kind: "JSON", copied: JSON_PRETTY, form: "Minified", pasted: JSON_MIN, look: "code" },
      { kind: "Colour", copied: "#1E90FF", form: "In hsl()", pasted: "hsl(210, 100%, 56%)", look: "code" },
      { kind: "Token", copied: TOKEN, form: "Its contents", pasted: TOKEN_CONTENTS, look: "code" },
      { kind: "Token", copied: TOKEN, form: "As a header", pasted: `Authorization: Bearer ${TOKEN}`, look: "code" },
      { kind: "Formatted text", copied: "**Thursday's release** is at 10:00.", form: "As plain text", pasted: "Thursday's release is at 10:00.", look: "rich" },
      { kind: "Text", copied: "release notes are ready", form: "ALL CAPS", pasted: "RELEASE NOTES ARE READY" },
      { kind: "Link", copied: LINK, form: "Domain only", pasted: "github.com", look: "code" },
      { kind: "Code", copied: CODE, form: "Without indentation", pasted: CODE_FLAT, look: "code" },
    ],
  },
  screens: {
    eyebrow: "Inside",
    title: "See it at work.",
    label: "CoPanda, screen by screen",
    stop: "Stop moving on its own",
    start: "Start moving on its own",
    slides: [
      { tab: "History", image: "/copanda-screen-en-history.webp", ...SHOT, alt: "The CoPanda panel: a search box, filters by kind and the clipboard history with an image and several texts", title: "Everything you copied, still there.", text: "A searchable clipboard history on your own disk." },
      { tab: "Filters", image: "/copanda-screen-en-filters.webp", ...SHOT, alt: "Filtering the history with #image, shown as a grid of screenshots", title: "Filter with #", text: "Type #image, #link or #token and the word becomes a filter." },
      { tab: "Paste as…", image: "/copanda-screen-en-paste-as.webp", ...SHOT, alt: "The Paste as sheet on a token: the token, as a header, as curl and its contents", title: "Paste it the way you need it", text: "A token as a header, a colour in rgb(), JSON minified, a link in Markdown." },
      { tab: "Settings", image: "/copanda-screen-en-settings.webp", ...WIDE, alt: "The Appearance section of Settings, with the theme and six accent colours", title: "Make it yours", text: "Light, dark or your system theme, six accent colours and the shortcut you prefer." },
    ],
  },
  band: {
    eyebrow: "Keyboard first",
    title: { lead: "Ctrl+V stays yours.", lift: "Three more do the rest." },
    lede: "CoPanda leaves the normal paste to the app you are in and has three global shortcuts of its own. You can change them in Settings.",
    keysFor: "Keys for",
    global: [
      { keys: OPEN, what: "Open the panel" },
      { keys: { win: ["Alt", "Shift", "V"], mac: ["⌃", "⇧", "V"] }, what: "Paste the latest item as plain text", note: "Without opening the panel. An image arrives as the text CoPanda read in it." },
      { keys: { win: ["Ctrl", "Alt", "P"], mac: ["⌃", "⌥", "P"] }, what: "Paste as… for the latest item", note: "A small card next to the pointer. Pick a form with 1 to 9." },
    ],
    inPanel: "In the panel",
    local: [
      { keys: { win: ["Enter"], mac: ["⏎"] }, what: "Paste the selected item" },
      { keys: { win: ["Shift", "Enter"], mac: ["⇧", "⏎"] }, what: "Paste as plain text" },
      { keys: { win: ["Alt", "Enter"], mac: ["⌥", "⏎"] }, what: "Open Paste as…" },
      { keys: { win: ["Ctrl", "P"], mac: ["⌘", "P"] }, what: "Pin or unpin" },
      { keys: { win: ["F2"], mac: ["⌘", "E"] }, what: "Give it a name" },
      { keys: { win: ["Esc"], mac: ["Esc"] }, what: "Close the panel" },
    ],
    all: "Every keyboard shortcut",
  },
  essence: { mascot: "CoPanda's mascot, the head of a panda" },
  data: { eyebrow: "Your data is yours", title: { lead: "Your history stays", lift: "on this computer." }, policy: "Read the privacy policy" },
  start: {
    eyebrow: "How to install it",
    title: { lead: "Pick a route.", lift: "None asks for an account." },
    lede: "Updating from CopyPaste keeps your history and your settings where they were.",
    store: "Microsoft Store",
    storeBody: "Windows. Installs and updates on its own.",
    storeGo: "Get it from the Store",
    installer: "Or the installer",
    brew: "Homebrew",
    brewBody: "macOS, from the terminal.",
    releases: "GitHub Releases",
    releasesBody: "Direct download for Windows and macOS.",
    releasesGo: "See the releases",
    copy: "Copy the commands",
    copyOne: "Copy the command",
    copied: "Copied",
  },
  manual: { eyebrow: "Documentation", title: "Everything CoPanda does, step by step.", all: "All the docs" },
  closing: { title: { lead: "Everything you copied,", lift: "still there." }, line: "Free and open source, for Windows and macOS. No account and no telemetry." },
};

export const HOME_ES: CopandaHome = {
  kicker: "Gestor de portapapeles para Windows y macOS",
  tagline: { lead: "Un pulgar extra para", lift: "tu portapapeles." },
  sub: { lead: "Un historial del portapapeles con búsqueda, en tu propio disco. Pulsa", tail: ", encuéntralo y pégalo." },
  notes: "Notas de la versión",
  ways: "Todas las formas de instalarlo",
  docs: "Documentación",
  getWin: "Descargar para Windows",
  getMac: "Descargar para macOS",
  repo: "Código fuente en GitHub",
  free: "Gratis y de código abierto",
  noAccount: "Sin cuenta de CoPanda",
  noAds: "Sin anuncios",
  review: { lead: "Reseña de MakeUseOf:", title: "Windows clipboard history forgets too much, so I replaced it", url: "https://www.makeuseof.com/windows-clipboard-history-forgets-too-much-so-i-replaced-it/" },
  story: {
    label: "CoPanda en acción: Ctrl+Alt+V abre el panel, #color encuentra #1E90FF y Pegar como… lo pega como rgb(30, 144, 255) en una hoja de estilos",
    file: "estilos.css",
    panda: "El panda de CoPanda, que sostiene lo que copias",
    search: "Busca o filtra con #",
    pasteAs: "Pegar como",
    foot: "↵ pegar · alt+enter: más formas",
    open: "Abre el panel",
    find: "Escribe para encontrarlo",
    pick: "Pegar como…",
    form: "En rgb()",
    forms: [["En hex", "#1E90FF"], ["En rgb()", "rgb(30, 144, 255)"], ["En hsl()", "hsl(210, 100%, 56%)"], ["Por su nombre", "dodgerblue"]],
    pasted: "Pegado donde estabas escribiendo",
    beats: ["Ábrelo desde cualquier app", "Escribe para encontrarlo", "Pégalo como lo necesitas"],
  },
  steps: {
    eyebrow: "Copia una vez, reutiliza al instante",
    title: { lead: "Fue hace diez minutos.", lift: "Sigue aquí." },
    list: [
      { title: "Ábrelo con un atajo", body: "El panel se abre sobre la app en la que estás. Ctrl+V sigue siendo el pegado normal." },
      { title: "Escribe para encontrarlo", body: "El buscador siempre tiene el foco. Un # convierte una palabra en filtro." },
      { title: "Pégalo como lo necesitas", body: "Lo que eliges cae donde estabas escribiendo." },
    ],
    plain: "texto plano",
    asCopied: "tal cual lo copiaste",
  },
  does: {
    eyebrow: "Qué hace CoPanda",
    title: { lead: "Copia lo que sea.", lift: "Encuéntralo por lo que dice." },
    lede: "Quince tipos, reconocidos solos, cada uno con su icono, su filtro y sus propias formas de pegarse.",
    history: { title: "Un historial que dura", body: "Textos, enlaces, código e imágenes en tu disco, entre reinicios y sin límite de 25 entradas." },
    filter: { title: "Filtra con #", body: "Escribe #imagen, #enlace o #token y la palabra se vuelve filtro." },
    ocr: {
      title: "Texto dentro de las capturas",
      body: "Busca una palabra de una captura y aparece la captura. Se lee en tu equipo, sin conexión.",
      shot: ["Falló la sincronización", "Se agotó el tiempo de conexión.", "Revisa tu red y vuelve a intentarlo."],
      word: "tiempo",
    },
    secret: {
      title: "Los secretos quedan fuera",
      body: "Lo que un gestor de contraseñas marca como secreto nunca se lee. Una contraseña copiada desde un archivo de texto se guarda como cualquier otro texto.",
      from: "1Password",
      verdict: "Marcado como secreto · nunca se guarda",
    },
    backup: { title: "Tuyo para llevarlo", body: "Exporta el historial, las imágenes y los ajustes como copia de seguridad, e impórtalos en otro equipo.", file: "Copia de seguridad", out: "Exportar", in: "Importar" },
    banner: { title: "Tu historial se queda en este equipo.", line: "Sin nube, sin sincronización y sin rastreo.", go: "Qué se queda en tu disco" },
  },
  pasteAs: {
    eyebrow: "Pegar como…",
    title: { lead: "Cópialo una vez.", lift: "Pégalo como lo necesitas." },
    lede: "La misma tarjeta pegada de otra forma, sin cambiar lo que está guardado. Alt+Enter abre las formas; Enter pega la que eliges.",
    copied: "Copiado",
    pasted: "Pegado",
    all: "Todas las formas, tipo por tipo",
    label: "Pegar como…, un ejemplo por tipo",
    transforms: [
      { kind: "JSON", copied: JSON_MIN, form: "Formateado", pasted: JSON_PRETTY, look: "code" },
      { kind: "JSON", copied: JSON_PRETTY, form: "Minificado", pasted: JSON_MIN, look: "code" },
      { kind: "Color", copied: "#1E90FF", form: "En hsl()", pasted: "hsl(210, 100%, 56%)", look: "code" },
      { kind: "Token", copied: TOKEN, form: "Su contenido", pasted: TOKEN_CONTENTS, look: "code" },
      { kind: "Token", copied: TOKEN, form: "Como cabecera", pasted: `Authorization: Bearer ${TOKEN}`, look: "code" },
      { kind: "Texto con formato", copied: "**El despliegue del jueves** es a las 10:00.", form: "En texto plano", pasted: "El despliegue del jueves es a las 10:00.", look: "rich" },
      { kind: "Texto", copied: "las notas están listas", form: "TODO EN MAYÚSCULAS", pasted: "LAS NOTAS ESTÁN LISTAS" },
      { kind: "Enlace", copied: LINK, form: "Solo el dominio", pasted: "github.com", look: "code" },
      { kind: "Código", copied: CODE, form: "Sin indentación", pasted: CODE_FLAT, look: "code" },
    ],
  },
  screens: {
    eyebrow: "Por dentro",
    title: "Míralo en acción.",
    label: "CoPanda, pantalla por pantalla",
    stop: "Detener el avance automático",
    start: "Reanudar el avance automático",
    slides: [
      { tab: "Historial", image: "/copanda-screen-es-history.webp", ...SHOT, alt: "El panel de CoPanda: el buscador, los filtros por tipo y el historial del portapapeles con una imagen y varios textos", title: "Todo lo que copiaste, sigue ahí.", text: "Un historial del portapapeles con búsqueda, en tu propio disco." },
      { tab: "Filtros", image: "/copanda-screen-es-filters.webp", ...SHOT, alt: "El historial filtrado con #imagen, como una cuadrícula de capturas", title: "Filtra con #", text: "Escribe #imagen, #enlace o #token y la palabra se vuelve filtro." },
      { tab: "Pegar como…", image: "/copanda-screen-es-paste-as.webp", ...SHOT, alt: "La hoja Pegar como sobre un token: el token, como cabecera, como curl y su contenido", title: "Pégalo como lo necesitas", text: "Un token como cabecera, un color en rgb(), un JSON minificado, un enlace en Markdown." },
      { tab: "Ajustes", image: "/copanda-screen-es-settings.webp", ...WIDE, alt: "La sección Apariencia de los ajustes, con el tema y seis colores de acento", title: "Hazlo tuyo", text: "Tema claro, oscuro o el del sistema, seis colores de acento y el atajo que prefieras." },
    ],
  },
  band: {
    eyebrow: "Primero el teclado",
    title: { lead: "Ctrl+V sigue siendo tuyo.", lift: "Tres atajos más hacen el resto." },
    lede: "CoPanda deja el pegado normal a la app en la que estás y tiene tres atajos globales propios. Puedes cambiarlos en los ajustes.",
    keysFor: "Teclas de",
    global: [
      { keys: OPEN, what: "Abrir el panel" },
      { keys: { win: ["Alt", "Shift", "V"], mac: ["⌃", "⇧", "V"] }, what: "Pegar lo último en texto plano", note: "Sin abrir el panel. Una imagen llega como el texto que CoPanda leyó en ella." },
      { keys: { win: ["Ctrl", "Alt", "P"], mac: ["⌃", "⌥", "P"] }, what: "Pegar como… lo último", note: "Una tarjeta pequeña junto al puntero. Elige una forma con 1 a 9." },
    ],
    inPanel: "En el panel",
    local: [
      { keys: { win: ["Enter"], mac: ["⏎"] }, what: "Pegar lo seleccionado" },
      { keys: { win: ["Shift", "Enter"], mac: ["⇧", "⏎"] }, what: "Pegar en texto plano" },
      { keys: { win: ["Alt", "Enter"], mac: ["⌥", "⏎"] }, what: "Abrir Pegar como…" },
      { keys: { win: ["Ctrl", "P"], mac: ["⌘", "P"] }, what: "Fijar o soltar" },
      { keys: { win: ["F2"], mac: ["⌘", "E"] }, what: "Ponerle nombre" },
      { keys: { win: ["Esc"], mac: ["Esc"] }, what: "Cerrar el panel" },
    ],
    all: "Todos los atajos de teclado",
  },
  essence: { mascot: "La mascota de CoPanda, la cabeza de un panda" },
  data: { eyebrow: "Tus datos son tuyos", title: { lead: "Tu historial se queda", lift: "en este equipo." }, policy: "Leer la política de privacidad" },
  start: {
    eyebrow: "Cómo instalarlo",
    title: { lead: "Elige un camino.", lift: "Ninguno pide cuenta." },
    lede: "Al actualizar desde CopyPaste, tu historial y tus ajustes siguen donde estaban.",
    store: "Microsoft Store",
    storeBody: "Windows. Se instala y se actualiza solo.",
    storeGo: "Obtenerlo en la Store",
    installer: "O el instalador",
    brew: "Homebrew",
    brewBody: "macOS, desde la terminal.",
    releases: "GitHub Releases",
    releasesBody: "Descarga directa para Windows y macOS.",
    releasesGo: "Ver las versiones",
    copy: "Copiar los comandos",
    copyOne: "Copiar el comando",
    copied: "Copiado",
  },
  manual: { eyebrow: "Documentación", title: "Todo lo que hace CoPanda, paso a paso.", all: "Toda la documentación" },
  closing: { title: { lead: "Todo lo que copiaste,", lift: "sigue ahí." }, line: "Gratis y de código abierto, para Windows y macOS. Sin cuenta y sin telemetría." },
};
