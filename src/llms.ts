import { getCollection } from "astro:content";
import text from "./llms.txt?raw";
import textEs from "./llms-es.txt?raw";
import { docPath, docsOf } from "./content/docs";
import { lastChanged, type Guide } from "./content/guide";
import { GUIDES, written } from "./content/guides";
import { PRODUCTS, type Product, brewSteps, cap, platformsText, releasesUrl, requirementsOf, storeUrl, wingetCommand, wingetExact, words } from "./content/products";
import { privacyPath } from "./content/privacy";
import { CHANGELOG_PATH, FEED, hasChangelog, notesOf } from "./content/changelog";
import { COMPARE_PATH, comparisonOf, namesOthers, type Row } from "./content/compare";
import { versusOf, versusPath, versusRows } from "./content/versus";
import { NEWS_FEED, NEWS_PATH, hasNews, storiesOf, storyPath } from "./content/news";
import { installers, latestRelease, megabytes } from "./content/releases";
import { MAIN, homeOf, relocate } from "./hosts";
import { AUTHOR, DOMAIN, HOME_PRODUCT, canonical, type Locale } from "./site";
import { absolutizeMarkdownLinks, cleanMarkdownForLlms } from "../scripts/llms-helpers.mjs";

const CREDIT = "Mario Hidalgo (rgdevment)";

const TEXT = { "Content-Type": "text/plain; charset=utf-8" };

// The help is written with the main site's paths, which only the rendered pages rewrite.
function absolute(body: string): string {
  return absolutizeMarkdownLinks(body, (url: string) => relocate(url, HOME_PRODUCT), DOMAIN);
}

function owner(): Product {
  return PRODUCTS.find((one) => one.slug === HOME_PRODUCT)!;
}

function sourceLink(name: string, url: string, total: number): string {
  if (total <= 1) return `- [${name}](${url})`;
  const label = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `- ${name}: [${label}](${url})`;
}

async function install(product: Product, locale: Locale = "en"): Promise<string[]> {
  const es = locale === "es";
  const store = storeUrl(product);
  const release = await latestRelease(product);
  const needs = requirementsOf(product, locale).join(es ? ", o " : ", or ");
  const kit = installers(release);
  const direct = [
    kit.win &&
      `[${es ? "Instalador para Windows" : "Windows installer"} (.exe, ${megabytes(kit.win, locale)})](${kit.win.url})`,
    kit.macArm &&
      `[${es ? "macOS en Apple Silicon" : "macOS on Apple Silicon"} (.dmg, ${megabytes(kit.macArm, locale)})](${kit.macArm.url})`,
    kit.macIntel &&
      `[${es ? "macOS en Intel" : "macOS on Intel"} (.dmg, ${megabytes(kit.macIntel, locale)})](${kit.macIntel.url})`,
    ...kit.linux.map(({ kind, arch, asset }) => `[Linux ${arch}, beta (.${kind}, ${megabytes(asset, locale)})](${asset.url})`),
  ].filter(Boolean) as string[];
  const winget = wingetCommand(product);
  const exact = wingetExact(product);
  const latestNote = release ? ` (${es ? "última versión" : "latest"}: [v${release.version}](${release.url}))` : "";
  return [
    ...(store ? [`- [Microsoft Store](${store})`] : []),
    ...(winget ? [`- winget: \`${winget}\`${exact ? ` (${es ? "id exacto" : "exact id"}: \`${exact}\`)` : ""}`] : []),
    ...(product.cask ? [`- Homebrew: \`${brewSteps(product).join(" && ")}\``] : []),
    `- [${es ? "Descarga directa" : "Direct download"}](${releasesUrl(product)})${latestNote}`,
    ...(release ? direct.map((one) => `  - v${release.version}, ${one}`) : []),
    ...(needs ? [`- ${es ? "Requiere" : "Requires"} ${needs}.`] : []),
  ];
}

