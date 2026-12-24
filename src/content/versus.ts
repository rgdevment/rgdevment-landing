import type { Locale } from "../site";
import { COMPARE_PATH, comparisonOf } from "./compare";

export interface VersusCopy {
  title: string;
  heading: string;
  short: string;
  meta: string;
  seoMeta?: string;
  lede: string;
  chooseOwn: { title: string; points: string[] };
  chooseRival: { title: string; points: string[] };
  faq: { q: string; a: string }[];
}

export interface Versus {
  product: string;
  slug: string;
  rivalName: string;
  updated: string;
  en: VersusCopy;
  es: VersusCopy;
}

export const VERSUS: Versus[] = [
  {
    product: "tisty",
    slug: "obsidian",
    rivalName: "Obsidian",
    updated: "2026-11-26",
    en: {
      title: "Tisty vs Obsidian: local Markdown, tasks and AI MCP memory",
      heading: "Tisty vs Obsidian",
      short: "Tisty vs Obsidian",
      meta: "Honest cell-by-cell comparison of Tisty and Obsidian: local Markdown files, built-in task management, MCP AI agent memory, pricing and open source licence.",
      lede: "Both keep your notes as plain Markdown files on your own disk without forcing a cloud account. They diverge on what comes built in: Obsidian is an extensible personal knowledge vault driven by community plugins, while Tisty pairs documents with a full task workflow, hand-drawn Mermaid diagrams and a built-in local MCP server for AI agents — free and open source under AGPL-3.0.",
      chooseOwn: {
        title: "Choose Tisty if…",
        points: [
          "You want tasks and documents in one local store where finished tasks keep their full journal, checklist and files in a searchable archive.",
          "You want Claude Code, Cursor, Gemini CLI or VS Code to read and write a shared local memory over a built-in MCP server that never deletes your work.",
          "You want hand-drawn mind maps, database schemas and class diagrams stored as plain Mermaid text rather than separate JSON canvas files.",
          "You prefer open source software (AGPL-3.0) that is completely free with no paid Sync or Publish tiers.",
        ],
      },
      chooseRival: {
        title: "Choose Obsidian if…",
        points: [
          "You rely on a massive plugin ecosystem, Dataview queries or custom themes tailored to a personal wiki.",
          "You need Linux, iOS or Android apps today (Tisty currently targets Windows and macOS).",
          "You prefer an official hosted publishing service (Obsidian Publish) or first-party mobile sync out of the box.",
        ],
      },
      faq: [
        {
          q: "Can Tisty and Obsidian read the same Markdown files?",
          a: "Yes. Both store regular UTF-8 Markdown files on your disk, so documents written in Tisty remain readable in Obsidian or any plain text editor.",
        },
        {
          q: "Does Obsidian have an official built-in MCP server like Tisty?",
          a: "Obsidian ships a CLI and community plugins for AI integrations, but does not include an official built-in MCP server with guardrails preventing an agent from closing tasks or deleting notes. Tisty ships its local MCP server inside the app.",
        },
        {
          q: "Is Tisty completely free with no paid add-ons?",
          a: "Yes. Tisty is free and open source under AGPL-3.0 with no paid tier, no paid Sync or Publish add-ons, and no account required.",
        },
      ],
    },
    es: {
      title: "Tisty vs Obsidian: Markdown local, tareas y memoria MCP",
      heading: "Tisty frente a Obsidian",
      short: "Tisty vs Obsidian",
      meta: "Comparativa directa entre Tisty y Obsidian: archivos Markdown locales, gestión de tareas integrada, servidor MCP para agentes de IA, licencia libre y precios.",
      lede: "Ambas guardan tus notas como archivos Markdown reales en tu disco sin exigir cuenta en la nube. Se diferencian en lo que viene integrado: Obsidian es una bóveda extensible basada en plugins de la comunidad, mientras que Tisty une documentos con gestión completa de tareas, diagramas Mermaid dibujados y un servidor MCP local integrado para agentes de IA, gratis y de código abierto bajo AGPL-3.0.",
      chooseOwn: {
        title: "Elige Tisty si…",
        points: [
          "Quieres tareas y documentos en el mismo espacio local, donde cada tarea terminada conserva su historial, pasos y archivos en un archivo buscable.",
          "Usas Claude Code, Cursor, Gemini CLI o VS Code y quieres memoria compartida local por MCP integrado sin que el agente pueda borrar nada.",
          "Necesitas mapas mentales, esquemas de base de datos o diagramas de clases guardados como texto Mermaid puro y no en JSON.",
          "Prefieres software libre (AGPL-3.0) completamente gratis, sin planes de pago por sincronización ni publicación.",
        ],
      },
      chooseRival: {
        title: "Elige Obsidian si…",
        points: [
          "Dependes de su enorme ecosistema de plugins, consultas Dataview o temas avanzados para una wiki personal.",
          "Necesitas hoy mismo apps para Linux, iOS o Android (Tisty funciona en Windows y macOS).",
          "Prefieres pagar por un servicio gestionado de publicación web (Obsidian Publish) o sincronización móvil oficial.",
        ],
      },
      faq: [
        {
          q: "¿Pueden Tisty y Obsidian leer los mismos archivos Markdown?",
          a: "Sí. Ambas trabajan con archivos Markdown corrientes en tu disco, así que tus documentos de Tisty siguen siendo legibles en Obsidian o cualquier editor de texto.",
        },
        {
          q: "¿Obsidian incluye servidor MCP oficial como Tisty?",
          a: "Obsidian ofrece CLI y plugins comunitarios, pero no un servidor MCP oficial integrado con límites de seguridad que impidan al agente cerrar tareas o borrar documentos. En Tisty el servidor MCP local viene dentro de la app.",
        },
        {
          q: "¿Tisty es gratis incluso en el trabajo?",
          a: "Sí. Tisty es gratis y de código abierto bajo AGPL-3.0, sin planes de pago ni funciones bloqueadas.",
        },
      ],
    },
  },
  {
    product: "tabear",
    slug: "velja",
    rivalName: "Velja",
    updated: "2026-12-21",
    en: {
      title: "TaBear vs Velja: browser picker for Windows, Mac and Linux",
      heading: "TaBear vs Velja",
      short: "TaBear vs Velja",
      meta: "Side-by-side comparison of TaBear and Velja: Windows, macOS and Linux, open source GPL-3.0 licence, source-app rules, SafeLinks and browser profiles.",
      seoMeta: "Compare TaBear and Velja side by side: Windows, macOS and Linux, open source GPL-3.0 licence, source-app rules, SafeLinks and browser profiles.",
      lede: "Both apps intercept clicks so you can choose a browser or apply automatic routing rules by website and source app. The biggest split is platform and openness: Velja is a polished macOS-only closed-source app (requiring macOS 26+), whereas TaBear runs on Windows 10/11, macOS 13+ and Linux (in beta), is free and open source under GPL-3.0, and requires no account or telemetry.",
      chooseOwn: {
        title: "Choose TaBear if…",
        points: [
          "You work on Windows 10/11, or switch between Windows, a Mac and Linux, and want the same browser picker and rules on all of them.",
          "You run macOS 13, 14 or 15 and cannot install macOS 26 required by recent Velja releases.",
          "You want open source software (GPL-3.0) whose code you can audit before making it your default browser.",
          "You want a free cursor-side picker driven by number keys 1 to 9 (with no paid tier) and source-app rules on Windows, macOS and Linux.",
        ],
      },
      chooseRival: {
        title: "Choose Velja if…",
        points: [
          "You only use macOS 26 or newer and want deep macOS-native integrations such as Shortcuts actions and menu bar utilities.",
          "You rely on Velja's native support for routing directly into desktop web apps (like Figma or Zoom) alongside browsers.",
          "You do not need Windows or Linux support, or open source code.",
        ],
      },
      faq: [
        {
          q: "Is Velja available for Windows?",
          a: "No. Velja is macOS-only and currently requires macOS 26 or later. TaBear works on Windows 10/11 and macOS 13 or later, and on Linux in beta.",
        },
        {
          q: "Do both TaBear and Velja route links by the app they came from?",
          a: "Yes. Both let you match the source application (such as Slack, Teams or Outlook) as well as the website address and browser profile.",
        },
        {
          q: "Does TaBear unwrap Microsoft SafeLinks automatically?",
          a: "Yes. TaBear extracts the real destination URL from Microsoft SafeLinks before evaluating your rules or showing the picker, all locally on your machine.",
        },
      ],
    },
    es: {
      title: "TaBear vs Velja: selector para Windows, macOS y Linux",
      heading: "TaBear frente a Velja",
      short: "TaBear vs Velja",
      meta: "Comparativa directa entre TaBear y Velja: Windows, macOS y Linux, código abierto GPL-3.0, reglas por app origen, SafeLinks y perfiles de navegador.",
      lede: "Ambas apps interceptan los enlaces para elegir navegador o aplicar reglas automáticas según el sitio y la app de origen. La mayor diferencia está en plataforma y apertura: Velja es solo para macOS (versión 26+) y de código cerrado, mientras que TaBear funciona en Windows 10/11, macOS 13+ y Linux (en beta), es gratis y de código abierto bajo GPL-3.0, sin cuenta ni telemetría.",
      chooseOwn: {
        title: "Elige TaBear si…",
        points: [
          "Trabajas en Windows 10/11 o alternas entre Windows, Mac y Linux, y quieres el mismo selector y las mismas reglas en todos.",
          "Usas macOS 13, 14 o 15 y no puedes instalar macOS 26 como piden las versiones recientes de Velja.",
          "Prefieres software libre (GPL-3.0) cuyo código cualquiera puede revisar antes de ponerlo como navegador predeterminado.",
          "Quieres un selector gratis junto al cursor controlado con las teclas 1 a 9 (sin plan de pago) y reglas por app de origen en Windows, macOS y Linux.",
        ],
      },
      chooseRival: {
        title: "Elige Velja si…",
        points: [
          "Solo usas macOS 26 o posterior y valoras integraciones exclusivas de macOS como Atajos (Shortcuts) y barra de menús.",
          "Necesitas abrir enlaces directamente en apps nativas de macOS además de navegadores.",
          "No necesitas soporte para Windows o Linux ni código abierto.",
        ],
      },
      faq: [
        {
          q: "¿Existe Velja para Windows?",
          a: "No. Velja es exclusivo de macOS (actualmente requiere macOS 26 o posterior). TaBear funciona en Windows 10/11 y macOS 13 o posterior, y en Linux en beta.",
        },
        {
          q: "¿Ambas permiten crear reglas según la app donde hiciste clic?",
          a: "Sí. Tanto TaBear como Velja pueden enrutar enlaces según la aplicación de origen (por ejemplo Teams, Slack u Outlook), el dominio y el perfil de navegador.",
        },
        {
          q: "¿TaBear limpia los enlaces SafeLinks de Microsoft 365?",
          a: "Sí. Extrae la URL real de SafeLinks en tu propio equipo antes de aplicar tus reglas o mostrar el selector.",
        },
      ],
    },
  },
  {
    product: "copanda",
    slug: "ditto",
    rivalName: "Ditto",
    updated: "2026-12-06",
    en: {
      title: "CoPanda vs Ditto: clipboard manager for Windows and macOS",
      heading: "CoPanda vs Ditto",
      short: "CoPanda vs Ditto",
      meta: "Cell-by-cell comparison of CoPanda and Ditto: Windows and macOS support, offline image OCR, fifteen kind filters, Markdown and JSON paste, and privacy.",
      lede: "Both are free, open source GPL-3.0 clipboard managers with no telemetry and file export/import. They split on platform and built-in tools: Ditto is Windows-only with network clip sharing, groups and scripting, while CoPanda runs on Windows 10/11 and macOS 13.3+ with offline image OCR, fifteen kind filters and Paste as… formats such as Markdown, formatted JSON and colour notations.",
      chooseOwn: {
        title: "Choose CoPanda if…",
        points: [
          "You use both Windows 10/11 and macOS 13.3 or later and want the same clipboard manager on both machines.",
          "You want search to find text inside copied screenshots using offline system OCR without installing add-ons.",
          "You filter clips by kind (fifteen built-in kinds, such as #image) or paste the same item as Markdown, formatted JSON or another colour notation.",
          "You want stable builds that automatically leave out items password managers mark as secret, rather than relying on nightly builds.",
        ],
      },
      chooseRival: {
        title: "Choose Ditto if…",
        points: [
          "You only use Windows and want to send clipboard items directly to chosen PCs on your network.",
          "You rely on Ditto's groups, starred clips, scripting or its wide set of Windows special pastes.",
          "You do not need macOS support, built-in OCR inside images, or Markdown and JSON paste conversions.",
        ],
      },
      faq: [
        {
          q: "Does Ditto work on macOS like CoPanda?",
          a: "No. Ditto is Windows-only. CoPanda runs on Windows 10 and 11 as well as macOS 13.3 or later.",
        },
        {
          q: "Can Ditto search text inside copied screenshots?",
          a: "No. Ditto does not index text inside images. CoPanda uses your system's offline OCR locally to make text inside screenshots searchable.",
        },
        {
          q: "Does Ditto ignore passwords copied from password managers?",
          a: "Ditto's project pages note that skipping secret clipboard items is only in nightly builds. CoPanda leaves out what password managers mark as secret out of the box.",
        },
      ],
    },
    es: {
      title: "CoPanda vs Ditto: portapapeles para Windows y macOS",
      heading: "CoPanda frente a Ditto",
      short: "CoPanda vs Ditto",
      meta: "Comparativa directa entre CoPanda y Ditto: soporte en Windows y macOS, OCR local en imágenes, filtros por tipo, pegado en Markdown o JSON y privacidad.",
      lede: "Ambos son gestores de portapapeles gratis, de código abierto bajo GPL-3.0, sin telemetría y con exportación e importación en archivo. Se diferencian en plataforma y funciones integradas: Ditto es solo para Windows y destaca por enviar recortes en red, grupos y scripts, mientras que CoPanda funciona en Windows 10/11 y macOS 13.3+ con OCR local en imágenes, quince filtros por tipo y pegado en formatos como Markdown, JSON formateado o colores.",
      chooseOwn: {
        title: "Elige CoPanda si…",
        points: [
          "Usas Windows 10/11 y macOS 13.3 o posterior y quieres el mismo gestor de portapapeles en ambos equipos.",
          "Quieres buscar texto dentro de capturas copiadas mediante OCR local del propio sistema sin instalar nada aparte.",
          "Necesitas filtrar el historial por tipo (quince tipos, con #imagen o un clic) o pegar un mismo recorte como Markdown, JSON formateado o un color en otra notación.",
          "Quieres que las versiones estables ignoren automáticamente lo que los gestores de contraseñas marcan como secreto, sin depender de versiones nocturnas.",
        ],
      },
      chooseRival: {
        title: "Elige Ditto si…",
        points: [
          "Solo trabajas en Windows y necesitas enviar recortes directamente a los PC que elijas en tu red.",
          "Aprovechas sus grupos, recortes destacados, scripts y su amplia lista de pegados especiales en Windows.",
          "No necesitas soporte para macOS, búsqueda de texto dentro de imágenes ni conversiones a Markdown o JSON al pegar.",
        ],
      },
      faq: [
        {
          q: "¿Existe Ditto para macOS como CoPanda?",
          a: "No. Ditto funciona solo en Windows. CoPanda está disponible para Windows 10 y 11 y para macOS 13.3 o posterior.",
        },
        {
          q: "¿Puede Ditto buscar texto dentro de las imágenes copiadas?",
          a: "No. Ditto no indexa texto dentro de capturas. CoPanda usa el OCR local de tu sistema para encontrar texto dentro de las imágenes del historial.",
        },
        {
          q: "¿Ditto ignora los secretos copiados desde gestores de contraseñas?",
          a: "En Ditto esa opción aparece solo en versiones nocturnas. CoPanda deja fuera de forma automática lo que los gestores de contraseñas marcan como secreto.",
        },
      ],
    },
  },
  {
    product: "copanda",
    slug: "maccy",
    rivalName: "Maccy",
    updated: "2026-12-06",
    en: {
      title: "CoPanda vs Maccy: open source clipboard managers compared",
      heading: "CoPanda vs Maccy",
      short: "CoPanda vs Maccy",
      meta: "Side-by-side comparison of CoPanda and Maccy: Windows and macOS 13.3+ support, kind filters, Paste as… formats, .cpbackup export, OCR and privacy.",
      lede: "Both are free, open source clipboard managers that search text inside images, paste as plain text, ignore password manager secrets and stay local without cloud sync. Maccy is a small, keyboard-first native app for macOS 14+ under MIT, while CoPanda runs on Windows 10/11 and macOS 13.3+ (GPL-3.0-only) and adds fifteen kind filters, Paste as… format conversions and .cpbackup file export.",
      chooseOwn: {
        title: "Choose CoPanda if…",
        points: [
          "You work on Windows 10/11, run macOS 13 (13.3+), or switch between a Windows PC and a Mac and want one clipboard history tool.",
          "You want to filter clips by fifteen kinds (such as #image) or paste the same clip as Markdown, formatted JSON or another colour notation.",
          "You want to export and import your full history, images included, as a .cpbackup file, with a password if you like, or set retention by days (7, 30 or 90 days) as well as forever.",
          "You want no usage reports and no error reports: CoPanda only checks whether a new version is out, saying which one you run.",
        ],
      },
      chooseRival: {
        title: "Choose Maccy if…",
        points: [
          "You only use macOS 14 or later and want a small, fast utility built with native macOS controls, made for the keyboard.",
          "You want built-in search inside images without needing kind filters, Paste as… format transforms or history file export.",
          "You prefer a permissive MIT licence over GPL-3.0-only.",
        ],
      },
      faq: [
        {
          q: "Is Maccy available for Windows or macOS 13?",
          a: "No. Maccy requires macOS 14 or later and has no Windows build. CoPanda runs on Windows 10 and 11 as well as macOS 13.3 or later.",
        },
        {
          q: "Do both CoPanda and Maccy search text inside images?",
          a: "Yes. Both search text inside copied images. CoPanda also lets you filter the history by fifteen kinds and transform clips into formats like Markdown or formatted JSON on paste.",
        },
        {
          q: "Can you export your clipboard history from Maccy or CoPanda?",
          a: "Maccy does not offer history export and import as a file. CoPanda exports and imports your history, images included, in a single .cpbackup file so you can move it between machines. Settings are not in it.",
        },
      ],
    },
    es: {
      title: "CoPanda vs Maccy: gestor de portapapeles en Mac y Windows",
      heading: "CoPanda frente a Maccy",
      short: "CoPanda vs Maccy",
      meta: "Comparativa directa entre CoPanda y Maccy: soporte en Windows y macOS 13.3+, filtros por tipo, Pegar como…, respaldo .cpbackup, OCR y privacidad.",
      lede: "Ambos son gestores de portapapeles gratis y de código abierto que buscan texto dentro de imágenes, pegan sin formato, ignoran secretos de gestores de contraseñas y funcionan sin sincronización en la nube. Maccy es pequeño, rápido y nativo para macOS 14+ bajo licencia MIT, mientras que CoPanda corre en Windows 10/11 y macOS 13.3+ (GPL-3.0-only) y suma quince filtros por tipo, conversiones al pegar y respaldo .cpbackup.",
      chooseOwn: {
        title: "Elige CoPanda si…",
        points: [
          "Trabajas en Windows 10/11, usas macOS 13 (13.3+) o alternas entre Windows y Mac y quieres la misma herramienta en ambos.",
          "Necesitas filtrar el historial por quince tipos (con #imagen o un clic) o pegar un mismo recorte como Markdown, JSON formateado o un color en otra notación.",
          "Quieres exportar e importar el historial completo, con sus imágenes, en un archivo .cpbackup, con contraseña si quieres, o elegir retención por días (7, 30 o 90 días) además de para siempre.",
          "Prefieres que no salgan informes de uso ni de errores: CoPanda solo revisa si hay una versión nueva y dice cuál tienes.",
        ],
      },
      chooseRival: {
        title: "Elige Maccy si…",
        points: [
          "Solo usas macOS 14 o posterior y buscas una utilidad pequeña, rápida y con controles nativos de macOS pensada para el teclado.",
          "Te basta con buscar texto dentro de imágenes y pegar sin formato, sin filtros por tipo, transformaciones al pegar ni exportación en archivo.",
          "Prefieres una licencia permisiva MIT frente a GPL-3.0-only.",
        ],
      },
      faq: [
        {
          q: "¿Funciona Maccy en Windows o en macOS 13?",
          a: "No. Maccy requiere macOS 14 o posterior y no tiene versión para Windows. CoPanda funciona en Windows 10 y 11 y en macOS 13.3 o posterior.",
        },
        {
          q: "¿Tanto CoPanda como Maccy buscan texto dentro de las imágenes?",
          a: "Sí. Ambos encuentran texto dentro de las imágenes copiadas. CoPanda añade además filtros por quince tipos y opciones para pegar el mismo elemento en otro formato.",
        },
        {
          q: "¿Se puede exportar el historial en Maccy o en CoPanda?",
          a: "Maccy no incluye exportación ni importación del historial como archivo. CoPanda guarda tu historial, con sus imágenes, en un archivo .cpbackup para respaldarlo o moverlo a otro equipo. Los ajustes no van en él.",
        },
      ],
    },
  },
  {
    product: "copanda",
    slug: "copyq",
    rivalName: "CopyQ",
    updated: "2026-12-06",
    en: {
      title: "CoPanda vs CopyQ: open source clipboard managers compared",
      heading: "CoPanda vs CopyQ",
      short: "CoPanda vs CopyQ",
      meta: "Cell-by-cell comparison of CoPanda and CopyQ: Windows, macOS and Linux support, offline history OCR, built-in kind filters, Paste as… and scripting.",
      lede: "Both are free, open source GPL-3.0 clipboard managers with no telemetry, password-manager secret filtering and file export/import. CopyQ also runs on Linux and is scriptable from end to end with tabs, a command line, automatic commands and optional encryption, while CoPanda focuses on out-of-the-box ergonomics on Windows and macOS: offline OCR across your image history, fifteen kind filters and built-in Paste as… conversions without writing commands.",
      chooseOwn: {
        title: "Choose CoPanda if…",
        points: [
          "You want search to read and index text inside copied images in your history automatically via offline system OCR.",
          "You want fifteen kind filters (such as #image), plain-text paste shortcuts (Shift+Enter, or Alt+Shift+V on Windows and ⌃⇧V on a Mac) and Paste as… conversions for Markdown, formatted JSON and colours ready out of the box.",
          "You prefer time-based history retention (7, 30 or 90 days, or forever) and a single .cpbackup export with the history and its images.",
          "You use Windows 10/11 or macOS 13.3+ and do not want to maintain custom commands or scripts.",
        ],
      },
      chooseRival: {
        title: "Choose CopyQ if…",
        points: [
          "You need Linux support alongside Windows and macOS.",
          "You want end-to-end scripting, a command-line interface, custom tabs, automatic commands or optional encryption.",
          "You want a plugin that mirrors a clipboard tab to a folder to sync items across machines.",
        ],
      },
      faq: [
        {
          q: "Does CopyQ search text inside images in the clipboard history?",
          a: "No. CopyQ has an add-on that reads the screen, not the saved image history. CoPanda runs your system's offline OCR locally on copied screenshots so their text is searchable in the history.",
        },
        {
          q: "Which one works on Linux: CoPanda or CopyQ?",
          a: "CopyQ runs on Windows, macOS and Linux. CoPanda currently supports Windows 10 and 11 and macOS 13.3 or later, with no Linux build.",
        },
        {
          q: "Do I need to add commands in CoPanda to paste as plain text or format JSON?",
          a: "No. Plain-text paste (Shift+Enter, or Alt+Shift+V on Windows and ⌃⇧V on a Mac) and Paste as… formats such as Markdown, formatted JSON or colour notations are built into CoPanda. In CopyQ, plain-text paste and custom transformations are set up through commands.",
        },
      ],
    },
    es: {
      title: "CoPanda vs CopyQ: gestores de portapapeles comparados",
      heading: "CoPanda frente a CopyQ",
      short: "CoPanda vs CopyQ",
      meta: "Comparativa directa entre CoPanda y CopyQ: Windows, macOS y Linux, OCR local en el historial, filtros por tipo, Pegar como… y automatización con scripts.",
      lede: "Ambos son gestores de portapapeles gratis, de código abierto bajo GPL-3.0, sin telemetría, que ignoran secretos de gestores de contraseñas y exportan el historial en archivo. CopyQ funciona además en Linux y se programa de punta a punta con línea de comandos, pestañas, comandos automáticos y cifrado opcional, mientras que CoPanda apuesta por tener todo listo en Windows y macOS: OCR local sobre las imágenes del historial, quince filtros por tipo y conversiones al pegar sin configurar comandos.",
      chooseOwn: {
        title: "Elige CoPanda si…",
        points: [
          "Quieres buscar texto dentro de las imágenes guardadas en tu historial de forma automática con el OCR local del sistema.",
          "Prefieres tener listos de serie quince filtros por tipo (con #imagen o un clic), pegado sin formato (Shift+Enter, o Alt+Shift+V en Windows y ⌃⇧V en Mac) y conversiones a Markdown, JSON formateado o colores.",
          "Quieres retención por días (7, 30 o 90 días, o para siempre) y exportar el historial y sus imágenes en un único archivo .cpbackup.",
          "Trabajas en Windows 10/11 o macOS 13.3+ y no necesitas escribir scripts ni mantener comandos propios.",
        ],
      },
      chooseRival: {
        title: "Elige CopyQ si…",
        points: [
          "Necesitas soporte para Linux además de Windows y macOS.",
          "Buscas automatización completa con scripts, línea de comandos, pestañas personalizadas, comandos automáticos o cifrado opcional.",
          "Quieres usar un complemento que refleje una pestaña en una carpeta para sincronizar recortes entre equipos.",
        ],
      },
      faq: [
        {
          q: "¿CopyQ busca texto dentro de las imágenes del historial?",
          a: "No. CopyQ cuenta con un complemento que lee la pantalla, no el historial guardado. CoPanda lee el texto de las capturas copiadas con el OCR local del sistema para encontrarlo en la búsqueda.",
        },
        {
          q: "¿Cuál funciona en Linux: CoPanda o CopyQ?",
          a: "CopyQ funciona en Windows, macOS y Linux. CoPanda está disponible para Windows 10 y 11 y macOS 13.3 o posterior, sin versión para Linux.",
        },
        {
          q: "¿Hay que agregar comandos en CoPanda para pegar sin formato o en JSON?",
          a: "No. En CoPanda el pegado sin formato (Shift+Enter, o Alt+Shift+V en Windows y ⌃⇧V en Mac) y las opciones de Pegar como… para Markdown, JSON formateado o colores vienen integrados. En CopyQ se configuran mediante comandos.",
        },
      ],
    },
  },
];

export function versusOf(product: string | null): Versus[] {
  return product ? VERSUS.filter((one) => one.product === product) : [];
}

export function versusEntry(product: string | null, slug: string): Versus | null {
  return versusOf(product).find((one) => one.slug === slug) ?? null;
}

export function versusPath(locale: Locale, slug: string): string {
  return `${COMPARE_PATH[locale]}/${slug}`;
}

export function versusRows(versus: Versus, locale: Locale) {
  const compared = comparisonOf(versus.product);
  if (!compared) return null;
  const rivalIndex = compared.rivals.findIndex((one) => one.name === versus.rivalName);
  if (rivalIndex < 1) return null;
  const words = compared[locale];
  const rival = compared.rivals[rivalIndex];
  const rivalSources = compared.sources.find(([name]) => name === versus.rivalName)?.[1] ?? [];
  return {
    ownName: compared.rivals[0].name,
    rival,
    checked: words.checked,
    marks: words.marks,
    sourcesLabel: words.sources,
    back: words.back,
    rivalSources,
    rows: words.rows.map((row) => ({
      label: row.label,
      own: row.own,
      ownCell: row.cells[0],
      rivalCell: row.cells[rivalIndex],
    })),
  };
}
