import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.PREVIEW_PORT || 4180);
const BACKEND_HOST = process.env.BACKEND_HOST || "127.0.0.1";
const BACKEND_PORT = Number(process.env.BACKEND_PORT || 3000);
const OUT_DIR = path.resolve(process.cwd(), "out");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
};

const PROXY_PREFIXES = [
  "/api/",
  "/dashboard",
  "/verify-email",
  "/reset-password",
  "/admin",
];

function resolveStaticFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const safe = path.normalize(clean).replace(/^(\.\.[/\\])+/, "");
  let target = path.join(OUT_DIR, safe);
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return target;
  const idx = path.join(target, "index.html");
  if (fs.existsSync(idx) && fs.statSync(idx).isFile()) return idx;
  return null;
}

function proxyToBackend(req, res) {
  const proxyReq = http.request(
    {
      hostname: BACKEND_HOST,
      port: BACKEND_PORT,
      path: req.url,
      method: req.method,
      headers: {
        ...req.headers,
        host: `localhost:${PORT}`,
      },
    },
    (proxyRes) => {
      res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
      proxyRes.pipe(res, { end: true });
    }
  );
  proxyReq.on("error", (err) => {
    res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Backend preview proxy error: " + err.message }));
  });
  req.pipe(proxyReq, { end: true });
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  if (urlPath === "/preview" || urlPath.startsWith("/preview/")) {
    res.writeHead(404);
    res.end();
    return;
  }
  if (urlPath === "/app" || urlPath === "/app/") {
    res.writeHead(307, { Location: "/dashboard" });
    res.end();
    return;
  }
  const forceProxy = PROXY_PREFIXES.some((p) => urlPath === p || urlPath.startsWith(p));
  if (forceProxy) {
    return proxyToBackend(req, res);
  }
  const file = resolveStaticFile(urlPath);
  if (file) {
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
    return fs.createReadStream(file).pipe(res);
  }
  // Fall back to backend for circuspay-platform assets (e.g. /_next/static chunks)
  return proxyToBackend(req, res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Paystrax local preview proxy listening at http://localhost:${PORT}`);
});
