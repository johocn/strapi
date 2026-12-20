/**
 * 冒烟检查：本地起静态服务，验证 4 语种关键页面、SEO 输出与静态资源可达。
 * 用法：npm run smoke
 */
import { createServer } from "node:http";
import { readFile, stat, readdir } from "node:fs/promises";
import { join, extname } from "node:path";

const DIST = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const PORT = Number(process.env.SMOKE_PORT || 4178);

// 动态探测构建产物中的 CSS 文件名（避免硬编码 hash 在每次重建后失配）
let cssRoute = "";
try {
  const files = await readdir(join(DIST, "assets"));
  const css = files.find((f) => /^style-.*\.css$/.test(f));
  if (css) cssRoute = `/assets/${css}`;
} catch {
  // 无 CSS 产物则跳过该项
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer(async (req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  const candidates = [join(DIST, url), join(DIST, url, "index.html")];
  for (const file of candidates) {
    try {
      const info = await stat(file);
      if (!info.isFile()) continue;
      const body = await readFile(file);
      res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
      res.end(body);
      return;
    } catch {
      // 继续尝试下一个候选
    }
  }
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("not found");
});

await new Promise((resolve) => server.listen(PORT, resolve));

const routes = [
  "/en",
  "/ja",
  "/ko",
  "/ru",
  "/en/games",
  "/en/venues",
  "/en/venues/stadium",
  "/ja/explore",
  "/ko/explore/changbai-mountain",
  "/ru/itineraries",
  "/ja/living",
  "/en/stay",
  "/ko/subscribe",
  "/en/privacy",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/img/hero-home.svg",
  ...(cssRoute ? [cssRoute] : []),
];

let failed = 0;
for (const route of routes) {
  const res = await fetch(`http://127.0.0.1:${PORT}${route}`);
  const body = res.status === 200 ? await res.text() : "";
  const hreflang = (body.match(/hreflang="[a-z-]+"/g) || []).length;
  const title = (body.match(/<title>(.*?)<\/title>/) || [])[1] || "-";
  const minLength = route.endsWith(".html") || !extname(route) ? 200 : 1;
  const ok = res.status === 200 && body.length >= minLength;
  if (!ok) failed += 1;
  console.log(
    `${ok ? "PASS" : "FAIL"} ${res.status.toString().padEnd(3)} ${route.padEnd(32)} hreflang=${hreflang} title=${title.slice(0, 40)}`,
  );
}

server.close();
console.log(failed === 0 ? "\n[smoke] all routes ok" : `\n[smoke] ${failed} route(s) failed`);
process.exit(failed === 0 ? 0 : 1);
