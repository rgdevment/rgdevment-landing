// What TaBear's home says beyond its product file: the words of each section, in English and Spanish.
// The picker and the rules use the app's own labels (locales/*/shell/picker.json and app/settings.json in 2.16).

export type Split = { lead: string; lift: string };

/// A browser as the picker lists it: its name and, when it opens a profile, the profile's name.
export type Choice = { name: string; profile?: string; hue: "blue" | "orange" | "red" };

/// The kinds of rule, labelled the way Settings › Rules labels them.
export type Kinds = { from: string; prefix: string; suffix: string; contains: string; host: string; site: string };

export type TabearHome = {
  heroScreen: string;
  tagline: Split;
  sub: string;
  notes: string;
  ways: string;
  docs: string;
  getWin: string;
  getMac: string;
  getLinux: string;
  repo: string;
  free: string;
  noAccount: string;
  noAds: string;
  kinds: Kinds;
  picker: {
    label: string;
    from: string;
    link: string;
    choices: Choice[];
    remember: string;
    private: string;
    once: string;
    site: string;
    more: string;
    prefix: string;
    rememberPrefix: string;
  };
  safe: { label: string; real: string; line: string };
  keys: { label: string; shift: string };
  works: { lead: string; apps: string[]; tail: string };
  demo: {
    eyebrow: string;
    title: Split;
    lede: string;
    app: string;
    channel: string;
    who: string;
    said: string;
    later: string;
    laterLink: string;
    opened: string;
    asked: string;
    saved: string;
    beats: string[];
    keys: string[];
    label: string;
  };
  steps: { eyebrow: string; title: Split; mouse: string; links: [string, string] };
  does: {
    eyebrow: string;
    title: Split;
    lede: string;
    compare: string;
    rules: { title: string; body: string; links: [string, string, string] };
    parts: { title: string; body: string; new: string };
    browsers: { title: string; body: string; profiles: [string, string][] };
    safe: { title: string; body: string };
    private: { title: string; body: string; shift: string; opens: string };
    yours: { title: string; body: string; go: string };
  };
  screens: { eyebrow: string; title: string };
  band: {
    eyebrow: string;
    title: Split;
    lede: string;
    ladder: { title: string; body: string }[];
    example: string;
    verdict: string;
    edge: { title: string; body: string };
  };
  essence: { mascot: string };
  data: { eyebrow: string; title: Split; policy: string; nothing: string; nevers: string[] };
  get: { eyebrow: string; title: Split; win: string; mac: string; beta: string; releases: string; direct: string; copy: string; copied: string; start: string };
  help: { eyebrow: string; title: Split; lede: string; pages: string; all: string };
  closing: { title: Split; line: string };
};

const LINK = "github.com/acme-corp/api/pull/42";
const LATER = "github.com/acme-corp/web/issues/9";
const PREFIX = "github.com/acme-corp";

/// Three links for the rules by part of the URL: one each for starts with, ends with and contains.
export const PARTS: [string, string, string] = [LINK, "files.example.org/q3-report.pdf", "wiki.contoso.net/onboarding"];

