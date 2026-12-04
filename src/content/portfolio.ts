import type { Locale } from "../site";

type Pick = { repo: string; language: string; text: string };
type Job = { years: string; role: string; company: string; note?: string };

export type PortfolioWords = {
  title: string;
  description: string;
  skip: string;
  nav: { about: string; projects: string; stack: string; activity: string; contact: string; home: string; menu: string; onPage: string };
  hire: string;
  open: string;
  role: string;
  place: string;
  hello: string;
  motto: string;
  roles: string[];
  lede: string;
  seeProjects: string;
  terminal: { label: string; profile: string; role: string; from: string; now: string; nowValue: string; repos: string; reposValue: (n: number) => string; latest: string };
  aboutEyebrow: string;
  aboutTitle: string;
  about: string;
  hot: string[];
  study: { eyebrow: string; degree: string; school: string };
  trajectory: { title: string; experience: (years: number) => string; jobs: Job[]; earlierLabel: string; earlier: string };
  figures: { contributions: string; releases: string; streak: string; years: string };
  projects: { eyebrow: string; title: string; lede: string; code: string; others: string; all: (n: number) => string; archived: string; shotAlt: Record<string, string> };
  picks: Pick[];
  stack: {
    eyebrow: string;
    title: string;
    languages: string;
    apps: string;
    backend: string;
    backendItems: string[];
    repoLanguages: string;
    repoLanguagesNote: string;
  };
  activity: {
    eyebrow: string;
    title: string;
    lede: string;
    days: [string, string, string];
    less: string;
    more: string;
    contribution: (n: number) => string;
    summary: (total: string, from: string, to: string) => string;
    commits: string;
    pullRequests: string;
    active: string;
  };
  contact: {
    eyebrow: string;
    title: string;
    lede: string;
    name: string;
    email: string;
    message: string;
    send: string;
    sending: string;
    sent: string;
    failed: string;
    invalid: string;
    challenge: string;
    unavailable: string;
    linkedin: string;
    helped: string;
    support: string;
  };
  footNote: string;
};

export const LANGUAGES_I_WORK_IN = ["Rust", "Java", "Node.js", "Go", "C++", "Kotlin"];
export const LANGUAGES_ALSO = ["TypeScript", "JavaScript", "PHP", "Python"];
export const IN_TODAYS_APPS = ["Slint", "Model Context Protocol", "Windows", "macOS", "NSIS", "PowerShell"];

