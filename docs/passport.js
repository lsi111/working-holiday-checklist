(function () {
  "use strict";

  const SVG_NS = "http://www.w3.org/2000/svg";

  const RANKS = [
    { level: 1, min: 0, max: 2, badge: "Lv.1", title: "🐣 설레는 예비 워홀러", desc: "첫 스탬프를 찍고 현지 모험을 시작해요!" },
    { level: 2, min: 3, max: 5, badge: "Lv.2", title: "🧳 공항 통과 새내기", desc: "슬슬 동네 지리와 마트 물가가 눈에 들어오기 시작했어요." },
    { level: 3, min: 6, max: 9, badge: "Lv.3", title: "☕ 단골 카페 생긴 현지인", desc: "이제 주문할 때 덜 떨리고 좋아하는 스팟도 생겼네요!" },
    { level: 4, min: 10, max: 13, badge: "Lv.4", title: "🚲 동네 길눈 밝은 프로 워홀러", desc: "여행 온 친구에게 맛집 추천해 줄 수 있는 경지예요." },
    { level: 5, min: 14, max: 99, badge: "Lv.5", title: "🌟 워홀 마스터 · 현지 고인물", desc: "워홀 인생 100점! 어디서든 씩씩하게 살아남는 레전드." },
  ];

  const COMMON_MISSIONS = [
    { id: "m-c-01", tag: "카페", text: "동네 처음 가보는 로컬 카페에서 오늘의 메뉴 시켜보기" },
    { id: "m-c-02", tag: "산책", text: "노을 질 때 가까운 공원이나 강변 15분 산책하기" },
    { id: "m-c-03", tag: "장보기", text: "현지 마트에서 아직 한 번도 안 먹어본 과일·간식 하나 도전하기" },
    { id: "m-c-04", tag: "인사", text: "버스 기사님이나 마트 직원에게 웃으며 먼저 인사 건네기" },
    { id: "m-c-05", tag: "사진", text: "오늘 마음에 든 골목 간판이나 하늘 사진 딱 1장 남기기" },
    { id: "m-c-06", tag: "기록", text: "이번 주 새로 알게 된 현지 단어·표현 1개 메모하기" },
    { id: "m-c-07", tag: "절약", text: "집밥으로 한 끼 뚝딱 만들어 외식비 아껴보기" },
    { id: "m-c-08", tag: "휴식", text: "아무 계획 없이 좋아하는 음악 들으며 낮잠·독서 타임 갖기" },
    { id: "m-c-09", tag: "연락", text: "한국에 있는 가족이나 친구에게 오늘 하늘 사진 1장 보내기" },
    { id: "m-c-10", tag: "탐험", text: "평소 내리던 정류장보다 한 정거장 먼저 내려 걸어보기" },
    { id: "m-c-11", tag: "베이커리", text: "아침에 동네 빵집에서 갓 나온 빵 하나 사 먹기" },
    { id: "m-c-12", tag: "칭찬", text: "낯선 나라에서 오늘도 잘 버틴 나에게 작은 보상 하나 주기" },
  ];

  const COUNTRY_MISSIONS = {
    au: [
      { id: "m-au-01", tag: "호주", text: "동네 카페에서 플랫 화이트(Flat White) 한 잔 마시기" },
      { id: "m-au-02", tag: "호주", text: "콜스·울월스 반값(Half Price) 스티커 보물찾기하기" },
      { id: "m-au-03", tag: "호주", text: "공원 무료 BBQ나 피크닉 잔디에서 여유 즐기기" },
      { id: "m-au-04", tag: "호주", text: "바다·리버사이드 보드워크 걸으며 노을 보기" },
    ],
    ca: [
      { id: "m-ca-01", tag: "캐나다", text: "팀홀튼(Tim Hortons)에서 팀빗이나 더블더블 도전하기" },
      { id: "m-ca-02", tag: "캐나다", text: "동네 공원에서 청설모·캐나다기러기 사진 찍기" },
      { id: "m-ca-03", tag: "캐나다", text: "따뜻한 푸틴(Poutine)으로 당·탄수화물 충전하기" },
      { id: "m-ca-04", tag: "캐나다", text: "비/눈 오는 날 따뜻한 차 들고 창밖 구경하기" },
    ],
    jp: [
      { id: "m-jp-01", tag: "일본", text: "편의점 신상 계절 한정 디저트 하나 골라 맛보기" },
      { id: "m-jp-02", tag: "일본", text: "저녁 마트 마감 할인 스티커(半額) 득템 도전하기" },
      { id: "m-jp-03", tag: "일본", text: "집 근처 작은 킷사텐이나 조용한 신사 산책하기" },
      { id: "m-jp-04", tag: "일본", text: "코인란도리·돈키호테 구경하며 소소한 행복 찾기" },
    ],
    nz: [
      { id: "m-nz-01", tag: "뉴질랜드", text: "로컬 베이커리에서 갓 구운 미트파이 한 개 도전하기" },
      { id: "m-nz-02", tag: "뉴질랜드", text: "해 질 녘 하늘에 뜬 남십자성·별빛 올려다보기" },
      { id: "m-nz-03", tag: "뉴질랜드", text: "가까운 트랙(Walkway) 30분 걷고 상쾌한 공기 마시기" },
      { id: "m-nz-04", tag: "뉴질랜드", text: "Whittaker's 초콜릿 안 먹어본 맛 1개 골라보기" },
    ],
    uk: [
      { id: "m-uk-01", tag: "영국", text: "마트 밀딜(Meal Deal) 최강 가성비 조합 찾아보기" },
      { id: "m-uk-02", tag: "영국", text: "동네 펍에서 선데이 로스트나 논알콜 에일 맛보기" },
      { id: "m-uk-03", tag: "영국", text: "무료 입장 박물관·미술관 1곳에서 그림 3점 천천히 보기" },
      { id: "m-uk-04", tag: "영국", text: "맑게 갠 햇살 타이밍 놓치지 않고 공원 벤치 앉기" },
    ],
    de: [
      { id: "m-de-01", tag: "독일", text: "동네 백커라이에서 따끈한 브레첼 하나 사 먹기" },
      { id: "m-de-02", tag: "독일", text: "모아둔 공병 Pfand 기계에 넣고 영수증으로 장보기" },
      { id: "m-de-03", tag: "독일", text: "일요일 마트 휴무 전에 토요일 장보기 완벽 클리어하기" },
      { id: "m-de-04", tag: "독일", text: "강변·공원에서 브루트나 커피 들고 Feierabend 즐기기" },
    ],
    ie: [
      { id: "m-ie-01", tag: "아일랜드", text: "라이브 음악 나오는 동네 펍 분위기만이라도 즐기기" },
      { id: "m-ie-02", tag: "아일랜드", text: "비 그친 뒤 하늘에 뜬 무지개 찾아 사진 남기기" },
      { id: "m-ie-03", tag: "아일랜드", text: "가까운 초록빛 공원에서 따뜻한 아메리카노 산책하기" },
      { id: "m-ie-04", tag: "아일랜드", text: "현지인과 날씨 얘기로 스몰토크 2문장 주고받기" },
    ],
    fr: [
      { id: "m-fr-01", tag: "프랑스", text: "동네 불랑주리에서 갓 구운 바게트 트라디시옹 사기" },
      { id: "m-fr-02", tag: "프랑스", text: "야외 테라스에 앉아 에스프레소나 쇼콜라 쇼 마시기" },
      { id: "m-fr-03", tag: "프랑스", text: "일요일 동네 마르셰(장터)에서 제철 과일 구경하기" },
      { id: "m-fr-04", tag: "프랑스", text: "점원에게 반짝이는 미소로 Bonjour / Merci 인사하기" },
    ],
    es: [
      { id: "m-es-01", tag: "스페인", text: "점심 시간대 Menú del Día 가성비 코스 찾아보기" },
      { id: "m-es-02", tag: "스페인", text: "햇살 가득한 광장 벤치에서 오렌지 주스 마시기" },
      { id: "m-es-03", tag: "스페인", text: "동네 카페에서 콘 레체(Café con leche)와 추로스 즐기기" },
      { id: "m-es-04", tag: "스페인", text: "저녁 8시 노을 산책하며 동네 타파스 바 구경하기" },
    ],
  };

  const COMMON_BINGO = [
    { id: "b-c-01", icon: "✈️", label: "현지 첫 입국\n무사 통과!" },
    { id: "b-c-02", icon: "📱", label: "유심 개통 &\n구글맵 정복" },
    { id: "b-c-03", icon: "🛒", label: "현지 마트\n장보기 성공" },
    { id: "b-c-04", icon: "☕", label: "나만의 단골\n카페 발견" },
    { id: "b-c-05", icon: "🍳", label: "자취 집밥\n첫 요리 성공" },
    { id: "b-c-06", icon: "🚌", label: "대중교통\n반대 방향 탐" },
    { id: "b-c-07", icon: "🤝", label: "외국인 친구·동료와\n수다 떨기" },
    { id: "b-c-08", icon: "💸", label: "첫 급여/정산\n통장 입금!" },
    { id: "b-c-09", icon: "🌧️", label: "갑자기 비 와서\n멘붕 경험" },
    { id: "b-c-10", icon: "🍜", label: "한식 땡겨서\n라면 끓임" },
    { id: "b-c-11", icon: "🌅", label: "인생 노을\n사진 건짐" },
    { id: "b-c-12", icon: "😴", label: "알람 없이\n완벽한 늦잠" },
  ];

  const COUNTRY_BINGO = {
    common: [
      { id: "b-w-01", icon: "🧳", label: "캐리어 지퍼\n간신히 닫음" },
      { id: "b-w-02", icon: "🗣️", label: "현지어 주문\n한 번에 성공" },
      { id: "b-w-03", icon: "🗺️", label: "동네 지름길\n마스터 완료" },
      { id: "b-w-04", icon: "💌", label: "가족에게\n근황 엽서 전송" },
    ],
    au: [
      { id: "b-au-01", icon: "☕", label: "플랫 화이트\n중독 입문" },
      { id: "b-au-02", icon: "🛍️", label: "콜스·울월스\n반값 득템!" },
      { id: "b-au-03", icon: "🐨", label: "캥거루·코알라\n직관 성공" },
      { id: "b-au-04", icon: "🏖️", label: "주말 비치\n피크닉 완료" },
    ],
    ca: [
      { id: "b-ca-01", icon: "🍩", label: "팀홀튼\n더블더블 정복" },
      { id: "b-ca-02", icon: "🍟", label: "따끈한 푸틴\n클리어!" },
      { id: "b-ca-03", icon: "🍁", label: "단풍/설경\n인생샷 남김" },
      { id: "b-ca-04", icon: "💰", label: "팁 계산\n눈치게임 승리" },
    ],
    jp: [
      { id: "b-jp-01", icon: "🍱", label: "마트 반값\n도시락 득템" },
      { id: "b-jp-02", icon: "🏪", label: "편의점 디저트\n도장 깨기" },
      { id: "b-jp-03", icon: "🚇", label: "만석 전철\n생존 출퇴근" },
      { id: "b-jp-04", icon: "♻️", label: "쓰레기 분리수거\n완벽 마스터" },
    ],
    nz: [
      { id: "b-nz-01", icon: "🥧", label: "갓 구운\n미트파이 정복" },
      { id: "b-nz-02", icon: "🥾", label: "주말 트래킹\n완주 성공" },
      { id: "b-nz-03", icon: "🚗", label: "좌측통행\n드라이브 적응" },
      { id: "b-nz-04", icon: "🌌", label: "밤하늘 별빛\n감동 모먼트" },
    ],
    uk: [
      { id: "b-uk-01", icon: "🥪", label: "밀딜(Meal Deal)\n가성비 조합" },
      { id: "b-uk-02", icon: "🍺", label: "동네 펍\n피시앤칩스!" },
      { id: "b-uk-03", icon: "☂️", label: "우산 뒤집힘\n실전 경험" },
      { id: "b-uk-04", icon: "🏛️", label: "무료 박물관\n취향 저격" },
    ],
    de: [
      { id: "b-de-01", icon: "🥨", label: "갓 구운\n브레첼 정복" },
      { id: "b-de-02", icon: "♻️", label: "공병 Pfand\n환급 성공!" },
      { id: "b-de-03", icon: "🛒", label: "일요일 휴무\n사전 방어" },
      { id: "b-de-04", icon: "🚆", label: "도이칠란트티켓\n근교 여행" },
    ],
    ie: [
      { id: "b-ie-01", icon: "🌈", label: "비 온 뒤\n무지개 목격" },
      { id: "b-ie-02", icon: "🎶", label: "라이브 펍\n흥겨운 밤" },
      { id: "b-ie-03", icon: "🏠", label: "집 구하기\n뷰잉 성공" },
      { id: "b-ie-04", icon: "🍀", label: "초록 들판\n힐링 산책" },
    ],
    fr: [
      { id: "b-fr-01", icon: "🥖", label: "바게트 한 손에\n귀가 완료" },
      { id: "b-fr-02", icon: "🥐", label: "인생 크루아상\n집 찾기" },
      { id: "b-fr-03", icon: "🪑", label: "테라스 카페\n멍때리기" },
      { id: "b-fr-04", icon: "😊", label: "Bonjour 인사\n습관화 완료" },
    ],
    es: [
      { id: "b-es-01", icon: "🥘", label: "Menú del Día\n정복 성공" },
      { id: "b-es-02", icon: "☕", label: "추로스 &\n쇼콜라테!" },
      { id: "b-es-03", icon: "🌇", label: "밤 9시 노을\n체감 완료" },
      { id: "b-es-04", icon: "🍊", label: "동네 타파스\n단골 등극" },
    ],
  };

  function svgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => el.setAttribute(k, String(attrs[k])));
    }
    return el;
  }

  function addAccessory(g, countryId) {
    switch (countryId) {
      case "au":
        // Cute koala ears + eucalyptus leaf
        g.appendChild(svgEl("circle", { cx: "27", cy: "31", r: "11", fill: "#b8c0cc" }));
        g.appendChild(svgEl("circle", { cx: "27", cy: "31", r: "6", fill: "#f2d2dc" }));
        g.appendChild(svgEl("circle", { cx: "73", cy: "31", r: "11", fill: "#b8c0cc" }));
        g.appendChild(svgEl("circle", { cx: "73", cy: "31", r: "6", fill: "#f2d2dc" }));
        g.appendChild(svgEl("ellipse", { cx: "66", cy: "22", rx: "7", ry: "4", fill: "#52b788", transform: "rotate(-22 66 22)" }));
        break;
      case "ca":
        // Cozy red maple beanie
        g.appendChild(svgEl("path", { d: "M24 38 C24 14, 76 14, 76 38 Z", fill: "#e63946" }));
        g.appendChild(svgEl("rect", { x: "22", y: "34", width: "56", height: "8", rx: "4", fill: "#c1121f" }));
        g.appendChild(svgEl("circle", { cx: "50", cy: "15", r: "5.5", fill: "#f8fafc" }));
        break;
      case "jp": {
        // Pastel sakura blossom clip
        const blossom = svgEl("g", { transform: "translate(68, 28)" });
        for (let i = 0; i < 5; i++) {
          blossom.appendChild(svgEl("circle", {
            cx: (Math.cos((i * 72 * Math.PI) / 180) * 6).toFixed(1),
            cy: (Math.sin((i * 72 * Math.PI) / 180) * 6).toFixed(1),
            r: "4.6",
            fill: "#ffb3c6",
          }));
        }
        blossom.appendChild(svgEl("circle", { cx: "0", cy: "0", r: "3.2", fill: "#ffd166" }));
        g.appendChild(blossom);
        break;
      }
      case "nz":
        // Soft sage kiwi cap
        g.appendChild(svgEl("path", { d: "M25 36 C25 18, 75 18, 75 36 Z", fill: "#40916c" }));
        g.appendChild(svgEl("path", { d: "M48 33 L82 35 C82 39, 54 40, 46 37 Z", fill: "#2d6a4f" }));
        g.appendChild(svgEl("circle", { cx: "50", cy: "19", r: "3", fill: "#b7e4c7" }));
        break;
      case "uk":
        // Tiny golden crown
        g.appendChild(svgEl("path", { d: "M35 28 L38 14 L46 22 L50 11 L54 22 L62 14 L65 28 Z", fill: "#f5c542", stroke: "#c99700", "stroke-width": "1.2", "stroke-linejoin": "round" }));
        g.appendChild(svgEl("circle", { cx: "50", cy: "22", r: "2", fill: "#e63946" }));
        break;
      case "de":
        // Alpine hat + cute feather
        g.appendChild(svgEl("path", { d: "M24 34 L76 34", stroke: "#2b593f", "stroke-width": "6", "stroke-linecap": "round" }));
        g.appendChild(svgEl("path", { d: "M32 34 L38 17 C45 13, 55 13, 62 17 L68 34 Z", fill: "#386641" }));
        g.appendChild(svgEl("path", { d: "M64 26 Q74 16 79 12 Q74 22 68 29 Z", fill: "#f4a261" }));
        break;
      case "ie":
        // Cute clover sprout
        g.appendChild(svgEl("path", { d: "M50 28 Q50 18 54 14", stroke: "#2d6a4f", "stroke-width": "2.4", fill: "none", "stroke-linecap": "round" }));
        g.appendChild(svgEl("circle", { cx: "51", cy: "13", r: "4.2", fill: "#52b788" }));
        g.appendChild(svgEl("circle", { cx: "57", cy: "13", r: "4.2", fill: "#40916c" }));
        g.appendChild(svgEl("circle", { cx: "54", cy: "18", r: "4.0", fill: "#74c69d" }));
        break;
      case "fr":
        // Parisian red beret
        g.appendChild(svgEl("ellipse", { cx: "48", cy: "26", rx: "25", ry: "10", fill: "#d62828", transform: "rotate(-11 48 26)" }));
        g.appendChild(svgEl("circle", { cx: "44", cy: "14", r: "2.8", fill: "#9e1c1c" }));
        break;
      case "es":
        // Sunny yellow wide sunhat
        g.appendChild(svgEl("ellipse", { cx: "50", cy: "31", rx: "34", ry: "7.5", fill: "#f6bd60" }));
        g.appendChild(svgEl("path", { d: "M31 30 C31 15, 69 15, 69 30 Z", fill: "#f7c97a" }));
        g.appendChild(svgEl("path", { d: "M32 26 Q50 29 68 26", stroke: "#e76f51", "stroke-width": "3.2", fill: "none" }));
        break;
      default:
        // Pilot explorer goggles
        g.appendChild(svgEl("rect", { x: "23", y: "26", width: "54", height: "8", rx: "4", fill: "#0071e3" }));
        g.appendChild(svgEl("circle", { cx: "39", cy: "30", r: "9", fill: "#e0f2fe", stroke: "#1d4ed8", "stroke-width": "2.4" }));
        g.appendChild(svgEl("circle", { cx: "61", cy: "30", r: "9", fill: "#e0f2fe", stroke: "#1d4ed8", "stroke-width": "2.4" }));
        break;
    }
  }

  function buildMascotSvg(countryId, mood) {
    const svg = svgEl("svg", {
      class: "passport-mascot-svg",
      viewBox: "0 0 100 100",
      width: "92",
      height: "92",
      role: "img",
      "aria-label": "워홀 여권 마스코트 캐릭터",
    });

    // Soft pastel shadow
    svg.appendChild(svgEl("ellipse", { cx: "50", cy: "88", rx: "24", ry: "5.5", fill: "rgba(0,0,0,0.08)" }));

    // Cute round body behind accessory (ear layering for koala)
    const accBack = svgEl("g");
    const accFront = svgEl("g");
    if (countryId === "au") addAccessory(accBack, countryId);
    svg.appendChild(accBack);

    // Body
    svg.appendChild(svgEl("ellipse", {
      cx: "50",
      cy: "56",
      rx: "31",
      ry: "29",
      fill: "#ffffff",
      stroke: "#e5e5ea",
      "stroke-width": "2.2",
    }));

    // Little scarf / ribbon accent
    svg.appendChild(svgEl("path", {
      d: "M31 74 Q50 83 69 74",
      fill: "none",
      stroke: "#0071e3",
      "stroke-width": "5",
      "stroke-linecap": "round",
    }));
    svg.appendChild(svgEl("path", {
      d: "M58 78 L63 87",
      stroke: "#0071e3",
      "stroke-width": "4.5",
      "stroke-linecap": "round",
    }));

    // Rosy cheeks
    svg.appendChild(svgEl("ellipse", { cx: "32", cy: "61", rx: "6", ry: "3.6", fill: "#ff9ebb", opacity: "0.7" }));
    svg.appendChild(svgEl("ellipse", { cx: "68", cy: "61", rx: "6", ry: "3.6", fill: "#ff9ebb", opacity: "0.7" }));

    // Expressive eyes & smile
    if (mood === "happy") {
      svg.appendChild(svgEl("path", { d: "M35 53 Q39 48 43 53", fill: "none", stroke: "#1d1d1f", "stroke-width": "2.8", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M57 53 Q61 48 65 53", fill: "none", stroke: "#1d1d1f", "stroke-width": "2.8", "stroke-linecap": "round" }));
      svg.appendChild(svgEl("path", { d: "M43 60 Q50 69 57 60", fill: "none", stroke: "#1d1d1f", "stroke-width": "2.5", "stroke-linecap": "round" }));
    } else {
      svg.appendChild(svgEl("circle", { cx: "39", cy: "52", r: "3.4", fill: "#1d1d1f" }));
      svg.appendChild(svgEl("circle", { cx: "40.2", cy: "50.8", r: "1.1", fill: "#ffffff" }));
      svg.appendChild(svgEl("circle", { cx: "61", cy: "52", r: "3.4", fill: "#1d1d1f" }));
      svg.appendChild(svgEl("circle", { cx: "62.2", cy: "50.8", r: "1.1", fill: "#ffffff" }));
      svg.appendChild(svgEl("path", { d: "M45 61 Q50 65.5 55 61", fill: "none", stroke: "#1d1d1f", "stroke-width": "2.3", "stroke-linecap": "round" }));
    }

    if (countryId !== "au") addAccessory(accFront, countryId);
    svg.appendChild(accFront);

    return svg;
  }

  function getLevelInfo(stampCount, missionsDone, diffDays) {
    const safeStamps = Math.max(0, Number(stampCount) || 0);
    const safeMissions = Math.max(0, Number(missionsDone) || 0);
    const score = safeStamps + Math.min(4, Math.floor(safeMissions / 2));

    let current = RANKS[0];
    let next = RANKS[1];
    for (let i = 0; i < RANKS.length; i++) {
      if (score >= RANKS[i].min) {
        current = RANKS[i];
        next = RANKS[i + 1] || null;
      }
    }

    let xpPercent = 100;
    let xpLabel = "최고 등급 달성!";
    if (next) {
      const span = Math.max(1, next.min - current.min);
      xpPercent = Math.min(100, Math.round(((score - current.min) / span) * 100));
      xpLabel = `${next.badge}까지 ${next.min - score}점 남음`;
    }

    let stayText = "출국·입국일을 설정하면 현지 D+N 기념일을 축하해 드려요!";
    let stayBadge = "";
    if (diffDays !== null && typeof diffDays === "number") {
      if (diffDays < 0) {
        const stayDays = Math.abs(diffDays) + 1;
        stayBadge = `D+${Math.abs(diffDays)}`;
        if (stayDays < 30) {
          stayText = `현지 ${stayDays}일차! 30일 기념일까지 ${30 - stayDays}일 남았어요.`;
        } else if (stayDays < 100) {
          stayText = `현지 ${stayDays}일차! 100일 돌파까지 ${100 - stayDays}일 남았어요.`;
        } else if (stayDays < 200) {
          stayText = `현지 ${stayDays}일차! 벌써 100일 넘었어요. 200일까지 ${200 - stayDays}일!`;
        } else if (stayDays < 365) {
          stayText = `현지 ${stayDays}일차! 1년(365일) 완주까지 ${365 - stayDays}일 남았어요.`;
        } else {
          stayText = `현지 ${stayDays}일차! 🎉 1년 돌파 레전드!`;
        }
      } else if (diffDays === 0) {
        stayBadge = "D-Day";
        stayText = "오늘이 드디어 출국일! 설레는 첫 발을 응원해요 ✈️";
      } else {
        stayBadge = `D-${diffDays}`;
        stayText = `출국까지 ${diffDays}일 남았어요! 미리 빙고를 구경해 보세요.`;
      }
    }

    return {
      level: current.level,
      badge: current.badge,
      title: current.title,
      desc: current.desc,
      score,
      xpPercent,
      xpLabel,
      stayBadge,
      stayText,
    };
  }

  function getMissions(countryId) {
    const specific = COUNTRY_MISSIONS[countryId] || [];
    return [...specific, ...COMMON_MISSIONS];
  }

  function pickMission(countryId, excludeId) {
    const pool = getMissions(countryId);
    const filtered = excludeId ? pool.filter((m) => m.id !== excludeId) : pool;
    const list = filtered.length > 0 ? filtered : pool;
    return list[Math.floor(Math.random() * list.length)];
  }

  function getBingoTiles(countryId) {
    const extra = COUNTRY_BINGO[countryId] || COUNTRY_BINGO.common;
    return [...extra, ...COMMON_BINGO];
  }

  function evaluateBingo(tiles, stamps) {
    const safeTiles = Array.isArray(tiles) ? tiles : [];
    const safeStamps = stamps && typeof stamps === "object" ? stamps : {};
    const stamped = safeTiles.map((t) => Boolean(safeStamps[t.id]));
    const stampedCount = stamped.filter(Boolean).length;

    const lines = [
      [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
      [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
      [0, 5, 10, 15], [3, 6, 9, 12],
    ];

    let completedLines = 0;
    const winningIndices = [];
    const winSet = new Set();

    lines.forEach((line) => {
      if (line.every((idx) => idx < stamped.length && stamped[idx])) {
        completedLines++;
        line.forEach((idx) => winSet.add(idx));
      }
    });
    winSet.forEach((i) => winningIndices.push(i));
    winningIndices.sort((a, b) => a - b);

    return { stampedCount, completedLines, winningIndices };
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  async function downloadBingoCard(opts) {
    if (typeof document === "undefined") return;
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // fallback fonts ok
      }
    }

    const { country, regionLabel, tiles, stamps, evalResult, levelInfo } = opts;
    const canvas = document.createElement("canvas");
    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const font = '-apple-system, "Apple SD Gothic Neo", "Pretendard Variable", Pretendard, "Malgun Gothic", sans-serif';

    // Clean Apple-grade light canvas
    ctx.fillStyle = "#f5f5f7";
    ctx.fillRect(0, 0, W, H);

    // Outer white card
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.08)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, 48, 48, 984, 984, 40);
    ctx.fill();
    ctx.restore();

    // Header
    const dest = regionLabel ? `${country.name} · ${regionLabel}` : country.name;
    ctx.fillStyle = "#1d1d1f";
    ctx.font = `800 44px ${font}`;
    ctx.textAlign = "left";
    ctx.fillText(`${country.flag} ${dest} 워홀 빙고`, 92, 130);

    ctx.fillStyle = "#6e6e73";
    ctx.font = `600 24px ${font}`;
    ctx.fillText(levelInfo.title, 92, 172);

    // D+ / D- badge pill
    const pillText = levelInfo.stayBadge || levelInfo.badge;
    ctx.fillStyle = "rgba(0, 113, 227, 0.1)";
    roundRect(ctx, 818, 96, 170, 52, 26);
    ctx.fill();
    ctx.fillStyle = "#0071e3";
    ctx.font = `800 26px ${font}`;
    ctx.textAlign = "center";
    ctx.fillText(pillText, 903, 131);

    // 4x4 grid
    const startX = 92;
    const startY = 216;
    const gap = 18;
    const tileW = (896 - gap * 3) / 4;
    const tileH = 166;
    const winSet = new Set(evalResult.winningIndices || []);

    tiles.slice(0, 16).forEach((t, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const x = startX + col * (tileW + gap);
      const y = startY + row * (tileH + gap);
      const isStamped = Boolean(stamps[t.id]);
      const isWin = winSet.has(idx);

      ctx.fillStyle = isStamped ? (isWin ? "#e0f2fe" : "#eff6ff") : "#f5f5f7";
      roundRect(ctx, x, y, tileW, tileH, 22);
      ctx.fill();
      ctx.strokeStyle = isWin ? "#0071e3" : isStamped ? "rgba(0, 113, 227, 0.35)" : "rgba(0, 0, 0, 0.06)";
      ctx.lineWidth = isWin ? 3.5 : 2;
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.font = `42px ${font}`;
      ctx.fillText(t.icon, x + tileW / 2, y + 66);

      ctx.fillStyle = "#1d1d1f";
      ctx.font = `700 20px ${font}`;
      const parts = String(t.label).split("\n");
      parts.forEach((line, li) => {
        ctx.fillText(line, x + tileW / 2, y + 108 + li * 26);
      });

      if (isStamped) {
        ctx.save();
        ctx.translate(x + tileW - 38, y + 28);
        ctx.rotate(0.24);
        ctx.strokeStyle = "#d62828";
        ctx.lineWidth = 2.2;
        roundRect(ctx, -38, -13, 76, 26, 6);
        ctx.stroke();
        ctx.fillStyle = "#d62828";
        ctx.font = `800 12px ${font}`;
        ctx.fillText("STAMPED", 0, 4.5);
        ctx.restore();
      }
    });

    // Footer summary
    ctx.textAlign = "left";
    ctx.fillStyle = "#1d1d1f";
    ctx.font = `800 28px ${font}`;
    ctx.fillText(`스탬프 ${evalResult.stampedCount}/16 · 빙고 ${evalResult.completedLines}줄 완성`, 92, 994);

    ctx.textAlign = "right";
    ctx.fillStyle = "#6e6e73";
    ctx.font = `600 20px ${font}`;
    ctx.fillText("lsi111.github.io/working-holiday-checklist", 988, 994);

    const a = document.createElement("a");
    a.download = `wh-bingo-${country.id}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  }

  function launchConfetti() {
    if (typeof document === "undefined" || typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const layer = document.createElement("div");
    layer.className = "wh-confetti-layer";
    layer.setAttribute("aria-hidden", "true");

    const colors = ["#0071e3", "#30d158", "#ff9f0a", "#ff6b9d", "#64d2ff", "#bf5af2"];
    for (let i = 0; i < 26; i++) {
      const piece = document.createElement("span");
      piece.className = "wh-confetti-piece";
      const left = 10 + Math.random() * 80;
      const delay = Math.random() * 0.22;
      const drift = (Math.random() - 0.5) * 140;
      const rot = Math.round(Math.random() * 360);
      piece.style.left = left.toFixed(1) + "%";
      piece.style.backgroundColor = colors[i % colors.length];
      piece.style.animationDelay = delay.toFixed(2) + "s";
      piece.style.setProperty("--drift", drift.toFixed(0) + "px");
      piece.style.setProperty("--rot", rot + "deg");
      layer.appendChild(piece);
    }

    document.body.appendChild(layer);
    window.setTimeout(() => {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
    }, 1450);
  }

  window.WH_PASSPORT = {
    buildMascotSvg,
    getLevelInfo,
    getMissions,
    pickMission,
    getBingoTiles,
    evaluateBingo,
    downloadBingoCard,
    launchConfetti,
  };
})();
