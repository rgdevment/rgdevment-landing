import { appendFileSync, cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rehypeHeadingIds, unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeKatex from 'rehype-katex';
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize';
import remarkMath from 'remark-math';
import sharp from 'sharp';
import { PRODUCTS as CATALOG } from './src/content/products.ts';
import { HOMES, MAIN, homeOf, redirects, relocate, renamed, updates } from './src/hosts.ts';
import { contentSecurityPolicy } from './scripts/csp.mjs';
import { buildRoutesJson, writeMarkdownPages } from './scripts/markdown-for-agents.mjs';

const PRODUCTS = Object.values(HOMES);

// Anyone allowed to edit a wiki writes onto this origin, so only GitHub's own safe subset survives.
const wikiSafe = {
  ...defaultSchema,
  clobberPrefix: '',
  attributes: {
    ...defaultSchema.attributes,
    pre: [...(defaultSchema.attributes.pre ?? []), 'style', 'dataLanguage'],
    span: [...(defaultSchema.attributes.span ?? []), 'style'],
  },
};

function rehypeRelocate(product) {
  const walk = (node) => {
    if (node.tagName === 'a' && typeof node.properties?.href === 'string') {
      node.properties.href = relocate(node.properties.href, product);
    }
    node.children?.forEach(walk);
  };
  return () => walk;
}

// Cloudflare rewrites addresses into /cdn-cgi/l/email-protection links that crawlers report as 404; these comments tell it to leave them.
function rehypePlainEmails() {
  const walk = (node) => {
    node.children = node.children?.flatMap((child) => {
      walk(child);
      const mail = child.tagName === 'a' && String(child.properties?.href).startsWith('mailto:');
      return mail ? [{ type: 'comment', value: 'email_off' }, child, { type: 'comment', value: '/email_off' }] : [child];
    });
  };
  return walk;
}

// A table wider than a phone scrolls in its own box instead of pushing the whole page sideways.
function rehypeWideTables() {
  const walk = (node) => {
    node.children = node.children?.map((child) => {
      walk(child);
      return child.tagName === 'table' ? element('div', ['overflow-x-auto'], [child]) : child;
    });
  };
  return walk;
}

const CALLOUT = {
  en: { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' },
  es: { NOTE: 'Nota', TIP: 'Consejo', IMPORTANT: 'Importante', WARNING: 'Atención', CAUTION: 'Cuidado' },
};

const writtenIn = (file) => (/[\\/]es(?:[\\/]|\.md$)/.test(String(file?.path ?? '')) ? 'es' : 'en');

const element = (tagName, className, children) => ({ type: 'element', tagName, properties: className ? { className } : {}, children });

function rehypeCallouts() {
  return (tree, file) => {
    const words = CALLOUT[writtenIn(file)];
    const walk = (node) => {
      node.children?.forEach(walk);
      if (node.tagName !== 'blockquote') return;
      const first = node.children.find((one) => one.type === 'element');
      const opening = first?.tagName === 'p' ? first.children[0] : null;
      const kind = opening?.type === 'text' && opening.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][^\S\n]*\n?/i);
      if (!kind) return;
      opening.value = opening.value.slice(kind[0].length);
      while (first.children[0] && (first.children[0].tagName === 'br' || first.children[0].value === '')) first.children.shift();
      if (!first.children.length) node.children.splice(node.children.indexOf(first), 1);
      const name = kind[1].toUpperCase();
      node.tagName = 'aside';
      node.properties = { className: ['callout', `callout-${name.toLowerCase()}`] };
      node.children.unshift(element('p', ['callout-title'], [{ type: 'text', value: words[name] }]));
    };
    walk(tree);
  };
}

function rehypeFigures() {
  const walk = (node) => {
    node.children?.forEach((child, at) => {
      const held = child.tagName === 'p' ? child.children.filter((one) => one.type !== 'text' || one.value.trim()) : [];
      const picture = held.length === 1 && held[0].tagName === 'img' ? held[0] : null;
      const caption = picture?.properties?.title;
      if (!caption) return walk(child);
      delete picture.properties.title;
      node.children[at] = element('figure', null, [picture, element('figcaption', null, [{ type: 'text', value: String(caption) }])]);
    });
  };
  return walk;
}

