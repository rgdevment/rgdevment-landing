import type { Product } from "./types";

export const COPANDA: Product = {
  slug: "copanda",
  name: "CoPanda",
  subCategory: "Clipboard History Manager",
  formerName: "CopyPaste",
  repo: "https://github.com/rgdevment/CopyPaste",
  licence: "GPL-3.0-only",
  platforms: ["Windows", "macOS"],
  languages: ["en", "es", "zh-Hans", "zh-Hant"],
  storeId: "9NBJRZF3K856",
  systemRequirements: { windows: "Windows 10 (1809)", macos: "macOS 13.3" },
  signals: {
    alternativeto: "https://alternativeto.net/software/copypaste/about/",
  },
  cask: "copanda",
  winget: "copanda",
  wingetId: "rgdevment.CoPanda",
  shot: {
    src: "/copanda-social.png",
    srcEs: "/copanda-social-es.png",
    width: 1920,
    height: 1080,
    en: "CoPanda: the clipboard panel with its search box, filters by kind and a history of text and images, beside the panda",
    es: "CoPanda: el panel del portapapeles con su buscador, los filtros por tipo y un historial de textos e imágenes, junto al panda",
  },
  accent: "#3B34B8",
  accentDark: "#847FD2",
  icon: "/icons/copanda.png",
  mascot: "/copanda-head.svg",
  en: {
    category: "Clipboard manager for Windows and macOS",
    shortKind: "Clipboard history manager",
    tagline: "An extra thumb for your clipboard.",
    title: "CoPanda: free clipboard manager with offline OCR, Windows & macOS",
    meta: "Free, open source clipboard manager for Windows and macOS (formerly CopyPaste): local search, offline OCR, Paste as JSON/HEX and password privacy.",
    formerly: "Formerly CopyPaste. The same app and the same history, with a name of its own.",
    mascot: {
      title: "An extra thumb for your clipboard.",
      body: "A panda has a false thumb: an extra bone in its wrist that it uses to grip bamboo. CoPanda is that extra thumb for what you copy. It holds on to it so you can pick it up again whenever you need it.",
    },
    problem:
      "You copied an address ten minutes ago and then copied something else. It is gone, and the only way back is to go and find it again.",
    start: {
      title: "Copy once, reuse in seconds",
      steps: [
        { title: "Open with one shortcut", body: "Search text, links, code, colors and screenshots across restarts on Windows and macOS." },
        { title: "Find text inside screenshots", body: "Offline OCR indexes text in copied images locally so you can search or paste it as plain text." },
        { title: "Paste in the format you need", body: "Use Paste as… to format or minify JSON, convert HEX/RGB/HSL colors, change case or strip styles." },
      ],
    },
    what: [
      "It keeps a searchable local history of text, links, code and images on your disk across restarts, with no 25-item cap.",
      "Passwords marked as secret by desktop password managers such as 1Password or Bitwarden are ignored automatically.",
      "Offline OCR reads and indexes text inside copied screenshots locally, and Paste as… formats or minifies JSON, converts HEX/RGB/HSL colors, changes case or strips styling on the fly.",
      "History, images and settings stay on your computer, and the history and its images can be exported and imported as a backup file whenever you want.",
    ],
    privacy:
      "Everything is stored locally under your user profile. No cloud, no sync, no tracking.",
    data: {
      line: "Your history stays on this computer.",
      checks: [
        "History, images and settings stay on this computer",
        "What comes from a password manager is never kept",
        "No account, no ads",
        "Export your history as a backup file",
      ],
    },
    faq: [
      {
        q: "Is CoPanda the same as CopyPaste?",
        a: "Yes. CopyPaste is now called CoPanda: the same app, the same history and the same settings. Updating keeps everything where it was.",
      },
      {
        q: "Does it store passwords?",
        a: "Not the ones it can tell apart: what a password manager such as 1Password or Bitwarden marks as secret is never stored. A password copied from anywhere else, such as a text file, is kept like any other text.",
      },
      {
        q: "Where is my clipboard history kept?",
        a: "Locally, under your user profile. It is never uploaded anywhere.",
      },
      {
        q: "Is it an alternative to Win+V, Ditto or Maccy?",
        a: "Yes. It is one app for Windows and macOS that keeps the history as long as you choose, finds the text inside images and pastes the same item in another form. Each of the others is stronger at something, and the comparison says where.",
        link: { label: "See how it differs", path: "compare" },
      },
    ],
    keywords: [
      "clipboard manager",
      "clipboard history",
      "Windows clipboard manager",
      "macOS clipboard manager",
      "offline OCR",
      "image text search",
      "paste as plain text",
      "JSON formatter",
      "HEX RGB HSL color converter",
      "password privacy",
      "Win+V alternative",
      "Ditto alternative",
      "Maccy alternative",
      "CopyQ alternative",
      "open source",
      "local-first",
    ],
  },
  es: {
    category: "Gestor de portapapeles para Windows y macOS",
    shortKind: "Historial de portapapeles",
    tagline: "Un pulgar extra para tu portapapeles.",
    title: "CoPanda: gestor de portapapeles con OCR local, Windows y macOS",
    meta: "Gestor de portapapeles gratis y libre para Windows y macOS (antes CopyPaste): historial local, OCR en capturas, Pegar como JSON/HEX y privacidad.",
    formerly: "Antes se llamaba CopyPaste. La misma aplicación y el mismo historial, con un nombre propio.",
    mascot: {
      title: "Un pulgar extra para tu portapapeles.",
      body: "El panda tiene un falso pulgar: un hueso extra en la muñeca que usa para agarrar el bambú. CoPanda es ese pulgar extra para lo que copias. Lo sostiene para que lo vuelvas a tomar cuando lo necesites.",
    },
    problem:
      "Copiaste una dirección hace diez minutos y luego copiaste otra cosa. Ya no está, y la única forma de recuperarla es ir a buscarla otra vez.",
    start: {
      title: "Copia una vez, reutiliza al instante",
      steps: [
        { title: "Abre el historial con un atajo", body: "Busca textos, enlaces, código, colores y capturas entre reinicios en Windows y macOS." },
        { title: "Extrae texto de tus capturas", body: "El OCR 100 % local lee e indexa texto dentro de imágenes copiadas para buscarlo o pegarlo al vuelo." },
        { title: "Pega en el formato que necesitas", body: "Usa Pegar como… para formatear o minificar JSON, convertir colores HEX/RGB/HSL, cambiar mayúsculas o quitar estilos." },
      ],
    },
    what: [
      "Guarda en tu disco un historial con búsqueda de textos, enlaces, código e imágenes que sobrevive a los reinicios y sin límite de 25 entradas.",
      "Las contraseñas que tu gestor de escritorio (como 1Password o Bitwarden) marca como secretas se ignoran automáticamente.",
      "Extrae y busca texto dentro de capturas con OCR 100 % local, y transforma al pegar con Pegar como…: formatea o minifica JSON, convierte colores HEX, RGB y HSL, cambia mayúsculas o pega sin formato.",
      "El historial, las imágenes y los ajustes se quedan en tu equipo, y el historial con sus imágenes se exporta o importa como copia de seguridad cuando quieras.",
    ],
    privacy:
      "Todo se guarda localmente en tu perfil de usuario. Sin nube, sin sincronización y sin rastreo.",
    data: {
      line: "Tu historial se queda en este equipo.",
      checks: [
        "El historial, las imágenes y los ajustes se quedan en este equipo",
        "Lo que viene de un gestor de contraseñas nunca se guarda",
        "Sin cuenta ni anuncios",
        "Exportas tu historial como copia de seguridad",
      ],
    },
    faq: [
      {
        q: "¿CoPanda es lo mismo que CopyPaste?",
        a: "Sí. CopyPaste ahora se llama CoPanda: la misma aplicación, el mismo historial y los mismos ajustes. Al actualizar, todo sigue donde estaba.",
      },
      {
        q: "¿Guarda las contraseñas?",
        a: "No las que puede reconocer: lo que un gestor de contraseñas como 1Password o Bitwarden marca como secreto nunca se guarda. Una contraseña copiada desde otro lugar, como un archivo de texto, se guarda como cualquier otro texto.",
      },
      {
        q: "¿Dónde queda el historial?",
        a: "En tu equipo, dentro de tu perfil de usuario. No se sube a ninguna parte.",
      },
      {
        q: "¿Es una alternativa a Win+V, Ditto o Maccy?",
        a: "Sí. Es una sola app para Windows y macOS que guarda el historial el tiempo que elijas, encuentra el texto dentro de las imágenes y pega lo mismo en otra forma. Cada uno de los otros es más fuerte en algo, y la comparación dice dónde.",
        link: { label: "Ver en qué se diferencia", path: "comparar" },
      },
    ],
    keywords: [
      "gestor de portapapeles",
      "historial de portapapeles",
      "gestor de portapapeles Windows",
      "gestor de portapapeles macOS",
      "OCR local",
      "buscar texto en capturas",
      "pegar sin formato",
      "formatear JSON",
      "conversor de colores HEX RGB HSL",
      "privacidad de contraseñas",
      "alternativa a Win+V",
      "alternativa a Ditto",
      "alternativa a Maccy",
      "alternativa a CopyQ",
      "código abierto",
      "local",
    ],
  },
};
