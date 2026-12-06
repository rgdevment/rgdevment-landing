import sharp from "sharp";
import { DOMAIN, HOME_PRODUCT, LOCALES, type Locale } from "./site";
import { PRODUCTS, type Product, cap, shotSrc } from "./content/products";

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
    name: cap(product.name),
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

export function cardRoutes() {
  return PRODUCTS.filter((one) => one.shot && (!HOME_PRODUCT || one.slug === HOME_PRODUCT)).flatMap((product) =>
    LOCALES.map((locale) => ({ params: { card: `${product.slug}-${locale}` }, props: { product, locale } })),
  );
}

export async function card({ props }: { props: { product: Product; locale: Locale } }): Promise<Response> {
  const png = await sharp(`./public${shotSrc(props.product, props.locale)}`)
    .resize(1200, 630, { fit: "cover" })
    .png({ compressionLevel: 9 })
    .toBuffer();
  return new Response(new Uint8Array(png), { headers: { "Content-Type": "image/png" } });
}
