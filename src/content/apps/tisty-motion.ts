import type { Split } from "./tisty-home";

// The words of the short animations on Tisty's home. Every example comes from Tisty's own help or its demo data.
export type TistyMotion = {
  capture: {
    modes: { task: string; idea: string; diary: string };
    to: { task: string; idea: string; diary: string };
    task: { typed: string; title: string; when: string; quadrant: string; tag: string };
    idea: { typed: string; stamp: string };
    diary: { typed: string; day: string; weekday: string };
  };
  today: { head: string; sort: string };
  priorities: { tray: string; task: string };
  studio: {
    eyebrow: string;
    title: Split;
    lede: string;
    label: string;
    tabs: { ideas: [string, string]; diary: string; diagram: string; review: string };
    ideas: {
      sheet: string;
      newIdea: string;
      tasks: string;
      list: string;
      notes: [string, string][];
      picked: [string, string];
      menu: [string, string];
      open: string;
      born: string;
      caption: { lead: string; action: string; tail: string };
    };
    diary: {
      month: string;
      today: string;
      now: [string, string];
      only: string;
      typed: string;
      keep: string;
      days: [string, string, string][];
      closed: string;
      closedTasks: string[];
      caption: string;
    };
    diagram: {
      nodes: { start: string; ask: [string, string]; task: string; doc: string; idea: [string, string] };
      edges: { doIt: string; read: string; unsure: string; turn: string };
      // Each Mermaid line with the drawing step that shows it: the fences and the header come first.
      code: [number, string][];
      written: string;
      live: string;
      caption: { lead: string; tail: string };
    };
    review: {
      title: string;
      lede: string;
      stops: [string, string, string];
      waiting: string;
      decide: string;
      none: string;
      idle: string;
      unopened: string;
      rows: [string, string][];
      archive: string;
      caption: string;
    };
  };
  agent: {
    bar: string;
    calls: [string, string][];
    list: string;
    task: string;
    steps: string;
    done: [string, string];
    ticked: string;
    notes: string;
    note: string;
    ruled: string;
    by: string;
    said: string;
    closed: string;
    complete: string;
  };
  log: { adds: string };
};

