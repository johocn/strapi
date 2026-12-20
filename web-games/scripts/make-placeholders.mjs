/**
 * 生成主视觉占位图（离线矢量，避免外链失效）
 * 正式素材由运营在 Strapi 上传（zhao-oss → 阿里云 OSS）后，
 * 把 src/content/media.ts 里的路径替换为 OSS/CDN 地址即可。
 */
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const OUT = new URL("../public/img/", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");

const THEMES = [
  { file: "hero-home", label: "Changchun Games", motif: "stadium" },
  { file: "hero-games", label: "The Games", motif: "track" },
  { file: "hero-venues", label: "Venues", motif: "arena" },
  { file: "hero-living", label: "Living in Changchun", motif: "city" },
  { file: "hero-explore", label: "Explore Jilin", motif: "mountain" },
  { file: "hero-stay", label: "Where to Stay", motif: "hotel" },
  { file: "hero-itineraries", label: "Itineraries", motif: "route" },
  { file: "hero-practical", label: "Practical Info", motif: "compass" },
  { file: "hero-subscribe", label: "Plan My Trip", motif: "mail" },
];

function motifSvg(motif) {
  switch (motif) {
    case "stadium":
      return `<ellipse cx="760" cy="430" rx="330" ry="150" fill="none" stroke="#4FD1FF" stroke-opacity=".55" stroke-width="3"/>
  <ellipse cx="760" cy="430" rx="250" ry="110" fill="none" stroke="#FF6A3D" stroke-opacity=".45" stroke-width="2"/>
  <path d="M300 520 L760 120 L1220 520" fill="none" stroke="#ffffff" stroke-opacity=".35" stroke-width="3"/>`;
    case "track":
      return `<path d="M420 470 h680" stroke="#FF6A3D" stroke-opacity=".6" stroke-width="4"/>
  <path d="M420 500 h680" stroke="#4FD1FF" stroke-opacity=".5" stroke-width="4"/>
  <circle cx="470" cy="485" r="14" fill="#F5C34B" fill-opacity=".8"/>`;
    case "arena":
      return `<rect x="520" y="330" width="480" height="220" rx="40" fill="none" stroke="#4FD1FF" stroke-opacity=".55" stroke-width="3"/>
  <path d="M520 440 h480" stroke="#ffffff" stroke-opacity=".3" stroke-width="2"/>`;
    case "city":
      return `<rect x="480" y="380" width="90" height="180" fill="#ffffff" fill-opacity=".12"/>
  <rect x="600" y="320" width="110" height="240" fill="#ffffff" fill-opacity=".16"/>
  <rect x="740" y="400" width="80" height="160" fill="#ffffff" fill-opacity=".1"/>
  <rect x="850" y="350" width="120" height="210" fill="#ffffff" fill-opacity=".14"/>`;
    case "mountain":
      return `<path d="M380 540 L700 280 L1020 540 Z" fill="#ffffff" fill-opacity=".14"/>
  <path d="M560 540 L860 320 L1180 540 Z" fill="#4FD1FF" fill-opacity=".18"/>`;
    case "hotel":
      return `<rect x="560" y="300" width="360" height="300" rx="18" fill="none" stroke="#ffffff" stroke-opacity=".28" stroke-width="3"/>
  <g fill="#F5C34B" fill-opacity=".65"><rect x="600" y="350" width="50" height="50"/><rect x="690" y="350" width="50" height="50"/><rect x="780" y="350" width="50" height="50"/></g>`;
    case "route":
      return `<path d="M400 520 C 620 300, 900 560, 1140 340" fill="none" stroke="#FF6A3D" stroke-opacity=".6" stroke-width="4" stroke-dasharray="14 12"/>`;
    case "compass":
      return `<circle cx="760" cy="430" r="130" fill="none" stroke="#4FD1FF" stroke-opacity=".55" stroke-width="3"/>
  <path d="M760 320 L810 430 L760 540 L710 430 Z" fill="#F5C34B" fill-opacity=".7"/>`;
    default:
      return `<rect x="560" y="360" width="400" height="240" rx="20" fill="none" stroke="#ffffff" stroke-opacity=".3" stroke-width="3"/>
  <path d="M560 360 L760 480 L960 360" fill="none" stroke="#4FD1FF" stroke-opacity=".6" stroke-width="3"/>`;
  }
}

function svg({ file, label, motif }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1520 860" width="1520" height="860" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#081326"/>
      <stop offset="45%" stop-color="#0A2A66"/>
      <stop offset="100%" stop-color="#12408F"/>
    </linearGradient>
    <radialGradient id="glow" cx="70%" cy="25%" r="55%">
      <stop offset="0%" stop-color="#4FD1FF" stop-opacity=".55"/>
      <stop offset="100%" stop-color="#4FD1FF" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1520" height="860" fill="url(#g)"/>
  <rect width="1520" height="860" fill="url(#glow)"/>
  ${motifSvg(motif)}
  <text x="80" y="760" font-family="Noto Sans, system-ui, sans-serif" font-size="42" font-weight="700" fill="#ffffff" fill-opacity=".9">${label}</text>
  <text x="80" y="805" font-family="Noto Sans, system-ui, sans-serif" font-size="22" fill="#4FD1FF">Changchun · Jilin · China</text>
</svg>
`;
}

await mkdir(OUT, { recursive: true });
for (const theme of THEMES) {
  await writeFile(join(OUT, `${theme.file}.svg`), svg(theme), "utf8");
}
console.log(`[placeholders] ${THEMES.length} hero images → public/img/`);