function whatItDoes(product: Product, locale: Locale, compact: boolean): string[] {
  const t = words(product, locale);
  if (t.groups?.length) {
    if (compact) {
      return t.groups.map((group) => `- **${group.title}:** ${group.points[0]}`);
    }
    return t.groups.flatMap((group) => [`### ${group.title}`, "", ...group.points.map((one) => `- ${one}`), ""]);
  }
  return (t.what ?? []).map((one) => `- ${one}`);
}

function onDisk(product: Product): string[] {
  const t = product.en;
  if (!t.proof) return [];
  return [
    `## ${t.proof.title}`,
    "",
    t.proof.lede,
    "",
    "```md",
    t.proof.doc.body,
    "```",
    "",
    "```text",
    t.proof.tree.body,
    "```",
    "",
    t.proof.tree.note,
    "",
    "```jsonl",
    t.proof.log.body,
    "```",
    "",
    t.proof.log.note,
    "",
    t.proof.editors,
    `${t.proof.share.line} [${t.proof.share.link}](${t.proof.share.url})`,
    "",
  ];
}

function assistants(product: Product, locale: Locale = "en", compact = false): string[] {
  if (!product.mcp) return [];
  const es = locale === "es";
  const said = words(product, locale).assistant;
  const heading = es ? "## Conecta un agente" : "## Connect an agent";
  const intro = es
    ? `Su servidor MCP viene dentro de la app, publicado en el MCP Registry como \`${product.mcp.registry}\`. Con ${product.name} instalado, Configuración › Agentes conecta los agentes que encuentra; a mano:`
    : `Its MCP server comes inside the app, listed in the MCP Registry as \`${product.mcp.registry}\`. With ${product.name} installed, Settings › Agents connects the agents it finds; by hand:`;
  const other = es ? "Cualquier otro cliente, como VS Code o Cursor" : "Any other client, such as VS Code or Cursor";
  const lines = [
    heading,
    "",
    intro,
    "",
    ...product.mcp.connect.map(({ who, command }) => `- ${who ?? other}: \`${command}\``),
    "",
  ];
  if (compact) {
    if (said) {
      lines.push(said.door, "", `- [${said.more}](${canonical(locale, docPath(locale, product.slug, said.page))})`, "");
    }
    return lines;
  }
  if (product.listings?.length) {
    lines.push(es ? "También publicado en:" : "Also listed at:", "", ...product.listings.map(([name, url]) => `- [${name}](${url})`), "");
  }
  if (said) {
    lines.push(
      said.door,
      "",
      `${said.can.title}:`,
      "",
      ...said.can.items.map((one) => `- ${one}`),
      "",
      `${said.never.title}:`,
      "",
      ...said.never.items.map((one) => `- ${one}`),
      "",
      `- [${said.more}](${canonical(locale, docPath(locale, product.slug, said.page))})`,
      "",
    );
  }
  return lines;
}

function memory(product: Product): string[] {
  const { fixes, day, cost } = product.en;
  return [
    ...(fixes
      ? [
          `## ${fixes.title}`,
          "",
          fixes.lede,
          "",
          ...fixes.rows.map((one) => `- ${one.who}. ${fixes.said.problem}: ${one.problem} ${fixes.said.fix}: ${one.fix}`),
          "",
        ]
      : []),
    ...(day
      ? [`## ${day.title}`, "", day.lede, "", ...day.steps.map((one, at) => `${at + 1}. ${one.title} ${one.body}`), "", day.close, ""]
      : []),
    ...(cost
      ? [
          `## ${cost.title}`,
          "",
          cost.lede,
          "",
          ...cost.rows.map((one) => `- ${one.what}: ${one.spends}, ${one.saving} ${cost.less}`),
          "",
          `${cost.whyTitle}:`,
          "",
          ...cost.why.map((one) => `- ${one}`),
          "",
          cost.caveat,
          "",
        ]
      : []),
  ];
}

