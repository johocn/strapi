import type { CountryProfile, Locale } from "./types";

/**
 * 国家码 → 语言映射（与 Strapi zhao-geo.geo-locale-map 保持一致，运营可在后台改）
 * 构建期作为兜底：线上优先使用 nginx 注入的 X-Country-Code / cookie
 */
export const COUNTRY_TO_LOCALE: Record<string, Locale> = {
  JP: "ja",
  KR: "ko",
  RU: "ru",
  BY: "ru",
  KZ: "ru",
  MN: "ru",
  US: "en",
  CA: "en",
  GB: "en",
  AU: "en",
  NZ: "en",
  SG: "en",
  MY: "en",
  IT: "en",
  NL: "en",
  // 中文
  CN: "zh",
  TW: "zh",
  HK: "zh",
  MO: "zh",
  // 法语
  FR: "fr",
  BE: "fr",
  LU: "fr",
  // 西班牙语
  ES: "es",
  AR: "es",
  MX: "es",
  CL: "es",
  CO: "es",
  PE: "es",
  // 德语
  DE: "de",
  AT: "de",
  CH: "de",
};

export const DEFAULT_LOCALE: Locale = "en";

/** 浏览器语言 → 站点语种兜底 */
export function localeFromBrowserLanguage(raw: string | undefined | null): Locale {
  const code = String(raw || "").toLowerCase();
  if (code.startsWith("ja")) return "ja";
  if (code.startsWith("ko")) return "ko";
  if (code.startsWith("ru")) return "ru";
  if (code.startsWith("zh")) return "zh";
  if (code.startsWith("fr")) return "fr";
  if (code.startsWith("es")) return "es";
  if (code.startsWith("de")) return "de";
  return DEFAULT_LOCALE;
}

/** 时区兜底（Intl 在服务端/客户端均可用） */
export function localeFromTimeZone(tz: string | undefined | null): Locale | null {
  const zone = String(tz || "");
  if (zone.startsWith("Asia/Tokyo")) return "ja";
  if (zone.startsWith("Asia/Seoul")) return "ko";
  if (zone.startsWith("Europe/Moscow") || zone.startsWith("Asia/Vladivostok")) return "ru";
  if (zone.startsWith("Asia/Shanghai") || zone.startsWith("Asia/Chongqing") || zone.startsWith("Asia/Harbin") || zone.startsWith("Asia/Hong_Kong") || zone.startsWith("Asia/Taipei")) return "zh";
  if (zone.startsWith("Europe/Paris") || zone.startsWith("Europe/Brussels")) return "fr";
  if (zone.startsWith("Europe/Madrid") || zone.startsWith("America/Madrid") || zone.startsWith("America/Argentina") || zone.startsWith("America/Mexico_City")) return "es";
  if (zone.startsWith("Europe/Berlin") || zone.startsWith("Europe/Vienna") || zone.startsWith("Europe/Zurich")) return "de";
  return null;
}

export function localeFromCountry(country: string | undefined | null): Locale {
  return COUNTRY_TO_LOCALE[String(country || "").toUpperCase()] || DEFAULT_LOCALE;
}

