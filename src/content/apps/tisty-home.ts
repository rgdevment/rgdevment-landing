import type { Named } from "../../components/tisty/brainsty";

export type Split = { lead: string; lift: string };

// What the Brainsty animation shows: the count and the search of its header, its legend, the task it picks with its
// card, and the titles of what joins it. Labels are keyed by the node they name (see src/components/tisty/brainsty.ts).
export type BrainstyStage = {
  count: string;
  search: string;
  keys: [string, string, string, string];
  task: {
    title: string;
    meta: string;
    rows: [string, string][];
    tagsTitle: string;
    tags: string[];
    alikeTitle: string;
    share: string;
    and: string;
    alike: [string, string[]][];
  };
  labels: Record<Named, string>;
};

export type TistyHome = {
  heroScreen: string;
  kicker: string;
  tagline: Split;
  sub: string;
  notes: string;
  ways: string;
  docs: string;
  getWin: string;
  getMac: string;
  repo: string;
  free: string;
  noAccount: string;
  noTelemetry: string;
  capture: { label: string; typed: string; task: string; when: string };
  agent: { label: string; task: string; lines: string[] };
  connects: { lead: string; tail: string; agents: string[] };
  film: { eyebrow: string; title: Split; lede: string; facts: string[]; stage: BrainstyStage };
  paths: {
    eyebrow: string;
    title: Split;
    personal: { title: string; body: string; go: string };
    agents: { title: string; body: string; go: string };
  };
  does: {
    eyebrow: string;
    title: Split;
    lede: string;
    capture: { title: string; body: string; hint: string };
    today: { title: string; body: string; rows: [string, string, "over" | "late" | "today"][] };
    priorities: { title: string; body: string; cells: [string, string][] };
    archive: { title: string; body: string; query: string; found: string; why: string };
    documents: { title: string; body: string; name: string; versions: string; parts: [string, string][] };
    yours: { title: string; body: string; go: string };
  };
  screens: { eyebrow: string; title: string };
  band: {
    eyebrow: string;
    title: Split;
    lede: string;
    shownSteps: number[];
    rest: string;
    measured: string;
    why: string;
    lists: string;
  };
  fixes: { title: Split; lede: string };
  essence: { by: string; mascot: string };
  data: { eyebrow: string; title: Split; folio: string };
  manual: { title: Split; all: string; pages: string };
  start: { title: Split; win: string; mac: string; releases: string; direct: string; copy: string; copied: string };
  closing: { title: Split; line: string };
};

