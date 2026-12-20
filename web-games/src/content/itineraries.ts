import { img } from "./types";
import type { Itinerary } from "./types";

export const itineraries: Itinerary[] = [
  {
    slug: "3-day-games-core",
    title: { en: "3 Days — Games Core", ja: "3日間 — 大会集中", ko: "3일 — 대회 집중", ru: "3 дня — только игры" },
    summary: {
      en: "Ceremony, two final sessions and the city's essential sights — built for a long weekend.",
      ja: "開会式・決勝2セッション・市内主要観光を凝縮した週末プラン。",
      ko: "개막식·결승 2세션·시내 핵심 관광을 담은 주말 일정.",
      ru: "Церемония, два финала и главные достопримечательности за длинный уикенд.",
    },
    body: {
      en: "Designed around evening finals so your daytime stays free for the city. Book tickets for Day 1 and Day 4 in advance — those two sell out first.",
    },
    cover: img("cc-iti-3day", 1400, 900),
    days: 3,
    theme: "games",
    highlights: {
      en: ["Opening ceremony", "Athletics finals", "Museum quarter", "Night market"],
      ja: ["開会式", "陸上決勝", "博物館地区", "夜市"],
      ko: ["개막식", "육상 결승", "박물관 지구", "야시장"],
      ru: ["Церемония открытия", "Финалы лёгкой атлетики", "Музейный квартал", "Ночной рынок"],
    },
    dayPlans: [
      {
        day: 1,
        title: { en: "Arrival & opening night", ja: "到着と開会の夜", ko: "도착과 개막之夜", ru: "Прилёт и вечер открытия" },
        items: [
          { time: "14:00", title: { en: "Check in near Metro Line 1", ja: "地下鉄1号線沿いにチェックイン", ko: "지하철 1호선 근처 체크인", ru: "Заселение у линии метро 1" }, desc: { en: "Drop bags, collect tickets at the venue box office.", ja: "荷物を置き、会場窓口でチケット受取。", ko: "짐을 두고 경기장 매표소에서 티켓 수령.", ru: "Оставить вещи, получить билеты в кассе арены." }, type: "rest" },
          { time: "17:30", title: { en: "Early dinner on Guilin Road", ja: "桂林路で早めの夕食", ko: "구이린루에서 이른 저녁", ru: "Ранний ужин на улице Гуйлинь" }, desc: { en: "Korean-Chinese barbecue strip, picture menus at most doors.", ja: "中韓焼肉ストリート。絵メニュー多数。", ko: "한중식 바비큐 거리, 그림 메뉴가 많습니다.", ru: "Корейско-китайский барбекю-ряд, меню с картинками." }, type: "food" },
          { time: "19:30", title: { en: "Opening ceremony", ja: "開会式", ko: "개막식", ru: "Церемония открытия" }, desc: { en: "Central Stadium. Stay for the fireworks over the south curve.", ja: "中央スタジアム。南側カーブ上の花火まで。", ko: "중앙 스타디움. 남쪽 커브 위 불꽃까지.", ru: "Центральный стадион; останьтесь на фейерверк." }, type: "match" },
        ],
      },
      {
        day: 2,
        title: { en: "Finals & museums", ja: "決勝と博物館", ko: "결승과 박물관", ru: "Финалы и музеи" },
        items: [
          { time: "09:30", title: { en: "Swimming heats", ja: "競泳予選", ko: "수영 예선", ru: "Плавание, заплывы" }, desc: { en: "Cheapest session of the Games; several disciplines in one morning.", ja: "最も安いセッション。午前中に複数競技。", ko: "가장 저렴한 세션, 오전에 여러 종목.", ru: "Самый дешёвый сеанс: несколько видов за утро." }, type: "match" },
          { time: "13:00", title: { en: "Imperial Palace museum", ja: "偽満皇宮博物院", ko: "황궁 박물관", ru: "Музей дворца" }, desc: { en: "Three hours with the audio guide in your language.", ja: "音声ガイドで約3時間。", ko: "오디오 가이드로 약 3시간.", ru: "Три часа с аудиогидом на вашем языке." }, type: "sight" },
          { time: "19:00", title: { en: "Athletics finals", ja: "陸上決勝", ko: "육상 결승", ru: "Финалы лёгкой атлетики" }, desc: { en: "Night session under the canopy lights.", ja: "照明の下のナイトセッション。", ko: "조명 아래 야간 세션.", ru: "Вечерняя сессия под светом навеса." }, type: "match" },
        ],
      },
      {
        day: 3,
        title: { en: "Lake morning, market night", ja: "湖の朝と夜市", ko: "호수의 아침, 야시장의 밤", ru: "Утро у озера, вечер на рынке" },
        items: [
          { time: "07:30", title: { en: "Jingyue lakeside loop", ja: "浄月潭の湖畔ループ", ko: "징웨탄 호수 코스", ru: "Петля вокруг озера Цзинъюэ" }, desc: { en: "Rent a bike; the loop is flat and shaded until 10:00.", ja: "自転車をレンタル。10時まで日陰の平坦路。", ko: "자전거 대여, 10시까지 그늘진 평지 코스.", ru: "Аренда велосипеда: ровная тенистая петля до 10:00." }, type: "sight" },
          { time: "15:00", title: { en: "Wushu finals", ja: "武術決勝", ko: "우슈 결승", ru: "Финал ушу" }, desc: { en: "University gymnasium — the smallest, loudest venue.", ja: "大学体育館。最小で最も熱い会場。", ko: "대학 체육관, 가장 작고 뜨거운 경기장.", ru: "Университетский зал — самый камерный." }, type: "match" },
          { time: "21:00", title: { en: "Nanhu night market", ja: "南湖夜市", ko: "난후 야시장", ru: "Ночной рынок Наньху" }, desc: { en: "Skewers and local beer after the session.", ja: "セッション後に串焼きと地ビール。", ko: "세션 후 꼬치와 지역 맥주.", ru: "Шашлычки и местное пиво после сессии." }, type: "food" },
        ],
      },
    ],
  },
  {
    slug: "5-day-games-changbai",
    title: { en: "5 Days — Games & Changbai", ja: "5日間 — 大会と長白山", ko: "5일 — 대회와 창바이산", ru: "5 дней — игры и Чанбайшань" },
    summary: {
      en: "Watch the finals, then ride the high-speed rail south to the crater lake and hot springs.",
      ja: "決勝を観戦後、高速鉄道で南下して火口湖と温泉へ。",
      ko: "결승 관람 후 고속철로 남하해 화산호와 온천으로.",
      ru: "Финалы, затем «сапсан» на юг — к кратерному озеру и горячим источникам.",
    },
    body: {
      en: "Two nights at Changbai Mountain give you a real chance of a clear Heavenly Lake view. Trains leave Changchun in the morning and take about two hours to the mountain gateway.",
    },
    cover: img("cc-iti-5day", 1400, 900),
    days: 5,
    theme: "snow",
    highlights: {
      en: ["Athletics finals", "High-speed rail south", "Heavenly Lake", "Hot spring valley"],
      ja: ["陸上決勝", "高速鉄道で南下", "天池", "温泉渓谷"],
      ko: ["육상 결승", "고속철 남하", "천지", "온천 계곡"],
      ru: ["Финалы лёгкой атлетики", "Скоростной поезд на юг", "Небесное озеро", "Долина источников"],
    },
    dayPlans: [
      {
        day: 1,
        title: { en: "Opening & city orientation", ja: "開会式と市内把握", ko: "개막식과 시내 파악", ru: "Открытие и ориентирование" },
        items: [
          { time: "19:30", title: { en: "Opening ceremony", ja: "開会式", ko: "개막식", ru: "Церемония открытия" }, desc: { en: "Central Stadium, Gate B for the shortest exit route.", ja: "中央スタジアム、退場が最短のBゲート。", ko: "중앙 스타디움, 퇴장이 가장 빠른 B게이트.", ru: "Центральный стадион, выход B — быстрее всего уйти." }, type: "match" },
        ],
      },
      {
        day: 2,
        title: { en: "Two sessions, one day", ja: "1日2セッション", ko: "하루 두 세션", ru: "Две сессии за день" },
        items: [
          { time: "10:00", title: { en: "Table tennis semifinals", ja: "卓球準決勝", ko: "탁구 준결승", ru: "Полуфиналы настольного тенниса" }, desc: { en: "Eight tables at once in a compact hall.", ja: "小さなホールに8台が同時稼働。", ko: "아담한 홀에서 8개 테이블 동시 진행.", ru: "Восемь столов одновременно в компактном зале." }, type: "match" },
          { time: "19:30", title: { en: "Athletics finals", ja: "陸上決勝", ko: "육상 결승", ru: "Финалы лёгкой атлетики" }, desc: { en: "The loudest night of the Games.", ja: "大会で最も沸く夜。", ko: "대회에서 가장 뜨거운 밤.", ru: "Самая громкая ночь Игр." }, type: "match" },
        ],
      },
      {
        day: 3,
        title: { en: "Rail to Changbai Mountain", ja: "長白山へ鉄道移動", ko: "창바이산으로 이동", ru: "Поезд на Чанбайшань" },
        items: [
          { time: "08:20", title: { en: "High-speed rail", ja: "高速鉄道", ko: "고속철", ru: "Скоростной поезд" }, desc: { en: "About two hours; reserve seats a week ahead in Games weeks.", ja: "約2時間。大会期間中は1週間前に指定席確保。", ko: "약 2시간, 대회 기간엔 1주 전 좌석 예약.", ru: "Около двух часов; бронируйте места за неделю." }, type: "rest" },
          { time: "15:00", title: { en: "Hot spring valley", ja: "温泉渓谷", ko: "온천 계곡", ru: "Долина горячих источников" }, desc: { en: "Outdoor pools at 42°C with snow patches around in shoulder season.", ja: "42℃の露天風呂。端境期は周囲に残雪。", ko: "42℃ 노천온천, 계절 따라 주변에 잔설.", ru: "Открытые бассейны 42 °C." }, type: "sight" },
        ],
      },
      {
        day: 4,
        title: { en: "Heavenly Lake attempt", ja: "天池アタック", ko: "천지 도전", ru: "Штурм Небесного озера" },
        items: [
          { time: "07:00", title: { en: "Park shuttle to the rim", ja: "公園シャトルで稜線へ", ko: "공원 셔틀로 능선까지", ru: "Шаттл парка к кратеру" }, desc: { en: "Go early — clouds usually fill the crater after 11:00.", ja: "早朝が吉。11時以降は雲が湧きやすい。", ko: "이른 시간이 유리, 11시 이후 구름이 많습니다.", ru: "Рано утром: после 11:00 кратер часто закрывает облака." }, type: "sight" },
          { time: "13:00", title: { en: "Underground forest boardwalk", ja: "地下森林の遊歩道", ko: "지하 삼림 산책로", ru: "Тропа «подземного леса»" }, desc: { en: "A flat 1.6 km walk through old-growth forest.", ja: "原生林を1.6km平坦に歩く。", ko: "원시림 1.6km 평탄 산책.", ru: "Ровная тропа 1,6 км по старому лесу." }, type: "sight" },
        ],
      },
      {
        day: 5,
        title: { en: "Back to Changchun", ja: "長春へ戻る", ko: "창춘으로 복귀", ru: "Возвращение в Чанчунь" },
        items: [
          { time: "11:00", title: { en: "Rail back", ja: "鉄道で帰路", ko: "철도 복귀", ru: "Поезд обратно" }, desc: { en: "Afternoon arrival leaves time for the closing ceremony.", ja: "午後到着なら閉会式にも間に合う。", ko: "오후 도착이면 폐막식도 가능.", ru: "Прибытие днём — успеете на закрытие." }, type: "rest" },
          { time: "20:00", title: { en: "Closing ceremony", ja: "閉会式", ko: "폐막식", ru: "Церемония закрытия" }, desc: { en: "A full-circle finish to the trip.", ja: "旅を円環で閉じる夜。", ko: "여정을 원으로 닫는 밤.", ru: "Финальный аккорд поездки." }, type: "match" },
        ],
      },
    ],
  },
  {
    slug: "7-day-slow-jilin",
    title: { en: "7 Days — Slow Jilin", ja: "7日間 — ゆっくり吉林", ko: "7일 — 천천히 지린", ru: "7 дней — неспешный Цзилинь" },
    summary: {
      en: "For visitors who came for one final and stayed for the forests, film history and lake towns.",
      ja: "決勝一つを見に来て、森と映画史と湖畔の町に残る人へ。",
      ko: "결승 하나를 보러 왔다가 숲과 영화사, 호숫가 마을에 머무는 일정.",
      ru: "Для тех, кто пришёл на один финал, а остался ради лесов, кино и озёр.",
    },
    body: {
      en: "Mixes competition days with two full rest days, so you see Jilin at the pace it deserves. Works equally well as a family trip with children over eight.",
    },
    cover: img("cc-iti-7day", 1400, 900),
    days: 7,
    theme: "family",
    highlights: {
      en: ["Venue hopping", "Film studio museum", "Jingyue forest", "Changbai Mountain", "Lake town nights"],
      ja: ["会場めぐり", "映画博物館", "浄月の森", "長白山", "湖畔の夜"],
      ko: ["경기장 순회", "영화 박물관", "징웨 숲", "창바이산", "호숫가의 밤"],
      ru: ["Арены", "Музей кино", "Лес Цзинъюэ", "Чанбайшань", "Вечера у озера"],
    },
    dayPlans: [
      {
        day: 1,
        title: { en: "Arrival, slow evening", ja: "到着、ゆるい夜", ko: "도착, 여유로운 저녁", ru: "Прилёт, спокойный вечер" },
        items: [
          { time: "16:00", title: { en: "Old town courtyard check-in", ja: "旧市街の中庭宿にチェックイン", ko: "구시가지 중정 숙소 체크인", ru: "Заселение в отеле с двориком" }, desc: { en: "Tea room, quiet street, washing machine available.", ja: "茶室と静かな通り、洗濯機利用可。", ko: "찻집·조용한 거리, 세탁기 이용 가능.", ru: "Чайная комната, тихая улица, стирка." }, type: "rest" },
        ],
      },
      {
        day: 2,
        title: { en: "Wushu & swimming", ja: "武術と競泳", ko: "우슈와 수영", ru: "Ушу и плавание" },
        items: [
          { time: "10:00", title: { en: "Wushu taolu finals", ja: "武術套路決勝", ko: "우슈 투로 결승", ru: "Финал ушу-таолу" }, desc: { en: "Intimate hall; best photography venue of the Games.", ja: "小規模会場。大会随一の撮影適地。", ko: "아담한 홀, 대회 최고의 사진 명소.", ru: "Камерный зал — лучшее место для съёмки." }, type: "match" },
          { time: "19:00", title: { en: "Swimming finals", ja: "競泳決勝", ko: "수영 결승", ru: "Финалы плавания" }, desc: { en: "Evening block with diving between races.", ja: "レース間に飛込が入る夜の部。", ko: "경기 사이 다이빙이 있는 저녁 세션.", ru: "Вечерний блок с прыжками между заплывами." }, type: "match" },
        ],
      },
      {
        day: 3,
        title: { en: "Cinema & palace", ja: "映画と宮殿", ko: "영화와 궁전", ru: "Кино и дворец" },
        items: [
          { time: "10:00", title: { en: "Film studio museum", ja: "長影旧址博物館", ko: "창춘 영화 박물관", ru: "Музей киностудии" }, desc: { en: "Record a dubbed scene in the dubbing hall.", ja: "アフレコ室で1シーン収録体験。", ko: "더빙실에서 한 장면 녹음 체험.", ru: "Запишите сцену в студии дубляжа." }, type: "sight" },
          { time: "14:30", title: { en: "Imperial Palace museum", ja: "偽満皇宮博物院", ko: "황궁 박물관", ru: "Музей дворца" }, desc: { en: "Audio guide in four languages.", ja: "4言語の音声ガイド。", ko: "4개 언어 오디오 가이드.", ru: "Аудиогид на четырёх языках." }, type: "sight" },
        ],
      },
      {
        day: 4,
        title: { en: "Forest day", ja: "森の日", ko: "숲의 날", ru: "День леса" },
        items: [
          { time: "08:00", title: { en: "Jingyue full loop", ja: "浄月潭一周", ko: "징웨탄 일주", ru: "Полная петля Цзинъюэ" }, desc: { en: "Cycling or the sightseeing bus; pack a picnic.", ja: "自転車か遊覧バス。ピクニックを。", ko: "자전거 또는 관광버스, 피크닉 준비.", ru: "Велосипед или экскурсионный автобус, пикник." }, type: "sight" },
          { time: "18:00", title: { en: "Lakeside dinner", ja: "湖畔の夕食", ko: "호숫가 저녁", ru: "Ужин у озера" }, desc: { en: "Freshwater fish and local vegetables.", ja: "淡水魚と地元野菜。", ko: "민물고기와 지역 채소.", ru: "Пресноводная рыба и местные овощи." }, type: "food" },
        ],
      },
      {
        day: 5,
        title: { en: "South to the mountain", ja: "南へ、山へ", ko: "남쪽 산으로", ru: "На юг, к горе" },
        items: [
          { time: "08:20", title: { en: "Rail to Changbai", ja: "長白山へ鉄道", ko: "창바이산행 철도", ru: "Поезд на Чанбайшань" }, desc: { en: "Two hours, then park transfer.", ja: "2時間＋公園送迎。", ko: "2시간 뒤 공원 셔틀.", ru: "Два часа, затем трансфер парка." }, type: "rest" },
          { time: "16:00", title: { en: "Hot springs", ja: "温泉", ko: "온천", ru: "Горячие источники" }, desc: { en: "Outdoor pools; bring a swim cap.", ja: "露天風呂。水泳帽があると安心。", ko: "노천온천, 수영모 지참 권장.", ru: "Открытые бассейны; возьмите шапочку." }, type: "sight" },
        ],
      },
      {
        day: 6,
        title: { en: "Crater lake day", ja: "火口湖の日", ko: "화산호의 날", ru: "День кратерного озера" },
        items: [
          { time: "07:00", title: { en: "Heavenly Lake", ja: "天池", ko: "천지", ru: "Небесное озеро" }, desc: { en: "Second chance if yesterday was clouded in.", ja: "昨日が曇りなら再挑戦。", ko: "어제가 흐렸다면 재도전.", ru: "Вторая попытка, если вчера было облачно." }, type: "sight" },
          { time: "14:00", title: { en: "Changbai waterfall", ja: "長白滝", ko: "창바이 폭포", ru: "Водопад Чанбай" }, desc: { en: "A 68 m drop fed by the lake outflow.", ja: "天池からの流出が作る68mの落差。", ko: "천지에서 흘러내리는 68m 폭포.", ru: "68-метровый водопад из стока озера." }, type: "sight" },
        ],
      },
      {
        day: 7,
        title: { en: "Return & farewell", ja: "帰路と別れ", ko: "복귀와 작별", ru: "Возвращение" },
        items: [
          { time: "11:00", title: { en: "Rail to Changchun", ja: "長春へ鉄道", ko: "창춘행 철도", ru: "Поезд в Чанчунь" }, desc: { en: "Last souvenir stop at the station market.", ja: "駅市場で最後の土産探し。", ko: "역 시장에서 마지막 선물 구입.", ru: "Последние сувениры на рынке у вокзала." }, type: "food" },
        ],
      },
    ],
  },
];
