// Tiny static server for the Project Q marketing site. No dependencies.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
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
  const size = statSync(f).size, base = { "content-type": T[extname(f)], "cache-control": "public, max-age=300", "x-content-type-options": "nosniff", "accept-ranges": "bytes" };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range ?? "");
  if (m && (m[1] || m[2])) {
    let start = m[1] ? Number(m[1]) : size - Number(m[2]), end = m[1] && m[2] ? Number(m[2]) : size - 1;
    end = Math.min(end, size - 1);
    if (start > end || start >= size) { res.writeHead(416, { "content-range": `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { ...base, "content-range": `bytes ${start}-${end}/${size}`, "content-length": end - start + 1 });
    return req.method === "HEAD" ? res.end() : createReadStream(f, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...base, "content-length": size });
  return req.method === "HEAD" ? res.end() : createReadStream(f).pipe(res);
}).listen(Number(process.env.PORT ?? 3000), "0.0.0.0", () => console.log("site up"));
