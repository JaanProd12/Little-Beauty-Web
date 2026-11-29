// Empaqueta el contenido de /public dentro del Worker (src/site.js).
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative, extname } from "node:path";

const ROOT = "public";
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
};
const TEXT = new Set([".html", ".css", ".js", ".svg"]);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

const entries = walk(ROOT).filter((f) => TYPES[extname(f).toLowerCase()]).map((f) => {
  const ext = extname(f).toLowerCase();
  const path = "/" + relative(ROOT, f).split("\\").join("/");
  const text = TEXT.has(ext);
  const body = text ? readFileSync(f, "utf8") : readFileSync(f).toString("base64");
  return `  ${JSON.stringify(path)}: { type: ${JSON.stringify(TYPES[ext])}, text: ${text}, body: ${JSON.stringify(body)} },`;
});

writeFileSync("src/site.js", `// Generado por scripts/build-worker.mjs — no editar a mano.\nexport default {\n${entries.join("\n")}\n};\n`);
console.log(`src/site.js: ${entries.length} archivos`);