export const HOME_EN: TabearHome = {
  heroScreen: "/tabear-screen-en-rules",
  tagline: { lead: "Choose which browser opens", lift: "every link." },
  sub: "A link from Teams opens in Edge; one from Slack, wherever Windows decided last. TaBear asks you beside the cursor, or follows your rules so it doesn't have to ask.",
  notes: "Release notes",
  ways: "every way to install it",
  docs: "Documentation",
  getWin: "Download for Windows",
  getMac: "Download for macOS",
  getLinux: "Linux (beta)",
  repo: "Source code on GitHub",
  free: "Free and open source",
  noAccount: "No TaBear account",
  noAds: "No ads",
  kinds: { from: "From", prefix: "Starts with", suffix: "Ends with", contains: "Contains", host: "Subdomain", site: "Site" },
  picker: {
    label: "TaBear's picker beside a github.com link that came from Slack, with Google Chrome, Mozilla Firefox and Vivaldi on keys 1, 2 and 3",
    from: "From Slack",
    link: LINK,
    choices: [
      { name: "Google Chrome", profile: "Personal", hue: "blue" },
      { name: "Mozilla Firefox", hue: "orange" },
      { name: "Vivaldi", profile: "Work", hue: "red" },
    ],
    remember: "Remember this choice",
    private: "Private",
    once: "Just this time",
    site: "The whole site",
    more: "More",
    prefix: `Starts with ${PREFIX}`,
    rememberPrefix: `Remember what starts with ${PREFIX}`,
  },
  safe: { label: "SafeLinks, unwrapped", real: "Real", line: "The rule sees the real address, not the redirect." },
  keys: { label: "Hands on the keyboard", shift: "Shift opens a private window" },
  works: { lead: "Works with the links from", apps: ["Slack", "Microsoft Teams", "Outlook", "a PDF"], tail: "and any app outside the browser" },
  demo: {
    eyebrow: "The picker",
    title: { lead: "Click a link.", lift: "Choose where it opens." },
    lede: "The picker appears beside the cursor with your browsers and their profiles. Pick one, and if you want, tell it what to remember.",
    app: "Slack",
    channel: "# product",
    who: "A teammate",
    said: "The pull request is ready:",
    later: "And the issue it closes:",
    laterLink: LATER,
    opened: "Opened in Vivaldi · Work",
    asked: "No picker this time",
    saved: "New rule",
    beats: [
      "Click a link in Slack, Teams, Outlook or a PDF",
      "The picker opens beside the cursor",
      `Under More, choose what to remember: what starts with ${PREFIX}`,
      "Press 3 and it opens in Vivaldi, Work profile",
      `The next link under ${PREFIX} opens there without asking`,
    ],
    keys: ["Click", "", "More", "3", ""],
    label: "A link opened from Slack goes through TaBear's picker, and the choice becomes a rule",
  },
  steps: { eyebrow: "In three steps", title: { lead: "How a link lands", lift: "where you want." }, mouse: "or with the mouse", links: ["Any link from Teams", "figma.com/design/…"] },
  does: {
    eyebrow: "What TaBear does",
    title: { lead: "Decide once.", lift: "Never choose twice." },
    lede: "If a rule covers the link, it opens straight away. If not, the picker asks, and from the picker itself you can remember the answer.",
    compare: "How it differs from Browserosaurus, Finicky, Velja and others",
    rules: {
      title: "Rules by site, by app or by profile",
      body: "Everything Teams opens can go to one browser while the rest goes to another, and a rule can send the link to one profile, not just the browser.",
      links: ["Any link from Slack", "github.com/rgment-dev/LinkUnbound", "mail.proton.me/inbox"],
    },
    parts: { title: "By part of the URL", body: "Two companies on one site, two browsers: a rule can look at how a link starts, how it ends or what it contains.", new: "New in 2.16" },
    browsers: {
      title: "Browsers and profiles, found on their own",
      body: "It detects the installed browsers, the ones from the Microsoft Store too, and the profiles of Chromium browsers and Firefox.",
      profiles: [["Google Chrome", "2 profiles"], ["Mozilla Firefox", ""], ["Vivaldi", "1 profile"]],
    },
    safe: { title: "SafeLinks, unwrapped", body: "Before any rule is matched, so a rule sees the real address instead of the redirect." },
    private: { title: "A private window, right away", body: "Hold Shift while you choose and the link opens in a private window of that browser.", shift: "Shift", opens: "Firefox · private window" },
    yours: { title: "Your links are yours.", body: "Rules and settings stay on this computer, and the links you open are never sent anywhere.", go: "What stays on your computer" },
  },
  screens: { eyebrow: "Inside", title: "See it at work." },
  band: {
    eyebrow: "When two rules match",
    title: { lead: "The one that says more", lift: "about the link wins." },
    lede: "TaBear settles it the way you would by hand, in this order:",
    ladder: [
      { title: "The app it came from", body: "A «From» rule for Teams or Slack beats any address." },
      { title: "The exact URL", body: "One page, such as docs.google.com/spreadsheets." },
      { title: "Starts with, ends with, contains", body: "Between two of these, the longer piece wins." },
      { title: "The subdomain, then the site", body: "mail.proton.me before proton.me; the whole site or a file type comes last." },
    ],
    example: "One link, two rules",
    verdict: "It opens in Vivaldi · Work. The rest of github.com follows its own rule.",
    edge: {
      title: "Do Teams and Outlook still open Edge?",
      body: "Both carry a setting of their own: in Teams, Settings › Files and links; in the new Outlook, Settings › General › Files and links; in classic Outlook, File › Options › Advanced. After that, their links reach TaBear like any other app's.",
    },
  },
  essence: { mascot: "TaBear's mascot: a deep blue bear with a steady, calm look" },
  data: {
    eyebrow: "Privacy",
    title: { lead: "Your rules and your links", lift: "stay on this computer." },
    policy: "Read the privacy policy",
    nothing: "Nothing to hand to anyone",
    nevers: ["No account", "No ads", "No subscription", "No server with your data"],
  },
  get: {
    eyebrow: "Install it",
    title: { lead: "Your way.", lift: "None of them asks for an account." },
    win: "Windows",
    mac: "macOS",
    beta: "Beta",
    releases: "GitHub Releases",
    direct: "Every installer, direct download",
    copy: "Copy",
    copied: "Copied",
    start: "First steps, in the docs",
  },
  help: {
    eyebrow: "Guides and help",
    title: { lead: "Step by step,", lift: "case by case." },
    lede: "To get more out of it, or to solve the problem without installing anything.",
    pages: "Every page of the docs",
    all: "All the docs",
  },
  closing: { title: { lead: "Choose which browser opens", lift: "every link." }, line: "Free and open source, for Windows, macOS and Linux (beta). No account and no ads." },
};

