import { getCollection } from "astro:content";
import sharp from "sharp";
import { renderOgCardPng } from "../scripts/og-card.mjs";
import { describe } from "../scripts/wiki-meta.mjs";
import { comparisonOf } from "./content/compare";
import { GUIDES, written } from "./content/guides";
import { PRODUCTS, type Product, platformsText, shotSrc } from "./content/products";
import { versusOf } from "./content/versus";
import { homeOf } from "./hosts";
import { compareCardSlug, docCardSlug, guideCardSlug, guidesIndexCardSlug, pricingCardSlug, supportCardSlug, versusCardSlug } from "./og";
import { DOMAIN, HOME_PRODUCT, LOCALES, type Locale } from "./site";

const AI_SEARCH_BOTS = ["OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "PerplexityBot", "Applebot"];

export function robots(): Response {
  const rules = HOME_PRODUCT ? ["Allow: /", "Disallow: /pagefind/"] : ["Allow: /"];
  const groups = ["*", ...AI_SEARCH_BOTS].map((agent) => [`User-agent: ${agent}`, ...rules].join("\n"));
  return new Response(`${groups.join("\n\n")}\n\nSitemap: ${DOMAIN}/sitemap.xml\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

const STUDIO = {
  name: "rgment",
  description: "Free, open source desktop programs for Windows and macOS.",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
  ],
};

function app() {
  const product = PRODUCTS.find((one) => one.slug === HOME_PRODUCT);
  if (!product) return STUDIO;
  return {
    name: product.name,
    description: product.en.meta,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

export function manifest(): Response {
  const { name, description, icons } = app();
  const head = {
    name,
    short_name: name,
    description,
    start_url: "/",
    display: "browser",
    background_color: "#faf8f4",
    theme_color: "#faf8f4",
  };
  const rows = icons.map((one) => `    { "src": "${one.src}", "sizes": "${one.sizes}", "type": "${one.type}" }`);
  const body = `${JSON.stringify(head, null, 2).slice(0, -2)},\n  "icons": [\n${rows.join(",\n")}\n  ]\n}\n`;
  return new Response(body, {
    headers: { "Content-Type": "application/manifest+json" },
  });
}

type ShotCard = { kind: "shot"; product: Product; locale: Locale };
type GeneratedCard = {
  kind: "generated";
  eyebrow: string;
  title: string;
  subtitle: string;
  domain: string;
  footerNote: string;
  accent: string;
  iconPath?: string;
};
type CardProps = ShotCard | GeneratedCard;

const EVERY_APP: Pick<Product, "platforms"> = { platforms: ["Windows", "macOS"] };

function footerNote(locale: Locale, product: Pick<Product, "platforms"> = EVERY_APP): string {
  const on = platformsText(product, locale);
  return locale === "es" ? `Gratis y código abierto · ${on}` : `Free & open source · ${on.replace(" and ", " & ")}`;
}

export async function cardRoutes(): Promise<{ params: { card: string }; props: CardProps }[]> {
  const host = new URL(DOMAIN).host.replace(/^www\./, "");
  const owner = PRODUCTS.find((one) => one.slug === HOME_PRODUCT);
  const routes: { params: { card: string }; props: CardProps }[] = [];

  for (const product of PRODUCTS.filter((one) => one.shot && (!HOME_PRODUCT || one.slug === HOME_PRODUCT))) {
    for (const locale of LOCALES) {
      routes.push({ params: { card: `${product.slug}-${locale}` }, props: { kind: "shot", product, locale } });
    }
  }

  for (const locale of LOCALES) {
    const es = locale === "es";
    if (owner) {
      routes.push({
        params: { card: pricingCardSlug(locale) },
        props: {
          kind: "generated",
          eyebrow: `${owner.name} · ${es ? "Precios" : "Pricing"}`,
          title: es ? `${owner.name} es gratis, sin letra pequeña.` : `${owner.name} is free, with no small print.`,
          subtitle: es
            ? `${owner.name} es gratis por completo: sin versión de pago, sin prueba limitada, sin funciones bloqueadas y sin cuenta.`
            : `${owner.name} is free in full: no paid tier, no trial, no feature behind a wall and no account.`,
          domain: host,
          footerNote: footerNote(locale, owner),
          accent: owner.accentDark,
          iconPath: `./public${owner.icon}`,
        },
      });
    } else {
      routes.push({
        params: { card: `home-${locale}` },
        props: {
          kind: "generated",
          eyebrow: es ? "rgment · Portafolio" : "rgment · Portfolio",
          title: es ? "Mario Hidalgo, desarrollador Fullstack en Chile" : "Mario Hidalgo, full-stack developer in Chile",
          subtitle: es
            ? "Hago software por convicción, no por suscripción. Gratis y de código abierto."
            : "I make software out of conviction, not subscription. Free and open source.",
          domain: host,
          footerNote: "Tisty · TaBear · CoPanda",
          accent: "#f97c3d",
          iconPath: "./public/icon-192.png",
        },
      });
      routes.push({
        params: { card: pricingCardSlug(locale) },
        props: {
          kind: "generated",
          eyebrow: `rgment · ${es ? "Precios" : "Pricing"}`,
          title: es ? "Gratis, y sin letra pequeña." : "Free, and no small print.",
          subtitle: es
            ? "Todas las aplicaciones son gratuitas: sin versión de pago, sin prueba limitada y sin funciones guardadas detrás de un muro."
            : "Every application here is free: no paid tier, no limited trial, and nothing kept behind a wall.",
          domain: host,
          footerNote: footerNote(locale),
          accent: "#f97c3d",
          iconPath: "./public/icon-192.png",
        },
      });
      routes.push({
        params: { card: supportCardSlug(locale) },
        props: {
          kind: "generated",
          eyebrow: `rgment · ${es ? "Colaborar" : "Support"}`,
          title: es ? "Cómo colaborar" : "How to support",
          subtitle: es
            ? "Formas de ayudar a que estas herramientas sigan existiendo y sigan siendo gratis: las que no cuestan dinero y las que ayudan a cubrir lo que sí cuesta."
            : "Ways to help these tools keep existing and stay free: the ones that cost nothing, and the ones that help cover what does cost.",
          domain: host,
          footerNote: footerNote(locale),
          accent: "#f97c3d",
          iconPath: "./public/icon-192.png",
        },
      });
      routes.push({
        params: { card: guidesIndexCardSlug(locale) },
        props: {
          kind: "generated",
          eyebrow: `rgment · ${es ? "Guías" : "Guides"}`,
          title: es ? "Guías: navegadores, portapapeles y notas" : "Guides: browsers, clipboard and notes",
          subtitle: es
            ? "Cada guía empieza por el ajuste que tu sistema o la propia aplicación ya traen; después viene lo que ese ajuste no resuelve."
            : "Each guide starts with the setting your system or the application already carries. What it does not fix comes after.",
          domain: host,
          footerNote: footerNote(locale),
          accent: "#f97c3d",
          iconPath: "./public/icon-192.png",
        },
      });
    }
  }

  if (!owner) {
    for (const guide of GUIDES) {
      const product = PRODUCTS.find((one) => one.slug === guide.product)!;
      for (const locale of LOCALES) {
        const es = locale === "es";
        const t = written(guide, locale);
        routes.push({
          params: { card: guideCardSlug(guide.id, locale) },
          props: {
            kind: "generated",
            eyebrow: `${product.name} · ${es ? "Guía" : "Guide"}`,
            title: t.title,
            subtitle: t.seoDescription ?? t.description,
            domain: host,
            footerNote: footerNote(locale, product),
            accent: product.accentDark,
            iconPath: `./public${product.icon}`,
          },
        });
      }
    }
  } else {
    const compared = comparisonOf(owner.slug);
    if (compared) {
      for (const locale of LOCALES) {
        routes.push({
          params: { card: compareCardSlug(locale) },
          props: {
            kind: "generated",
            eyebrow: `${owner.name} · ${compared[locale].short}`,
            title: compared[locale].heading,
            subtitle: compared[locale].meta,
            domain: host,
            footerNote: footerNote(locale, owner),
            accent: owner.accentDark,
            iconPath: `./public${owner.icon}`,
          },
        });
      }
      for (const versus of versusOf(owner.slug)) {
        for (const locale of LOCALES) {
          routes.push({
            params: { card: versusCardSlug(versus.slug, locale) },
            props: {
              kind: "generated",
              eyebrow: `${owner.name} · ${compared[locale].short}`,
              title: versus[locale].heading,
              subtitle: versus[locale].seoMeta ?? versus[locale].meta,
              domain: host,
              footerNote: footerNote(locale, owner),
              accent: owner.accentDark,
              iconPath: `./public${owner.icon}`,
            },
          });
        }
      }
    }
  }

  const docs = await getCollection("docs", (one) => (HOME_PRODUCT ? one.data.product === HOME_PRODUCT : !homeOf(one.data.product)));
  for (const doc of docs) {
    const locale = doc.data.locale;
    const es = locale === "es";
    const product = PRODUCTS.find((one) => one.slug === doc.data.product);
    if (!product) continue;
    const heading = doc.data.page ? doc.data.title : es ? `Ayuda de ${product.name}` : `${product.name} documentation`;
    const subtitle =
      doc.data.seoDescription ||
      describe(doc.body ?? "", locale, { title: heading, product: product.name, section: doc.data.section }) ||
      doc.data.description ||
      heading;
    const eyebrow =
      doc.data.page && doc.data.section
        ? `${product.name} · ${doc.data.section}`
        : `${product.name} · ${es ? "Ayuda" : "Docs"}`;
    routes.push({
      params: { card: docCardSlug(product.slug, doc.data.page, locale) },
      props: {
        kind: "generated",
        eyebrow,
        title: heading,
        subtitle,
        domain: host,
        footerNote: footerNote(locale, product),
        accent: product.accentDark,
        iconPath: `./public${product.icon}`,
      },
    });
  }

  return routes;
}

export async function card({ props }: { props: CardProps }): Promise<Response> {
  const png =
    props.kind === "shot"
      ? await sharp(`./public${shotSrc(props.product, props.locale)}`)
          .resize(1200, 630, { fit: "cover" })
          .png({ compressionLevel: 9 })
          .toBuffer()
      : await renderOgCardPng(props);
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