export const PORTFOLIO: Record<Locale, PortfolioWords> = {
  es: {
    title: "Mario Hidalgo · Desarrollador Fullstack en Chile",
    description:
      "Portafolio de Mario Hidalgo (rgdevment), desarrollador Fullstack en Chile: Tisty, tabear y CoPanda, otros proyectos de código abierto, stack y actividad en GitHub.",
    skip: "Ir al contenido",
    nav: { about: "Sobre mí", projects: "Proyectos", stack: "Stack", activity: "Actividad", contact: "Contacto", home: "Inicio", menu: "Menú", onPage: "En esta página" },
    hire: "Trabajemos juntos",
    open: "Abierto a trabajo y colaboraciones",
    role: "Desarrollador Fullstack",
    place: "Chile",
    hello: "Hola, soy Mario.",
    motto: "Hago software por convicción, no por suscripción.",
    roles: ["Desarrollador Full Stack Senior", "Arquitecto de Software Cloud", "Desarrollador OpenSource Independiente", "Desarrollador Fullstack", "Arquitecto de software"],
    lede: "Desarrollador Fullstack en Chile. Hoy construyo apps de escritorio gratis y de código abierto para Windows y macOS, y trabajo en backend, web y escritorio con Rust, Java, Node, Go, C++ y Kotlin.",
    seeProjects: "Ver proyectos",
    terminal: {
      label: "Perfil en una terminal",
      profile: "perfil",
      role: "rol",
      from: "desde",
      now: "hoy",
      nowValue: "Apps de escritorio en Rust",
      repos: "repos",
      reposValue: (n) => `${n} públicos en GitHub`,
      latest: "últimas versiones",
    },
    aboutEyebrow: "Quién soy",
    aboutTitle: "Sobre mí",
    about:
      "Soy desarrollador Fullstack en Chile. Construyo herramientas en los ratos que me deja el día a día, casi siempre porque primero las necesité yo. Me gusta el software que no pide cuenta ni sube tus datos a una nube ajena, y que se puede leer entero: oficio, código abierto y archivos que siguen siendo tuyos.",
    hot: ["oficio,", "código", "abierto", "tuyos."],
    study: {
      eyebrow: "Formación",
      degree: "Máster Universitario en Desarrollo Web de Aplicaciones de Alto Rendimiento",
      school: "La Salle · Universitat Ramon Llull, Barcelona · 2018",
    },
    trajectory: {
      title: "Trayectoria",
      experience: (years) => `Más de ${years} años de experiencia, desde 2008`,
      jobs: [
        { years: "2024 – hoy", role: "Senior Back End Software Engineer", company: "Falabella" },
        { years: "2019 – 2024", role: "De Software Development Engineer a Tech Leader · Payment and Checkout", company: "Linio", note: "Pagos con PCI DSS" },
        { years: "2015 – 2019", role: "Desarrollador web y móvil", company: "Grupo FCAB" },
      ],
      earlierLabel: "Antes",
      earlier: "CELSA Group (2018) · Biblioteca Regional de Antofagasta (2013–2019) · Ivmabe (2011–2013) · Wall Street Institute (2008–2011)",
    },
    figures: {
      contributions: "contribuciones en GitHub el último año",
      releases: "versiones publicadas de las tres apps",
      streak: "días seguidos, la racha más larga del año",
      years: "años en GitHub",
    },
    projects: {
      eyebrow: "Proyectos",
      title: "Lo que estoy construyendo",
      lede: "Tres apps propias, cada una con su sitio. Cada una nació de un fastidio propio.",
      code: "Código",
      others: "Otros repos públicos",
      all: (n) => `Los ${n} repos en GitHub`,
      archived: "Archivado",
      shotAlt: {
        tisty: "Tisty con tareas y documentos en la misma ventana",
        tabear: "tabear preguntando con qué navegador abrir un enlace",
        copanda: "CoPanda mostrando el historial del portapapeles",
      },
    },
    picks: [
      { repo: "mcp-plugins", language: "JavaScript", text: "Plugins MCP para Claude Code, Cursor, Gemini CLI y VS Code que le dan a tu agente memoria local en Tisty." },
      { repo: "indicadores-chile", language: "TypeScript", text: "API con indicadores económicos de Chile: UF, UTM, IPC, divisas, sueldo mínimo y más." },
      { repo: "RetrieveCountriesAPI", language: "Java", text: "API REST abierta con datos de países, ciudades y otra información del mundo." },
      { repo: "react-forms-wizard", language: "JavaScript", text: "Asistente de formularios por pasos para React." },
      { repo: "RecipeApi", language: "Java", text: "API REST de recetas por cultura y preferencias, con valoraciones y cálculo de ingredientes según comensales." },
      { repo: "BasicApiRest", language: "PHP · Symfony", text: "API REST en Symfony 4 con arquitectura limpia." },
    ],
    stack: {
      eyebrow: "Stack y habilidades",
      title: "Con qué trabajo",
      languages: "Lenguajes",
      apps: "En las apps de hoy",
      backend: "Backend, web e infraestructura",
      backendItems: ["Symfony", "React", "APIs REST", "Docker", "Ansible", "Vagrant", "Elasticsearch", "RabbitMQ", "Arquitectura limpia"],
      repoLanguages: "Lenguajes en mis repos públicos",
      repoLanguagesNote: "Lenguaje principal de cada repo propio, sin contar forks.",
    },
    activity: {
      eyebrow: "Construyendo en público",
      title: "Un poco cada día.",
      lede: "Mis contribuciones del último año en GitHub, traídas al compilar el sitio.",
      days: ["Lun", "Mié", "Vie"],
      less: "Menos",
      more: "Más",
      contribution: (n) => (n === 1 ? "contribución" : "contribuciones"),
      summary: (total, from, to) => `${total} contribuciones en GitHub entre el ${from} y el ${to}`,
      commits: "commits",
      pullRequests: "pull requests",
      active: "días activos",
    },
    contact: {
      eyebrow: "Contacto",
      title: "Trabajemos juntos.",
      lede: "¿Tienes un proyecto, un puesto o una idea en la que pueda ayudar? Escríbeme y conversemos.",
      name: "Tu nombre",
      email: "Tu correo",
      message: "Cuéntame en qué puedo ayudarte",
      send: "Escríbeme",
      sending: "Enviando…",
      sent: "Gracias, tu mensaje llegó. Te respondo a tu correo.",
      failed: "No se pudo enviar el mensaje. Prueba otra vez en un rato o escríbeme por LinkedIn.",
      invalid: "Revisa los campos: nombre, un correo válido y un mensaje de al menos 10 caracteres.",
      challenge: "No se pudo comprobar que no eres un robot. Recarga la página y prueba otra vez.",
      unavailable: "El formulario todavía no está disponible. Mientras tanto, escríbeme por LinkedIn.",
      linkedin: "LinkedIn",
      helped: "¿Te sirvió una app?",
      support: "Cómo colaborar",
    },
    footNote: "Mario Hidalgo, desarrollador Fullstack en Chile.",
  },
  en: {
    title: "Mario Hidalgo · Full-stack developer in Chile",
    description:
      "Portfolio of Mario Hidalgo (rgdevment), a full-stack developer in Chile: Tisty, tabear and CoPanda, other open source projects, stack and GitHub activity.",
    skip: "Skip to content",
    nav: { about: "About", projects: "Projects", stack: "Stack", activity: "Activity", contact: "Contact", home: "Home", menu: "Menu", onPage: "On this page" },
    hire: "Work with me",
    open: "Open to work and collaborations",
    role: "Full-stack developer",
    place: "Chile",
    hello: "Hi, I'm Mario.",
    motto: "I make software out of conviction, not subscription.",
    roles: ["Senior Full Stack Developer", "Cloud Software Architect", "Independent Open Source Developer", "Full-stack Developer", "Software Architect"],
    lede: "Full-stack developer in Chile. Today I build free, open source desktop apps for Windows and macOS, and I work across backend, web and desktop with Rust, Java, Node, Go, C++ and Kotlin.",
    seeProjects: "See projects",
    terminal: {
      label: "Profile in a terminal",
      profile: "profile",
      role: "role",
      from: "from",
      now: "now",
      nowValue: "Desktop apps in Rust",
      repos: "repos",
      reposValue: (n) => `${n} public on GitHub`,
      latest: "latest releases",
    },
    aboutEyebrow: "Who I am",
    aboutTitle: "About me",
    about:
      "I'm a full-stack developer in Chile. I build tools in the time my day-to-day leaves me, almost always because I needed them first. I like software that asks for no account and doesn't upload your data to someone else's cloud, and that can be read end to end: craft, open source and files that stay yours.",
    hot: ["craft,", "open", "source", "yours."],
    study: {
      eyebrow: "Education",
      degree: "Master's degree in High-Performance Web Application Development",
      school: "La Salle, Ramon Llull University, Barcelona · 2018",
    },
    trajectory: {
      title: "Experience",
      experience: (years) => `More than ${years} years of experience, since 2008`,
      jobs: [
        { years: "2024 – present", role: "Senior Back End Software Engineer", company: "Falabella" },
        { years: "2019 – 2024", role: "From Software Development Engineer to Tech Leader · Payment and Checkout", company: "Linio", note: "Payments under PCI DSS" },
        { years: "2015 – 2019", role: "Web and mobile developer", company: "Grupo FCAB" },
      ],
      earlierLabel: "Earlier",
      earlier: "CELSA Group (2018) · Biblioteca Regional de Antofagasta (2013–2019) · Ivmabe (2011–2013) · Wall Street Institute (2008–2011)",
    },
    figures: {
      contributions: "GitHub contributions in the last year",
      releases: "releases shipped across the three apps",
      streak: "days in a row, the year's longest streak",
      years: "years on GitHub",
    },
    projects: {
      eyebrow: "Projects",
      title: "What I'm building",
      lede: "Three apps of my own, each with its own site. Each one grew out of an annoyance of my own.",
      code: "Code",
      others: "Other public repos",
      all: (n) => `All ${n} repos on GitHub`,
      archived: "Archived",
      shotAlt: {
        tisty: "Tisty with tasks and documents in the same window",
        tabear: "tabear asking which browser should open a link",
        copanda: "CoPanda showing the clipboard history",
      },
    },
    picks: [
      { repo: "mcp-plugins", language: "JavaScript", text: "MCP plugins for Claude Code, Cursor, Gemini CLI and VS Code that give your agent local memory in Tisty." },
      { repo: "indicadores-chile", language: "TypeScript", text: "An API with Chile's economic indicators: UF, UTM, CPI, exchange rates, minimum wage and more." },
      { repo: "RetrieveCountriesAPI", language: "Java", text: "An open REST API with data on countries, cities and other facts about the world." },
      { repo: "react-forms-wizard", language: "JavaScript", text: "A step-by-step form wizard for React." },
      { repo: "RecipeApi", language: "Java", text: "A REST API of recipes by culture and preference, with ratings and ingredients scaled to the number of diners." },
      { repo: "BasicApiRest", language: "PHP · Symfony", text: "A REST API in Symfony 4 with clean architecture." },
    ],
    stack: {
      eyebrow: "Stack and skills",
      title: "What I work with",
      languages: "Languages",
      apps: "In today's apps",
      backend: "Backend, web and infrastructure",
      backendItems: ["Symfony", "React", "REST APIs", "Docker", "Ansible", "Vagrant", "Elasticsearch", "RabbitMQ", "Clean architecture"],
      repoLanguages: "Languages in my public repos",
      repoLanguagesNote: "The main language of each repo of my own, forks left out.",
    },
    activity: {
      eyebrow: "Building in public",
      title: "A little every day.",
      lede: "My GitHub contributions over the last year, fetched when the site is built.",
      days: ["Mon", "Wed", "Fri"],
      less: "Less",
      more: "More",
      contribution: (n) => (n === 1 ? "contribution" : "contributions"),
      summary: (total, from, to) => `${total} GitHub contributions between ${from} and ${to}`,
      commits: "commits",
      pullRequests: "pull requests",
      active: "active days",
    },
    contact: {
      eyebrow: "Contact",
      title: "Let's work together.",
      lede: "Got a project, a role or an idea I could help with? Write to me and let's talk.",
      name: "Your name",
      email: "Your email",
      message: "Tell me how I can help",
      send: "Write to me",
      sending: "Sending…",
      sent: "Thanks, your message arrived. I'll reply to your email.",
      failed: "The message couldn't be sent. Try again in a while, or write to me on LinkedIn.",
      invalid: "Check the fields: a name, a valid email and a message of at least 10 characters.",
      challenge: "We couldn't check that you're not a robot. Reload the page and try again.",
      unavailable: "The form isn't available yet. In the meantime, write to me on LinkedIn.",
      linkedin: "LinkedIn",
      helped: "Found an app useful?",
      support: "How to support",
    },
    footNote: "Mario Hidalgo, full-stack developer in Chile.",
  },
};