export const HOME_EN: TistyHome = {
  heroScreen: "/tisty-screen-en-08-task",
  kicker: "Notes, tasks and memory for you and your AI agent",
  tagline: { lead: "You see the whole. Your agent, every detail.", lift: "One shared memory." },
  sub: "Plan your tasks in natural language and keep what you know, on your disk and in Markdown. It works without an agent too, at your own pace.",
  notes: "Release notes",
  ways: "every way to install it",
  docs: "Documentation",
  getWin: "Download for Windows",
  getMac: "Download for macOS",
  repo: "Source code on GitHub",
  free: "Free and open source",
  noAccount: "No Tisty account",
  noTelemetry: "No telemetry",
  capture: { label: "Quick capture", typed: "call the bank at 3", task: "Call the bank", when: "today · 3:00 PM" },
  agent: {
    label: "Your agent picks up",
    task: "Move payments to v2",
    lines: ["The webhook fails on old signatures", "Retrying: ruled out"],
  },
  connects: { lead: "Connects over MCP with", tail: "· or with none", agents: ["GitHub Copilot", "Claude Code", "Codex", "Cursor", "Gemini CLI"] },
  film: {
    eyebrow: "Brainsty",
    title: { lead: "Everything you keep,", lift: "joined." },
    lede: "Your documents, tasks and tags as one map that slowly turns. What is alike though nobody tied it shows apart, with no AI.",
    facts: ["Up close, each one shows its title", "A click opens its card with what points at it", "What is alike, apart and with no AI"],
    stage: {
      count: "1,910 nodes · 4,524 connections",
      search: "Search the network",
      keys: ["Document", "Task", "Tag", "Alike"],
      task: {
        title: "CoPanda: panel size, “List” density and high contrast",
        meta: "Task · CopyPaste Project · 4 connections",
        rows: [
          ["State", "Done"],
          ["Steps", "6 of 6 done"],
        ],
        tagsTitle: "Tags",
        tags: ["#agent", "#copypaste", "#interface", "#panel"],
        alikeTitle: "Alike",
        share: "They share",
        and: "and",
        alike: [
          ["CoPanda: test on a real Mac before the release", ["high", "contrast", "grid", "density"]],
          ["LinkUnbound: dependencies, rules and look", ["density", "contrast", "look", "sizes"]],
          ["CoPanda: announce in #193 and #194 and get the release ready", ["contrast", "look", "high"]],
        ],
      },
      labels: {
        copypaste: "#copypaste",
        mac: "CoPanda: test on a real Mac before the release",
        agent: "#agent",
        task: "CoPanda: panel size, “List” density and high contrast",
        panel: "#panel",
        interfaz: "#interface",
        avisar: "CoPanda: announce in #193 and #194 and get the release ready",
        link: "LinkUnbound: dependencies, rules and look",
      },
    },
  },
  paths: {
    eyebrow: "Two ways to use it",
    title: { lead: "For your notes and tasks,", lift: "or with your agent." },
    personal: {
      title: "I want it for my notes and tasks",
      body: "No AI or setup needed: natural-language capture, Today, Ideas, living Markdown documents and a local archive.",
      go: "See personal workflow",
    },
    agents: {
      title: "I work with an AI coding agent",
      body: "Connect Claude Code, GitHub Copilot, Codex or Cursor over local MCP: one shared memory and up to 99% less repeated context.",
      go: "See agent & MCP workflow",
    },
  },
  does: {
    eyebrow: "What Tisty does",
    title: { lead: "Capture it today.", lift: "Find it a year from now." },
    lede: "Something you will do is a task. Something you will come back to is a document. Before either, there is often an idea.",
    capture: {
      title: "Quick capture",
      body: "Open it from anywhere. Type «call the bank at 3» and it is a task with its hour; press Tab and it is an idea.",
      hint: "↵ task · Tab idea",
    },
    today: {
      title: "Today, the urgent first",
      body: "Overdue only past its deadline; late when the day you planned slipped by.",
      rows: [
        ["Renew the insurance", "overdue", "over"],
        ["Send the report", "late", "late"],
        ["Weigh Rina", "today", "today"],
      ],
    },
    priorities: {
      title: "Priorities",
      body: "Steps, parts and the Eisenhower matrix by its name.",
      cells: [
        ["Do", "urgent · important"],
        ["Schedule", "important"],
        ["Delegate", "urgent"],
        ["Minor", "neither"],
      ],
    },
    archive: {
      title: "The archive",
      body: "A finished task goes to the archive whole: its page, steps, dated journal and files.",
      query: "timeouts on save",
      found: "Timeouts on save",
      why: "archived · the cause was a missing index",
    },
    documents: {
      title: "Living documents",
      body: "One per subject, with tables, diagrams, formulas, pages, its own PDF and its earlier versions.",
      name: "Checkout decisions",
      versions: "3 versions",
      parts: [
        ["§ 1 · Payments", "2 KB"],
        ["§ 2 · Shipping", "5 KB"],
        ["§ 3 · Returns", "1 KB"],
      ],
    },
    yours: { title: "Your data is yours.", body: "Documents in Markdown and tasks in a log you can read, on your own disk.", go: "What stays on your disk" },
  },
  screens: { eyebrow: "Inside", title: "See it at work." },
  band: {
    eyebrow: "You and your agent",
    title: { lead: "Your agent picks up", lift: "where it left off." },
    lede: "Tisty has no AI inside: it keeps your memory, and the agent you already use reads and adds to it. On this machine only, with no port, no account and no key.",
    shownSteps: [0, 1, 2, 6],
    rest: "The other steps of a day with your agent",
    measured: "Measured on a 256 KB Markdown work log, against an agent that rereads the whole file every session.",
    why: "Where the saving comes from, and what connecting costs",
    lists: "Everything it can and never does",
  },
  fixes: {
    title: { lead: "What actually happens", lift: "after months of work." },
    lede: "And what happens instead when the memory lives in Tisty.",
  },
  essence: { by: "— Mario (rgdevment)", mascot: "Tisty's mascot: a beaver with a pencil behind its ear" },
  data: {
    eyebrow: "Your data is yours",
    title: { lead: "On your disk", lift: "or in your own cloud." },
    folio: "How Folio keeps what you share",
  },
  manual: { title: { lead: "Everything Tisty does,", lift: "step by step." }, all: "All the docs", pages: "Every page of the docs" },
  start: {
    title: { lead: "Download, write", lift: "and, if you want, connect." },
    win: "Windows",
    mac: "macOS",
    releases: "GitHub Releases",
    direct: "Every installer, direct download",
    copy: "Copy",
    copied: "Copied",
  },
  closing: {
    title: { lead: "You see the whole.", lift: "Your agent, every detail." },
    line: "Free and open source, for Windows and macOS. No account and no telemetry.",
  },
};