export const MOTION_EN: TistyMotion = {
  capture: {
    modes: { task: "Task", idea: "Idea", diary: "Diary" },
    to: { task: "→ Tasks", idea: "→ Ideas", diary: "→ Diary · today" },
    task: { typed: "Rina's booster 3 october !do #health", title: "Rina's booster", when: "3 Oct", quadrant: "Do", tag: "#health" },
    idea: { typed: "Write one line a day in the diary, even a short one", stamp: "Oct 2 · 15:48" },
    diary: { typed: "I changed the water filter and went over the month's bills", day: "20", weekday: "fri" },
  },
  today: { head: "Today", sort: "↓ most urgent first" },
  priorities: { tray: "What is left to classify", task: "Pay the gas bill" },
  studio: {
    eyebrow: "More than tasks",
    title: { lead: "Each thing in its place.", lift: "And all of it joined." },
    lede: "Ideas wait on their sheet, the diary is yours alone, a diagram is kept as text and the weekly review leaves the week in order.",
    label: "Ideas, Diary, Diagrams and Weekly review at work",
    tabs: { ideas: ["Ideas", " → task"], diary: "Diary", diagram: "Diagrams", review: "Weekly review" },
    ideas: {
      sheet: "Ideas",
      newIdea: "New idea",
      tasks: "Tasks",
      list: "@Tisty Project",
      notes: [
        ["Nov 11 · 13:19", "Photos of the Patagonia trip in the diary"],
        ["Oct 27 · 20:08", "Rina's calendar with colors by type of visit"],
      ],
      picked: ["Sep 16 · 15:30", "Measure the token cost of each MCP tool"],
      menu: ["Turn into a task", "File in a document"],
      open: "Review the architecture before 1.51",
      born: "Born in Ideas",
      caption: { lead: "An idea waits for you to sort it out.", action: "Turn into a task", tail: "reads it like any quick capture, with its dates, lists and tags, and the idea leaves the sheet." },
    },
    diary: {
      month: "November 2026",
      today: "Friday 20",
      now: ["20", "fri"],
      only: "🔒 Only you",
      typed: "I closed the week with everything in order: on-call handed over, the shopping done and Sunday free to walk with Rina.",
      keep: "Ctrl ↵",
      days: [
        ["17", "tue", "I prepared the Christmas gift list with a budget. The anniversary surprise is still missing."],
        ["15", "sun", "Lucas asked me what a programmer does all day."],
      ],
      closed: "› 2 tasks closed",
      closedTasks: ["✓ First real on-call with Jaime's support", "✓ Pay the parking"],
      caption: "One book a year and one line a day. The tasks you finished that day fold under it, and no agent reads it until you open it to them.",
    },
    diagram: {
      nodes: { start: "Something comes up", ask: ["Will you do it,", "or come back to read it?"], task: "A task", doc: "A document", idea: ["An idea", "in Ideas"] },
      edges: { doIt: "Do it", read: "Read it again", unsure: "Not sure yet", turn: "Turn into a task" },
      code: [
        [0, "```mermaid"],
        [0, "flowchart TD"],
        [1, "  A[Something comes up]"],
        [2, "  A --> B{Will you do it,<br/>or come back to read it?}"],
        [3, "  B -->|Do it| T[A task]"],
        [4, "  B -->|Read it again| D[A document]"],
        [5, "  B -->|Not sure yet| I[An idea in<br/>Ideas]"],
        [6, "  I -->|Turn into a task| T"],
        [0, "```"],
      ],
      written: "What goes into the document",
      live: "live",
      caption: { lead: "You draw in the diagram window and it is kept as a", tail: "block in the document, the same text GitHub, Obsidian or your agent read." },
    },
    review: {
      title: "Weekly review",
      lede: "Three stops to leave the week in order. Each one shows ✓ once nothing waits in it.",
      stops: ["To decide", "Marked as past", "Not opened in a while"],
      waiting: "38",
      decide: "Open Ideas, 38 to sort",
      none: "Nothing waits here.",
      idle: "Not opened here nor written in 60 days.",
      unopened: "17",
      rows: [
        ["Pergola plan", "Home and network · 6 months ago"],
        ["Sprint 42 retro", "Decisions and postmortems · 4 months ago"],
        ["Goals for the year", "Goals and habits · 4 months ago"],
      ],
      archive: "Archive",
      caption: "Once a week, three stops: what is left to decide, what an agent marked as past and what you have not opened in a while. Your agent can walk it with you, but it archives nothing on its own.",
    },
  },
  agent: {
    bar: "your agent · MCP",
    calls: [
      ["workspace_catch_up", "1 task underway: Move payments to v2"],
      ["workspace_read", "2 of 3 steps · Done when"],
      ["workspace_search", "«webhook signatures» · 1 in the archive"],
      ["task_edit_steps", "tick · Accept old signatures"],
      ["task_note", "Retrying: ruled out"],
      ["task_resolve", "done · with the proof"],
    ],
    list: "@Work",
    task: "Move payments to v2",
    steps: "Steps",
    done: ["Reproduce the webhook failure", "Write the test with old signatures"],
    ticked: "Accept old signatures",
    notes: "Notes",
    note: "The webhook fails on old signatures",
    ruled: "Retrying: ruled out",
    by: "by an agent",
    said: "Says it is done · review it",
    closed: "✓ You closed it",
    complete: "Complete",
  },
  log: { adds: "JSONL · only adds" },
};