function sharing(product: Product): string[] {
  const said = product.en.sharing;
  if (!said) return [];
  const host = said.site.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return [
    `## ${said.title}`,
    "",
    said.lede,
    "",
    ...said.points.map((one) => `- ${one.title}. ${one.body}`),
    "",
    said.caveat,
    "",
    `${said.home} [${host}](${said.site})`,
    "",
    ...said.papers.map(([name, url]) => `- [${name}](${url})`),
    `- [${said.more}](${canonical("en", docPath("en", product.slug, said.page))}#${said.anchor})`,
    "",
  ];
}

function compared(product: Product): string[] {
  const compared = comparisonOf(product.slug);
  if (!compared) return [];
  const t = compared.en;
  const row = (cells: string[]) => `| ${cells.join(" | ")} |`;
  const table = (rivals: { name: string }[], rows: Row[]) => [
    row(["", ...rivals.map((one) => one.name)]),
    row(["---", ...rivals.map(() => "---")]),
    ...rows.map((one) => row([one.label, ...one.cells.map(({ mark, note }) => (note ? `${t.marks[mark]}: ${note}` : t.marks[mark]))])),
  ];
  return [
    `# ${t.heading}`,
    "",
    `Source: ${canonical("en", COMPARE_PATH.en)}`,
    "",
    t.lede,
    "",
    t.checked,
    "",
    ...table(compared.rivals, t.rows),
    "",
    ...(t.agent ? [`## ${t.agent.title}`, "", ...t.agent.body.flatMap((one) => [one, ""]), `- [${t.agent.link.label}](${t.agent.link.url})`, ""] : []),
    ...(compared.memory && t.memory
      ? [`## ${t.memory.title}`, "", t.memory.lede, "", t.memory.checked, "", ...table(compared.memory.rivals, t.memory.rows), ""]
      : []),
    ...(t.faq ? [`## ${t.faq.title}`, "", ...t.faq.items.map((one) => `- ${one.q} ${one.a}`), ""] : []),
    `## ${t.stronger.title}`,
    "",
    ...t.stronger.groups.flatMap((group) => [
      ...(group.title ? [`### ${group.title}`, ""] : []),
      ...group.items.map((one) => `- ${one.name}${one.facts ? ` (${one.facts.join("; ")})` : ""}: ${one.text}`),
      "",
    ]),
    `## ${t.sources}`,
    "",
    ...compared.sources.flatMap(([name, urls]) => urls.map((url) => sourceLink(name, url, urls.length))),
  ];
}

function versusSections(product: Product): string[] {
  const row = (cells: string[]) => `| ${cells.join(" | ")} |`;
  return versusOf(product.slug).map((entry) => {
    const t = entry.en;
    const data = versusRows(entry, "en");
    const cellText = (cell: { mark: keyof NonNullable<typeof data>["marks"]; note?: string }) =>
      cell.note ? `${data!.marks[cell.mark]}: ${cell.note}` : data!.marks[cell.mark];
    return [
      `# ${t.heading}`,
      "",
      `Source: ${canonical("en", versusPath("en", entry.slug))}`,
      `Updated: ${entry.updated}`,
      "",
      t.lede,
      ...(data
        ? [
            "",
            data.checked,
            "",
            row(["", data.ownName, data.rival.name]),
            row(["---", "---", "---"]),
            ...data.rows.map((one) => row([one.label, cellText(one.ownCell), cellText(one.rivalCell)])),
          ]
        : []),
      "",
      `## ${t.chooseOwn.title}`,
      "",
      ...t.chooseOwn.points.map((one) => `- ${one}`),
      "",
      `## ${t.chooseRival.title}`,
      "",
      ...t.chooseRival.points.map((one) => `- ${one}`),
      "",
      "## Questions",
      "",
      ...t.faq.map((one) => `- ${one.q} ${one.a}`),
      ...(data?.rivalSources.length
        ? [
            "",
            `## ${data.sourcesLabel}`,
            "",
            ...data.rivalSources.map((url) => sourceLink(entry.rivalName, url, data.rivalSources.length)),
          ]
        : []),
    ].join("\n");
  });
}

