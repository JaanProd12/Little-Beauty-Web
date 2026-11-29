import SITE from "./site.js";

const cache = new Map();

function bodyOf(path) {
  if (!cache.has(path)) {
    const f = SITE[path];
    cache.set(path, f.text ? f.body : Uint8Array.from(atob(f.body), (c) => c.charCodeAt(0)));
  }
  return cache.get(path);
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Método no permitido", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    let path = decodeURIComponent(url.pathname);
    if (path.endsWith("/")) path += "index.html";
    if (!SITE[path]) path = "/index.html"; // las secciones viven en index.html

    const file = SITE[path];
    const headers = {
      "Content-Type": file.type,
      // HTML, CSS y JS se revalidan siempre para que los cambios se vean al instante;
      // las imágenes se guardan un día.
      "Cache-Control": file.type.startsWith("image/") ? "public, max-age=86400" : "no-cache",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    };
    return new Response(request.method === "HEAD" ? null : bodyOf(path), { headers });
  },
};
