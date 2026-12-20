import { img } from "./types";
import type { EventInfo } from "./types";

/**
 * 赛事信息：定位为「流量钩子」
 * 只保留日期 / 城市 / 口号 / 官方链接 / 倒计时 / 免责声明，
 * 不做逐日赛程与逐项目报道（时效强、维护成本高、赛后归零）。
 */
export const eventInfo: EventInfo = {
  editionName: {
    en: "Changchun Summer World University Games",
    ja: "長春サマーワールドユニバーシティゲームズ",
    ko: "창춘 하계 세계대학경기대회",
    ru: "Чанчуньская летняя Универсиада",
  },
  hostCity: { en: "Changchun, Jilin, China", ja: "中国・吉林・長春", ko: "중국 지린성 창춘", ru: "Чанчунь, Цзилинь, Китай" },
  motto: {
    en: "Young energy, winter homeland",
    ja: "若きエネルギー、冬のふるさと",
    ko: "젊은 에너지, 겨울의 고향",
    ru: "Молодая энергия, зимний край",
  },
  summary: {
    en: "Ten days of university sport across Changchun — and a city that doubles as your gateway to the snow forests, crater lakes and film heritage of Northeast China.",
    ja: "長春で10日間の大学スポーツの祭典。そのまま雪原・火口湖・映画遺産への玄関口にもなります。",
    ko: "창춘에서 열리는 10일간의 대학 스포츠 축제, 그리고 설원·화산호·영화 유산으로 향하는 관문.",
    ru: "Десять дней студенческого спорта в Чанчуне и город, который станет воротами к снежным лесам и вулканическим озёрам Северо-Востока Китая.",
  },
  body: {
    en: "Changchun hosts the Summer World University Games across a compact cluster of venues, with an athlete village connected by metro and dedicated shuttles. Beyond the competition, the city sits at the centre of a region built for slow travel: the forest lakes of Jingyue, the film studios that shaped Chinese cinema, and — two hours south — the ski slopes and crater lake of Changbai Mountain.\n\nMost visitors fly in for three or four days and leave wishing they had stayed a week. This guide exists for exactly that reason: it turns a competition trip into a full Jilin journey — where to stay, what to see between sessions, and how to reach the mountains.",
  },
  cover: img("cc-games-hero", 1600, 900),
  startDate: "2027-07-16",
  endDate: "2027-07-26",
  countdownTarget: "2027-07-16T19:30:00+08:00",
  nations: 168,
  athletes: 6500,
  sports: 18,
  officialSiteUrl: "https://www.fisu.net",
  ticketNotes: {
    en: "Tickets are released in phases by session, with discounted bundles for multi-sport days. Bring the passport used at purchase — entry verification is ID-based.",
    ja: "チケットはセッション単位で段階発売。複数競技日のお得なセット券もあります。購入時のパスポートをご持参ください。",
    ko: "티켓은 세션별로 단계 판매되며 복수 종목 묶음 할인이 있습니다. 구매 시 사용한 여권을 지참하세요.",
    ru: "Билеты продаются по сессиям, есть пакеты на несколько видов спорта. Вход по паспорту, указанному при покупке.",
  },
  spectatorNotes: {
    en: "Arrive 60 minutes before your session for security screening. Re-entry is allowed with a hand stamp, and large bags must be deposited at the venue lockers.",
    ja: "セキュリティ検査があるため開場60分前到着が目安。再入場はハンドスタンプで可能、大型荷物はロッカーへ。",
    ko: "보안 검색이 있어 세션 60분 전 도착을 권장합니다. 재입장은 도장으로 가능하며 큰 가방은 보관함에 맡기세요.",
    ru: "Приходите за час до сессии: досмотр занимает время. Повторный вход по штампу, крупные суммы — в камеру хранения.",
  },
  disclaimer: {
    en: "Dates, tickets and venue details follow the official organising committee. Always confirm on the official channels before booking travel.",
    ja: "日程・チケット・会場情報は大会組織委員会の公式発表に準拠します。旅行手配前に必ずご確認ください。",
    ko: "일정·티켓·경기장 정보는 조직위원회 공식 발표를 따릅니다. 예약 전 반드시 확인하세요.",
    ru: "Даты, билеты и арены — по данным оргкомитета; проверяйте официальные источники перед бронированием.",
  },
};
