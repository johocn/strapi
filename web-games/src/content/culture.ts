import { img } from "./types";
import type { CultureGuide } from "./types";

export const cultureGuides: CultureGuide[] = [
  {
    slug: "climate",
    title: { en: "Climate & What to Wear", ja: "気候と服装", ko: "기후와 옷차림", ru: "Климат и одежда" },
    summary: {
      en: "Dry continental seasons: hot, short summers and a long, crisp winter. Layers beat single heavy coats.",
      ja: "乾燥した大陸性気候。短い夏と長く冴えた冬。一枚厚手より重ね着。",
      ko: "건조한 대륙성 기후. 짧은 여름과 긴 겨울, 레이어드가 유리.",
      ru: "Резко континентальный климат: короткое жаркое лето и долгая зима. Лучше слои.",
    },
    body: {
      en: "July averages 23°C with sudden thunderstorms, so pack a light rain shell even in summer. January sits around -15°C with dry air and strong wind — the cold feels manageable if you cover your neck and hands.",
    },
    cover: img("cc-cult-climate", 1200, 800),
    gallery: [img("cc-cult-climate-a", 900, 600)],
    topic: "climate",
    tips: [
      {
        title: { en: "Summer games week", ja: "夏の大会週", ko: "여름 대회 주간", ru: "Летняя неделя Игр" },
        text: {
          en: "Lightweight breathable clothing plus a compact rain shell; evening sessions can drop to 16°C.",
          ja: "通気性の高い服装＋携帯レインシェル。夜の部は16℃まで下がります。",
          ko: "통풍 좋은 옷과 휴대용 우비, 저녁 세션은 16℃까지 내려갑니다.",
          ru: "Дышащая одежда и лёгкая ветровка: вечером может быть +16 °C.",
        },
      },
      {
        title: { en: "Winter visits", ja: "冬の訪問", ko: "겨울 방문", ru: "Зимняя поездка" },
        text: {
          en: "Thermal base layer, wool mid-layer, windproof shell, snow boots with grip, plus lip balm and sunglasses.",
          ja: "保温インナー＋ウール中間着＋防風アウター、防滑ブーツ、リップとサングラス。",
          ko: "발열 내의·울 중간층·방풍 외투, 미끄럼 방지 부츠, 립밤·선글라스.",
          ru: "Термобельё, шерсть, ветрозащита, ботинки с протектором, бальзам для губ.",
        },
      },
    ],
    phrases: [],
  },
  {
    slug: "food",
    title: { en: "Eating & Ordering", ja: "食事と注文", ko: "식사와 주문", ru: "Еда и заказ" },
    summary: {
      en: "Northeastern portions are large and shared. Picture menus are common; pointing works everywhere.",
      ja: "東北料理は大皿の共有スタイル。絵メニューが多く、指差しで通じます。",
      ko: "동북 요리는 대접 공유식. 그림 메뉴가 흔하고 지목 주문이 통합니다.",
      ru: "Порции на северо-востоке большие и общие; меню с картинками — обычное дело.",
    },
    body: {
      en: "Order one dish fewer than you think you need. The local staples are guo bao rou (crisp sweet-sour pork), di san xian (potato, aubergine, pepper) and Korean-Chinese barbecue — Changchun has one of the largest Korean communities in northern China.",
    },
    cover: img("cc-cult-food", 1200, 800),
    gallery: [img("cc-cult-food-a", 900, 600), img("cc-cult-food-b", 900, 600)],
    topic: "food",
    tips: [
      {
        title: { en: "Allergies & spice", ja: "アレルギーと辛さ", ko: "알레르기와 매운맛", ru: "Аллергии и острота" },
        text: {
          en: "Show a written card in Chinese for nut or seafood allergies; say 'bu yao la' for no chilli.",
          ja: "ナッツ・魚介アレルギーは中国語カードを提示。「不要辣」で辛さ抜き。",
          ko: "견과·해산물 알레르기는 중국어 카드를 제시, '부야오라'로 매운맛 제외.",
          ru: "Покажите карточку на китайском при аллергии; «бу яо ла» — без перца.",
        },
      },
      {
        title: { en: "Tipping & water", ja: "チップと水", ko: "팁과 물", ru: "Чаевые и вода" },
        text: {
          en: "No tipping expected. Tap water is boiled before drinking — hotels provide kettles and bottled water.",
          ja: "チップ不要。水道水は沸かして飲用。ホテルにケトルとミネラルウォーター。",
          ko: "팁 문화 없음. 수돗물은 끓여 마시며 호텔에 전기포트·생수 제공.",
          ru: "Чаевые не приняты; воду кипятят, в отелях есть чайники и бутылки.",
        },
      },
    ],
    phrases: [
      { local: "不要辣", roman: "bú yào là", meaning: { en: "No chilli, please", ja: "辛くしないで", ko: "맵지 않게 해주세요", ru: "Без перца" } },
      { local: "结账", roman: "jié zhàng", meaning: { en: "The bill, please", ja: "お会計をお願いします", ko: "계산해 주세요", ru: "Счёт, пожалуйста" } },
      { local: "这个好吃", roman: "zhè ge hǎo chī", meaning: { en: "This is delicious", ja: "これは美味しい", ko: "이거 맛있어요", ru: "Это вкусно" } },
    ],
  },
  {
    slug: "payment",
    title: { en: "Paying & Money", ja: "支払いとお金", ko: "결제와 돈", ru: "Оплата и деньги" },
    summary: {
      en: "Alipay and WeChat Pay dominate; cash and UnionPay are your backup. International cards work in large hotels only.",
      ja: "Alipay/WeChat Payが主流。現金とUnionPayが保険。国際カードは大型ホテルのみ。",
      ko: "알리페이·위챗페이가 주류, 현금과 유니온페이가 백업. 해외카드는 대형 호텔 위주.",
      ru: "Alipay и WeChat Pay правят; наличные и UnionPay — запас. Карты — в крупных отелях.",
    },
    body: {
      en: "Install Alipay or WeChat Pay before you fly and link an international card — it takes five minutes and removes most payment friction. Keep ¥200–300 in small notes for taxis, markets and temple donations.",
    },
    cover: img("cc-cult-payment", 1200, 800),
    gallery: [],
    topic: "payment",
    tips: [
      {
        title: { en: "Cards abroad", ja: "海外カード", ko: "해외 카드", ru: "Иностранные карты" },
        text: {
          en: "Visa and Mastercard land mostly in five-star hotels and airport shops; UnionPay is far more reliable.",
          ja: "VISA/Mastercardは5つ星ホテルと空港店舗中心。UnionPayが圧倒的に確実。",
          ko: "비자·마스터는 5성 호텔·공항 매장 위주, 유니온페이가 훨씬 안정적.",
          ru: "Visa/Mastercard — в основном в 5★ и аэропорту; UnionPay надёжнее.",
        },
      },
      {
        title: { en: "ATMs & exchange", ja: "ATMと両替", ko: "ATM과 환전", ru: "Банкоматы и обмен" },
        text: {
          en: "Bank of China and ICBC ATMs accept international cards; bring your passport for counter exchange.",
          ja: "中国銀行・工商銀行のATMは国際カード対応。窓口両替はパスポートが必要。",
          ko: "중국은행·공상은행 ATM은 해외카드 가능, 창구 환전은 여권 필요.",
          ru: "Банкоматы Bank of China и ICBC принимают карты; для обмена нужен паспорт.",
        },
      },
    ],
    phrases: [
      { local: "可以刷卡吗", roman: "kě yǐ shuā kǎ ma", meaning: { en: "Can I pay by card?", ja: "カードは使えますか", ko: "카드 결제 되나요?", ru: "Можно картой?" } },
    ],
  },
  {
    slug: "transport",
    title: { en: "Getting Around", ja: "移動手段", ko: "이동 수단", ru: "Как перемещаться" },
    summary: {
      en: "Four metro lines, cheap taxis and venue shuttles. Metro is fastest between 07:00–09:30 and 17:00–19:00.",
      ja: "地下鉄4路線・安価なタクシー・会場シャトル。朝夕のラッシュは地下鉄が最速。",
      ko: "지하철 4개 노선·저렴한 택시·경기장 셔틀. 출퇴근 시간엔 지하철이 가장 빠름.",
      ru: "Четыре линии метро, недорогие такси и шаттлы. В часы пик метро быстрее.",
    },
    body: {
      en: "Fares start at ¥2 and stations have English signage. Taxis are inexpensive but drivers rarely speak English — show the venue address in Chinese, saved on your phone. Games shuttles are free with a valid session ticket.",
    },
    cover: img("cc-cult-transport", 1200, 800),
    gallery: [img("cc-cult-transport-a", 900, 600)],
    topic: "transport",
    tips: [
      {
        title: { en: "Address card", ja: "住所カード", ko: "주소 카드", ru: "Карточка с адресом" },
        text: {
          en: "Save each venue's Chinese address as a screenshot — it solves 90% of taxi conversations.",
          ja: "会場の中国語住所をスクリーンショット保存。タクシー会話の9割が解決。",
          ko: "경기장 중국어 주소를 캡처해 두면 택시 대화의 90%가 해결됩니다.",
          ru: "Сохраните скриншот адреса арены на китайском — решает почти всё.",
        },
      },
      {
        title: { en: "Rail day trips", ja: "鉄道日帰り", ko: "철도 당일치기", ru: "Поездки на поезде" },
        text: {
          en: "High-speed rail to Changbai Mountain and Harbin leaves from Changchun West; book a week ahead in Games weeks.",
          ja: "長白山・ハルビン方面の高速鉄道は長春西駅発。大会期間中は1週間前に予約。",
          ko: "창바이산·하얼빈 고속철은 창춘서역 출발, 대회 기간엔 1주 전 예약.",
          ru: "Скоростные поезда на Чанбайшань и в Харбин — с Западного вокзала, бронь за неделю.",
        },
      },
    ],
    phrases: [
      { local: "去体育场", roman: "qù tǐ yù chǎng", meaning: { en: "To the stadium", ja: "スタジアムへ", ko: "스타디움으로", ru: "На стадион" } },
    ],
  },
  {
    slug: "etiquette",
    title: { en: "Etiquette & Useful Phrases", ja: "マナーと便利な表現", ko: "예절과 유용한 표현", ru: "Этикет и фразы" },
    summary: {
      en: "Warm, direct and practical local manners. A few phrases open every door.",
      ja: "温かく率直で実用的なマナー。ひと言で扉が開きます。",
      ko: "따뜻하고 실용적인 현지 매너. 한마디면 문이 열립니다.",
      ru: "Тёплые и прямолинейные местные манеры; пара фраз открывает двери.",
    },
    body: {
      en: "Greetings are brief and practical. Receiving things with both hands is appreciated, and removing your shoes when invited into a home is expected. At venues, queues move fast and cutting is rare — follow the line and you will be fine.",
    },
    cover: img("cc-cult-etiquette", 1200, 800),
    gallery: [],
    topic: "etiquette",
    tips: [
      {
        title: { en: "Photography", ja: "撮影", ko: "촬영", ru: "Фотосъёмка" },
        text: {
          en: "Ask before photographing people; flash is banned in most competition halls.",
          ja: "人物撮影は一声かけて。競技場はフラッシュ禁止が一般的。",
          ko: "사람 촬영 전 양해를 구하고, 경기장 내 플래시는 대부분 금지.",
          ru: "Спрашивайте разрешения у людей; вспышка в залах запрещена.",
        },
      },
      {
        title: { en: "Gifts & invitations", ja: "贈り物と招待", ko: "선물과 초대", ru: "Подарки и приглашения" },
        text: {
          en: "Small gifts from your home country are welcome; refuse twice politely before accepting a second offer of tea.",
          ja: "母国の小さな土産は喜ばれます。お茶の二度目の勧めは一度辞退してから受けるのが丁寧。",
          ko: "고국의 작은 선물은 환영, 차 권유는 한 번 사양한 뒤 받는 것이 예의.",
          ru: "Небольшие сувениры из вашей страны приветствуются; чай принимают после второго предложения.",
        },
      },
    ],
    phrases: [
      { local: "你好", roman: "nǐ hǎo", meaning: { en: "Hello", ja: "こんにちは", ko: "안녕하세요", ru: "Здравствуйте" } },
      { local: "谢谢", roman: "xiè xie", meaning: { en: "Thank you", ja: "ありがとう", ko: "감사합니다", ru: "Спасибо" } },
      { local: "多少钱", roman: "duō shǎo qián", meaning: { en: "How much?", ja: "いくらですか", ko: "얼마예요?", ru: "Сколько стоит?" } },
      { local: "洗手间在哪里", roman: "xǐ shǒu jiān zài nǎ lǐ", meaning: { en: "Where is the toilet?", ja: "トイレはどこですか", ko: "화장실 어디예요?", ru: "Где туалет?" } },
    ],
  },
  {
    slug: "safety",
    title: { en: "Safety & Healthcare", ja: "安全と医療", ko: "안전과 의료", ru: "Безопасность и медицина" },
    summary: {
      en: "A safe city with English-capable care at the big hospitals. Save the emergency numbers offline.",
      ja: "治安は良好。大病院に英語対応あり。緊急番号をオフライン保存を。",
      ko: "치안이 좋고 대형 병원에 영어 대응이 있습니다. 긴급 번호를 오프라인 저장.",
      ru: "Безопасный город, в крупных больницах есть англоязычная помощь. Сохраните номера.",
    },
    body: {
      en: "Police 110, ambulance 120, fire 119. Changchun is calm at night and solo walking is normal, but carry your passport copy rather than the original after dark. Pharmacies are everywhere and many stock English-labelled common medicines.",
    },
    cover: img("cc-cult-safety", 1200, 800),
    gallery: [],
    topic: "safety",
    tips: [
      {
        title: { en: "Insurance & records", ja: "保険と記録", ko: "보험과 기록", ru: "Страховка и документы" },
        text: {
          en: "Bring travel insurance with winter-sports cover if you ski; keep a photo of your passport in the cloud.",
          ja: "スキーをするなら冬季スポーツ補償付き保険を。パスポート写真をクラウドに。",
          ko: "스키 예정이면 겨울 스포츠 특약 보험, 여권 사진을 클라우드에 보관.",
          ru: "Если катаетесь — страховка с зимними видами; фото паспорта в облако.",
        },
      },
      {
        title: { en: "Hospitals", ja: "病院", ko: "병원", ru: "Больницы" },
        text: {
          en: "China-Japan Union Hospital and the First Hospital of Jilin University have international desks.",
          ja: "吉林大学中日聯誼医院・吉林大学第一医院に国際窓口あり。",
          ko: "지린대 중일연합병원·지린대 제1병원에 국제 데스크가 있습니다.",
          ru: "В больнице «Китай–Япония» и Первой больнице университета есть международные стойки.",
        },
      },
    ],
    phrases: [
      { local: "请帮帮我", roman: "qǐng bāng bāng wǒ", meaning: { en: "Please help me", ja: "助けてください", ko: "도와주세요", ru: "Помогите, пожалуйста" } },
    ],
  },
];