export const HOME_ES: TabearHome = {
  heroScreen: "/tabear-screen-es-rules",
  tagline: { lead: "Elige con qué navegador se abre", lift: "cada enlace." },
  sub: "Un enlace de Teams se abre en Edge; uno de Slack, donde Windows decidiera la última vez. TaBear te pregunta junto al cursor, o sigue tus reglas para no tener que preguntarte.",
  notes: "Notas de la versión",
  ways: "todas las formas de instalarlo",
  docs: "Ayuda",
  getWin: "Descargar para Windows",
  getMac: "Descargar para macOS",
  getLinux: "Linux (beta)",
  repo: "Código fuente en GitHub",
  free: "Gratis y de código abierto",
  noAccount: "Sin cuenta de TaBear",
  noAds: "Sin anuncios",
  kinds: { from: "Desde", prefix: "Empieza con", suffix: "Termina con", contains: "Contiene", host: "Subdominio", site: "Sitio" },
  picker: {
    label: "El selector de TaBear junto a un enlace de github.com que viene de Slack, con Google Chrome, Mozilla Firefox y Vivaldi en las teclas 1, 2 y 3",
    from: "Desde Slack",
    link: LINK,
    choices: [
      { name: "Google Chrome", profile: "Personal", hue: "blue" },
      { name: "Mozilla Firefox", hue: "orange" },
      { name: "Vivaldi", profile: "Trabajo", hue: "red" },
    ],
    remember: "Recordar esta elección",
    private: "Privada",
    once: "Solo esta vez",
    site: "Todo el sitio",
    more: "Más",
    prefix: `Empieza con ${PREFIX}`,
    rememberPrefix: `Recordar lo que empieza con ${PREFIX}`,
  },
  safe: { label: "SafeLinks, desenvueltos", real: "Real", line: "La regla ve la dirección real, no el redirector." },
  keys: { label: "Sin soltar el teclado", shift: "Mayús abre en ventana privada" },
  works: { lead: "Funciona con los enlaces de", apps: ["Slack", "Microsoft Teams", "Outlook", "un PDF"], tail: "y cualquier app fuera del navegador" },
  demo: {
    eyebrow: "El selector",
    title: { lead: "Pulsas un enlace.", lift: "Eliges dónde se abre." },
    lede: "El selector aparece junto al cursor con tus navegadores y sus perfiles. Eliges uno y, si quieres, le dices qué recordar.",
    app: "Slack",
    channel: "# producto",
    who: "Alguien del equipo",
    said: "El pull request ya está listo:",
    later: "Y la incidencia que cierra:",
    laterLink: LATER,
    opened: "Abierto en Vivaldi · Trabajo",
    asked: "Esta vez, sin preguntar",
    saved: "Regla nueva",
    beats: [
      "Pulsas un enlace en Slack, Teams, Outlook o un PDF",
      "El selector aparece junto al cursor",
      `En Más, eliges qué recordar: lo que empieza con ${PREFIX}`,
      "Pulsas 3 y se abre en Vivaldi, perfil Trabajo",
      `El siguiente enlace de ${PREFIX} se abre ahí sin preguntar`,
    ],
    keys: ["Clic", "", "Más", "3", ""],
    label: "Un enlace abierto desde Slack pasa por el selector de TaBear, y la elección se vuelve una regla",
  },
  steps: { eyebrow: "En tres pasos", title: { lead: "Cómo llega cada enlace", lift: "donde corresponde." }, mouse: "o con el ratón", links: ["Cualquier enlace desde Teams", "figma.com/design/…"] },
  does: {
    eyebrow: "Qué hace TaBear",
    title: { lead: "Lo decides una vez.", lift: "No vuelves a elegir." },
    lede: "Si una regla cubre el enlace, se abre directamente. Si no, el selector te pregunta, y desde el mismo selector puedes recordar la respuesta.",
    compare: "En qué se diferencia de Browserosaurus, Finicky, Velja y otros",
    rules: {
      title: "Reglas por sitio, por app o por perfil",
      body: "Todo lo que abre Teams puede ir a un navegador mientras el resto va a otro, y una regla puede mandar el enlace a un perfil concreto, no solo al navegador.",
      links: ["Cualquier enlace desde Slack", "github.com/rgment-dev/LinkUnbound", "mail.proton.me/inbox"],
    },
    parts: { title: "Por parte de la URL", body: "Dos empresas en el mismo sitio, dos navegadores: una regla mira cómo empieza, cómo termina o qué contiene el enlace.", new: "Nuevo en 2.16" },
    browsers: {
      title: "Navegadores y perfiles, solos",
      body: "Detecta los navegadores instalados, también los de la Microsoft Store, y los perfiles de los Chromium y de Firefox.",
      profiles: [["Google Chrome", "2 perfiles"], ["Mozilla Firefox", ""], ["Vivaldi", "1 perfil"]],
    },
    safe: { title: "SafeLinks desenvueltos", body: "Antes de comparar ninguna regla, así que la regla ve la dirección real y no el redirector." },
    private: { title: "Ventana privada al momento", body: "Mantén Mayús al elegir y el enlace se abre en una ventana privada de ese navegador.", shift: "Mayús", opens: "Firefox · ventana privada" },
    yours: { title: "Tus enlaces son tuyos.", body: "Las reglas y los ajustes se quedan en este equipo, y los enlaces que abres no se envían a ninguna parte.", go: "Qué se queda en tu equipo" },
  },
  screens: { eyebrow: "Por dentro", title: "Míralo funcionando." },
  band: {
    eyebrow: "Cuando dos reglas coinciden",
    title: { lead: "Gana la que", lift: "dice más del enlace." },
    lede: "TaBear lo resuelve como lo harías tú a mano, en este orden:",
    ladder: [
      { title: "La app de origen", body: "Una regla «Desde» Teams o Slack gana a cualquier dirección." },
      { title: "La URL exacta", body: "Una página concreta, como docs.google.com/spreadsheets." },
      { title: "Empieza con, termina con, contiene", body: "Entre dos de estas, gana el trozo más largo." },
      { title: "El subdominio, y después el sitio", body: "mail.proton.me antes que proton.me; el sitio entero o el tipo de archivo, al final." },
    ],
    example: "Un enlace, dos reglas",
    verdict: "Se abre en Vivaldi · Trabajo. El resto de github.com sigue su propia regla.",
    edge: {
      title: "¿Teams y Outlook siguen abriendo Edge?",
      body: "Los dos tienen un ajuste propio: en Teams, Configuración › Archivos y vínculos; en el nuevo Outlook, Configuración › General › Archivos y vínculos; en el Outlook clásico, Archivo › Opciones › Avanzado. Con eso, sus enlaces llegan a TaBear como los de cualquier otra app.",
    },
  },
  essence: { mascot: "La mascota de TaBear: un oso azul profundo de mirada firme y calmada" },
  data: {
    eyebrow: "Privacidad",
    title: { lead: "Tus reglas y tus enlaces", lift: "se quedan en este equipo." },
    policy: "Leer la política de privacidad",
    nothing: "Nada que entregar a nadie",
    nevers: ["Sin cuenta", "Sin publicidad", "Sin suscripción", "Sin servidor con tus datos"],
  },
  get: {
    eyebrow: "Instálalo",
    title: { lead: "Como prefieras.", lift: "Ninguna vía pide cuenta." },
    win: "Windows",
    mac: "macOS",
    beta: "Beta",
    releases: "GitHub Releases",
    direct: "Cada instalador, en descarga directa",
    copy: "Copiar",
    copied: "Copiado",
    start: "Primeros pasos, en la ayuda",
  },
  help: {
    eyebrow: "Guías y ayuda",
    title: { lead: "Paso a paso,", lift: "caso por caso." },
    lede: "Para sacarle más partido, o para resolver el problema sin instalar nada.",
    pages: "Todas las páginas de la ayuda",
    all: "Toda la ayuda",
  },
  closing: { title: { lead: "Elige con qué navegador se abre", lift: "cada enlace." }, line: "Gratis y de código abierto, para Windows, macOS y Linux (beta). Sin cuenta ni anuncios." },
};
