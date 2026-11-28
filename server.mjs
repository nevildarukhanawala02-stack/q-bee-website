// Tiny static server for the Project Q marketing site. No dependencies.
import { createServer } from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { resolve, join, sep, extname } from "node:path";
const root = resolve("public");
const T = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp4": "video/mp4", ".webm": "video/webm" };
createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(405); return res.end(); }
  let p; try { p = decodeURIComponent(new URL(req.url, "http://x").pathname); } catch { res.writeHead(400); return res.end(); }
  if (p === "/api/health") { res.writeHead(200, { "content-type": "application/json" }); return res.end('{"ok":true}'); }
  if (p.endsWith("/")) p += "index.html";
  if (!extname(p) && existsSync(join(root, p + ".html"))) p += ".html";
  const f = resolve(join(root, p));
  if (!f.startsWith(root + sep) || !T[extname(f)] || !existsSync(f) || !statSync(f).isFile()) { res.writeHead(404, { "content-type": "text/plain" }); return res.end("Not found"); }
  res.writeHead(200, { "content-type": T[extname(f)], "cache-control": "public, max-age=300", "x-content-type-options": "nosniff" });
  res.end(req.method === "HEAD" ? undefined : readFileSync(f));
}).listen(Number(process.env.PORT ?? 3000), "0.0.0.0", () => console.log("site up"));