async function changelogSection(product: Product): Promise<string[]> {
  if (!hasChangelog(product.slug)) return [];
  const latest = (await notesOf(product)).slice(0, 5);
  if (!latest.length) return [];
  const blocks = latest.map((one) => {
    const title = `## v${one.version}${one.headline ? ` — ${one.headline}` : ""}`;
    const body = cleanMarkdownForLlms(absolute(one.markdown));
    return [title, "", `Date: ${one.date.slice(0, 10)}`, `- [GitHub release v${one.version}](${one.url})`, ...(body ? ["", body] : [])].join("\n");
  });
  return [
    [
      `# What's new in ${product.name}`,
      "",
      `Source: ${canonical("en", CHANGELOG_PATH.en)}`,
      "",
      `Latest ${latest.length} releases of ${product.name}, newest first.`,
      "",
      ...blocks.flatMap((block) => [block, ""]),
    ]
      .join("\n")
      .trim(),
  ];
}

async function newsSections(product: Product): Promise<string[]> {
  const stories = await storiesOf(product);
  return stories.map((story) => {
    const article = story.article.en;
    const body = cleanMarkdownForLlms(absolute(article.body ?? ""), { stripLocalImages: true });
    return [
      `# ${article.data.title}`,
      "",
      `Source: ${canonical("en", storyPath("en", story.page.en))}`,
      `Date: ${story.date.slice(0, 10)}`,
      "",
      `> ${article.data.description}`,
      ...(body ? ["", body] : []),
    ].join("\n");
  });
}

function pricingSection(product: Product): string {
  const data = product.en.data;
  return [
    `# ${cap(product.name)} pricing`,
    "",
    `Source: ${canonical("en", "pricing")}`,
    "",
    `${cap(product.name)} is free in full for ${platformsText(product, "en")}: no paid tier, no limited trial, no paywalled features, no ads, no telemetry and no account.`,
    "",
    `- Licence: ${product.licence}`,
    `- [Source code](${product.repo})`,
    `- [Privacy policy](${canonical("en", privacyPath("en", product.slug))})`,
    `- [How to support](${MAIN}/support/)`,
    ...(data ? ["", `## ${data.line}`, "", ...data.checks.map((one) => `- ${one}`)] : []),
    "",
    "## Why there is no catch",
    "",
    `There is no company, no investors and no payroll behind ${product.name}. The full source code is published under ${product.licence} so anyone can read, audit, build or carry it forward, and your data stays in ordinary files on your own computer.`,
  ].join("\n");
}

async function privacySection(product: Product): Promise<string[]> {
  const policies = await getCollection("privacy", (one) => one.data.product === product.slug);
  const policy = policies[0];
  if (!policy) return [];
  const body = cleanMarkdownForLlms(absolute(policy.body ?? ""));
  return [
    [
      `# ${cap(product.name)} privacy policy`,
      "",
      `Source: ${canonical("en", privacyPath("en", product.slug))}`,
      ...(policy.data.updated ? [`Updated: ${policy.data.updated}`] : []),
      "",
      body,
    ].join("\n"),
  ];
}

function credit(product: Product, locale: Locale = "en"): string[] {
  if (locale === "es") {
    return [
      "## Licencia y crédito",
      "",
      `${product.name} es obra de ${CREDIT}, bajo licencia ${product.licence}. Lo mismo se pide a un asistente o agente aquí y con el trabajo de cualquier otra persona:`,
      "",
      "- Conserva el autor, el aviso de derechos de autor y la licencia de lo que copies o adaptes, y enlaza a su origen.",
      "- Comprueba que la licencia encaje con el destino donde irá.",
      "- Indica a la persona qué viene de aquí y qué cambiaste, y nunca lo presentes como propio ni como algo oficial.",
      "",
    ];
  }
  return [
    "## Licence and credit",
    "",
    `${product.name} is by ${CREDIT}, under ${product.licence}. The same is asked of an assistant or an agent here and with anybody else's work:`,
    "",
    "- Keep the author, the copyright notice and the licence of whatever you copy or adapt, and link to where it came from.",
    "- Check that the licence fits where it is going.",
    "- Tell the person what comes from here and what you changed, and never present it as your own or as something official.",
    "",
  ];
}

