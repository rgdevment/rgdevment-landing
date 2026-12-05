import type { Product } from "./types";

export const TABEAR: Product = {
  slug: "tabear",
  name: "tabear",
  subCategory: "Browser Picker & Link Router",
  formerName: "LinkUnbound",
  repo: "https://github.com/rgdevment/LinkUnbound",
  licence: "GPL-3.0-only",
  platforms: ["Windows", "macOS"],
  storeId: "9N9F7C8Q43KC",
  signals: {
    alternativeto: "https://alternativeto.net/software/linkunbound/about/",
  },
  winget: "rgdevment.LinkUnbound",
  cask: "tabear",
  shot: {
    src: "/tabear-social.png",
    srcEs: "/tabear-social-es.png",
    width: 1920,
    height: 1080,
    en: "tabear: the picker beside a link, listing the installed browsers with the profile each one opens",
    es: "tabear: el selector junto a un enlace, con los navegadores instalados y el perfil en que abre cada uno",
  },
  accent: "#2F62D8",
  accentDark: "#5D85E1",
  icon: "/icons/tabear.png",
  mascot: "/tabear-head.svg",
  en: {
    category: "Browser picker for Windows and macOS",
    shortKind: "Browser picker & link router",
    title: "Tabear: browser picker for Windows and macOS",
    tagline: "Choose which browser opens every link.",
    formerly: "Formerly LinkUnbound. The same app and the same rules, with a name of its own.",
    mascot: {
      title: "A bear that looks after your links.",
      body: "Steady and calm, tabear stands between the link and the browser, so every link opens where you decide.",
    },
    meta: "Free, open source browser picker for Windows and macOS (formerly LinkUnbound): pick the browser or profile for every link, with source-app rules.",
    problem:
      "A link from Teams opens in Edge. One from Slack lands wherever Windows decided last. You keep three browsers and four profiles, and nobody asks you which one you meant.",
    start: {
      title: "How a link lands where you want",
      steps: [
        { title: "Set tabear as default", body: "Install on Windows or macOS. Every link clicked in Slack, Teams, Outlook or a PDF passes through it." },
        { title: "Pick with keys 1 to 9", body: "A compact picker opens beside your cursor showing every installed browser and Chromium profile." },
        { title: "Turn repeats into rules", body: "Route by site, source app or profile, with Microsoft SafeLinks unwrapped before rules run." },
      ],
    },
    what: [
      "It makes itself the default browser, so every link clicked outside a browser passes through it first.",
      "If a rule covers the link it opens straight away. If not, a small picker appears beside the cursor and you choose, with the mouse or the keys 1 to 9.",
      "A rule can match the site, a particular browser profile, or the application the link came from, so everything Teams opens can go to one browser while the rest goes to another.",
      "Microsoft SafeLinks are unwrapped before any rule is matched, so a rule sees the real address instead of the redirect.",
    ],
    privacy:
      "No account, no ads, no telemetry, no server. Your rules and the links you open never leave the machine.",
    data: {
      line: "Your rules and your links stay on this computer.",
      checks: [
        "Rules and settings stay on this computer",
        "The links you open are never sent anywhere",
        "No telemetry, no ads",
        "No account to create",
      ],
    },
    screens: [
      {
        image: "/tabear-screen-en-picker",
        label: "The picker",
        title: "A list or tiles",
        text: "Press 1, 2 or 3 to choose and hold Shift to open privately. Remember it for this time, for the site or for the app.",
        alt: "tabear's picker in its two looks, a list and tiles, beside a github.com link that came from Slack, with Google Chrome, Mozilla Firefox and Vivaldi on keys 1, 2 and 3",
      },
      {
        image: "/tabear-screen-en-rules",
        label: "Rules",
        title: "The most precise rule wins",
        text: "One URL before a subdomain, and that before the whole site. The ones marked «From» win over all of them.",
        alt: "tabear settings, Rules page: eight rules by app, site, URL and subdomain, each sent to its own browser and profile",
      },
      {
        image: "/tabear-screen-en-browsers",
        label: "Browsers",
        title: "Every browser, every profile",
        text: "Found on their own, with their private window. Any other you add by hand.",
        alt: "tabear settings, Browsers page: Google Chrome with two profiles, Mozilla Firefox, and Vivaldi with one profile, each able to open a private window, above the form to add a browser by hand",
      },
    ],
    faq: [
      {
        q: "Is tabear the same as LinkUnbound?",
        a: "Yes. LinkUnbound is now called tabear: the same app, the same rules and the same settings. Updating keeps everything where it was.",
      },
      {
        q: "Why do Teams and Outlook still open Edge?",
        a: "Both carry a setting of their own that hands links to your default browser, and that is the first thing to change: in Teams under Settings, Files and links; in classic Outlook under File, Options, Advanced. After that their links reach tabear like anybody else's. What is left is a channel of Microsoft's own that hands some links straight to Edge, which Windows 11 does not let another application stand in the middle of.",
      },
      {
        q: "Does it work with browser profiles?",
        a: "Yes. Installed browsers and their Chromium profiles are detected on their own, and a rule can send a link to one profile rather than just to the browser.",
      },
      {
        q: "What does it cost?",
        a: "Nothing, and there is no paid tier. It is released under the GPL-3.0, so you can read it, change it and share it.",
      },
      {
        q: "How is it different from Switchbar, Finicky or Velja?",
        a: "It is one app for Windows and macOS, a rule can follow the app a link came from, and SafeLinks are unwrapped before any rule, all free and open source. Each of the others is stronger at something, and the comparison says where.",
        link: { label: "See how it differs", path: "compare" },
      },
    ],
  },
  es: {
    category: "Selector de navegador para Windows y macOS",
    shortKind: "Selector de navegador",
    title: "Tabear: selector de navegador para Windows y macOS",
    tagline: "Elige con qué navegador se abre cada enlace.",
    formerly: "Antes se llamaba LinkUnbound. La misma aplicación y las mismas reglas, con un nombre propio.",
    mascot: {
      title: "Un oso que cuida tus enlaces.",
      body: "Firme y tranquilo, tabear se para entre el enlace y el navegador, para que cada enlace se abra donde tú decides.",
    },
    meta: "Selector de navegador gratis y libre para Windows y macOS (antes LinkUnbound): elige el navegador o perfil para cada enlace, con reglas automáticas.",
    problem:
      "Un enlace de Teams se abre en Edge. Uno de Slack, donde Windows decidiera la última vez. Tienes tres navegadores y cuatro perfiles, y a ti no te pregunta nadie.",
    start: {
      title: "Cómo llega cada enlace donde corresponde",
      steps: [
        { title: "Pon tabear como predeterminado", body: "Instálalo en Windows o macOS. Todo enlace que pulses en Slack, Teams, Outlook o un PDF pasa por él." },
        { title: "Elige con las teclas 1 a 9", body: "Aparece un selector discreto junto al cursor con tus navegadores instalados y perfiles de Chromium." },
        { title: "Convierte lo repetido en reglas", body: "Enruta por sitio, app de origen o perfil, desenvolviendo SafeLinks de Microsoft antes de aplicar cada regla." },
      ],
    },
    what: [
      "Se pone como navegador predeterminado, así que cada enlace que abres fuera de un navegador pasa antes por él.",
      "Si tienes una regla que lo cubre, se abre directamente. Si no, aparece un selector pequeño junto al cursor y eliges tú, con el ratón o con las teclas 1 a 9.",
      "Una regla puede ir por el sitio, por un perfil concreto del navegador, o por la aplicación de la que viene el enlace, así que todo lo que abre Teams puede ir a un navegador mientras el resto va a otro.",
      "Los SafeLinks de Microsoft se desenvuelven antes de comparar ninguna regla, así que la regla ve la dirección real y no el redirector.",
    ],
    privacy:
      "Sin cuenta, sin publicidad, sin telemetría, sin servidor. Tus reglas y los enlaces que abres no salen de este equipo.",
    data: {
      line: "Tus reglas y tus enlaces se quedan en este equipo.",
      checks: [
        "Las reglas y los ajustes se quedan en este equipo",
        "Los enlaces que abres no se envían a ninguna parte",
        "Sin telemetría ni anuncios",
        "Sin cuenta que crear",
      ],
    },
    screens: [
      {
        image: "/tabear-screen-es-picker",
        label: "El selector",
        title: "En lista o en mosaicos",
        text: "Pulsa 1, 2 o 3 para elegir y mantén Mayús para abrir en privado. Recuérdalo para esta vez, para el sitio o para la app.",
        alt: "El selector de tabear en sus dos formas, lista y mosaicos, junto a un enlace de github.com que viene de Slack, con Google Chrome, Mozilla Firefox y Vivaldi en las teclas 1, 2 y 3",
      },
      {
        image: "/tabear-screen-es-rules",
        label: "Reglas",
        title: "Gana la regla más precisa",
        text: "Una URL concreta antes que un subdominio, y este antes que el sitio entero. Las marcadas «Desde» ganan a todas.",
        alt: "Ajustes de tabear, página Reglas: ocho reglas por aplicación, sitio, URL y subdominio, cada una hacia su navegador y perfil",
      },
      {
        image: "/tabear-screen-es-browsers",
        label: "Navegadores",
        title: "Cada navegador, cada perfil",
        text: "Los detecta solos, con su ventana privada. Cualquier otro lo agregas a mano.",
        alt: "Ajustes de tabear, página Navegadores: Google Chrome con dos perfiles, Mozilla Firefox y Vivaldi con un perfil, cada uno con ventana privada, sobre el formulario para agregar otro navegador a mano",
      },
    ],
    faq: [
      {
        q: "¿Tabear es lo mismo que LinkUnbound?",
        a: "Sí. LinkUnbound ahora se llama tabear: la misma aplicación, las mismas reglas y los mismos ajustes. Al actualizar, todo sigue donde estaba.",
      },
      {
        q: "¿Por qué Teams y Outlook siguen abriendo Edge?",
        a: "Los dos tienen un ajuste propio que entrega los enlaces a tu navegador predeterminado, y es lo primero que conviene cambiar: en Teams, en Configuración, Archivos y enlaces; en el Outlook clásico, en Archivo, Opciones, Avanzado. Con eso hecho, sus enlaces llegan a tabear como los de cualquier otra aplicación. Lo que queda es un canal propio de Microsoft que entrega algunos enlaces directamente a Edge, y Windows 11 no deja que otra aplicación se ponga en medio.",
      },
      {
        q: "¿Funciona con los perfiles del navegador?",
        a: "Sí. Detecta solo los navegadores instalados y sus perfiles de Chromium, y una regla puede mandar el enlace a un perfil concreto, no solo al navegador.",
      },
      {
        q: "¿Cuánto cuesta?",
        a: "Nada, y no hay versión de pago. Se publica bajo la GPL-3.0, así que puedes leerlo, cambiarlo y compartirlo.",
      },
      {
        q: "¿En qué se diferencia de Switchbar, Finicky o Velja?",
        a: "Es una sola app para Windows y macOS, una regla puede seguir a la app de la que vino el enlace y los SafeLinks se desenvuelven antes de cualquier regla, todo gratis y de código abierto. Cada uno de los otros es más fuerte en algo, y la comparación dice dónde.",
        link: { label: "Ver en qué se diferencia", path: "comparar" },
      },
    ],
  },
};
