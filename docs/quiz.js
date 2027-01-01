window.WH_QUIZ = {
  questions: [
    {
      id: "budget",
      title: "초기 준비 예산은 어느 정도를 생각하시나요?",
      options: [
        { value: "low", label: "700만원 이하", desc: "생활비 부담을 최대한 낮추고 싶어요" },
        { value: "mid", label: "700만 ~ 1,100만원", desc: "균형 잡힌 대도시/중견 도시 선호" },
        { value: "high", label: "1,100만원 이상", desc: "런던·시드니·파리 같은 빅시티도 OK" },
      ],
    },
    {
      id: "lang",
      title: "어떤 언어·문화권을 가장 선호하시나요?",
      options: [
        { value: "en", label: "영어권", desc: "호주 · 캐나다 · 뉴질랜드 · 영국 · 아일랜드" },
        { value: "jp", label: "일본", desc: "가까운 거리 · 친숙한 문화 · 빠른 정착" },
        { value: "eu", label: "유럽 (독 · 프 · 스)", desc: "유럽 여행 접근성과 색다른 일상" },
        { value: "any", label: "상관없음", desc: "내 조건에 가장 잘 맞는 곳이면 좋아요" },
      ],
    },
    {
      id: "job",
      title: "현지에서 어떤 일자리·활동을 해보고 싶나요?",
      options: [
        { value: "cafe", label: "카페 · 서비스 · 도심 알바", desc: "바리스타, 레스토랑, 리테일, 사무/IT" },
        { value: "farm", label: "농장 · 공장 · 저축 중심", desc: "세컨 비자·물가 절약·돈 모으기 집중" },
        { value: "resort", label: "관광 · 리조트 · 시즌 근무", desc: "스키장, 해변, 호텔, 액티비티" },
        { value: "culture", label: "어학 · 문화 · 자유 체험", desc: "예술, 미식, 축제, 다양한 로컬 경험" },
      ],
    },
    {
      id: "climate",
      title: "어떤 날씨와 생활 리듬이 잘 맞나요?",
      options: [
        { value: "warm", label: "따뜻하고 햇빛 풍부", desc: "맑은 하늘, 야외 활동이 많은 곳" },
        { value: "city", label: "사계절 뚜렷 · 대도시 활기", desc: "지하철 잘 뚫리고 밤까지 북적이는 곳" },
        { value: "calm", label: "여유롭고 자연 가까운 소도시", desc: "산·바다·공원 근처 느린 템포" },
        { value: "any", label: "날씨는 크게 상관없음", desc: "비·겨울 추위도 감수할 수 있어요" },
      ],
    },
    {
      id: "priority",
      title: "이번 워홀에서 가장 중요한 1순위는?",
      options: [
        { value: "jobs", label: "일자리 수 · 한인 인프라", desc: "처음이라 빠르고 안정적인 정착이 최고" },
        { value: "cost", label: "합리적인 생활비 · 가성비", desc: "월세 부담 적고 오래 버틸 수 있는 곳" },
        { value: "travel", label: "여행 · 이동 접근성", desc: "유럽/대자연/근교 여행을 실컷 하고 싶어요" },
        { value: "vibe", label: "워라밸 · 도시 감성 · 안전", desc: "여유롭고 쾌적한 라이프스타일" },
      ],
    },
  ],

  profiles: {
    // Australia
    "au-sydney": { budgetTier: "high", langGroup: "en", jobTags: ["cafe", "resort"], climateTags: ["warm", "city"], priorityTags: ["jobs", "vibe"], reason: "일자리·한인 인프라 최강" },
    "au-melbourne": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["city", "calm"], priorityTags: ["jobs", "vibe"], reason: "카페·예술·바리스타 성지" },
    "au-brisbane": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "resort", "farm"], climateTags: ["warm", "calm"], priorityTags: ["vibe", "travel"], reason: "따뜻한 날씨·리조트 접근성" },
    "au-perth": { budgetTier: "mid", langGroup: "en", jobTags: ["farm", "cafe"], climateTags: ["warm", "calm"], priorityTags: ["cost", "vibe"], reason: "여유로운 분위기와 시차 1시간" },
    "au-regional": { budgetTier: "low", langGroup: "en", jobTags: ["farm", "resort"], climateTags: ["warm", "calm"], priorityTags: ["cost", "travel"], reason: "88일 세컨 비자·저축 특화" },

    // Canada
    "ca-vancouver": { budgetTier: "high", langGroup: "en", jobTags: ["cafe", "resort"], climateTags: ["calm", "any"], priorityTags: ["jobs", "travel"], reason: "온화한 겨울과 자연·한인 인프라" },
    "ca-toronto": { budgetTier: "high", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["jobs", "vibe"], reason: "폭넓은 대도시 일자리" },
    "ca-calgary": { budgetTier: "mid", langGroup: "en", jobTags: ["resort", "farm"], climateTags: ["calm", "any"], priorityTags: ["cost", "travel"], reason: "록키 시즌 일자리·낮은 세율" },
    "ca-montreal": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["cost", "vibe"], reason: "북미 속 유럽 감성·합리적 월세" },

    // Japan
    "jp-tokyo": { budgetTier: "mid", langGroup: "jp", jobTags: ["cafe", "culture"], climateTags: ["city"], priorityTags: ["jobs", "travel"], reason: "일자리·문화 선택지 최다" },
    "jp-osaka": { budgetTier: "low", langGroup: "jp", jobTags: ["cafe", "resort", "culture"], climateTags: ["city", "warm"], priorityTags: ["cost", "jobs", "travel"], reason: "합리적 물가·관광 아르바이트" },
    "jp-fukuoka": { budgetTier: "low", langGroup: "jp", jobTags: ["cafe", "resort"], climateTags: ["warm", "calm"], priorityTags: ["cost", "vibe"], reason: "한국 최인접·여유로운 대도시" },
    "jp-sapporo": { budgetTier: "low", langGroup: "jp", jobTags: ["resort", "farm"], climateTags: ["calm", "any"], priorityTags: ["cost", "travel"], reason: "여름 쾌적·겨울 스키 리조트" },

    // New Zealand
    "nz-auckland": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "farm"], climateTags: ["calm", "any"], priorityTags: ["jobs", "travel"], reason: "뉴질랜드 최대 도시·정착 용이" },
    "nz-wellington": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["calm", "any"], priorityTags: ["vibe"], reason: "카페·예술이 살아있는 컴팩트 수도" },
    "nz-christchurch": { budgetTier: "low", langGroup: "en", jobTags: ["farm", "resort"], climateTags: ["calm"], priorityTags: ["cost", "travel"], reason: "남섬 로드트립·농장 거점" },
    "nz-queenstown": { budgetTier: "high", langGroup: "en", jobTags: ["resort"], climateTags: ["calm", "any"], priorityTags: ["travel", "vibe"], reason: "스키·액티비티 천국" },

    // UK
    "uk-london": { budgetTier: "high", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["jobs", "travel"], reason: "압도적 커리어·문화·유럽 허브" },
    "uk-manchester": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["cost", "jobs"], reason: "런던 대비 저렴한 북부 대도시" },
    "uk-edinburgh": { budgetTier: "mid", langGroup: "en", jobTags: ["resort", "culture"], climateTags: ["calm", "any"], priorityTags: ["travel", "vibe"], reason: "고풍스러운 감성과 축제" },
    "uk-brighton": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "resort"], climateTags: ["warm", "calm"], priorityTags: ["vibe"], reason: "런던 근교 여유로운 해변 도시" },

    // Germany
    "de-berlin": { budgetTier: "mid", langGroup: "eu", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["vibe", "travel"], reason: "영어 환경 넓은 자유로운 예술 도시" },
    "de-munich": { budgetTier: "high", langGroup: "eu", jobTags: ["resort", "cafe"], climateTags: ["city", "calm"], priorityTags: ["vibe", "travel"], reason: "치안 최상위·알프스 근교" },
    "de-frankfurt": { budgetTier: "mid", langGroup: "eu", jobTags: ["cafe", "culture"], climateTags: ["city"], priorityTags: ["jobs", "travel"], reason: "직항·유럽 이동·한인 인프라" },
    "de-hamburg": { budgetTier: "mid", langGroup: "eu", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["vibe"], reason: "세련된 북부 항구·미디어 도시" },

    // Ireland
    "ie-dublin": { budgetTier: "high", langGroup: "en", jobTags: ["cafe", "culture"], climateTags: ["city", "any"], priorityTags: ["jobs", "travel"], reason: "영어권 유럽·IT/서비스 집중" },
    "ie-cork": { budgetTier: "mid", langGroup: "en", jobTags: ["cafe", "farm"], climateTags: ["calm", "any"], priorityTags: ["cost", "vibe"], reason: "더블린보다 아늑한 제2 도시" },
    "ie-galway": { budgetTier: "mid", langGroup: "en", jobTags: ["resort", "culture"], climateTags: ["calm", "any"], priorityTags: ["vibe", "travel"], reason: "음악·예술 살아있는 서부 해안" },

    // France
    "fr-paris": { budgetTier: "high", langGroup: "eu", jobTags: ["cafe", "culture"], climateTags: ["city"], priorityTags: ["travel", "jobs"], reason: "패션·문화·관광 세계 중심지" },
    "fr-lyon": { budgetTier: "mid", langGroup: "eu", jobTags: ["cafe", "culture"], climateTags: ["city"], priorityTags: ["cost", "travel"], reason: "미식 도시·유럽 철도 이동 편리" },
    "fr-nice": { budgetTier: "mid", langGroup: "eu", jobTags: ["resort", "cafe"], climateTags: ["warm", "calm"], priorityTags: ["travel", "vibe"], reason: "지중해 햇빛·휴양지 시즌 근무" },
    "fr-bordeaux": { budgetTier: "mid", langGroup: "eu", jobTags: ["farm", "culture"], climateTags: ["warm", "calm"], priorityTags: ["cost", "vibe"], reason: "와이너리·여유로운 라이프" },

    // Spain
    "es-madrid": { budgetTier: "mid", langGroup: "eu", jobTags: ["cafe", "culture"], climateTags: ["warm", "city"], priorityTags: ["jobs", "travel"], reason: "활기찬 수도·스페인 전역 허브" },
    "es-barcelona": { budgetTier: "mid", langGroup: "eu", jobTags: ["resort", "culture"], climateTags: ["warm", "city"], priorityTags: ["travel", "vibe"], reason: "해변·예술·글로벌 분위기" },
    "es-valencia": { budgetTier: "low", langGroup: "eu", jobTags: ["resort", "cafe"], climateTags: ["warm", "calm"], priorityTags: ["cost", "vibe"], reason: "합리적 물가·지중해 해변 라이프" },
    "es-seville": { budgetTier: "low", langGroup: "eu", jobTags: ["resort", "culture"], climateTags: ["warm", "calm"], priorityTags: ["cost", "travel"], reason: "저렴한 생활비·따뜻한 남부 전통" },
  },

  scoreRegions(answers, whData) {
    const budgetRank = { low: 0, mid: 1, high: 2 };
    const userBudget = budgetRank[answers.budget] ?? 1;
    const candidates = [];

    (whData.countries || []).forEach((country) => {
      if (country.id === "common") return;
      (country.regions || []).forEach((region) => {
        const p = this.profiles[region.id];
        if (!p) return;
        let score = 0;
        const matchTags = [];

        // Budget (0~3 pts)
        const rBudget = budgetRank[p.budgetTier] ?? 1;
        if (rBudget <= userBudget) {
          score += rBudget === userBudget ? 3 : 2;
          if (answers.budget === "low" && rBudget === 0) matchTags.push("예산 절약");
          else if (rBudget === userBudget) matchTags.push("예산 적합");
        } else if (rBudget - userBudget === 1) {
          score += 0.5;
        }

        // Language (0~4 pts)
        if (answers.lang === "any") {
          score += 2;
        } else if (p.langGroup === answers.lang) {
          score += 4;
          matchTags.push(answers.lang === "en" ? "영어권" : answers.lang === "jp" ? "일본" : "유럽");
        }

        // Job / Activity (0~3 pts)
        if (p.jobTags.includes(answers.job)) {
          score += 3;
          const jobLabels = { cafe: "도심·카페", farm: "농장·저축", resort: "관광·리조트", culture: "문화·어학" };
          matchTags.push(jobLabels[answers.job] || "활동 적합");
        }

        // Climate (0~2 pts)
        if (answers.climate === "any") {
          score += 1;
        } else if (p.climateTags.includes(answers.climate)) {
          score += 2;
          const climateLabels = { warm: "온화·햇빛", city: "대도시 활기", calm: "여유·자연" };
          matchTags.push(climateLabels[answers.climate] || "날씨 적합");
        }

        // Priority (0~3 pts)
        if (p.priorityTags.includes(answers.priority)) {
          score += 3;
          const priLabels = { jobs: "일자리 풍부", cost: "가성비 우수", travel: "여행 최적", vibe: "워라밸·감성" };
          matchTags.push(priLabels[answers.priority] || "우선순위 부합");
        }

        if (matchTags.length === 0) matchTags.push(p.reason);
        else matchTags.unshift(p.reason);

        const defaultTotal =
          country.budget && country.budget.defaults
            ? Object.values(country.budget.defaults).reduce((s, n) => s + n, 0)
            : 0;
        const scaledTotal = Math.round((defaultTotal * (region.costMultiplier || 1)) / 10) * 10;

        candidates.push({
          country,
          region,
          score,
          estimatedTotal: scaledTotal,
          matchTags: [...new Set(matchTags)].slice(0, 3),
        });
      });
    });

    candidates.sort((a, b) => b.score - a.score || a.estimatedTotal - b.estimatedTotal);
    return candidates.slice(0, 3);
  },
};