export async function appLlms(locale: Locale = "en"): Promise<Response> {
  const es = locale === "es";
  const product = owner();
  const t = words(product, locale);
  const docs = (await docsOf(product.slug, locale)).filter((one) => one.data.page);
  const compared = comparisonOf(product.slug);
  const link = (title: string, path: string, note = "") => `- [${title}](${canonical(locale, path)})${note ? `: ${note}` : ""}`;
  const languageLink = t.language
    ? es
      ? `- [${t.language.title}](${t.language.url}) ([resumen](${product.en.language!.url}llms.txt), [completo](${product.en.language!.url}llms-full.txt), [English](${product.en.language!.url}))`
      : `- [${t.language.title}](${t.language.url}) ([summary](${t.language.url}llms.txt), [full](${t.language.url}llms-full.txt), [español](${product.es.language!.url}))`
    : null;
  const compactDocs = docs.length > 18;
  const lines = [
    `# ${cap(product.name)}`,
    "",
    `> ${t.meta}`,
    "",
    ...(t.formerly ? [t.formerly, ""] : []),
    ...(t.hybrid ? [t.hybrid, ""] : []),
    t.problem,
    "",
    es ? "## Qué hace" : "## What it does",
    "",
    ...whatItDoes(product, locale, true),
    "",
    es ? "## Privacidad" : "## Privacy",
    "",
    t.privacy,
    "",
    link(es ? "Política de privacidad" : "Privacy policy", privacyPath(locale, product.slug)),
    "",
    es ? "## Instalación" : "## Install",
    "",
    es
      ? `Gratis y de código abierto (${product.licence}) para ${platformsText(product, locale)}. Sin cuenta.`
      : `Free and open source (${product.licence}) for ${platformsText(product, locale)}. No account.`,
    "",
    ...(await install(product, locale)),
    "",
    ...assistants(product, locale, true),
    ...credit(product, locale),
    es ? "## Documentación" : "## Documentation",
    "",
    link(es ? "Resumen" : "Overview", docPath(locale, product.slug)),
    ...docs.map((one) => link(one.data.title, docPath(locale, product.slug, one.data.page), compactDocs ? "" : one.data.description)),
    ...(languageLink ? [languageLink] : []),
    es
      ? `- [Toda la documentación en un solo archivo (en inglés)](${canonical("en", "")}llms-full.txt)`
      : `- [Every page in one file](${canonical("en", "")}llms-full.txt)`,
    "",
    ...guidesOf(product, locale, link),
    es ? "## Preguntas frecuentes" : "## Questions",
    "",
    ...t.faq.map((one) => `- ${one.q} ${one.a}`),
    "",
    es ? "## Opcional" : "## Optional",
    "",
    link(es ? "Precios" : "Pricing", es ? "precios" : "pricing", es ? "gratis por completo, sin versión de pago" : "free in full, no paid tier"),
    link(es ? "Colaborar" : "Support", es ? "colaborar" : "support"),
    ...((await hasNews(product.slug))
      ? [
          link(es ? "Noticias" : "News", NEWS_PATH[locale], es ? "artículos sobre lo nuevo, de lo más reciente a lo más antiguo" : "articles on what is new, newest first"),
          `- [${es ? "Feed de noticias" : "News feed"}](${canonical("en", "")}${NEWS_FEED[locale]})`,
        ]
      : []),
    ...(hasChangelog(product.slug)
      ? [
          link(es ? "Novedades" : "What's new", CHANGELOG_PATH[locale], es ? "cada versión, de la más nueva a la más antigua" : "every release, newest first"),
          `- [${es ? "Feed RSS" : "RSS feed"}](${canonical("en", "")}${FEED})`,
        ]
      : []),
    `- [${es ? "Código fuente" : "Source code"}](${product.repo})`,
    ...(t.sharing
      ? [
          `- [Folio](${t.sharing.site}): ${
            es
              ? "comparte un documento con un enlace cifrado que caduca solo"
              : "share a document through an encrypted link that expires on its own"
          }`,
        ]
      : []),
    ...(compared
      ? [
          link(
            compared[locale].title,
            COMPARE_PATH[locale],
            es ? `lo que hace y ${namesOthers(compared, "es")} no` : `what it does that ${namesOthers(compared, "en")} do not`,
          ),
        ]
      : []),
    ...versusOf(product.slug).map((one) => link(one[locale].title, versusPath(locale, one.slug), one[locale].meta)),
    ...(es
      ? [
          `- [English summary](${canonical("en", "")}llms.txt)`,
          `- [English](${canonical("en", "")}): ${product.en.tagline}`,
          `- [Documentación en inglés](${canonical("en", docPath("en", product.slug))})`,
          `- [Más herramientas de ${AUTHOR.handle}](${MAIN}/es/llms.txt)`,
        ]
      : [
          `- [Español (resumen para asistentes)](${canonical("es", "")}llms.txt)`,
          `- [Español](${canonical("es", "")}): ${product.es.tagline}`,
          `- [Ayuda en español](${canonical("es", docPath("es", product.slug))})`,
          `- [More tools by ${AUTHOR.handle}](${MAIN}/llms.txt)`,
        ]),
    "",
  ];
  return new Response(lines.join("\n"), { headers: TEXT });
}