// Astro 6 stopped trimming the hyphen a heading id ends in (a heading ending in «@» gave `…-con`, now `…-con-`); links into the wikis expect the old ids.
function rehypeHeadingIdsTrimmed() {
  return (tree, file) => {
    const trim = (id) => (typeof id === 'string' && id.endsWith('-') ? id.slice(0, -1) : id);
    const walk = (node) => {
      if (/^h[1-6]$/.test(node.tagName ?? '') && node.properties) node.properties.id = trim(node.properties.id);
      node.children?.forEach(walk);
    };
    walk(tree);
    file.data.astro?.headings?.forEach((heading) => {
      heading.slug = trim(heading.slug);
    });
  };
}

// A screenshot with its size reserved does not push the text down when it arrives; the first may be what people see.
function rehypeImages() {
  return async (tree) => {
    const images = [];
    const walk = (node) => {
      if (node.tagName === 'img') images.push(node);
      node.children?.forEach(walk);
    };
    walk(tree);
    await Promise.all(
      images.map(async ({ properties }, at) => {
        properties.decoding = 'async';
        if (at > 0) properties.loading = 'lazy';
        if (properties.width || !String(properties.src).startsWith('/docs-assets/')) return;
        try {
          const { width, height } = await sharp(`./public${properties.src}`).metadata();
          Object.assign(properties, { width, height });
          const small = String(properties.src).replace(/\.webp$/, '-720.webp');
          if (small !== properties.src && width > 720 && existsSync(`./public${small}`)) {
            properties.srcSet = `${small} 720w, ${properties.src} ${width}w`;
            properties.sizes = '(min-width: 820px) 768px, calc(100vw - 2.5rem)';
          }
        } catch (error) {
          console.warn(`docs: ${properties.src} has no reserved size: ${error.message}`);
        }
      }),
    );
  };
}

const versionOf = (name) => JSON.parse(readFileSync(`./node_modules/${name}/package.json`, 'utf8')).version;
const MERMAID = `_astro/mermaid-${versionOf('mermaid')}`;
const KATEX = `_astro/katex-${versionOf('katex')}`;

function scanHtml(root) {
  let mermaid = false;
  let math = false;
  const walk = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (mermaid && math) return;
      const full = join(folder, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) {
        const html = readFileSync(full, 'utf8');
        if (!mermaid && (html.includes('<code class="language-mermaid"') || html.includes('data-language="mermaid"'))) mermaid = true;
        if (!math && (html.includes('/katex.min.css"') || html.includes('class="katex"'))) math = true;
      }
    }
  };
  walk(root);
  return { mermaid, math };
}

// Mermaid and KaTeX ship already built and are copied only into sites whose compiled HTML actually references them.
function vendored() {
  return {
    name: 'vendored',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        const dev = command === 'dev';
        updateConfig({
          vite: {
            define: {
              'import.meta.env.MERMAID_URL': JSON.stringify(dev ? '/node_modules/mermaid/dist/mermaid.esm.min.mjs' : `/${MERMAID}/mermaid.esm.min.mjs`),
              'import.meta.env.KATEX_CSS': JSON.stringify(dev ? '/node_modules/katex/dist/katex.min.css' : `/${KATEX}/katex.min.css`),
            },
          },
        });
      },
      'astro:build:done': ({ dir }) => {
        const to = (path) => new URL(path, dir);
        const used = scanHtml(fileURLToPath(dir));
        if (used.mermaid) {
          cpSync('./node_modules/mermaid/dist/mermaid.esm.min.mjs', to(`${MERMAID}/mermaid.esm.min.mjs`));
          cpSync('./node_modules/mermaid/dist/chunks/mermaid.esm.min', to(`${MERMAID}/chunks/mermaid.esm.min`), {
            recursive: true,
            filter: (path) => !path.endsWith('.map'),
          });
        }
        if (used.math) {
          cpSync('./node_modules/katex/dist/katex.min.css', to(`${KATEX}/katex.min.css`));
          cpSync('./node_modules/katex/dist/fonts', to(`${KATEX}/fonts`), {
            recursive: true,
            filter: (path) => !/\.(?:woff|ttf)$/.test(path),
          });
        }
      },
    },
  };
}

