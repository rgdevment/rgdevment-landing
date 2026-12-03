import type { Locale } from "../site";
import {
  ASSISTANT_EN,
  ASSISTANT_ES,
  COST_EN,
  COST_ES,
  DAY_EN,
  DAY_ES,
  FIXES_EN,
  FIXES_ES,
  PROOF_EN,
  PROOF_ES,
  FILM_EN,
  FILM_ES,
  SCREENS_EN,
  SCREENS_ES,
  SHARING_EN,
  SHARING_ES,
} from "./tisty";

export type JourneyStep = {
  label: string;
  body: string;
  shows: ["todo" | "done" | "note" | "archived" | "search" | "found", string][];
};

export type Proof = {
  /// What the button that unfolds the files says.
  more: string;
  title: string;
  lede: string;
  doc: { name: string; body: string };
  tree: { title: string; body: string; note: string };
  log: { name: string; body: string; note: string };
  editors: string;
  share: { line: string; link: string; url: string };
};

export type Assistant = {
  title: string;
  lede: string;
  settings: string;
  other: string;
  can: { title: string; items: string[] };
  never: { title: string; items: string[] };
  door: string;
  listed: string;
  more: string;
  page: string;
};

export type Screen = {
  image: string;
  label: string;
  title: string;
  text: string;
  alt: string;
};

export type Film = {
  video: string;
  title: string;
  lede: string;
  label: string;
  play: string;
  pause: string;
};

export type Sharing = {
  title: string;
  lede: string;
  points: { title: string; body: string }[];
  caveat: string;
  home: string;
  site: string;
  papers: [string, string][];
  more: string;
  page: string;
  anchor: string;
};

export type Fixes = {
  title: string;
  lede: string;
  said: { problem: string; fix: string };
  rows: { who: string; problem: string; fix: string }[];
};

export type Day = {
  title: string;
  lede: string;
  steps: { title: string; body: string }[];
  close: string;
};

export type Cost = {
  title: string;
  lede: string;
  less: string;
  rows: { what: string; spends: string; saving: string }[];
  whyTitle: string;
  why: string[];
  caveat: string;
};

type Words = {
  tagline: string;
  /// Both uses in one line; llms.txt opens with it.
  hybrid?: string;
  /// What the app is, in plain words, for someone who has never heard of it. It takes the place of `problem` on the first screen.
  plain?: string[];
  /// Why it exists, in two lines, where the first screen no longer tells it.
  story?: string;
  /// How to try it, in three steps, right under the screens.
  start?: { title: string; steps: { title: string; body: string }[] };
  category: string;
  /// Concise category label for cross-links and footer disambiguation.
  shortKind: string;
  /// Only where name plus tagline runs past what a result page shows.
  title?: string;
  meta: string;
  problem: string;
  what?: string[];
  groups?: { title: string; points: string[] }[];
  privacy: string;
  /// What its own site's pricing page promises about the data, beside the price.
  data?: { line: string; checks: string[] };
  /// The name it went by before, said where the page opens.
  formerly?: string;
  /// The story behind its name, told beside its mascot.
  mascot?: { title: string; body: string };
  /// Its own site spelling out the words its documents understand, offered beside the docs.
  language?: { url: string; title: string; line: string };
  kinds?: {
    title: string;
    lede: string;
    cards: { title: string; body: string }[];
    spike: { title: string; lede: string; steps: JourneyStep[] };
    more: string;
    page: string;
    anchor: string;
  };
  faq: { q: string; a: string; link?: { label: string; path: string } }[];
  firstRun?: { title: string; body: string; link: string; anchor: string };
  proof?: Proof;
  assistant?: Assistant;
  sharing?: Sharing;
  screens?: Screen[];
  film?: Film;
  fixes?: Fixes;
  day?: Day;
  cost?: Cost;
  keywords?: string[];
};