export const HOME_ES: TistyHome = {
  heroScreen: "/tisty-screen-es-08-tarea",
  kicker: "Notas, tareas y memoria para ti y tu agente de IA",
  tagline: { lead: "Tú ves el conjunto. Tu agente, cada detalle.", lift: "Una sola memoria." },
  sub: "Planificas tus tareas en lenguaje natural y guardas lo que sabes, en tu disco y en Markdown. También funciona sin agente, a tu ritmo.",
  notes: "Notas de la versión",
  ways: "todas las formas de instalarlo",
  docs: "Ayuda",
  getWin: "Descargar para Windows",
  getMac: "Descargar para macOS",
  repo: "Código fuente en GitHub",
  free: "Gratis y de código abierto",
  noAccount: "Sin cuenta de Tisty",
  noTelemetry: "Sin telemetría",
  capture: { label: "Captura rápida", typed: "llamar al banco a las 3", task: "Llamar al banco", when: "hoy · 15:00" },
  agent: {
    label: "Tu agente retoma",
    task: "Migrar pagos a v2",
    lines: ["El webhook falla con firmas viejas", "Reintentar: descartado"],
  },
  connects: { lead: "Se conecta por MCP con", tail: "· o con ninguno", agents: ["GitHub Copilot", "Claude Code", "Codex", "Cursor", "Gemini CLI"] },
  film: {
    eyebrow: "Brainsty",
    title: { lead: "Todo lo que guardas,", lift: "unido." },
    lede: "Tus documentos, tareas y etiquetas como un solo mapa que gira despacio. Lo que se parece sin que nadie lo uniera se ve aparte, sin IA.",
    facts: ["De cerca, cada uno muestra su título", "Un clic abre su ficha con lo que apunta a él", "Lo parecido, aparte y sin IA"],
    stage: {
      count: "1910 nodos · 4524 conexiones",
      search: "Buscar en la red",
      keys: ["Documento", "Tarea", "Etiqueta", "Parecido"],
      task: {
        title: "CoPanda: tamaño del panel, densidad «Lista» y contraste alto",
        meta: "Tarea · CopyPaste Project · 4 conexiones",
        rows: [
          ["Estado", "Terminadas"],
          ["Pasos", "6 de 6 hechos"],
        ],
        tagsTitle: "Etiquetas",
        tags: ["#agent", "#copypaste", "#interfaz", "#panel"],
        alikeTitle: "Parecidos",
        share: "Comparten",
        and: "y",
        alike: [
          ["CoPanda: probar en un Mac real antes del release", ["alto", "contraste", "rejilla", "densidad"]],
          ["LinkUnbound: dependencias, reglas y apariencia", ["densidad", "contraste", "apariencia", "tamaños"]],
          ["CoPanda: avisar en #193 y #194 y preparar el release", ["contraste", "apariencia", "alto"]],
        ],
      },
      labels: {
        copypaste: "#copypaste",
        mac: "CoPanda: probar en un Mac real antes del release",
        agent: "#agent",
        task: "CoPanda: tamaño del panel, densidad «Lista» y contraste alto",
        panel: "#panel",
        interfaz: "#interfaz",
        avisar: "CoPanda: avisar en #193 y #194 y preparar el release",
        link: "LinkUnbound: dependencias, reglas y apariencia",
      },
    },
  },
  paths: {
    eyebrow: "Dos formas de usarlo",
    title: { lead: "Para tus notas y tareas,", lift: "o con tu agente." },
    personal: {
      title: "Lo quiero para mis notas y tareas",
      body: "Sin IA ni configuración: captura rápida en lenguaje natural, Hoy, Ideas, documentos vivos en Markdown y archivo local.",
      go: "Ver uso personal",
    },
    agents: {
      title: "Trabajo con un agente de IA",
      body: "Conecta Claude Code, GitHub Copilot, Codex o Cursor por MCP local: misma memoria compartida y hasta 99 % menos lectura repetida.",
      go: "Ver flujo con agentes y MCP",
    },
  },
  does: {
    eyebrow: "Lo que hace Tisty",
    title: { lead: "Captúralo hoy.", lift: "Encuéntralo en un año." },
    lede: "Lo que vas a hacer es una tarea. Lo que vas a volver a consultar es un documento. Antes de las dos, muchas veces hay una idea.",
    capture: {
      title: "Captura rápida",
      body: "Se abre desde cualquier parte. Escribe «llamar al banco a las 3» y es una tarea con su hora; pulsa Tab y es una idea.",
      hint: "↵ tarea · Tab idea",
    },
    today: {
      title: "Hoy, lo urgente primero",
      body: "Vence solo lo que pasó su límite; se atrasa lo que no hiciste el día que planeaste.",
      rows: [
        ["Renovar el seguro", "vencida", "over"],
        ["Enviar el informe", "atrasada", "late"],
        ["Pesar a Rina", "hoy", "today"],
      ],
    },
    priorities: {
      title: "Prioridades",
      body: "Pasos, partes y la matriz de Eisenhower por su nombre.",
      cells: [
        ["Hacer", "urgente · importante"],
        ["Planificar", "importante"],
        ["Delegar", "urgente"],
        ["Prescindible", "ni lo uno ni lo otro"],
      ],
    },
    archive: {
      title: "El archivo",
      body: "Una tarea terminada pasa entera al archivo: su página, sus pasos, su bitácora y sus archivos.",
      query: "timeouts al guardar",
      found: "Timeouts al guardar",
      why: "archivada · la causa era un índice que faltaba",
    },
    documents: {
      title: "Documentos vivos",
      body: "Uno por tema, con tablas, diagramas, fórmulas, páginas, su PDF y sus versiones anteriores.",
      name: "Decisiones de checkout",
      versions: "3 versiones",
      parts: [
        ["§ 1 · Pagos", "2 KB"],
        ["§ 2 · Envíos", "5 KB"],
        ["§ 3 · Devoluciones", "1 KB"],
      ],
    },
    yours: { title: "Tus datos son tuyos.", body: "Documentos en Markdown y tareas en un registro legible, en tu propio disco.", go: "Qué queda en tu disco" },
  },
  screens: { eyebrow: "Por dentro", title: "Míralo funcionando." },
  band: {
    eyebrow: "Tú y tu agente",
    title: { lead: "Tu agente retoma", lift: "donde quedó." },
    lede: "Tisty no tiene IA dentro: guarda tu memoria, y el agente que ya usas la lee y la amplía. Solo en este equipo, sin puerto, sin cuenta y sin clave.",
    shownSteps: [0, 1, 2, 6],
    rest: "Los otros pasos de un día con tu agente",
    measured: "Medido sobre una bitácora de trabajo de 256 KB en Markdown, frente a un agente que relee el archivo entero en cada sesión.",
    why: "De dónde sale el ahorro, y lo que cuesta conectarse",
    lists: "Todo lo que puede y lo que nunca hace",
  },
  fixes: {
    title: { lead: "Lo que de verdad pasa", lift: "tras meses de trabajo." },
    lede: "Y lo que pasa en cambio cuando la memoria vive en Tisty.",
  },
  essence: { by: "— Mario (rgdevment)", mascot: "Mascota de Tisty: un castor con un lápiz detrás de la oreja" },
  data: {
    eyebrow: "Tus datos son tuyos",
    title: { lead: "En tu disco", lift: "o en tu propia nube." },
    folio: "Cómo guarda Folio lo que compartes",
  },
  manual: { title: { lead: "Todo lo que hace Tisty,", lift: "paso a paso." }, all: "Toda la ayuda", pages: "Todas las páginas de la ayuda" },
  start: {
    title: { lead: "Descárgalo, escribe", lift: "y, si quieres, conecta." },
    win: "Windows",
    mac: "macOS",
    releases: "GitHub Releases",
    direct: "Todos los instaladores, en descarga directa",
    copy: "Copiar",
    copied: "Copiado",
  },
  closing: {
    title: { lead: "Tú ves el conjunto.", lift: "Tu agente, cada detalle." },
    line: "Gratis y de código abierto, para Windows y macOS. Sin cuenta y sin telemetría.",
  },
};