export function shared({ product = null } = {}) {
  return {
    trailingSlash: 'always',
    // Astro 7 defaults to 'jsx', which drops the space between inline elements; the pages are written for the old collapsing.
    compressHTML: true,
    integrations: [],
    vite: { plugins: [tailwindcss()] },
    image: { layout: 'constrained' },
    markdown: {
      syntaxHighlight: { type: 'shiki', excludeLangs: ['math', 'mermaid'] },
      // Astro 7 renders Markdown with Sätteri by default; these remark and rehype plugins need the unified pipeline.
      processor: unified({
        remarkPlugins: [[remarkMath, { singleDollarTextMath: false }]],
        rehypePlugins: [
          [rehypeSanitize, wikiSafe],
          rehypeCallouts,
          rehypeFigures,
          rehypeKatex,
          rehypeRelocate(product),
          rehypePlainEmails,
          rehypeWideTables,
          rehypeImages,
          rehypeHeadingIds,
          rehypeHeadingIdsTrimmed,
          [
            rehypeAutolinkHeadings,
            {
              behavior: 'append',
              test: ['h2', 'h3', 'h4'],
              properties: { className: ['heading-anchor'], ariaHidden: 'true', tabIndex: -1 },
              content: { type: 'text', value: '#' },
            },
          ],
        ],
      }),
    },
  };
}

// Supporting is the same for every app, so each app's site sends it to the one page on the main site.
const SUPPORT_MOVED = {
  '/support/': `${MAIN}/support/`,
  '/es/colaborar/': `${MAIN}/es/colaborar/`,
  '/es/apoyar/': `${MAIN}/es/colaborar/`,
};

// The three pages of the short home lasted a day; their addresses go back to the home.
const TOPIC_GONE = {
  tisty: {
    '/with-your-agent/': '/',
    '/on-your-own/': '/',
    '/your-data/': '/',
    '/es/con-tu-agente/': '/es/',
    '/es/solo-para-ti/': '/es/',
    '/es/tus-datos/': '/es/',
  },
};

// Tisty's help renamed Assistants → Agents in v1.50.2, and Markdown pages moved to markdown.tisty.app.
const HELP_MOVED = {
  tisty: {
    '/docs/assistants-and-mcp/': '/docs/agents-and-mcp/',
    '/es/ayuda/asistentes-y-mcp/': '/es/ayuda/agentes-y-mcp/',
    '/es/ayuda/que-puede-hacer-un-asistente/': '/es/ayuda/que-puede-hacer-un-agente/',
    '/docs/tisty-markdown/': 'https://markdown.tisty.app/',
    '/docs/callouts-and-highlights/': 'https://markdown.tisty.app/quotes-and-callouts',
    '/docs/code-blocks/': 'https://markdown.tisty.app/code-blocks',
    '/docs/diagrams-mermaid/': 'https://markdown.tisty.app/diagrams-formulas-and-widgets',
    '/docs/math/': 'https://markdown.tisty.app/diagrams-formulas-and-widgets',
    '/docs/link-cards/': 'https://markdown.tisty.app/links',
    '/docs/tables/': 'https://markdown.tisty.app/tables',
    '/es/ayuda/lenguaje-tisty/': 'https://markdown.tisty.app/es/',
    '/es/ayuda/avisos-y-destacados/': 'https://markdown.tisty.app/es/citas-y-avisos',
    '/es/ayuda/bloques-de-codigo/': 'https://markdown.tisty.app/es/bloques-de-codigo',
    '/es/ayuda/diagramas-mermaid/': 'https://markdown.tisty.app/es/diagramas-formulas-y-widgets',
    '/es/ayuda/formulas/': 'https://markdown.tisty.app/es/diagramas-formulas-y-widgets',
    '/es/ayuda/tarjetas-de-enlace/': 'https://markdown.tisty.app/es/enlaces',
    '/es/ayuda/tablas/': 'https://markdown.tisty.app/es/tablas',
  },
};

// Tisty's first news pages were one per version, and every version is told in the changelog now.
const NEWS_BY_VERSION = {
  tisty: ['1.30.0', '1.30.2', '1.31.0', '1.31.3', '1.31.5', '1.32.0', '1.32.1', '1.33.0', '1.34.0', '1.34.1', '1.35.0', '1.36.0', '1.36.1', '1.36.2', '1.37.0', '1.37.1', '1.38.0', '1.39.0', '1.40.0', '1.41.0', '1.42.0', '1.43.0', '1.44.0', '1.44.1', '1.45.0', '1.46.0'],
};