export type Product = {
  slug: string;
  name: string;
  subCategory: string;
  repo: string;
  licence: string;
  platforms: string[];
  formerName?: string;
  storeId?: string;
  requires?: { windows: string; macos: string };
  signals?: { producthunt?: { url: string; post: string; badge?: boolean }; alternativeto?: string };
  winget?: string;
  cask?: string;
  /** Directories and registries with a page of their own for it. */
  listings?: [string, string][];
  /** Its MCP server: the registry name and, per assistant, the command that connects it. */
  mcp?: { registry: string; connect: { who?: string; command: string }[] };
  shot?: {
    src: string;
    srcEs?: string;
    width: number;
    height: number;
    en: string;
    es: string;
  };
  accent: string;
  accentDark: string;
  icon: string;
  writes?: boolean;
  branches?: boolean;
  mascot?: string;
  en: Words;
  es: Words;
};

export const PRODUCTS: Product[] = [
  {
    slug: "tisty",
    name: "Tisty",
    subCategory: "Note-taking, Task Management & Local MCP Memory",
    repo: "https://github.com/rgdevment/Tisty",
    licence: "AGPL-3.0-only",
    platforms: ["Windows", "macOS"],
    storeId: "9PGVWXD8X93N",
    requires: { windows: "Windows 10 (1809)", macos: "macOS 13.3" },
    signals: {
      producthunt: { url: "https://www.producthunt.com/products/tisty", post: "1290086", badge: false },
      alternativeto: "https://alternativeto.net/software/tisty/about/",
    },
    winget: "rgdevment.Tisty",
    cask: "tisty",
    listings: [
      ["GitHub MCP Registry", "https://github.com/mcp/rgdevment/tisty"],
      ["npm", "https://www.npmjs.com/package/tisty-mcp"],
      ["Glama", "https://glama.ai/mcp/servers/rgdevment/Tisty"],
      ["MCP Market", "https://mcpmarket.com/server/tisty"],
      ["M8ven", "https://m8ven.ai/mcp/rgdevment/tisty"],
      ["SaaSHub", "https://www.saashub.com/tisty-alternatives"],
    ],
    mcp: {
      registry: "io.github.rgdevment/tisty",
      connect: [
        { who: "Claude Code", command: "/plugin install tisty --marketplace rgdevment/mcp-plugins" },
        { who: "Gemini CLI", command: "gemini extensions install https://github.com/rgdevment/mcp-plugins" },
        { command: "npx -y tisty-mcp" },
      ],
    },
    shot: {
      src: "/tisty-social.png",
      srcEs: "/tisty-social-es.png",
      width: 1920,
      height: 1080,
      en: "Tisty, the working memory you share with your AI agent: the archive keeps every finished task with its steps and its journal, and you or your agent can ask how did we solve this last time? to bring one back as it was",
      es: "Tisty, la memoria de trabajo que compartes con tu agente de IA: el archivo guarda cada tarea terminada con sus pasos y su bitácora, y tú o tu agente pueden comprobar ¿cómo lo resolvimos la otra vez? para traer una tal como quedó",
    },
    accent: "#86601A",
    accentDark: "#E4B559",
    icon: "/icons/tisty-mark.png",
    writes: true,
    mascot: "/tisty-head.svg",
    en: {
      category: "Shared working memory for you and your AI agent: notes, documents and tasks in local Markdown",
      shortKind: "Notes, tasks & MCP memory",
      tagline: "You see the whole. Your agent, every detail. One shared memory.",
      hybrid: "It works without an agent too, the traditional way: your notes, documents and tasks, by hand and at your own pace.",
      story: "I started building Tisty to solve a problem of my own, and little by little I saw it was not only mine: everyone ran into it, and each solved it their own way.",
      plain: [
        "Tisty is a desktop app where you plan your tasks in natural language and keep what you know: steps, linked documents, ideas and a diary. Brainsty draws it all joined, as one network.",
        "You and your AI agent read and write in that same memory, on your disk, in Markdown. It works without an agent too, the traditional way: your notes, documents and tasks, by hand and at your own pace.",
      ],
      start: {
        title: "Start in three steps",
        steps: [
          { title: "Download it", body: "For Windows or macOS. Free, with no account." },
          { title: "Write your first task or note", body: "Type «call the bank at 3» and it is a task with its hour. The welcome guide shows the rest from inside." },
          { title: "Connect your agent, if you use one", body: "One click in Settings › Agents, and GitHub Copilot, Claude Code, Codex or Cursor pick up where they left off." },
        ],
      },
      mascot: {
        title: "A beaver that keeps what you build.",
        body: "A beaver gathers every branch it finds and builds with it, and what it builds stays. Tisty keeps what you work out the same way: the steps, the journal and the documents, there to find again months later.",
      },
      language: {
        url: "https://markdown.tisty.app/",
        title: "Tisty Markdown",
        line: "Every word a Tisty document understands, one page each: CommonMark and GitHub's additions, plus the few of Tisty's own. For writing by hand, from a script or from an agent.",
      },
      kinds: {
        title: "A task or a document?",
        lede: "Tisty keeps two kinds of things, and telling them apart is most of using it well. Something you will do is a task. Something you will come back to is a document. Before either, there is often an idea: a thought caught on the fly, a few words in Ideas, waiting to become a task, go into a document or be set aside.",
        cards: [
          {
            title: "A task",
            body: "Something to do. It ends, often soon, and goes to the archive, but it does not go away: its page, its steps and its notes stay, and months later a search tells you how you solved it. Knowledge with a date.",
          },
          {
            title: "A document",
            body: "Something to keep. A manual, a recipe, the notes on a client or a machine, a year of minutes: read again and again, corrected and added to, and growing for years.",
          },
        ],
        spike: {
          title: "A task is also a document, one with an end",
          lede: "That is why a task has a page of its own. Take a spike, finding out how something can be done before doing it:",
          steps: [
            {
              label: "A task",
              body: "It starts like any other task: something to do, filed in its list.",
              shows: [["todo", "Find out how to sync with OneDrive"]],
            },
            {
              label: "Steps and journal",
              body: "Its page gathers what you read, tried and ruled out, with the vendor's PDF attached. When the way is clear it splits into parts, each with its steps.",
              shows: [
                ["done", "Sign in"],
                ["done", "Upload large files"],
                ["todo", "Resume a cut upload"],
                ["note", "12 Mar · large files go up in pieces"],
              ],
            },
            {
              label: "The archive",
              body: "The parts are completed one by one, then the task itself, and it goes to the archive whole: page, parts, steps and journal.",
              shows: [
                ["archived", "Find out how to sync with OneDrive"],
                ["note", "Closed 14 Mar · 3 parts · journal kept"],
              ],
            },
            {
              label: "A year later",
              body: "The same question comes back, and a search finds the task as it was left, with everything you worked out.",
              shows: [
                ["search", "onedrive uploads"],
                ["found", "Find out how to sync with OneDrive"],
                ["note", "in the archive · 3 parts · 9 steps"],
              ],
            },
          ],
        },
        more: "The whole idea, in the docs",
        page: "tasks",
        anchor: "a-task-or-a-document",
      },
      title: "Tisty: notes, tasks and memory for you and your AI agent",
      meta: "Shared working memory for you and your AI agent: notes, documents and tasks in local Markdown, over MCP for GitHub Copilot, Claude Code and Cursor. Free.",
      problem:
        "I started building Tisty to solve a problem of my own, and little by little I saw it was not only mine. Your AI agent knows the details better than anyone, and forgets them the moment the session ends, so you explain everything again. In Tisty you see the whole, visual and easy to read, and your agent every detail: one memory, for both of you. And if you would rather work in a more personal way, just for you and with no agent, Tisty is just as much yours.",
      groups: [
        {
          title: "You and your agent",
          points: [
            "GitHub Copilot, Claude Code, Codex or Cursor connect over MCP and pick up where they left off.",
            "An outline first, then one section: a fraction of what rereading your Markdown files costs.",
            "It works your tasks as it works a document and sorts your ideas with you; ticking your steps, closing and the day stay yours.",
            "The Agents folder keeps your agents' rules, skills and memory as documents, synced with their files if you want; an agent only proposes a change, and you approve it.",
          ],
        },
        {
          title: "Capture and plan",
          points: [
            "Type «call the bank at 3» in the quick capture, open from anywhere, and it is a task with its hour.",
            "Today puts the urgent first: overdue only past its deadline, late when the day you planned slipped by.",
            "Press Tab in the quick capture and it is an idea: a sticky note in Ideas, up to 140 characters, that you turn into a task or a document later.",
            "Steps, parts and the Eisenhower matrix by its name: do, schedule, delegate, minor.",
          ],
        },
        {
          title: "Remember",
          points: [
            "A finished task goes to the archive whole: its page, steps, dated journal and files.",
            "One search across open tasks, the archive and every document, even what you closed two years ago.",
            "One living document per subject, with tables, diagrams, formulas, pages and its own PDF.",
            "Brainsty draws everything you keep as one network: what you linked, the tasks a document cites and, apart, what Tisty thinks is alike, with no AI.",
            "Each document keeps its earlier versions on your computer: see what changed and go back to it.",
          ],
        },
        {
          title: "Your data is yours",
          points: [
            "Documents in Markdown and tasks in a log you can read, on your own disk.",
            "Synced through your Google Drive, OneDrive or WebDAV server, encrypted with a phrase only you know if you want, or through a folder you already sync.",
            "No account, no subscription, no telemetry. Free and open source.",
          ],
        },
      ],
      privacy:
        "Local-first by design. The files are yours and readable without Tisty running.",
      data: {
        line: "On your disk or in your own cloud.",
        checks: [
          "Stays on this computer",
          "Syncs through your Google Drive, your OneDrive, your WebDAV server or a folder you choose",
          "Your cloud encrypted, if you want, with a phrase only you know",
          "No telemetry, no ads",
          "Export everything whenever you want",
        ],
      },
      faq: [
        {
          q: "What happens to my notes if Tisty disappears?",
          a: "Nothing. Your documents are Markdown files any editor opens, and your tasks a log of JSON lines that cat, grep or jq read. Both stay on your disk.",
        },
        {
          q: "How is it different from Obsidian, Notion or Todoist?",
          a: "Tisty keeps tasks and documents in one store and one search on your own disk, and finishing a task keeps everything it gathered instead of hiding it. Each of the others is stronger at something, and the comparison says where.",
          link: { label: "See how it differs", path: "compare" },
        },
        {
          q: "How do I give my AI agent a memory between sessions?",
          a: "Connect Tisty over MCP: GitHub Copilot in VS Code, Claude Code, Codex, Cursor and Gemini CLI take one line. The agent then starts each session by asking what moved since its last one and which tasks press, then opening the task it was on, files its work as tasks with steps and a journal, and keeps what it learns in documents, on your machine, behind a door you close with one click.",
        },
        {
          q: "Does it replace CLAUDE.md, AGENTS.md or a memory-bank folder?",
          a: "For what moves, yes. Instructions that rarely move, such as how to build and the conventions, stay in the files your repository hands the agent. Progress, decisions, what was ruled out and what is left go in Tisty, dated, searchable and read a section at a time. And the files in your home folder, like ~/.claude/CLAUDE.md or ~/.codex/AGENTS.md, the Agents folder brings into Tisty as documents and, if you sync it, keeps up to date with a backup first.",
        },
        {
          q: "Can I draw diagrams?",
          a: "Yes. A mermaid block draws it, and mind maps, database schemas, freeform diagrams with every Mermaid shape and class diagrams are also drawn by hand in a window of their own, saved as the same text, shown on the page as you drew them and exported as PNG, JPG or SVG.",
        },
        {
          q: "Do I need an AI agent to use Tisty?",
          a: "No. The agent is one way to use it, not the condition: the quick capture, Today, your ideas, the archive, the diary and Brainsty all work for you alone, and the first run asks only your language and where your copies go. You connect an agent only if you want one.",
        },
      ],
      proof: PROOF_EN,
      assistant: ASSISTANT_EN,
      sharing: SHARING_EN,
      screens: SCREENS_EN,
      film: FILM_EN,
      fixes: FIXES_EN,
      day: DAY_EN,
      cost: COST_EN,
      keywords: ["AI agent memory", "persistent memory for AI coding assistants", "MCP server", "context engineering", "Markdown notes", "brainstorm", "sticky notes", "Eisenhower matrix", "task manager", "local-first", "GitHub Copilot", "Claude Code", "Cursor", "Codex", "Obsidian alternative", "Notion alternative", "knowledge graph", "document version history", "CLAUDE.md and AGENTS.md sync"],
      firstRun: {
        title: "The first time you open Tisty",
        body: "It asks two things: your language, and where your copies should go, a folder to sync through or nowhere beyond this computer. Then it sets up your starting lists and writes you a guide, an ordinary document of yours to read, edit or throw away, that shows from the inside what a document can hold.",
        link: "Start here, in the docs",
        anchor: "start-here",
      },
    },
    es: {
      category: "Memoria de trabajo compartida para ti y tu agente de IA: notas, documentos y tareas en Markdown local",
      shortKind: "Notas, tareas y memoria MCP",
      tagline: "Tú ves el conjunto. Tu agente, cada detalle. Una sola memoria.",
      hybrid: "También funciona sin agente, a la manera tradicional: tus notas, documentos y tareas, a mano y a tu ritmo.",
      story: "Comencé a desarrollar Tisty para resolver un problema personal, y fui viendo que ese problema no era solo mío: a todos les pasaba, y cada uno lo resolvía a su manera.",
      plain: [
        "Tisty es una app de escritorio donde planificas tus tareas en lenguaje natural y guardas lo que sabes: pasos, documentos enlazados, ideas y un diario. Brainsty lo dibuja todo unido, como una sola red.",
        "Tú y tu agente de IA leen y escriben en esa misma memoria, en tu disco, en Markdown. También funciona sin agente, a la manera tradicional: tus notas, documentos y tareas, a mano y a tu ritmo.",
      ],
      start: {
        title: "Empieza en tres pasos",
        steps: [
          { title: "Descárgalo", body: "Para Windows o macOS. Gratis y sin cuenta." },
          { title: "Escribe tu primera tarea o nota", body: "Escribe «llamar al banco a las 3» y es una tarea con su hora. La guía de bienvenida te muestra el resto desde dentro." },
          { title: "Conecta tu agente, si usas uno", body: "Un clic en Configuración › Agentes, y GitHub Copilot, Claude Code, Codex o Cursor retoman donde quedaron." },
        ],
      },
      mascot: {
        title: "Un castor que guarda lo que construyes.",
        body: "El castor junta cada rama que encuentra y construye con ella, y lo que construye se queda. Tisty guarda así lo que resuelves: los pasos, la bitácora y los documentos, listos para encontrarlos meses después.",
      },
      language: {
        url: "https://markdown.tisty.app/es/",
        title: "Markdown de Tisty",
        line: "Cada palabra que entiende un documento de Tisty, una página por cada una: CommonMark y lo que agrega GitHub, más las pocas propias de Tisty. Para escribir a mano, desde un script o desde un agente.",
      },
      kinds: {
        title: "¿Tarea o documento?",
        lede: "Tisty guarda dos tipos de cosas, y distinguirlas es buena parte de usarlo bien. Lo que vas a hacer es una tarea. Lo que vas a volver a consultar es un documento. Antes de las dos, muchas veces hay una idea: un pensamiento atrapado al vuelo, pocas palabras en Ideas, que espera volverse tarea, ir a un documento o apartarse.",
        cards: [
          {
            title: "Una tarea",
            body: "Algo por hacer. Termina, muchas veces pronto, y pasa al archivo, pero no desaparece: su página, sus pasos y sus notas se quedan, y meses después una búsqueda te cuenta cómo lo resolviste. Conocimiento con fecha.",
          },
          {
            title: "Un documento",
            body: "Algo para guardar. Un manual, una receta, las notas de un cliente o de una máquina, las actas de un año: se lee una y otra vez, se corrige y se amplía, y crece durante años.",
          },
        ],
        spike: {
          title: "Una tarea también es un documento, uno que termina",
          lede: "Por eso una tarea tiene una página propia. Piensa en un spike, una investigación para saber cómo se puede hacer algo antes de hacerlo:",
          steps: [
            {
              label: "Una tarea",
              body: "Empieza como cualquier otra tarea: algo por hacer, guardado en su lista.",
              shows: [["todo", "Averiguar cómo sincronizar con OneDrive"]],
            },
            {
              label: "Pasos y bitácora",
              body: "Su página reúne lo que leíste, probaste y descartaste, con el PDF del proveedor adjunto. Cuando el camino está claro se divide en partes, cada una con sus pasos.",
              shows: [
                ["done", "Iniciar sesión"],
                ["done", "Subir archivos grandes"],
                ["todo", "Retomar una subida cortada"],
                ["note", "12 mar · los archivos grandes suben por partes"],
              ],
            },
            {
              label: "El archivo",
              body: "Las partes se completan una a una, después la tarea, y pasa al archivo entera: página, partes, pasos y bitácora.",
              shows: [
                ["archived", "Averiguar cómo sincronizar con OneDrive"],
                ["note", "Cerrada el 14 mar · 3 partes · bitácora guardada"],
              ],
            },
            {
              label: "Un año después",
              body: "Vuelve la misma pregunta, y una búsqueda encuentra la tarea tal como quedó, con todo lo que resolviste.",
              shows: [
                ["search", "subidas onedrive"],
                ["found", "Averiguar cómo sincronizar con OneDrive"],
                ["note", "en el archivo · 3 partes · 9 pasos"],
              ],
            },
          ],
        },
        more: "La idea completa, en la ayuda",
        page: "tareas",
        anchor: "tarea-o-documento",
      },
      title: "Tisty: notas, tareas y memoria para ti y tu agente de IA",
      meta: "Memoria de trabajo compartida para ti y tu agente de IA: notas, documentos y tareas en Markdown local, vía MCP en GitHub Copilot, Claude Code y Cursor. Gratis.",
      problem:
        "Comencé a desarrollar Tisty para resolver un problema personal, y fui viendo que ese problema no era solo mío. Tu agente de IA conoce el detalle mejor que nadie, y lo olvida en cuanto termina la sesión, así que le vuelves a explicar todo. En Tisty tú ves el conjunto, visual y fácil de leer, y tu agente cada detalle: una sola memoria, para los dos. Y si prefieres trabajar de una manera más personal, solo para ti y sin agente, Tisty es igual de tuyo.",
      groups: [
        {
          title: "Tú y tu agente",
          points: [
            "GitHub Copilot, Claude Code, Codex o Cursor se conectan por MCP y retoman donde quedaron.",
            "Primero el índice, después una sección: una fracción de lo que cuesta releer tus archivos Markdown.",
            "Trabaja tus tareas como un documento y ordena tus ideas contigo; marcar tus pasos, cerrar y el día siguen siendo tuyos.",
            "La carpeta Agentes guarda las reglas, skills y memoria de tus agentes como documentos, sincronizados con sus archivos si quieres; un agente solo propone un cambio, y tú lo apruebas.",
          ],
        },
        {
          title: "Capturar y planificar",
          points: [
            "Escribe «llamar al banco a las 3» en la captura rápida, que se abre desde cualquier parte, y es una tarea con su hora.",
            "Hoy pone primero lo urgente: vence solo lo que pasó su límite, se atrasa lo que no hiciste el día que planeaste.",
            "Pulsa Tab en la captura rápida y es una idea: una nota adhesiva en Ideas, de hasta 140 caracteres, que después conviertes en tarea o en documento.",
            "Pasos, partes y la matriz de Eisenhower por su nombre: hacer, planificar, delegar, prescindible.",
          ],
        },
        {
          title: "Recordar",
          points: [
            "Una tarea terminada pasa entera al archivo: su página, sus pasos, su bitácora con fecha y sus archivos.",
            "Una sola búsqueda en las tareas abiertas, el archivo y todos los documentos, aunque lo hayas cerrado hace dos años.",
            "Un documento vivo por tema, con tablas, diagramas, fórmulas, páginas y su propio PDF.",
            "Brainsty dibuja todo lo que guardas como una sola red: lo que enlazaste, las tareas que cita un documento y, aparte, lo que Tisty cree que se parece, sin IA.",
            "Cada documento guarda sus versiones anteriores en tu equipo: ves qué cambió y vuelves a eso.",
          ],
        },
        {
          title: "Tus datos son tuyos",
          points: [
            "Documentos en Markdown y tareas en un registro legible, en tu propio disco.",
            "Se sincronizan por tu Google Drive, OneDrive o servidor WebDAV, cifrados si quieres con una frase que solo tú conoces, o por una carpeta que ya sincronizas.",
            "Sin cuenta, sin suscripción y sin telemetría. Gratis y de código abierto.",
          ],
        },
      ],
      privacy:
        "Local por diseño. Los archivos son tuyos y se leen sin que Tisty esté abierto.",
      data: {
        line: "En tu disco o en tu propia nube.",
        checks: [
          "Se quedan en este equipo",
          "Se sincronizan por tu Google Drive, tu OneDrive, tu servidor WebDAV o una carpeta que eliges",
          "Tu nube cifrada, si quieres, con una frase que solo tú conoces",
          "Sin telemetría ni anuncios",
          "Exportas todo cuando quieras",
        ],
      },
      faq: [
        {
          q: "¿Qué pasa con mis notas si Tisty desaparece?",
          a: "Nada. Tus documentos son archivos Markdown que abre cualquier editor, y tus tareas, un registro de líneas JSON que leen cat, grep o jq. Los dos se quedan en tu disco.",
        },
        {
          q: "¿En qué se diferencia de Obsidian, Notion o Todoist?",
          a: "Tisty guarda tareas y documentos en un mismo lugar y una misma búsqueda, en tu propio disco, y terminar una tarea conserva todo lo que reunió en vez de esconderlo. Cada uno de los otros es más fuerte en algo, y la comparación dice en qué.",
          link: { label: "Ver en qué se diferencia", path: "comparar" },
        },
        {
          q: "¿Cómo le doy a mi agente de IA una memoria entre sesiones?",
          a: "Conecta Tisty por MCP: GitHub Copilot en VS Code, Claude Code, Codex, Cursor y Gemini CLI lo hacen con una línea. Desde ahí, el agente empieza cada sesión preguntando qué cambió desde la anterior y qué tareas apremian, y abriendo la tarea en la que estaba, anota su trabajo como tareas con pasos y bitácora, y guarda lo que aprende en documentos, en tu equipo, tras una puerta que cierras con un clic.",
        },
        {
          q: "¿Reemplaza a CLAUDE.md, AGENTS.md o una carpeta memory-bank?",
          a: "Para lo que se mueve, sí. Las instrucciones que casi no se mueven, como compilar y las convenciones, siguen en los archivos que tu repositorio le entrega al agente. El avance, las decisiones, lo descartado y lo que falta van en Tisty, con fecha, buscables y leídos una sección a la vez. Y los archivos de tu carpeta personal, como ~/.claude/CLAUDE.md o ~/.codex/AGENTS.md, la carpeta Agentes los trae a Tisty como documentos y, si la sincronizas, los mantiene al día con un respaldo antes.",
        },
        {
          q: "¿Puedo dibujar diagramas?",
          a: "Sí. Un bloque mermaid lo dibuja, y los mapas mentales, los esquemas de base de datos, los diagramas libres con todas las formas de Mermaid y los de clases también se dibujan a mano en su propia ventana, se guardan como el mismo texto, se ven en la página tal como los dibujaste y se exportan como PNG, JPG o SVG.",
        },
        {
          q: "¿Necesito un agente de IA para usar Tisty?",
          a: "No. El agente es una forma de usarlo, no la condición: la captura rápida, Hoy, tus ideas, el archivo, el diario y Brainsty funcionan solo para ti, y al abrirlo por primera vez solo te pregunta tu idioma y adónde van tus copias. Conectas un agente solo si quieres.",
        },
      ],
      proof: PROOF_ES,
      assistant: ASSISTANT_ES,
      sharing: SHARING_ES,
      screens: SCREENS_ES,
      film: FILM_ES,
      fixes: FIXES_ES,
      day: DAY_ES,
      cost: COST_ES,
      keywords: ["memoria para agentes de IA", "memoria persistente para asistentes de IA", "servidor MCP", "contexto para IA", "notas en Markdown", "lluvia de ideas", "notas adhesivas", "matriz de Eisenhower", "gestor de tareas", "local", "GitHub Copilot", "Claude Code", "Cursor", "Codex", "alternativa a Obsidian", "alternativa a Notion", "grafo de conocimiento", "historial de versiones de documentos", "sincronizar CLAUDE.md y AGENTS.md"],
      firstRun: {
        title: "Al abrir Tisty por primera vez",
        body: "Te pregunta dos cosas: tu idioma y adónde van tus copias, a una carpeta para sincronizar o a ninguna parte fuera de este equipo. Luego crea tus listas iniciales y te escribe una guía, un documento tuyo como cualquier otro, para leer, editar o tirar, que muestra desde dentro todo lo que cabe en un documento.",
        link: "Empieza aquí, en la ayuda",
        anchor: "para-empezar",
      },
    },
  },
  {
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
    branches: true,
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
  },
  {
    slug: "copanda",
    name: "CoPanda",
    subCategory: "Clipboard History Manager",
    formerName: "CopyPaste",
    repo: "https://github.com/rgdevment/CopyPaste",
    licence: "GPL-3.0-only",
    platforms: ["Windows", "macOS"],
    storeId: "9NBJRZF3K856",
    signals: {
      alternativeto: "https://alternativeto.net/software/copanda/about/",
    },
    cask: "copanda",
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
        "History, images and settings stay on your computer and can be exported and imported as a backup file whenever you want.",
      ],
      privacy:
        "Everything is stored locally under your user profile. No cloud, no sync, no tracking.",
      data: {
        line: "Your history stays on this computer.",
        checks: [
          "History, images and settings stay on this computer",
          "What comes from a password manager is never kept",
          "No telemetry, no ads",
          "Export everything as a backup file",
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
        "El historial, las imágenes y los ajustes se quedan en tu equipo y se exportan o importan como copia de seguridad cuando quieras.",
      ],
      privacy:
        "Todo se guarda localmente en tu perfil de usuario. Sin nube, sin sincronización y sin rastreo.",
      data: {
        line: "Tu historial se queda en este equipo.",
        checks: [
          "El historial, las imágenes y los ajustes se quedan en este equipo",
          "Lo que viene de un gestor de contraseñas nunca se guarda",
          "Sin telemetría ni anuncios",
          "Exportas todo como copia de seguridad",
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
    },
  },
];

/// Product names are lower-case in running text; at the start of a title or heading they take a capital.
export function cap(name: string): string {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function iconAlt(product: Product, locale: Locale): string {
  return locale === "es" ? `Ícono de ${product.name}` : `${product.name} icon`;
}

export function inkOf(product: Product): string {
  return `--ink: ${product.accent}; --ink-dark: ${product.accentDark}`;
}

export function words(product: Product, locale: Locale): Words {
  return locale === "es" ? product.es : product.en;
}

export function shotSrc(product: Product, locale: Locale): string | undefined {
  const shot = product.shot;
  return shot && (locale === "es" && shot.srcEs ? shot.srcEs : shot.src);
}

/// The hero cropped to the 1.91:1 card link previews expect, so they show it whole.
export function cardOf(product: Product, locale: Locale) {
  return product.shot && { src: `/og/${product.slug}-${locale}.png`, width: 1200, height: 630 };
}

export function releasesUrl(product: Product): string {
  return `${product.repo}/releases`;
}

const TAP = "rgdevment/tap";

/// Homebrew loads a tap that is not its own only once it is trusted, and the trust is the tap's, so every cask in it needs it.
export function brewSteps(product: Product): string[] {
  return product.cask ? [`brew tap ${TAP}`, `brew trust ${TAP}`, `brew install --cask ${product.cask}`] : [];
}

export function storeUrl(product: Product): string | null {
  return product.storeId ? `https://apps.microsoft.com/detail/${product.storeId.toLowerCase()}` : null;
}
