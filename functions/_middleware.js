const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};

const SKIP_PREFIXES = ["/api/", "/_astro/", "/pagefind/", "/og/", "/icons/", "/docs-assets/", "/.well-known/"];

export function prefersMarkdown(acceptHeader) {
  if (!acceptHeader || typeof acceptHeader !== "string") return false;
  let mdQ = -1;
  let htmlQ = -1;

  for (const rawPart of acceptHeader.split(",")) {
    const [rawType, ...params] = rawPart.trim().split(";");
    const type = rawType.trim().toLowerCase();
    if (type !== "text/markdown" && type !== "text/html") continue;

    let q = 1;
    for (const param of params) {
      const [k, v] = param.split("=").map((s) => s.trim().toLowerCase());
      if (k === "q") {
        const parsed = Number(v);
        q = Number.isFinite(parsed) && parsed >= 0 && parsed <= 1 ? parsed : 0;
      }
    }
    if (type === "text/markdown") mdQ = Math.max(mdQ, q);
    if (type === "text/html") htmlQ = Math.max(htmlQ, q);
  }

  return mdQ > 0 && mdQ >= htmlQ;
}

export function markdownAssetPath(pathname) {
  if (!pathname || typeof pathname !== "string") return null;
  if (!pathname.startsWith("/") || pathname.includes("//")) return null;
  if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) return null;

  const trimmed = pathname.replace(/\/+$/, "");
  const lastSegment = trimmed.slice(trimmed.lastIndexOf("/") + 1);
  if (lastSegment.includes(".")) return null;

  return trimmed ? `${trimmed}/index.md` : "/index.md";
}

export function estimateMarkdownTokens(text) {
  return Math.max(1, Math.ceil(String(text ?? "").length / 4));
}

export async function onRequest(context) {
  const { request, env, next } = context;
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  if (!prefersMarkdown(request.headers.get("Accept"))) return next();

  const url = new URL(request.url);
  const mdPath = markdownAssetPath(url.pathname);
  if (!mdPath || !env?.ASSETS?.fetch) return next();

  const assetUrl = new URL(url.origin);
  assetUrl.pathname = mdPath;
  const asset = await env.ASSETS.fetch(new Request(assetUrl.toString(), { method: "GET" }));
  if (!asset.ok) return next();

  const contentType = (asset.headers.get("Content-Type") ?? "").toLowerCase();
  if (contentType.includes("text/html")) return next();

  const body = await asset.text();
  if (!body.startsWith("---\n")) return next();

  const headers = new Headers({
    ...SECURITY_HEADERS,
    "Content-Type": "text/markdown; charset=utf-8",
    Vary: "Accept",
    "x-markdown-tokens": String(estimateMarkdownTokens(body)),
    "Content-Signal": "ai-train=yes, search=yes, ai-input=yes",
    "Cache-Control": "private, no-store",
  });

  return new Response(request.method === "HEAD" ? null : body, { status: 200, headers });
}