/** 国家差异化档案（对应 Strapi zhao-geo.country-profile） */
export const COUNTRY_PROFILES: CountryProfile[] = [
  {
    countryCode: "JP",
    countryName: "Japan",
    locale: "ja",
    visaNotes: {
      en: "Japanese travellers should confirm the latest visa-free transit or group visa arrangements before booking. Policies change frequently, so always check the official announcement.",
      ja: "渡航前に最新のビザ免除・団体ビザ制度を必ずご確認ください。制度は頻繁に更新されます。",
      ko: "출국 전 최신 비자 면제·단체 비자 제도를 반드시 확인하세요.",
      ru: "Перед поездкой проверьте актуальные правила безвизового транзита и групповых виз.",
    },
    paymentNotes: {
      en: "Alipay and WeChat Pay accept some international cards; cash and UnionPay are the safest backup across Changchun.",
      ja: "Alipay・WeChat Payは一部の国際カードに対応。現金とUnionPayの併用が最も確実です。",
      ko: "알리페이·위챗페이는 일부 해외카드만 가능하므로 현금과 유니온페이를 함께 준비하세요.",
      ru: "Alipay и WeChat Pay принимают часть зарубежных карт; наличные и UnionPay — самый надёжный вариант.",
    },
    networkNotes: {
      en: "Set up a roaming eSIM or buy a China data SIM before arrival; free Wi-Fi often needs a local phone number.",
      ja: "渡航前にeSIMまたは中国データSIMを用意するとスムーズです。",
      ko: "로밍 eSIM 또는 중국 데이터 유심을 미리 준비하세요.",
      ru: "Купите eSIM или китайскую сим-карту с интернетом заранее.",
    },
    climateNotes: {
      en: "Changchun winters are much colder than most of Japan — bring a windproof down jacket and snow boots.",
      ja: "長春の冬は日本の大部分より厳寒です。防風ダウンと雪靴をご準備ください。",
      ko: "창춘의 겨울은 한국보다 훨씬 춥습니다. 방풍 다운과 부츠를 준비하세요.",
      ru: "Зима в Чанчуне суровая: ветрозащитная куртка и тёплая обувь обязательны.",
    },
    currencyNotes: {
      en: "CNY cash only for small shops. Exchange at airports, major banks or hotel counters.",
      ja: "小規模店では人民元現金のみ。空港・銀行・ホテルで両替できます。",
      ko: "소규모 매장은 위안화 현금만 받습니다. 공항·은행·호텔에서 환전하세요.",
      ru: "В небольших лавках принимают только наличные юани; обмен — в банке или отеле.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "KR",
    countryName: "South Korea",
    locale: "ko",
    visaNotes: {
      en: "Korean visitors should verify current visa-free or group visa arrangements for Jilin before departure.",
      ko: "출국 전 지린성 방문에 적용되는 최신 비자 면제·단체 비자 규정을 확인하세요.",
      ja: "韓国からの渡航者は、吉林向けのビザ免除・団体ビザ制度を事前にご確認ください。",
      ru: "Проверьте действующие правила безвизового въезда в Цзилинь перед вылетом.",
    },
    paymentNotes: {
      en: "UnionPay and Alipay are widely accepted; Korean cards work in large hotels and malls, less so in small eateries.",
      ko: "유니온페이와 알리페이는 널리 사용되며, 한국 카드는 대형 호텔·쇼핑몰에서 주로 통합니다.",
      ja: "UnionPayとAlipayが広く利用可能。韓国カードは大型施設中心です。",
      ru: "UnionPay и Alipay принимают повсеместно; карты работают в крупных отелях и ТЦ.",
    },
    networkNotes: {
      en: "eSIM is the easiest option — KakaoTalk and Instagram work normally over roaming data.",
      ko: "eSIM이 가장 간편합니다. 카카오톡·인스타그램도 로밍 데이터로正常使用 가능합니다.",
      ja: "eSIMが最も簡単。カカオトークやInstagramもローミングで利用可能です。",
      ru: "Проще всего eSIM: мессенджеры работают через роуминг.",
    },
    climateNotes: {
      en: "Winter is colder than Seoul — layering plus a windproof shell is essential for evening matches.",
      ko: "서울보다 훨씬 춥습니다. 저녁 경기 관람 시 방풍 외투가 필수입니다.",
      ja: "ソウルより寒く、夜の観戦には防風アウターが必須です。",
      ru: "Зимой холоднее, чем в Сеуле: для вечерних матчей нужна ветрозащита.",
    },
    currencyNotes: {
      en: "Exchange some CNY in the city for taxis and street food; rates are better than at the airport.",
      ko: "택시·길거리 음식을 위해 시내에서 위안화를 환전하세요(공항보다 유리).",
      ja: "タクシーや屋台のために市中で両替するとレートが良好です。",
      ru: "Меняйте юани в городе — курс лучше, чем в аэропорту.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "RU",
    countryName: "Russia",
    locale: "ru",
    visaNotes: {
      en: "Russian travellers often benefit from group visa-free arrangements in Northeast China. Confirm the rules for your dates and border crossing.",
      ru: "Для граждан РФ часто действует безвизовый групповой въезд на северо-восток Китая. Проверьте правила на ваши даты.",
      ja: "ロシアからの渡航者は東北地區の団体ビザ免除制度を利用できる場合があります。",
      ko: "러시아 여행객은 동북지역 단체 무비자 제도를 이용할 수 있습니다.",
    },
    paymentNotes: {
      en: "UnionPay is the most reliable network. Carry cash for markets and small restaurants.",
      ru: "UnionPay — самая надёжная сеть; для рынков и кафе держите наличные.",
      ja: "UnionPayが最も確実。市場や小食堂では現金をご用意ください。",
      ko: "유니온페이가 가장 안정적이며 시장·소규모 식당은 현금이 필요합니다.",
    },
    networkNotes: {
      en: "Buy a local data SIM at the airport counter with your passport — registration is handled for you.",
      ru: "Купите местную сим-карту в аэропорту по паспорту, регистрацию сделают на месте.",
      ja: "空港カウンターでパスポート提示によりデータSIMを購入できます。",
      ko: "공항 카운터에서 여권으로 현지 유심을 구매하세요.",
    },
    climateNotes: {
      en: "You know cold weather, but Changchun's dry wind feels different — protect exposed skin and lips.",
      ru: "К морозу вы привыкли, но сухой ветер Чанчуна другой: нужен крем и бальзам для губ.",
      ja: "寒さに慣れていても長春の乾いた風は別格。保湿対策を。",
      ko: "추위에 익숙해도 창춘의 건조한 바람은 다릅니다. 보습을 준비하세요.",
    },
    currencyNotes: {
      en: "Cash rules outside big hotels. Exchange at banks with your passport.",
      ru: "Вне крупных отелей нужны наличные; обмен в банке по паспорту.",
      ja: "大型ホテル以外は現金が主流。銀行でパスポート提示して両替します。",
      ko: "대형 호텔 외에는 현금이 필요하며 은행에서 여권으로 환전합니다.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "CN",
    countryName: "China",
    locale: "zh",
    visaNotes: {
      en: "Mainland visitors can enter with a valid ID or passport per current cross-province rules. Check the latest official notice before travelling to Jilin.",
      zh: "内地访客可按现行跨省出行规定凭有效证件出行；前往吉林前请留意最新官方通知。",
    },
    paymentNotes: {
      en: "Alipay and WeChat Pay cover almost everywhere; UnionPay is universal. Foreign cards work in major hotels and malls.",
      zh: "支付宝与微信支付几乎全覆盖，银联随处可用；境外卡在大型酒店与商场可使用。",
    },
    networkNotes: {
      en: "Domestic apps and 5G are seamless across the city; set up a local eSIM or data SIM if arriving from abroad.",
      zh: "市内 App 与 5G 畅通；如自境外抵达，建议提前开通本地 eSIM 或数据卡。",
    },
    climateNotes: {
      en: "Changchun winters are dry, sunny and very cold — a windproof down jacket and snow boots are essential.",
      zh: "长春冬季干冷、晴朗，需防风羽绒服与雪地靴。",
    },
    currencyNotes: {
      en: "CNY is the only currency; mobile pay is standard, with cash as a backup for small stalls.",
      zh: "仅使用人民币；移动支付为主，零星摊位可备现金。",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "FR",
    countryName: "France",
    locale: "fr",
    visaNotes: {
      en: "French travellers should verify the current visa-free or group visa arrangements for Jilin before departure.",
      fr: "Les voyageurs français doivent vérifier les conditions de visa (exonération ou visa de groupe) pour le Jilin avant le départ.",
    },
    paymentNotes: {
      en: "UnionPay and Alipay are widely accepted; French cards work in large hotels and malls, less so in small eateries.",
      fr: "UnionPay et Alipay sont largement acceptés ; les cartes françaises fonctionnent dans les grands hôtels et centres commerciaux.",
    },
    networkNotes: {
      en: "An eSIM or a local data SIM is the easiest option; free Wi-Fi often needs a local phone number.",
      fr: "Une eSIM ou une carte SIM locale est la solution la plus simple ; le Wi-Fi gratuit demande souvent un numéro local.",
    },
    climateNotes: {
      en: "Winter is colder than Paris — layering plus a windproof shell is essential for evening matches.",
      fr: "L'hiver est plus froid que à Paris : prévoyez des vêtements chauds et une veste coupe-vent pour les matchs du soir.",
    },
    currencyNotes: {
      en: "Exchange some CNY in the city for taxis and street food; rates are better than at the airport.",
      fr: "Changez quelques yuans en ville pour les taxis et la street food ; les taux y sont meilleurs qu'à l'aéroport.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "ES",
    countryName: "Spain",
    locale: "es",
    visaNotes: {
      en: "Spanish travellers should verify the current visa-free or group visa arrangements for Jilin before departure.",
      es: "Los viajeros españoles deben verificar las condiciones de visado (exención o visa de grupo) para Jilin antes de la salida.",
    },
    paymentNotes: {
      en: "UnionPay and Alipay are widely accepted; Spanish cards work in large hotels and malls, less so in small eateries.",
      es: "UnionPay y Alipay se aceptan ampliamente; las tarjetas españolas funcionan en grandes hoteles y centros comerciales.",
    },
    networkNotes: {
      en: "An eSIM or a local data SIM is the easiest option; free Wi-Fi often needs a local phone number.",
      es: "Una eSIM o una tarjeta SIM local es la opción más sencilla; la Wi-Fi gratuita suele requerir un número local.",
    },
    climateNotes: {
      en: "Winter is colder than Madrid — layering plus a windproof shell is essential for evening matches.",
      es: "El invierno es más frío que en Madrid: lleva ropa de abrigo y una chaqueta cortavientos para los partidos nocturnos.",
    },
    currencyNotes: {
      en: "Exchange some CNY in the city for taxis and street food; rates are better than at the airport.",
      es: "Cambia algunos yuanes en la ciudad para taxis y comida callejera; el tipo es mejor que en el aeropuerto.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "DE",
    countryName: "Germany",
    locale: "de",
    visaNotes: {
      en: "German travellers should verify the current visa-free or group visa arrangements for Jilin before departure.",
      de: "Reisende aus Deutschland sollten die aktuellen Visabedingungen (Befreiung oder Gruppenvisum) für Jilin vor der Abreise prüfen.",
    },
    paymentNotes: {
      en: "UnionPay and Alipay are widely accepted; German cards work in large hotels and malls, less so in small eateries.",
      de: "UnionPay und Alipay werden weithin akzeptiert; deutsche Karten funktionieren in großen Hotels und Einkaufszentren.",
    },
    networkNotes: {
      en: "An eSIM or a local data SIM is the easiest option; free Wi-Fi often needs a local phone number.",
      de: "Eine eSIM oder lokale Datensimkarte ist am einfachsten; kostenloses WLAN benötigt oft eine lokale Nummer.",
    },
    climateNotes: {
      en: "Winter is colder than Berlin — layering plus a windproof shell is essential for evening matches.",
      de: "Der Winter ist kälter als in Berlin: für Abendspiele sind warme Kleidung und eine Windjacke nötig.",
    },
    currencyNotes: {
      en: "Exchange some CNY in the city for taxis and street food; rates are better than at the airport.",
      de: "Wechsle etwas CNY in der Stadt für Taxis und Streetfood; die Kurse sind besser als am Flughafen.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
  {
    countryCode: "DEFAULT",
    countryName: "All other countries",
    locale: "en",
    visaNotes: {
      en: "China's visa-free transit policy covers many nationalities for 72/144 hours via designated cities. Always verify with official channels before booking flights.",
      ja: "中国の乗り継ぎビザ免除（72/144時間）は多数の国籍が対象です。公式情報で必ずご確認ください。",
      ko: "중국의 72/144시간 경유 무비자 제도는 여러 국적에 적용됩니다. 공식 채널에서 확인하세요.",
      ru: "Безвизовый транзит 72/144 часа доступен многим странам — проверяйте правила перед покупкой билетов.",
    },
    paymentNotes: {
      en: "Set up Alipay/WeChat Pay with an international card before flying, and keep cash as a backup.",
      ja: "出発前にAlipay/WeChat Payへ国際カードを登録し、現金も併用してください。",
      ko: "출국 전 알리페이·위챗페이에 해외카드를 등록하고 현금도 준비하세요.",
      ru: "Подключите Alipay/WeChat Pay к зарубежной карте и держите наличные про запас.",
    },
    networkNotes: {
      en: "Roaming eSIM or a local data SIM works best; venue Wi-Fi may require a local number.",
      ja: "eSIMまたは現地データSIMが最適。会場Wi-Fiは現地電話番号が必要な場合があります。",
      ko: "로밍 eSIM 또는 현지 유심이 가장 좋습니다. 경기장 와이파이는 현지 번호가 필요할 수 있습니다.",
      ru: "Лучше eSIM или местная сим-карта: Wi-Fi на аренах может требовать местный номер.",
    },
    climateNotes: {
      en: "Winter days are dry, sunny and cold; summer evenings are pleasant. Pack layers either way.",
      ja: "冬は乾燥して晴れ、夏の夕方は快適。どちらも重ね着が便利です。",
      ko: "겨울은 건조하고 춥고, 여름 저녁은 쾌적합니다. 겹쳐 입을 옷을 준비하세요.",
      ru: "Зимой сухо и солнечно, летом вечера приятные — одевайтесь слоями.",
    },
    currencyNotes: {
      en: "ATMs accept major international cards; keep small CNY notes for taxis and snacks.",
      ja: "ATMは主要国際カードに対応。タクシーや軽食用に小額紙幣を。",
      ko: "ATM은 주요 국제카드를 받습니다. 택시·간식용 소액 지폐를 준비하세요.",
      ru: "Банкоматы принимают международные карты; держите мелкие купюры.",
    },
    emergency: { police: "110", ambulance: "120", fire: "119" },
  },
];

export function profileFor(country: string | undefined | null): CountryProfile {
  const code = String(country || "").toUpperCase();
  return COUNTRY_PROFILES.find((p) => p.countryCode === code) || COUNTRY_PROFILES.find((p) => p.countryCode === "DEFAULT")!;
}