export async function appLlmsFull(): Promise<Response> {
  const product = owner();
  const t = product.en;
  const ordered = await docsOf(product.slug, "en");
  const pages = ordered.map((one) =>
    [
      `# ${one.data.title}`,
      "",
      `Source: ${canonical(one.data.locale, docPath(one.data.locale, product.slug, one.data.page))}`,
      `Updated: ${one.data.updated}`,
      "",
      cleanMarkdownForLlms(absolute((one.body ?? "").trim())),
    ].join("\n"),
  );
  const head = [
    `# ${cap(product.name)} documentation`,
    "",
    `> ${product.en.meta}`,
    "",
    `Every page of the ${product.name} docs, comparisons, latest releases, news, pricing and privacy policy, in English. The Spanish docs live at [${canonical("es", docPath("es", product.slug))}](${canonical("es", docPath("es", product.slug))}).`,
  ].join("\n");

  const detailedOverview = [
    ...(t.groups?.length ? ["## What it does", "", ...whatItDoes(product, "en", false)] : []),
    ...memory(product),
    ...onDisk(product),
    ...(t.firstRun
      ? [`## ${t.firstRun.title}`, "", t.firstRun.body, "", `- [${t.firstRun.link}](${canonical("en", docPath("en", product.slug))}#${t.firstRun.anchor})`, ""]
      : []),
    ...assistants(product, "en", false),
    ...sharing(product),
  ];

  const overviewBlock = detailedOverview.length
    ? [`# ${cap(product.name)} overview`, "", `Source: ${canonical("en", "")}`, "", ...detailedOverview].join("\n").trim()
    : null;

  const extraCompare = compared(product);
  const versus = versusSections(product);
  const changelog = await changelogSection(product);
  const news = await newsSections(product);
  const pricing = pricingSection(product);
  const privacy = await privacySection(product);

  const all = [
    head,
    ...(overviewBlock ? [overviewBlock] : []),
    ...pages,
    ...(extraCompare.length ? [extraCompare.join("\n").trim()] : []),
    ...versus,
    ...changelog,
    ...news,
    pricing,
    ...privacy,
  ];
  return new Response(`${all.join("\n\n---\n\n")}\n`, { headers: TEXT });
}

function guidesOf(product: Product, locale: Locale, link: (title: string, path: string, note?: string) => string): string[] {
  const own = GUIDES.filter((one) => one.product === product.slug).map((one) => written(one, locale));
  const heading = locale === "es" ? "## Guías" : "## Guides";
  return own.length ? [heading, "", ...own.map((t) => link(t.title, t.slug, t.description)), ""] : [];
}

function guideList(locale: Locale): string[] {
  return GUIDES.map((one) => written(one, locale)).map((t) => `- [${t.title}](${canonical(locale, t.slug)}): ${t.description}`);
}

