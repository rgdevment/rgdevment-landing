import { COPANDA_GUIDES } from "./guides-copanda";
import { TISTY_GUIDES } from "./guides-tisty";
import type { Guide } from "./guide";

export type { Guide } from "./guide";
export { written } from "./guide";

const TABEAR_GUIDES: Guide[] = [
  {
    id: "teams-links",
    product: "tabear",
    published: "2026-09-24",
    updated: "2026-12-24",
    en: {
      slug: "guides/open-teams-links-in-another-browser",
      title: "Open Teams links in a different browser (Windows and macOS)",
      seoTitle: "Open Teams links in Chrome or Firefox instead of Edge",
      description:
        "On Windows, Microsoft Teams opens web links in Edge. Change the setting Teams already carries, and then decide what to do about the links that ignore it.",
      seoDescription:
        "Changed the Teams setting and links still open in Edge? What the setting fixes, what it does not, and how to send only Teams links to another browser.",
      lede: "On Windows, Teams opens web links in Edge even if your default browser is another one. To change it, go to Settings, Files and links, Link open preference, and pick your default browser. Microsoft made this change only on Windows 10 and 11, so a Mac is not affected.",
      nativeTitle: "First, the setting Teams already has",
      nativeSteps: [
        {
          title: "Open the Teams settings",
          body: "Click Settings and more, next to your profile picture, then Settings.",
        },
        {
          title: "Go to Files and links",
          body: "It is in the list on the left. If you cannot find it, type «links» in the search box of the settings.",
        },
        {
          title: "Set links to open in your default browser",
          body: "Under Link open preference, change Microsoft Edge to Default browser. Outlook for Windows shares this choice: change it in one and it changes in the other.",
        },
      ],
      gapTitle: "What that does not fix",
      gap: [
        "If you cannot change the option, your organisation may have fixed the browser with a policy. Only its administrator can change that, and while it is fixed to Edge no browser picker receives those links.",
        "Some links still go straight to Edge down a channel of Microsoft's own that skips the default browser. Windows 11 does not allow another application to stand in the middle of it, so no tool can intercept those.",
        "Your default browser is still one browser. If you want work links in one and everything else in another, the setting does not help: it hands everything to the same place.",
        "If your organisation uses Microsoft's Safe Links, a click in Teams can go through a Microsoft checking page first, so your browser receives that page's address and not the one you were sent.",
      ],
      toolTitle: "Only Teams in one browser, the rest in another",
      tool: [
        "Leave Teams on Default browser and make TaBear the default browser of your computer. From then on it asks you where each link goes, or applies a rule you set earlier.",
        "A rule can match the application a link came from, so everything Teams opens goes to one browser while the rest of your links go to another.",
        "SafeLinks are unwrapped before any rule is matched, so the rule sees the real destination and so do you.",
        "It is free and open source, for Windows, macOS and Linux (beta), with no account and no ads.",
      ],
      also: { line: "Download it for Windows, macOS or Linux (beta):", url: "https://www.tabear.app/#download" },
      faq: [
        {
          q: "Why does Teams open Edge even though Chrome is my default browser?",
          a: "On Windows, Teams has its own preference for where links open, and Microsoft ships it set to Edge. Changing it under Settings, Files and links makes it follow the system default. Some links still bypass it through a channel only Edge answers to.",
        },
        {
          q: "Can I send only Teams links to one browser and keep the rest in another?",
          a: "Not with the Teams setting, which sends everything to the same default browser. A browser picker that matches on the source application can do it: the rule looks at where the link came from rather than at the address.",
        },
        {
          q: "What is a SafeLink?",
          a: "It is Microsoft's link check, for organisations with Defender for Office 365 and for Outlook.com mailboxes with Microsoft 365 Personal or Family. In Outlook it usually rewrites the links inside the email. In Teams the message keeps the original link and the check happens when you click. Either way, your browser may receive a Microsoft address first, which is why rules based on the site can fail.",
        },
      ],
    },
    es: {
      slug: "guias/abrir-enlaces-de-teams-en-otro-navegador",
      title: "Abrir enlaces de Teams en otro navegador (Windows y macOS)",
      seoTitle: "Abrir enlaces de Teams en Chrome o Firefox, no en Edge",
      description:
        "En Windows, Microsoft Teams abre los enlaces en Edge. Cambia el ajuste que Teams ya trae y decide después qué hacer con los enlaces que no lo respetan.",
      seoDescription:
        "¿Cambiaste el ajuste de Teams y los enlaces siguen abriéndose en Edge? Qué arregla, qué no, y cómo mandar solo los de Teams a otro navegador.",
      lede: "En Windows, Teams abre los enlaces en Edge aunque tu navegador predeterminado sea otro. Para cambiarlo, entra en Configuración, Archivos y vínculos, busca la preferencia de apertura de vínculos y elige el navegador predeterminado. Microsoft hizo este cambio solo en Windows 10 y 11, así que un Mac no se ve afectado.",
      nativeTitle: "Primero, el ajuste que Teams ya tiene",
      nativeSteps: [
        {
          title: "Abre la configuración de Teams",
          body: "Pulsa Configuración y más, junto a tu foto de perfil, y luego Configuración.",
        },
        {
          title: "Entra en Archivos y vínculos",
          body: "Está en la lista de la izquierda. Si no la encuentras, escribe «vínculos» en el buscador de la configuración.",
        },
        {
          title: "Elige que los enlaces se abran en tu navegador predeterminado",
          body: "En la preferencia de apertura de vínculos, cambia Microsoft Edge por el navegador predeterminado (puede decir «explorador»). Outlook para Windows comparte esta elección: si la cambias en uno, cambia en el otro.",
        },
      ],
      gapTitle: "Lo que eso no arregla",
      gap: [
        "Si no puedes cambiar la opción, puede que tu organización haya fijado el navegador con una directiva. Solo su administrador puede cambiarla, y mientras esté fijada en Edge ningún selector de navegador recibe esos enlaces.",
        "Algunos enlaces siguen yendo directos a Edge por un canal propio de Microsoft que se salta el navegador predeterminado. Windows 11 no deja que otra aplicación se ponga en medio, así que ninguna herramienta puede interceptarlos.",
        "Tu navegador predeterminado sigue siendo uno solo. Si quieres lo del trabajo en uno y lo demás en otro, el ajuste no ayuda: lo manda todo al mismo sitio.",
        "Si tu organización usa Safe Links de Microsoft, un clic en Teams puede pasar antes por una página de comprobación, y tu navegador recibe la dirección de esa página y no la que te mandaron.",
      ],
      toolTitle: "Solo Teams en un navegador, el resto en otro",
      tool: [
        "Deja Teams en navegador predeterminado y pon TaBear como navegador predeterminado del equipo. Desde ahí te pregunta adónde va cada enlace, o aplica la regla que dejaste puesta.",
        "Una regla puede ir por la aplicación de la que viene el enlace, así que todo lo que abre Teams va a un navegador mientras el resto va a otro.",
        "Los SafeLinks se desenvuelven antes de comparar ninguna regla, así que la regla ve la dirección real, y tú también.",
        "Es gratuito y de código abierto, para Windows, macOS y Linux (beta), sin cuenta ni anuncios.",
      ],
      also: { line: "Descárgalo para Windows, macOS o Linux (beta):", url: "https://www.tabear.app/es/#download" },
      faq: [
        {
          q: "¿Por qué Teams abre Edge si mi navegador predeterminado es Chrome?",
          a: "En Windows, Teams tiene su propia preferencia sobre dónde abrir los enlaces, y Microsoft la trae puesta en Edge. Cambiarla en Configuración, Archivos y vínculos hace que respete el predeterminado del sistema. Aun así, algunos enlaces se saltan ese ajuste por un canal al que solo responde Edge.",
        },
        {
          q: "¿Puedo mandar solo los enlaces de Teams a un navegador y dejar el resto en otro?",
          a: "Con el ajuste de Teams no, porque lo manda todo al mismo navegador predeterminado. Un selector de navegador que sepa mirar la aplicación de origen sí puede: la regla mira de dónde viene el enlace en vez de mirar la dirección.",
        },
        {
          q: "¿Qué es un SafeLink?",
          a: "Es la comprobación de enlaces de Microsoft, para organizaciones con Defender para Office 365 y para buzones de Outlook.com con Microsoft 365 Personal o Familia. En Outlook suele reescribir los enlaces dentro del correo. En Teams el mensaje conserva el enlace original y la comprobación ocurre al pulsarlo. En los dos casos tu navegador puede recibir antes una dirección de Microsoft, y por eso fallan a veces las reglas basadas en el sitio.",
        },
      ],
    },
  },
  {
    id: "outlook-links",
    product: "tabear",
    published: "2026-09-24",
    updated: "2026-12-24",
    en: {
      slug: "guides/open-outlook-links-in-chrome-or-firefox",
      title: "Open Outlook links in Chrome or Firefox instead of Edge",
      description:
        "How to change link handling in classic Outlook and the new Outlook on Windows 11, and how to route work emails to the right browser or profile.",
      lede: "Outlook for Windows opens web links in Edge even if your default browser is another one. In the new Outlook the setting is under Settings, General, Files and links; in classic Outlook, under File, Options, Advanced. Teams shares the same choice.",
      nativeTitle: "First, the settings Outlook already has",
      nativeSteps: [
        {
          title: "In classic Outlook: File, Options, Advanced",
          body: "Under File and browser preferences, set «Open hyperlinks from Outlook in» to your default browser.",
        },
        {
          title: "In the new Outlook: Settings, General, Files and links",
          body: "Set «Open hyperlinks from Outlook in» to your default browser. The same choice also applies to Teams. If the option is missing or you cannot change it, your organisation may have fixed the browser with a policy. Then check in Windows, under Settings, Apps, Default apps, that your default browser is the one you want.",
        },
        {
          title: "Test a link outside Microsoft 365",
          body: "Click a regular website link in an email to confirm Outlook now hands it to your Windows default browser instead of Edge.",
        },
      ],
      gapTitle: "What that does not fix",
      gap: [
        "It sends every link to the same browser. A newsletter and a work ticket end up in the same window.",
        "Links rewritten as SafeLinks still arrive as a Microsoft redirect.",
        "If you keep separate browser profiles for work and personal use, the setting knows nothing about them.",
      ],
      toolTitle: "Deciding per link",
      tool: [
        "TaBear can ask every time, or route by the site, by the profile, or by the application the link came from.",
        "A rule can point at a particular Chrome, Edge or Firefox profile, not just at the browser.",
        "Free and open source, Windows, macOS and Linux (beta), no account and no ads.",
      ],
      also: { line: "Download it for Windows, macOS or Linux (beta):", url: "https://www.tabear.app/#download" },
      faq: [
        {
          q: "Why do Outlook links ignore my default browser?",
          a: "Outlook for Windows carries its own preference, and Microsoft ships it set to Edge. Until you set it to the default browser, it overrides what Windows says.",
        },
        {
          q: "How does the new Outlook on Windows 11 handle links?",
          a: "It has its own setting: Settings, General, Files and links, «Open hyperlinks from Outlook in». What you choose there also applies to Teams.",
        },
      ],
    },
    es: {
      slug: "guias/abrir-enlaces-de-outlook-en-chrome-o-firefox",
      title: "Abrir enlaces de Outlook en Chrome o Firefox en vez de Edge",
      description:
        "Cómo cambiar dónde abre los enlaces el Outlook clásico y el nuevo Outlook de Windows 11, y cómo mandar cada correo al navegador o perfil correcto.",
      lede: "Outlook para Windows abre los enlaces en Edge aunque tu navegador predeterminado sea otro. En el nuevo Outlook el ajuste está en Configuración, General, Archivos y vínculos; en el clásico, en Archivo, Opciones, Avanzado. Teams comparte la misma elección.",
      nativeTitle: "Primero, los ajustes que Outlook ya tiene",
      nativeSteps: [
        {
          title: "En el Outlook clásico: Archivo, Opciones, Avanzado",
          body: "En las preferencias de archivos y navegador, busca la opción que dice dónde se abren los hipervínculos de Outlook y pon tu navegador predeterminado.",
        },
        {
          title: "En el nuevo Outlook: Configuración, General, Archivos y vínculos",
          body: "Busca la opción que dice dónde se abren los hipervínculos de Outlook y pon tu navegador predeterminado. La misma elección vale también para Teams. Si la opción no aparece o no puedes cambiarla, puede que tu organización haya fijado el navegador con una directiva. Después revisa en Windows, en Configuración, Aplicaciones, Aplicaciones predeterminadas, que tu navegador predeterminado sea el que quieres.",
        },
        {
          title: "Prueba con un enlace corriente",
          body: "Pulsa un enlace normal dentro de un correo para confirmar que Outlook ya lo entrega al navegador predeterminado de Windows en lugar de Edge.",
        },
      ],
      gapTitle: "Lo que eso no arregla",
      gap: [
        "Manda todos los enlaces al mismo navegador. Un boletín y un ticket del trabajo acaban en la misma ventana.",
        "Los enlaces reescritos como SafeLinks siguen llegando como un redirector de Microsoft.",
        "Si mantienes perfiles separados para el trabajo y lo personal, el ajuste no sabe nada de ellos.",
      ],
      toolTitle: "Decidir enlace a enlace",
      tool: [
        "TaBear puede preguntar cada vez, o decidir por el sitio, por el perfil, o por la aplicación de la que viene el enlace.",
        "Una regla puede apuntar a un perfil concreto de Chrome, Edge o Firefox, no solo al navegador.",
        "Gratuito y de código abierto, Windows, macOS y Linux (beta), sin cuenta ni anuncios.",
      ],
      also: { line: "Descárgalo para Windows, macOS o Linux (beta):", url: "https://www.tabear.app/es/#download" },
      faq: [
        {
          q: "¿Por qué los enlaces de Outlook ignoran mi navegador predeterminado?",
          a: "Outlook para Windows tiene su propia preferencia, y Microsoft la trae puesta en Edge. Mientras no la pongas en el navegador predeterminado, manda sobre lo que diga Windows.",
        },
        {
          q: "¿Cómo maneja los enlaces el nuevo Outlook en Windows 11?",
          a: "Tiene su propio ajuste en Configuración, General, Archivos y vínculos: ahí eliges dónde se abren los hipervínculos de Outlook. Lo que elijas vale también para Teams.",
        },
      ],
    },
  },
  {
    id: "chrome-profile",
    product: "tabear",
    published: "2026-09-24",
    updated: "2026-12-21",
    en: {
      slug: "guides/send-work-links-to-a-chrome-profile",
      title: "Open links in a specific Chrome profile, work or personal",
      description:
        "Chrome opens links in whichever profile was last used. Here is why that happens and how to route a link to the profile you meant.",
      lede: "If you keep a work profile and a personal one, Chrome does not ask which you meant. It opens the last one used, and you find out when the page says you are signed in as the wrong person.",
      nativeTitle: "What Chrome itself offers",
      nativeSteps: [
        {
          title: "Each profile can be its own shortcut",
          body: "Chrome can create a desktop shortcut per profile, which opens that profile directly. It works when you start from the shortcut, not when a link arrives from another application.",
        },
        {
          title: "One profile can be made default",
          body: "Only one, and it applies to every link.",
        },
      ],
      gapTitle: "What that does not fix",
      gap: [
        "A link clicked in Slack, Teams or a PDF goes to whichever profile Chrome had open, not to the one that belongs with the link.",
        "There is no way in Chrome to say which sites belong to which profile.",
      ],
      toolTitle: "Routing by profile",
      tool: [
        "TaBear detects the Chromium profiles installed on the machine, so a rule can name one.",
        "The rule can match the site, so your company's domains always land in the work profile.",
        "Or it can match the source application, so everything Slack opens goes to the work profile regardless of the address.",
        "Free and open source, Windows, macOS and Linux (beta).",
      ],
      faq: [
        {
          q: "Why does Chrome open the wrong profile?",
          a: "Chrome opens external links in the profile that was used last. It has no notion of which sites belong to which profile, so anything arriving from outside Chrome lands wherever it happens to be.",
        },
        {
          q: "Does this work with Edge profiles too?",
          a: "Yes. Any Chromium-based browser keeps its profiles the same way, so the same kind of rule applies.",
        },
      ],
    },
    es: {
      slug: "guias/enviar-enlaces-de-trabajo-a-un-perfil-de-chrome",
      title: "Abrir enlaces en un perfil de Chrome, trabajo o personal",
      description:
        "Chrome abre los enlaces en el perfil que se usó la última vez. Por qué pasa y cómo mandar cada enlace al perfil que corresponde.",
      lede: "Si tienes un perfil del trabajo y otro personal, Chrome no pregunta cuál querías. Abre el último que usaste, y te enteras cuando la página te saluda con el nombre equivocado.",
      nativeTitle: "Lo que ofrece el propio Chrome",
      nativeSteps: [
        {
          title: "Cada perfil puede tener su acceso directo",
          body: "Chrome puede crear un acceso directo por perfil que lo abre directamente. Sirve cuando empiezas desde ese acceso directo, no cuando el enlace llega desde otra aplicación.",
        },
        {
          title: "Un perfil puede ser el predeterminado",
          body: "Solo uno, y vale para todos los enlaces.",
        },
      ],
      gapTitle: "Lo que eso no arregla",
      gap: [
        "Un enlace pulsado en Slack, en Teams o en un PDF va al perfil que Chrome tuviera abierto, no al que le corresponde.",
        "Chrome no permite decir qué sitios pertenecen a qué perfil.",
      ],
      toolTitle: "Decidir por perfil",
      tool: [
        "TaBear detecta los perfiles de Chromium instalados en el equipo, así que una regla puede nombrar uno.",
        "La regla puede ir por el sitio, para que los dominios de tu empresa caigan siempre en el perfil del trabajo.",
        "O puede ir por la aplicación de origen, para que todo lo que abre Slack vaya al perfil del trabajo sea cual sea la dirección.",
        "Gratuito y de código abierto, Windows, macOS y Linux (beta).",
      ],
      faq: [
        {
          q: "¿Por qué Chrome abre el perfil equivocado?",
          a: "Chrome abre los enlaces externos en el perfil que se usó la última vez. No tiene ninguna noción de qué sitios pertenecen a qué perfil, así que lo que llega de fuera cae donde toque.",
        },
        {
          q: "¿Sirve también con los perfiles de Edge?",
          a: "Sí. Cualquier navegador basado en Chromium guarda sus perfiles igual, así que vale el mismo tipo de regla.",
        },
      ],
    },
  },
  {
    id: "browserosaurus",
    product: "tabear",
    published: "2026-09-24",
    updated: "2026-12-24",
    en: {
      slug: "guides/browserosaurus-alternative",
      title: "A Browserosaurus alternative that is still maintained",
      description:
        "Browserosaurus is no longer maintained, and its author recommends other projects. What the alternatives are, on macOS and on Windows.",
      seoDescription:
        "TaBear is a free, open source alternative to Browserosaurus that is still maintained, on macOS and Windows. The others: Browserino, Burly, Velja and more.",
      lede: "Browserosaurus was the browser picker a lot of people on macOS settled on. Its author has stopped maintaining it and recommends other projects in a farewell post. If you are looking for where to go next, this is the landscape.",
      nativeTitle: "What happened to Browserosaurus",
      nativeSteps: [
        {
          title: "It is no longer maintained",
          body: "The repository says so at the top and links to a farewell post that recommends Browserino and Velja.",
        },
        {
          title: "It still works, for now",
          body: "An unmaintained application keeps running until an operating system release breaks it. That is the risk you carry by staying.",
        },
      ],
      gapTitle: "What the alternatives are",
      gap: [
        "Browserino, macOS only, GPL-3.0. The closest to the original, according to the author of Browserosaurus.",
        "Burly, macOS only, free, closed source; an optional one-time $1.99 removes the promotions its picker sometimes shows. It sends each link to a browser profile, Safari profiles included.",
        "Finicky, macOS only, MIT. Configured by writing a file rather than by clicking.",
        "Velja, closed source. macOS 26 or later, $10 once with a free trial; its older versions for macOS 12 to 15 are free.",
        "Choosy, macOS only, paid.",
        "TaBear, Windows, macOS and Linux (beta), GPL-3.0.",
      ],
      toolTitle: "If you also use Windows",
      tool: [
        "Most pickers exist for one platform only, which means learning two tools and keeping two sets of rules.",
        "TaBear is one application for both, and for Linux in beta, with the same rules and the same window.",
        "It matches on the site, on the browser profile, or on the application a link came from, and unwraps Microsoft SafeLinks.",
        "Free and open source, no account and no ads.",
      ],
      faq: [
        {
          q: "Is Browserosaurus dead?",
          a: "It is not maintained any more. The repository is still there and the application still runs, but no new releases are coming. Its author recommends Browserino, as a near identical replacement, and Velja.",
        },
        {
          q: "Which browser picker works on Windows and macOS?",
          a: "Most are built for one platform. Browserino, Burly, Finicky, Velja and Choosy are macOS only; BrowserPicker is Windows only, and Browser Tamer runs on Windows and Linux. TaBear and Switchbar cover both, and of those only TaBear is open source.",
        },
      ],
    },
    es: {
      slug: "guias/alternativa-a-browserosaurus",
      title: "Una alternativa a Browserosaurus que siga mantenida",
      description:
        "Browserosaurus ya no se mantiene y su autor recomienda otros proyectos. Cuáles son las alternativas, en macOS y en Windows.",
      seoDescription:
        "TaBear es una alternativa a Browserosaurus gratis, de código abierto y mantenida, para macOS y Windows. Cuáles son las otras: Browserino, Burly, Velja y más.",
      lede: "Browserosaurus fue el selector de navegador en el que mucha gente de macOS se quedó. Su autor dejó de mantenerlo y en su despedida recomienda otros proyectos. Si buscas adónde ir, este es el panorama.",
      nativeTitle: "Qué pasó con Browserosaurus",
      nativeSteps: [
        {
          title: "Ya no se mantiene",
          body: "El repositorio lo dice arriba del todo y enlaza una despedida que recomienda Browserino y Velja.",
        },
        {
          title: "Sigue funcionando, por ahora",
          body: "Una aplicación sin mantenimiento funciona hasta que una versión del sistema la rompe. Ese es el riesgo de quedarse.",
        },
      ],
      gapTitle: "Cuáles son las alternativas",
      gap: [
        "Browserino, solo macOS, GPL-3.0. La más parecida a la original, según el autor de Browserosaurus.",
        "Burly, solo macOS, gratis, código cerrado; un pago único y opcional de 1,99 dólares quita las promociones que a veces muestra su selector. Manda cada enlace a un perfil de navegador, también a los de Safari.",
        "Finicky, solo macOS, MIT. Se configura escribiendo un archivo en vez de pulsando.",
        "Velja, código cerrado. macOS 26 o posterior, 10 dólares una sola vez y con prueba gratis; sus versiones anteriores para macOS 12 a 15 son gratis.",
        "Choosy, solo macOS, de pago.",
        "TaBear, Windows, macOS y Linux (beta), GPL-3.0.",
      ],
      toolTitle: "Si además usas Windows",
      tool: [
        "Casi todos los selectores existen para una sola plataforma, lo que obliga a aprender dos herramientas y mantener dos juegos de reglas.",
        "TaBear es una sola aplicación para las dos, y para Linux en beta, con las mismas reglas y la misma ventana.",
        "Decide por el sitio, por el perfil del navegador o por la aplicación de la que viene el enlace, y desenvuelve los SafeLinks de Microsoft.",
        "Gratuito y de código abierto, sin cuenta ni anuncios.",
      ],
      faq: [
        {
          q: "¿Browserosaurus está muerto?",
          a: "Ya no se mantiene. El repositorio sigue ahí y la aplicación todavía funciona, pero no vendrán versiones nuevas. Su autor recomienda Browserino, como reemplazo casi idéntico, y Velja.",
        },
        {
          q: "¿Qué selector de navegador funciona en Windows y en macOS?",
          a: "Casi todos están hechos para una sola plataforma. Browserino, Burly, Finicky, Velja y Choosy son solo de macOS; BrowserPicker es solo de Windows, y Browser Tamer funciona en Windows y Linux. TaBear y Switchbar cubren las dos, y de esos solo TaBear es de código abierto.",
        },
      ],
    },
  },
  {
    id: "unwrap-safelinks",
    product: "tabear",
    published: "2026-11-26",
    updated: "2026-12-24",
    en: {
      slug: "guides/unwrap-microsoft-safelinks-before-opening-browser",
      title: "Unwrap Microsoft SafeLinks before opening your browser",
      description:
        "Outlook rewrites work links as safelinks.protection.outlook.com and Teams checks them on click, which breaks browser rules. How to get the real address back.",
      lede: "In organisations with Defender for Office 365, and in Outlook.com mailboxes with Microsoft 365 Personal or Family, Safe Links rewrites the links inside emails as long redirects under safelinks.protection.outlook.com. In Teams the message keeps the original link, but the click can pass through a Microsoft page. Either way, your browser rules see Microsoft's address instead of the real one.",
      nativeTitle: "What you can check first",
      nativeSteps: [
        {
          title: "Hover before clicking",
          body: "Outlook usually shows the original target in the tooltip even though the underlying href points to safelinks.protection.outlook.com.",
        },
        {
          title: "Inspect the url= parameter when copying",
          body: "The real destination sits encoded inside the url= query parameter. You can decode it by hand or with a browser extension after the tab already opened.",
        },
      ],
      gapTitle: "Why browser extensions arrive too late",
      gap: [
        "By the time a browser extension decodes a SafeLink, Windows or macOS has already opened the wrong browser or wrong work profile.",
        "Domain routing rules fail because the address they see is Microsoft's, such as safelinks.protection.outlook.com, instead of github.com, jira or figma.com.",
        "In an organisation, only an administrator can turn SafeLinks off, and it is usually not up to you. With a personal Outlook.com mailbox you can, at outlook.live.com under Settings, Subscription, Security, but only for messages that arrive afterwards.",
      ],
      toolTitle: "Unwrapping before any rule runs",
      tool: [
        "TaBear sits between Outlook or Teams and your browsers, unwrapping Microsoft SafeLinks locally on your machine before matching any rule.",
        "Both the rule engine and the picker beside your cursor see the real destination address immediately.",
        "Your work Jira, GitHub and Figma links land in the exact Chrome, Edge or Firefox profile they belong to.",
        "The browser then opens the real address directly, so it skips the check Microsoft's page makes when you click. If your organisation requires that check, ask before using TaBear.",
        "Free and open source under GPL-3.0 for Windows, macOS and Linux (beta), with no account and no ads.",
      ],
      faq: [
        {
          q: "Does unwrapping SafeLinks send my URLs to a third-party server?",
          a: "Not in TaBear. The real URL is already embedded inside the SafeLink query string, so TaBear extracts it locally on your machine with zero network requests.",
        },
        {
          q: "Why do browser-picker rules fail on Outlook and Teams links?",
          a: "Because the address that arrives is Microsoft's, such as *.safelinks.protection.outlook.com, and not the real destination. Unwrapping it first lets domain rules match.",
        },
      ],
    },
    es: {
      slug: "guias/desenvolver-safelinks-de-outlook-y-teams-automaticamente",
      title: "Desenvolver SafeLinks de Outlook y Teams antes de abrir el navegador",
      seoTitle: "Desenvolver SafeLinks de Outlook y Teams antes del navegador",
      description:
        "Outlook reescribe los enlaces como safelinks.protection.outlook.com y Teams los comprueba al pulsarlos: eso rompe tus reglas. Cómo recuperar la dirección real.",
      lede: "En organizaciones con Defender para Office 365, y en buzones de Outlook.com con Microsoft 365 Personal o Familia, Safe Links reescribe los enlaces de los correos como redirectores largos bajo safelinks.protection.outlook.com. En Teams el mensaje conserva el enlace original, pero el clic puede pasar por una página de Microsoft. En los dos casos, tus reglas ven la dirección de Microsoft y no la real.",
      nativeTitle: "Qué puedes comprobar primero",
      nativeSteps: [
        {
          title: "Pasa el cursor antes de pulsar",
          body: "Outlook suele mostrar el destino original en la vista previa aunque el enlace real apunte a safelinks.protection.outlook.com.",
        },
        {
          title: "Extrae el parámetro url= al copiar",
          body: "La dirección verdadera viaja codificada dentro del parámetro url=. Puedes decodificarla a mano o con una extensión cuando la pestaña ya se abrió.",
        },
      ],
      gapTitle: "Por qué las extensiones del navegador llegan tarde",
      gap: [
        "Cuando una extensión decodifica el SafeLink, Windows o macOS ya abrieron el navegador equivocado o el perfil personal en vez del perfil de trabajo.",
        "Las reglas por dominio fallan porque la dirección que reciben es de Microsoft, por ejemplo safelinks.protection.outlook.com, en lugar de github.com, jira o figma.com.",
        "En una organización, solo un administrador puede desactivar SafeLinks, y casi nunca depende de ti. En un buzón personal de Outlook.com sí puedes, en outlook.live.com, en Configuración, Suscripción, Seguridad, pero solo para los mensajes que lleguen después.",
      ],
      toolTitle: "Desenvolver antes de evaluar ninguna regla",
      tool: [
        "TaBear se sitúa entre Outlook o Teams y tus navegadores, desenvolviendo los SafeLinks de Microsoft localmente antes de evaluar cualquier regla.",
        "Tanto el motor de reglas como el selector junto al cursor ven la dirección real al instante.",
        "Tus enlaces de Jira, GitHub o Figma aterrizan en el perfil exacto de Chrome, Edge o Firefox que corresponde.",
        "El navegador abre entonces la dirección real directamente, así que se salta la comprobación que hace la página de Microsoft al pulsar. Si tu organización exige esa comprobación, pregunta antes de usar TaBear.",
        "Gratuito y de código abierto bajo GPL-3.0 para Windows, macOS y Linux (beta), sin cuenta ni anuncios.",
      ],
      faq: [
        {
          q: "¿Desenvolver SafeLinks envía mis enlaces a algún servidor externo?",
          a: "No en TaBear. La dirección real ya viene dentro de la cadena de consulta del SafeLink, así que TaBear la extrae en tu equipo sin hacer peticiones de red.",
        },
        {
          q: "¿Por qué fallan las reglas por sitio en enlaces de Outlook y Teams?",
          a: "Porque la dirección que llega es de Microsoft, por ejemplo *.safelinks.protection.outlook.com, y no la del destino real. Al desenvolverla antes, las reglas por dominio vuelven a coincidir.",
        },
      ],
    },
  },
];

/// Named in the order the products are named everywhere else: Tisty, TaBear, CoPanda.
export const GUIDES: Guide[] = [...TISTY_GUIDES, ...TABEAR_GUIDES, ...COPANDA_GUIDES];