export const MOTION_ES: TistyMotion = {
  capture: {
    modes: { task: "Tarea", idea: "Idea", diary: "Diario" },
    to: { task: "→ Tareas", idea: "→ Ideas", diary: "→ Diario · hoy" },
    task: { typed: "Vacuna de Rina el 3 de octubre !hacer #salud", title: "Vacuna de Rina", when: "3 oct", quadrant: "Hacer", tag: "#salud" },
    idea: { typed: "Escribir una línea al día en el diario aunque sea corto", stamp: "2 oct · 15:48" },
    diary: { typed: "Cambié el filtro del agua y revisé las cuentas del mes", day: "20", weekday: "vie" },
  },
  today: { head: "Hoy", sort: "↓ lo urgente primero" },
  priorities: { tray: "Lo que falta por clasificar", task: "Pagar la cuenta del gas" },
  studio: {
    eyebrow: "Más que tareas",
    title: { lead: "Cada cosa en su lugar.", lift: "Y todo se conecta." },
    lede: "Las ideas esperan en su hoja, el diario es solo tuyo, un diagrama se guarda como texto y la revisión semanal deja la semana en orden.",
    label: "Ideas, Diario, Diagramas y Revisión semanal, en acción",
    tabs: { ideas: ["Ideas", " → tarea"], diary: "Diario", diagram: "Diagramas", review: "Revisión semanal" },
    ideas: {
      sheet: "Ideas",
      newIdea: "Nueva idea",
      tasks: "Tareas",
      list: "@Proyecto Tisty",
      notes: [
        ["11 nov · 13:19", "Fotos del viaje a la Patagonia en el diario"],
        ["27 oct · 20:08", "Calendario de Rina con colores por tipo de visita"],
      ],
      picked: ["16 sept · 15:30", "Medir el costo de cada herramienta del MCP en tokens"],
      menu: ["Convertir en tarea", "Anexar a un documento"],
      open: "Revisar la arquitectura antes del 1.51",
      born: "Nació en Ideas",
      caption: { lead: "Una idea espera a que la ordenes.", action: "Convertir en tarea", tail: "la lee como cualquier captura rápida, con sus fechas, listas y etiquetas, y la idea sale de la hoja." },
    },
    diary: {
      month: "Noviembre 2026",
      today: "Viernes 20",
      now: ["20", "vie"],
      only: "🔒 Solo tú",
      typed: "Cerré la semana con todo en orden: la guardia entregada, las compras hechas y el domingo libre para caminar con Rina.",
      keep: "Ctrl ↵",
      days: [
        ["17", "mar", "Preparé la lista de regalos de Navidad con presupuesto. Todavía falta la sorpresa de aniversario."],
        ["15", "dom", "Lucas me preguntó qué hace un programador todo el día."],
      ],
      closed: "› 2 tareas cerradas",
      closedTasks: ["✓ Primera guardia real con soporte de Jaime", "✓ Pagar el estacionamiento"],
      caption: "Un libro por año y una línea por día. Las tareas que cerraste ese día se pliegan debajo, y ningún agente lo lee hasta que tú se lo abras.",
    },
    diagram: {
      nodes: { start: "Aparece algo", ask: ["¿Lo vas a hacer,", "o a volver a leer?"], task: "Una tarea", doc: "Un documento", idea: ["Una idea", "en Ideas"] },
      edges: { doIt: "Hacerlo", read: "Volver a leerlo", unsure: "Todavía no lo sé", turn: "Convertir en tarea" },
      code: [
        [0, "```mermaid"],
        [0, "flowchart TD"],
        [1, "  A[Aparece algo]"],
        [2, "  A --> B{¿Lo vas a hacer,<br/>o a volver a leer?}"],
        [3, "  B -->|Hacerlo| T[Una tarea]"],
        [4, "  B -->|Volver a leerlo| D[Un documento]"],
        [5, "  B -->|Todavía no lo sé| I[Una idea en<br/>Ideas]"],
        [6, "  I -->|Convertir en tarea| T"],
        [0, "```"],
      ],
      written: "Lo que se escribe en el documento",
      live: "en vivo",
      caption: { lead: "Dibujas en la ventana de diagramas y se guarda como un bloque", tail: "en el documento, el mismo texto que leen GitHub, Obsidian o tu agente." },
    },
    review: {
      title: "Revisión semanal",
      lede: "Tres paradas para dejar la semana en orden. Cada una se marca ✓ cuando ya no espera nada.",
      stops: ["Por decidir", "Marcados como pasados", "Hace tiempo que no abres"],
      waiting: "38",
      decide: "Abrir Ideas, 38 por ordenar",
      none: "Aquí no espera nada.",
      idle: "Sin abrir aquí ni escribir en 60 días.",
      unopened: "17",
      rows: [
        ["Plan de la pérgola", "Casa y red · hace 6 meses"],
        ["Retro del sprint 42", "Decisiones y postmortems · hace 4 meses"],
        ["Metas del año", "Metas y hábitos · hace 4 meses"],
      ],
      archive: "Archivar",
      caption: "Una vez por semana, tres paradas: lo que está por decidir, lo que un agente marcó como pasado y lo que hace tiempo no abres. Tu agente puede recorrerla contigo, pero no archiva nada por su cuenta.",
    },
  },
  agent: {
    bar: "tu agente · MCP",
    calls: [
      ["workspace_catch_up", "1 tarea en curso: Migrar pagos a v2"],
      ["workspace_read", "2 de 3 pasos · Para estar lista"],
      ["workspace_search", "«firmas webhook» · 1 en el archivo"],
      ["task_edit_steps", "tick · Aceptar firmas viejas"],
      ["task_note", "Reintentar: descartado"],
      ["task_resolve", "done · con la prueba"],
    ],
    list: "@Trabajo",
    task: "Migrar pagos a v2",
    steps: "Pasos",
    done: ["Reproducir el fallo del webhook", "Escribir la prueba con firmas viejas"],
    ticked: "Aceptar firmas viejas",
    notes: "Notas",
    note: "El webhook falla con firmas viejas",
    ruled: "Reintentar: descartado",
    by: "por un agente",
    said: "Dice que terminó · revísala",
    closed: "✓ La cerraste tú",
    complete: "Completar",
  },
  log: { adds: "JSONL · solo agrega" },
};