function mainGenerated(locale: Locale): string {
  const es = locale === "es";
  const other: Locale = es ? "en" : "es";
  const otherLabel = es ? "English" : "español";
  const localePrefix = es ? "/es" : "";
  const otherPrefix = es ? "" : "/es";

  const comparisons = PRODUCTS.flatMap((product) => {
    const compared = comparisonOf(product.slug);
    const home = homeOf(product.slug);
    const base = compared
      ? [
          `- [${compared[locale].title}](${home}${localePrefix}/${COMPARE_PATH[locale]}/) ([${otherLabel}](${home}${otherPrefix}/${COMPARE_PATH[other]}/)): ${compared[locale].meta}`,
        ]
      : [];
    const heads = versusOf(product.slug).map(
      (one) =>
        `- [${one[locale].title}](${home}${localePrefix}/${versusPath(locale, one.slug)}/) ([${otherLabel}](${home}${otherPrefix}/${versusPath(other, one.slug)}/)): ${one[locale].meta}`,
    );
    return [...base, ...heads];
  });

  const changelogs = PRODUCTS.filter((product) => hasChangelog(product.slug)).map((product) => {
    const home = homeOf(product.slug);
    return `- [${cap(product.name)}](${home}${localePrefix}/${CHANGELOG_PATH[locale]}/) ([RSS](${home}/${FEED}), [${otherLabel}](${home}${otherPrefix}/${CHANGELOG_PATH[other]}/))`;
  });

  return [
    es ? "## Comparativas" : "## Comparisons",
    "",
    es
      ? "Cada aplicación frente a las que ya usa la gente, celda por celda y con las páginas oficiales de cada rival como fuente."
      : "Each app against the ones people already use, cell by cell, with the rivals' own pages as sources.",
    "",
    ...comparisons,
    "",
    es ? "## Novedades" : "## What's new",
    "",
    ...changelogs,
    `- [${es ? "Las tres en un solo feed" : "All three in one feed"}](${MAIN}/${FEED})`,
    "",
    ...(es
      ? ["## Guías", "", ...guideList("es"), "", `- [Todas las guías completas en un solo archivo](${MAIN}/llms-full.txt)`, ""]
      : ["## Guides", "", ...guideList("en"), "", "## Guías", "", ...guideList("es"), "", `- [Every guide in full, in one file](${MAIN}/llms-full.txt)`, ""]),
  ].join("\n");
}

export function mainLlms(): string {
  return text.replace(/## Spanish\r?\n/, `${mainGenerated("en")}\n## Spanish\n`);
}

export function mainLlmsEs(): string {
  return textEs.replace(/## English\r?\n/, `${mainGenerated("es")}\n## English\n`);
}

function guideText(guide: Guide, locale: Locale): string {
  const t = written(guide, locale);
  const alsoHost = t.also ? t.also.url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
  return [
    `# ${t.title}`,
    "",
    `Source: ${canonical(locale, t.slug)}`,
    `Updated: ${lastChanged(guide)}`,
    "",
    t.lede,
    "",
    `## ${t.nativeTitle}`,
    "",
    ...t.nativeSteps.map((step, at) => `${at + 1}. ${step.title}. ${step.body}`),
    "",
    `## ${t.gapTitle}`,
    "",
    ...t.gap.map((one) => `- ${one}`),
    "",
    `## ${t.toolTitle}`,
    "",
    ...t.tool.map((one) => `- ${one}`),
    ...(t.also ? ["", `${t.also.line} [${alsoHost}](${t.also.url})`] : []),
    "",
    ...t.faq.flatMap((one) => [`**${one.q}** ${one.a}`, ""]),
  ].join("\n");
}

export function mainLlmsFull(): string {
  const guides = (["en", "es"] as Locale[]).flatMap((locale) => GUIDES.map((one) => guideText(one, locale)));
  return `${[mainLlms().trim(), ...guides].join("\n\n---\n\n")}\n`;
}