const newsMoved = (product) =>
  Object.fromEntries(
    (NEWS_BY_VERSION[product] ?? []).flatMap((version) => [
      [`/news/${version}/`, '/changelog/'],
      [`/es/noticias/${version}/`, '/es/novedades/'],
    ]),
  );

const MAIN_ONLY = ['favicon.svg', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'social.png', 'social-es.png', 'avatar-mario.webp'];

async function favicon(png) {
  const sizes = [16, 32, 48];
  const frames = await Promise.all(sizes.map((size) => sharp(png).resize(size, size).png().toBuffer()));
  const head = Buffer.alloc(6 + 16 * frames.length);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(frames.length, 4);
  let offset = head.length;
  frames.forEach((frame, at) => {
    const entry = 6 + 16 * at;
    head.writeUInt8(sizes[at], entry);
    head.writeUInt8(sizes[at], entry + 1);
    head.writeUInt16LE(1, entry + 4);
    head.writeUInt16LE(32, entry + 6);
    head.writeUInt32LE(frame.length, entry + 8);
    head.writeUInt32LE(offset, entry + 12);
    offset += frame.length;
  });
  return Buffer.concat([head, ...frames]);
}

// public/ is shared, so each site drops what belongs only to the others and builds its own manifest/favicon icons.
export function ownFiles(product = null) {
  return {
    name: 'own-files',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const at = (path) => new URL(path, dir);
        const emitMarkdownAndRoutes = () => {
          writeMarkdownPages(fileURLToPath(dir), product ? homeOf(product) : MAIN);
          writeFileSync(at('_routes.json'), `${JSON.stringify(buildRoutesJson(), null, 2)}\n`);
        };
        if (!product) {
          writeFileSync(at('_redirects'), redirects() + renamed({ '/en/': '/' }));
          appendFileSync(at('_headers'), `\n/*\n  Content-Security-Policy: ${contentSecurityPolicy(dir)}\n`);
          rmSync(at('docs-assets/'), { recursive: true, force: true });
          const appOnly = (name) =>
            PRODUCTS.some((one) => name.startsWith(`${one}-`)) && !name.includes('-social');
          readdirSync(at('.'))
            .filter(appOnly)
            .forEach((path) => rmSync(at(path), { force: true }));
          emitMarkdownAndRoutes();
          return;
        }
        const others = PRODUCTS.filter((one) => one !== product);
        const foreign = (name) => others.some((one) => name.startsWith(`${one}-`) || name.startsWith(`${one}.`));
        const drop = [
          ...MAIN_ONLY,
          ...readdirSync(at('.')).filter(foreign),
          ...readdirSync(at('icons/')).filter((name) => name.endsWith('.ico')).map((name) => `icons/${name}`),
          ...(existsSync(at('docs-assets/'))
            ? readdirSync(at('docs-assets/')).filter((name) => !name.startsWith(`${product}-`)).map((name) => `docs-assets/${name}`)
            : []),
        ];
        const icon = CATALOG.find((one) => one.slug === product).icon;
        drop.forEach((path) => rmSync(at(path), { force: true }));
        writeFileSync(at('favicon.ico'), await favicon(`./public${icon}`));
        await Promise.all([
          ...[192, 512].map(async (size) =>
            writeFileSync(at(`icon-${size}.png`), await sharp(`./public${icon}`).resize(size, size).png({ compressionLevel: 9 }).toBuffer()),
          ),
          (async () =>
            writeFileSync(at('apple-touch-icon.png'), await sharp(`./public${icon}`).resize(180, 180).png({ compressionLevel: 9 }).toBuffer()))(),
        ]);
        writeFileSync(at('_redirects'), updates(product) + renamed({ '/en/': '/', ...SUPPORT_MOVED, ...HELP_MOVED[product], ...TOPIC_GONE[product], ...newsMoved(product) }));
        emitMarkdownAndRoutes();
      },
    },
  };
}

export function ownSite(product) {
  const base = shared({ product });
  return {
    ...base,
    integrations: [...base.integrations, vendored(), ownFiles(product)],
    site: homeOf(product),
    srcDir: './src/sites/app',
    outDir: `./dist-${product}`,
    cacheDir: `./node_modules/.astro-${product}`,
  };
}
