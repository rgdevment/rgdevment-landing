import type { Guide } from "./guide";

export const COPANDA_GUIDES: Guide[] = [
  {
    id: "windows-clipboard-history",
    product: "copanda",
    published: "2026-09-24",
    updated: "2026-11-26",
    en: {
      slug: "guides/windows-clipboard-history",
      title: "Windows clipboard history: what Win+V does, where it stops",
      description:
        "Windows keeps a clipboard history and most people never switch it on. How to enable it, and the three limits that make people look for something else.",
      lede: "Windows has had a clipboard history for years, hidden behind a shortcut nobody mentions. Turn it on first: for a lot of people it is enough, and it costs one setting.",
      nativeTitle: "First, switch on the one Windows already has",
      nativeSteps: [
        {
          title: "Press Windows + V",
          body: "If history is off, Windows offers to enable it right there.",
        },
        {
          title: "Or enable it in Settings",
          body: "Settings, System, Clipboard, and turn on Clipboard history.",
        },
        {
          title: "Pin what you want to keep",
          body: "Each entry has a pin. Pinned items survive a restart; everything else does not.",
        },
      ],
      gapTitle: "The three limits nobody tells you about",
      gap: [
        "It keeps 25 entries. The twenty-sixth pushes out the first, and there is no setting to raise it.",
        "It is wiped every time you restart, except what you pinned. The address you copied on Friday is gone on Monday.",
        "Each entry is capped at about 4 MB, so a large image simply does not make it into the history.",
        "There is no search: twenty-five entries is a list you scroll by hand. And while Win+V does respect the system exclusion flag from desktop password managers such as 1Password or Bitwarden, any secret or token copied from a browser, terminal or chat stays there in plain sight until you restart.",
      ],
      toolTitle: "When twenty-five is not enough",
      tool: [
        "CoPanda keeps a history that survives restarts and that you can search.",
        "What a password manager marks as secret is ignored, so the passwords it hands over never reach the history.",
        "Your history and its images can be exported and imported as a backup file.",
        "Free and open source under the GPL-3.0, for Windows and macOS.",
      ],
      faq: [
        {
          q: "How many items does the Windows clipboard history keep?",
          a: "Twenty-five. When a new one arrives the oldest is dropped, and the limit cannot be changed.",
        },
        {
          q: "Why is my clipboard history empty after restarting?",
          a: "Because Windows clears it on restart by design. Only pinned entries survive.",
        },
        {
          q: "Does the clipboard history store passwords?",
          a: "Windows 10 and 11 respect the system exclusion flag used by desktop password managers such as 1Password and Bitwarden, so those entries stay out. Passwords or tokens copied from a browser field, terminal or plain text file are still stored like any other text until cleared or restarted.",
        },
      ],
    },
    es: {
      slug: "guias/historial-del-portapapeles-en-windows",
      title: "Historial del portapapeles en Windows: los límites de Win+V",
      description:
        "Windows guarda un historial del portapapeles y casi nadie lo tiene activado. Cómo encenderlo, y los tres límites por los que la gente acaba buscando otra cosa.",
      lede: "Windows lleva años con un historial del portapapeles, escondido tras un atajo que nadie menciona. Enciéndelo primero: a mucha gente le basta, y cuesta un ajuste.",
      nativeTitle: "Primero, enciende el que Windows ya trae",
      nativeSteps: [
        {
          title: "Pulsa Windows + V",
          body: "Si el historial está apagado, Windows te ofrece activarlo ahí mismo.",
        },
        {
          title: "O actívalo en Configuración",
          body: "Configuración, Sistema, Portapapeles, y enciende el historial del portapapeles.",
        },
        {
          title: "Ancla lo que quieras conservar",
          body: "Cada entrada tiene un alfiler. Lo anclado sobrevive al reinicio; lo demás, no.",
        },
      ],
      gapTitle: "Los tres límites que nadie te cuenta",
      gap: [
        "Guarda 25 entradas. La vigesimosexta echa a la primera, y no hay ajuste para subirlo.",
        "Se borra cada vez que reinicias, salvo lo que anclaste. La dirección que copiaste el viernes ya no está el lunes.",
        "Cada entrada tiene un tope de unos 4 MB, así que una imagen grande sencillamente no entra en el historial.",
        "No hay búsqueda: veinticinco entradas son una lista que recorres a mano. Y aunque Win+V sí respeta la marca de exclusión de gestores de escritorio como 1Password o Bitwarden, cualquier clave o token que copies desde un navegador, la terminal o un chat queda guardada en claro hasta que reinicies.",
      ],
      toolTitle: "Cuando veinticinco no bastan",
      tool: [
        "CoPanda guarda un historial que sobrevive a los reinicios y en el que puedes buscar.",
        "Lo que un gestor de contraseñas marca como secreto se ignora, así que las contraseñas que entrega nunca entran en el historial.",
        "El historial y sus imágenes se pueden exportar e importar como copia de seguridad.",
        "Gratuito y de código abierto bajo la GPL-3.0, para Windows y macOS.",
      ],
      faq: [
        {
          q: "¿Cuántos elementos guarda el historial del portapapeles de Windows?",
          a: "Veinticinco. Cuando entra uno nuevo se cae el más viejo, y el límite no se puede cambiar.",
        },
        {
          q: "¿Por qué mi historial del portapapeles está vacío tras reiniciar?",
          a: "Porque Windows lo borra al reiniciar, por diseño. Solo sobreviven las entradas ancladas.",
        },
        {
          q: "¿El historial del portapapeles guarda contraseñas?",
          a: "Windows 10 y 11 respetan la marca de exclusión del sistema que usan gestores de escritorio como 1Password y Bitwarden, así que esas contraseñas no se guardan. En cambio, las claves o tokens copiados desde un navegador, la terminal o un archivo de texto sí quedan en el historial como cualquier texto hasta que los borres o reinicies.",
        },
      ],
    },
  },
  {
    id: "mac-clipboard-history",
    product: "copanda",
    published: "2026-09-24",
    updated: "2026-12-24",
    en: {
      slug: "guides/clipboard-history-on-mac",
      title: "Mac clipboard history: where it is and what it lacks",
      description:
        "Since macOS 26, Spotlight keeps a clipboard history: press Command-Space, then Command-4. How long it lasts, how to clear it, and what older Macs can do.",
      lede: "Since macOS 26, your Mac keeps a clipboard history inside Spotlight. Press Command-Space, then Command-4, and you will see what you copied. On macOS 15 or earlier there is none: the system holds only the last thing you copied.",
      nativeTitle: "First, the history macOS already has",
      nativeSteps: [
        {
          title: "Open it from Spotlight",
          body: "Press Command-Space and then Command-4. The first time, macOS may ask you to allow it: accept.",
        },
        {
          title: "Choose how long it keeps things",
          body: "Since macOS 26.1 you can pick 30 minutes, 8 hours or 7 days in System Settings, Spotlight. macOS 26.0 does not offer that choice and keeps up to 8 hours; update to get it. To empty the history, click the More button (three dots) to the right of the search field and choose Clear History.",
        },
        {
          title: "On macOS 15 or earlier",
          body: "In the Finder, Edit, Show Clipboard shows the last item you copied. There is no list of earlier ones.",
        },
      ],
      gapTitle: "What that does not cover",
      gap: [
        "Seven days is the most it keeps. What you copied last month is gone.",
        "It needs macOS 26 or later. Older Macs keep only the last item.",
        "It lives on the Mac. If you also work on Windows, that is another history with other limits.",
      ],
      toolTitle: "When seven days are not enough",
      tool: [
        "CoPanda keeps a searchable history on your own disk: 30 days and up to 5 GB by default, and in Settings you choose another time, even forever, and another size, or no limit. What you pin never expires. It runs on macOS 13.3 or later.",
        "It ignores what a password manager marks as secret, so the passwords it hands over stay out of it.",
        "The same application on Windows and macOS.",
        "Free and open source under the GPL-3.0.",
      ],
      faq: [
        {
          q: "Does macOS have a clipboard history like Windows?",
          a: "Yes, since macOS 26. It is inside Spotlight: Command-Space, then Command-4. Earlier versions keep only the last item copied, which the Finder shows under Edit, Show Clipboard.",
        },
        {
          q: "Can I recover something I copied and then replaced?",
          a: "On macOS 26 or later, yes, if Spotlight's clipboard results were allowed and the item is newer than the time Spotlight keeps: up to 8 hours on macOS 26.0, and the time you chose since 26.1. On earlier versions, only if a clipboard manager was running at that moment.",
        },
      ],
    },
    es: {
      slug: "guias/historial-del-portapapeles-en-mac",
      title: "Historial del portapapeles en Mac: cómo verlo y sus límites",
      description:
        "Desde macOS 26, Spotlight guarda un historial del portapapeles: Comando + espacio y luego Comando + 4. Cuánto dura, cómo borrarlo y qué hacer en Mac anteriores.",
      lede: "Desde macOS 26, tu Mac guarda un historial del portapapeles dentro de Spotlight. Pulsa Comando + espacio y luego Comando + 4, y verás lo que copiaste. En macOS 15 o anterior no existe: el sistema guarda solo lo último que copiaste.",
      nativeTitle: "Primero, el historial que macOS ya tiene",
      nativeSteps: [
        {
          title: "Ábrelo desde Spotlight",
          body: "Pulsa Comando + espacio y luego Comando + 4. La primera vez, macOS puede pedirte permiso: acéptalo.",
        },
        {
          title: "Elige cuánto tiempo guarda",
          body: "Desde macOS 26.1 puedes elegir 30 minutos, 8 horas o 7 días en Ajustes del Sistema, Spotlight. macOS 26.0 no ofrece esa opción y guarda hasta 8 horas; actualiza para tenerla. Para vaciar el historial, haz clic en el botón Más (tres puntos), a la derecha del campo de búsqueda, y elige Borrar historial.",
        },
        {
          title: "En macOS 15 o anterior",
          body: "En el Finder, Edición, Mostrar portapapeles enseña lo último que copiaste. No hay lista de lo anterior.",
        },
      ],
      gapTitle: "Lo que eso no cubre",
      gap: [
        "Siete días es lo máximo que guarda. Lo que copiaste el mes pasado ya no está.",
        "Necesita macOS 26 o posterior. Un Mac anterior conserva solo el último elemento.",
        "Vive en el Mac. Si también trabajas en Windows, ese es otro historial con otros límites.",
      ],
      toolTitle: "Cuando siete días no alcanzan",
      tool: [
        "CoPanda guarda en tu propio disco un historial con buscador: 30 días y hasta 5 GB de forma predeterminada, y en los ajustes eliges otro plazo, incluso para siempre, y otro tamaño, o sin límite. Lo que anclas no caduca. Funciona desde macOS 13.3.",
        "Ignora lo que un gestor de contraseñas marca como secreto, así que las contraseñas que entrega se quedan fuera.",
        "La misma aplicación en Windows y en macOS.",
        "Gratuito y de código abierto bajo la GPL-3.0.",
      ],
      faq: [
        {
          q: "¿macOS tiene historial del portapapeles como Windows?",
          a: "Sí, desde macOS 26. Está dentro de Spotlight: Comando + espacio y luego Comando + 4. Las versiones anteriores guardan solo el último elemento, que el Finder muestra en Edición, Mostrar portapapeles.",
        },
        {
          q: "¿Puedo recuperar algo que copié y luego reemplacé?",
          a: "En macOS 26 o posterior, sí, si habías permitido los resultados del portapapeles en Spotlight y no pasó el tiempo que Spotlight guarda: hasta 8 horas en macOS 26.0, y el que elegiste desde la 26.1. En versiones anteriores, solo si había un gestor de portapapeles funcionando en ese momento.",
        },
      ],
    },
  },
  {
    id: "clipboard-offline-ocr",
    product: "copanda",
    published: "2026-11-26",
    en: {
      slug: "guides/extract-text-from-clipboard-screenshots-offline-ocr",
      title: "Extract text from clipboard screenshots with offline OCR",
      description:
        "How to copy text out of screenshots natively on Windows and macOS, and how to make every screenshot in your clipboard history searchable offline.",
      lede: "You take a screenshot of an error message, a receipt or a slide, paste it into chat, and an hour later you need the code inside it. Both Windows and macOS can read text on screen, yet neither makes your past screenshots searchable.",
      nativeTitle: "First, the tools Windows and macOS already give you",
      nativeSteps: [
        {
          title: "On Windows: Snipping Tool or PowerToys Text Extractor",
          body: "Open Snipping Tool's Text Actions on a screenshot, or press Win+Shift+T with Microsoft PowerToys to drag a box and copy text from the screen.",
        },
        {
          title: "On macOS: Live Text in Preview or Quick Look",
          body: "Open a saved screenshot in Preview or press Space in Finder and select the text directly inside the image.",
        },
      ],
      gapTitle: "Where those tools stop",
      gap: [
        "They only work on the image in front of you right now; you cannot search across twenty screenshots you copied yesterday.",
        "If you copied an image straight to the clipboard without saving a file, macOS loses it the next time you press Cmd+C.",
        "They do not transform what you extract — formatting JSON, converting a HEX color or stripping styles still takes extra steps.",
      ],
      toolTitle: "Searching and copying text inside clipboard images locally",
      tool: [
        "CoPanda runs offline OCR locally on screenshots you copy, so typing a word from an image finds that screenshot in your history immediately.",
        "Extract and paste the recognized text as plain text in one step, without uploading screenshots to any cloud service.",
        "Pair it with Paste as… to format or minify JSON, convert HEX/RGB/HSL colors or change text case on the fly.",
        "Free and open source under GPL-3.0 for Windows and macOS, with no account and no ads.",
      ],
      faq: [
        {
          q: "Does CoPanda upload my screenshots to recognize text?",
          a: "No. OCR runs locally on your computer using your system's capabilities, so screenshots never leave your disk.",
        },
        {
          q: "Can I search for words that only appeared inside an image?",
          a: "Yes. CoPanda indexes the text recognized inside copied images so the same search box finds both text entries and screenshots.",
        },
      ],
    },
    es: {
      slug: "guias/extraer-texto-de-capturas-en-el-portapapeles-ocr-local",
      title: "Extraer texto de capturas en el portapapeles con OCR local",
      description:
        "Cómo copiar texto desde capturas con las herramientas nativas de Windows y macOS, y cómo buscar dentro de cualquier captura guardada en tu portapapeles sin nube.",
      seoDescription:
        "Cómo copiar texto de capturas con las herramientas nativas de Windows y macOS, y cómo buscar dentro de tus capturas en el portapapeles sin nube.",
      lede: "Haces una captura de un error, una boleta o una presentación, la pegas en un chat y una hora después necesitas el código que salía en esa imagen. Windows y macOS leen texto en pantalla, pero ninguno te deja buscar dentro de tus capturas pasadas.",
      nativeTitle: "Primero, lo que ya traen Windows y macOS",
      nativeSteps: [
        {
          title: "En Windows: Herramienta Recortes o PowerToys Text Extractor",
          body: "Usa Acciones de texto en Recortes sobre una captura abierta, o instala Microsoft PowerToys y pulsa Win+Shift+T para seleccionar un área en pantalla.",
        },
        {
          title: "En macOS: Texto en vivo en Vista Previa o Vista Rápida",
          body: "Abre una captura guardada en Vista Previa o pulsa Espacio en el Finder para seleccionar directamente el texto dentro de la imagen.",
        },
      ],
      gapTitle: "Dónde se quedan cortas",
      gap: [
        "Solo sirven sobre la imagen que tienes delante: no puedes buscar una palabra entre veinte capturas que copiaste ayer.",
        "Si copiaste la captura directo al portapapeles sin guardarla como archivo, macOS la borra en cuanto pulsas Cmd+C otra vez.",
        "No transforman lo copiado: formatear un JSON, pasar un color HEX a RGB o pegar sin estilos exige abrir otra herramienta.",
      ],
      toolTitle: "Buscar y copiar texto dentro de tus capturas en local",
      tool: [
        "CoPanda ejecuta OCR 100 % local sobre las capturas que copias, así que escribir una palabra de la imagen encuentra esa captura en tu historial al instante.",
        "Extrae y pega el texto reconocido como texto plano en un paso, sin subir tus imágenes a ninguna nube.",
        "Combínalo con Pegar como… para formatear o minificar JSON, convertir colores HEX/RGB/HSL o cambiar mayúsculas al pegar.",
        "Gratuito y de código abierto bajo GPL-3.0 para Windows y macOS, sin cuenta ni anuncios.",
      ],
      faq: [
        {
          q: "¿CoPanda sube mis capturas a internet para leer el texto?",
          a: "No. El OCR se ejecuta localmente en tu equipo, así que ninguna imagen sale de tu disco.",
        },
        {
          q: "¿Puedo buscar palabras que solo aparecían dentro de una imagen?",
          a: "Sí. CoPanda indexa el texto reconocido en las capturas copiadas para que el mismo buscador encuentre textos e imágenes.",
        },
      ],
    },
  },
  {
    id: "maccy-ditto-alternative",
    product: "copanda",
    published: "2026-11-26",
    en: {
      slug: "guides/maccy-and-ditto-alternative-windows-mac",
      title: "A Maccy and Ditto alternative for both Windows and macOS",
      description:
        "Ditto is Windows-only and Maccy is macOS-only. What to consider if you work across both systems and want one open source clipboard manager.",
      lede: "If you use Ditto on Windows or Maccy on macOS, you already know how good a lightweight open source clipboard manager feels. The friction starts the day you use both systems and have to learn two shortcuts, two search habits and two backup formats.",
      nativeTitle: "Why people start with Ditto or Maccy",
      nativeSteps: [
        {
          title: "Ditto on Windows",
          body: "Open source, fast and battle-tested on Windows, with network sync and deep settings — but Windows-only and dated visually.",
        },
        {
          title: "Maccy on macOS",
          body: "Open source, minimal and native to macOS, loved for its speed and built-in image text search — but unavailable on Windows and without JSON or color paste transforms.",
        },
      ],
      gapTitle: "What you still miss across two machines",
      gap: [
        "Different apps, different shortcuts and different export formats between your Windows PC and your Mac.",
        "In Ditto, excluding password managers often means maintaining manual executable exclusion lists rather than relying purely on system secret flags.",
        "Neither combines local screenshot OCR, type filters, portable backups and Paste as… transforms (JSON formatting, HEX/RGB/HSL color conversion) across both Windows and macOS.",
      ],
      toolTitle: "One open source clipboard manager for both",
      tool: [
        "CoPanda runs natively on both Windows and macOS under GPL-3.0 with the same search, filters and portable backup file.",
        "It automatically ignores secrets marked by 1Password, Bitwarden and other desktop password managers.",
        "Includes offline OCR for screenshots and Paste as… transforms for developers and designers.",
        "Free, open source, local-first, with no account and no ads.",
      ],
      faq: [
        {
          q: "Is there a Maccy equivalent for Windows?",
          a: "Maccy itself is macOS-only. CoPanda brings a fast, open source, local-first clipboard history with offline image OCR and Paste as… transforms to both Windows and macOS.",
        },
        {
          q: "Does CoPanda replace Ditto if I need LAN clipboard sync?",
          a: "If you rely on Ditto's built-in peer-to-peer LAN sync between Windows PCs, Ditto is stronger there. CoPanda stays strictly local on each machine with manual backup export/import.",
        },
      ],
    },
    es: {
      slug: "guias/alternativa-a-maccy-en-windows-y-ditto-en-mac",
      title: "Alternativa a Maccy en Windows y a Ditto en Mac",
      description:
        "Ditto solo existe en Windows y Maccy solo en macOS. Qué conviene revisar si trabajas en ambos sistemas y buscas un solo gestor de portapapeles libre.",
      lede: "Si usas Ditto en Windows o Maccy en macOS, ya sabes lo cómodo que es un gestor de portapapeles libre y ligero. La fricción aparece cuando trabajas en ambos sistemas y te toca mantener dos atajos, dos formas de buscar y dos formatos distintos.",
      nativeTitle: "Por qué tanta gente empieza con Ditto o Maccy",
      nativeSteps: [
        {
          title: "Ditto en Windows",
          body: "De código abierto, rápido y muy probado en Windows, con sincronización por red local y muchos ajustes, pero exclusivo de Windows.",
        },
        {
          title: "Maccy en macOS",
          body: "De código abierto, minimalista y muy veloz en Mac (donde ya busca texto en imágenes), pero no existe en Windows ni ofrece transformaciones de pegado como JSON o colores.",
        },
      ],
      gapTitle: "Qué sigue faltando entre Windows y Mac",
      gap: [
        "Dos programas distintos, dos memorias musculares y copias de seguridad incompatibles entre tu PC y tu Mac.",
        "En Ditto, excluir gestores de contraseñas suele requerir listas manuales de ejecutables en vez de apoyarse solo en las marcas de secreto del sistema.",
        "Ninguno reúne en ambas plataformas OCR local sobre capturas, filtros por tipo, copias portables y Pegar como… (formatear JSON, convertir colores HEX/RGB/HSL).",
      ],
      toolTitle: "Un solo gestor libre para los dos sistemas",
      tool: [
        "CoPanda corre en Windows y macOS bajo licencia GPL-3.0 con la misma búsqueda, los mismos filtros y copias de seguridad portables.",
        "Ignora automáticamente lo que 1Password, Bitwarden y otros gestores de escritorio marcan como secreto.",
        "Incluye OCR offline sobre capturas y Pegar como… para desarrollo y diseño.",
        "Gratis, de código abierto, 100 % local, sin cuenta ni anuncios.",
      ],
      faq: [
        {
          q: "¿Existe un equivalente a Maccy para Windows?",
          a: "Maccy es exclusivo de macOS. CoPanda ofrece un historial rápido, libre y local tanto en Windows como en macOS, sumando OCR offline y transformaciones al pegar.",
        },
        {
          q: "¿CoPanda reemplaza a Ditto si necesito sincronizar por red local?",
          a: "Si dependes de la sincronización LAN directa entre equipos Windows de Ditto, Ditto sigue siendo más fuerte en eso. CoPanda se mantiene estrictamente local con exportación e importación manual.",
        },
      ],
    },
  },
];
