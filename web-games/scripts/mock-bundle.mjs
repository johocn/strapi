// 本地验证用 mock bundle 服务（零依赖）。
// 模拟 Strapi zhao-tour 的 /zhao-tour/v1/bundle 接口，按 locale 返回真实结构内容，
// 用于在没有可运行 Strapi（h.joho.cn 未部署 zhao-tour / 本地 SQLite 起不来）时，
// 端到端验证前端"构建期真实取数"链路：
//   VITE_STRAPI_BASE=http://127.0.0.1:4000 npm run build
// 验证后请把 src/content/_remote/index.ts 恢复为 {}（种子模式），不要提交 mock 数据。
import http from "node:http";

const PORT = Number(process.env.MOCK_PORT || 4000);
const LOCALES = ["en", "ja", "ko", "ru"];

function bundle(locale) {
  const tag = `[${locale}]`;
  return {
    data: {
      eventInfo: {
        editionName: `Mock ${tag} Games`,
        hostCity: `Changchun ${tag}`,
        motto: `Ice & Fire ${tag}`,
        summary: `Mock summary ${tag}`,
        body: [{ type: "paragraph", children: [{ type: "text", text: `Mock body paragraph ${tag}` }] }],
        coverImage: { url: "/uploads/mock-hero.png" },
        startDate: "2026-03-01",
        endDate: "2026-03-12",
        countdownTarget: "2026-03-01T00:00:00Z",
        participatingNations: 50,
        athletesCount: 3000,
        sportsCount: 12,
        officialSiteUrl: "https://example.com",
        ticketNotes: `ticket ${tag}`,
        spectatorNotes: `spectator ${tag}`,
        disclaimer: `disclaimer ${tag}`,
      },
      venues: [
        {
          slug: "central-stadium",
          title: `Central Stadium ${tag}`,
          summary: `venue summary ${tag}`,
          body: `venue body ${tag}`,
          coverImage: { url: "/uploads/mock-venue.png" },
          gallery: [{ url: "/uploads/mock-v1.png" }],
          capacity: 42000,
          district: "Nanguan",
          addressLocal: `地址 ${tag}`,
          addressEn: `1 Sports Road ${tag}`,
          lat: 43.8,
          lng: 125.3,
          sportsHosted: ["Athletics", "Football"],
          metroLines: [{ line: "M1", station: "Sports", walk: "6min" }],
          shuttleInfo: `shuttle ${tag}`,
          transportMinutesFromCenter: 18,
          accessible: true,
          accessibilityNotes: `step-free ${tag}`,
          nearbyAttractionSlugs: ["jingyue-lake"],
          nearbyHotelSlugs: ["grand-ice-hotel"],
          stayAreaLabel: `stay area ${tag}`,
          stayIntro: `stay intro ${tag}`,
        },
      ],
      attractions: [
        {
          slug: "jingyue-lake",
          title: `Jingyue Lake ${tag}`,
          summary: `lake ${tag}`,
          body: `attraction body ${tag}`,
          coverImage: null,
          seasonTags: ["winter", "summer"],
          durationHours: 4,
          distanceFromCityKm: 18,
          ticketPriceRange: "free",
          bestSeason: "summer",
          lat: 43.5,
          lng: 125.4,
          bookingLinks: [{ label: "Book", url: "https://example.com/book" }],
          isHighlight: true,
        },
      ],
      hotels: [
        {
          slug: "grand-ice-hotel",
          title: `Grand Ice ${tag}`,
          summary: `hotel ${tag}`,
          body: `hotel body ${tag}`,
          coverImage: null,
          starRating: 5,
          priceLevel: "luxury",
          priceRangeText: "$200",
          district: "Nanguan",
          transportToVenueMinutes: 10,
          foreignLanguageService: true,
          amenities: ["wifi", "pool"],
          bookingLinks: [],
        },
      ],
      itineraries: [
        {
          slug: "3day",
          title: `3-Day ${tag}`,
          summary: `itin ${tag}`,
          body: `itin body ${tag}`,
          coverImage: null,
          days: 3,
          theme: "games",
          dayPlans: [
            { day: 1, title: `Arrival ${tag}`, items: [{ time: "09:00", title: "Open", desc: "Ceremony", type: "match" }] },
          ],
          highlights: ["compact", "fun"],
        },
      ],
      cultureGuides: [
        {
          slug: "payment",
          title: `Payment ${tag}`,
          summary: `pay ${tag}`,
          body: `culture body ${tag}`,
          coverImage: null,
          gallery: [],
          topic: "payment",
          tips: [{ title: `Cash ${tag}`, text: "carry some" }],
          phraseCards: [{ local: "谢谢", roman: "xiexie", meaning: `thanks ${tag}` }],
        },
      ],
    },
  };
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === "/zhao-tour/v1/bundle") {
    const locale = url.searchParams.get("locale") || "en";
    if (!LOCALES.includes(locale)) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: "unknown locale" }));
      return;
    }
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(bundle(locale)));
    return;
  }
  res.writeHead(200, { "content-type": "application/json" });
  res.end(JSON.stringify({ ok: true, note: "mock-bundle server running" }));
});

server.listen(PORT, () => {
  console.log(`[mock-bundle] listening on http://127.0.0.1:${PORT} (locales: ${LOCALES.join(",")})`);
});
