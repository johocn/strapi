/**
 * 构建后生成 sitemap.xml / robots.txt / llms.txt
 * 数据源：dist 目录里已预渲染的 index.html（4 语种 × 全部页面）
 */
import { readdir, writeFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const DIST = new URL("../dist/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const ORIGIN = (process.env.VITE_SITE_ORIGIN || "https://visit.joho.cn").replace(/\/$/, "");
const LOCALES = ["en", "ja", "ko", "ru", "zh", "fr", "es", "de"];

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else if (entry.name === "index.html") out.push(full);
  }
  return out;
}

function toPath(file) {
  const rel = relative(DIST, file).split(sep).join("/");
  const dir = rel.replace(/index\.html$/, "").replace(/\/$/, "");
  return dir ? `/${dir}` : "/";
}

/** /en/venues/stadium → 去掉语言前缀，得到内容路径 */
function stripLocale(path) {
  const parts = path.split("/").filter(Boolean);
  if (LOCALES.includes(parts[0])) return "/" + parts.slice(1).join("/");
  return path;
}

const files = await walk(DIST);
const paths = files.map(toPath).filter((p) => p !== "/" && p !== "/preview").sort();

/** 每个 URL 输出 4 语种 alternates + x-default */
const urlEntries = paths
  .map((path) => {
    const contentPath = stripLocale(path);
    const alternates = LOCALES.map(
      (l) =>
        `    <xhtml:link rel="alternate" hreflang="${l}" href="${ORIGIN}/${l}${contentPath === "/" ? "" : contentPath}"/>`,
    ).join("\n");
    return `  <url>
    <loc>${ORIGIN}${path}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
${alternates}
  </url>`;
  })
  .join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>
`;

const robots = `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;

const llms = `# Changchun Games Visitor Guide

> ${ORIGIN} — a multilingual visitor guide to the Changchun Summer World University Games and Jilin province.

Languages: English, 日本語, 한국어, Русский. Language is chosen automatically from the visitor's country and can be switched manually.

## Sections
- The Games: schedule, sports and ticketing notes
- Venues: six arenas with metro, shuttle and accessibility details
- Living in Changchun: climate, food, payments, transport, etiquette and safety
- Explore Jilin: Jingyue Lake, Changchun Film Museum, Changbai Mountain, Ice & Snow World
- Where to stay: hotels by budget with travel times and booking links
- Itineraries: 3, 5 and 7 day trips built around the competition schedule

## Key pages
${paths
  .filter((p) => p.startsWith("/en"))
  .map((p) => `- ${ORIGIN}${p}`)
  .join("\n")}

Note: schedule, ticket and venue details follow the official organising committee announcements.
`;

await writeFile(join(DIST, "sitemap.xml"), sitemap, "utf8");
await writeFile(join(DIST, "robots.txt"), robots, "utf8");
await writeFile(join(DIST, "llms.txt"), llms, "utf8");

const info = await stat(join(DIST, "sitemap.xml"));
console.log(`[seo] ${paths.length} urls → sitemap.xml (${info.size}B), robots.txt, llms.txt`);
