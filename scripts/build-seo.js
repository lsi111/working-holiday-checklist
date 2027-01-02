/**
 * Zero-dependency static SEO landing page & sitemap generator.
 * Usage: node scripts/build-seo.js
 * Generates docs/{au,ca,jp,nz,uk,de,ie,fr,es}/index.html and docs/sitemap.xml
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const DOCS = path.join(ROOT, "docs");

function loadWindowScript(filePath) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(filePath, "utf8"), ctx);
  return ctx.window;
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function cleanTitle(str) {
  return String(str || "").replace(
    /^\[(호주|캐나다|일본|뉴질랜드|영국|독일|아일랜드|프랑스|스페인|선택)\]\s*/,
    ""
  );
}

const winData = loadWindowScript(path.join(DOCS, "data.js"));
const winCfg = loadWindowScript(path.join(DOCS, "config.js"));
const DATA = winData.WH_DATA;
const CONFIG = winCfg.WH_CONFIG || {};
const SITE_URL = (CONFIG.siteUrl || "https://lsi111.github.io/working-holiday-checklist/").replace(/\/?$/, "/");
const TODAY = new Date().toISOString().slice(0, 10);

const countries = DATA.countries.filter((c) => c.id !== "common");

function buildCountryHtml(c) {
  const defaultTotal = c.budget && c.budget.defaults
    ? Object.values(c.budget.defaults).reduce((s, n) => s + n, 0)
    : 0;
  const proofText = (c.budget && c.budget.proofOfFunds) || "공식 공지 확인 필요";
  const cityNames = (c.regions || []).map((r) => r.shortName).join(", ");
  const title = `${c.name} 워킹홀리데이 체크리스트 · 초기비용 · 도시 가이드 (${c.visa})`;
  const desc = `${c.name} 워홀 준비 체크리스트, 주요 도시(${cityNames}) 추천 동네·참고 주거비, 잔고증명 기준(${proofText}) 및 예상 초기 자금 약 ${defaultTotal.toLocaleString("ko-KR")}만원까지 무료로 정리하세요.`;
  const canonical = `${SITE_URL}${c.id}/`;

  const verifyTags = [];
  if (CONFIG.googleSiteVerification) {
    verifyTags.push(`  <meta name="google-site-verification" content="${escapeHtml(CONFIG.googleSiteVerification)}" />`);
  }
  if (CONFIG.naverSiteVerification) {
    verifyTags.push(`  <meta name="naver-site-verification" content="${escapeHtml(CONFIG.naverSiteVerification)}" />`);
  }

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "워킹홀리데이 체크리스트", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: `${c.name} 워킹홀리데이`, item: canonical },
    ],
  };

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: `${c.name} 워킹홀리데이 초기 자금은 얼마 정도 필요한가요?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `비자·항공·보험·임시숙소·보증금·초기 2개월 생활비·비상금 기준 약 ${defaultTotal.toLocaleString("ko-KR")}만원 수준을 참고치로 권장하며, 도시와 환율에 따라 달라집니다.`,
        },
      },
      {
        "@type": "Question",
        name: `${c.name} 워홀 잔고증명 참고 기준은 어떻게 되나요?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: proofText,
        },
      },
      {
        "@type": "Question",
        name: `${c.name} 워홀러가 많이 선택하는 주요 도시는 어디인가요?`,
        acceptedAnswer: {
          "@type": "Answer",
          text: `${cityNames} 등이 대표적이며, 각 도시별 추천 동네와 참고 주거비는 인터랙티브 체크리스트와 지도에서 비교할 수 있습니다.`,
        },
      },
    ],
  };

  const cityCards = (c.regions || [])
    .map(
      (r) => `        <a class="seo-city-card" href="../?country=${encodeURIComponent(c.id)}&amp;region=${encodeURIComponent(r.id)}&amp;ref=seo_${escapeHtml(c.id)}">
          <div class="seo-city-top">
            <strong>${escapeHtml(r.name)}</strong>
            <span class="badge badge-region">${escapeHtml(r.rentRange || r.livingCost)}</span>
          </div>
          <p class="seo-city-desc">${escapeHtml(r.summary)}</p>
          <div class="seo-city-meta">
            <span><b>교통:</b> ${escapeHtml(r.transit)}</span>
            <span><b>추천 동네:</b> ${escapeHtml(r.neighborhoods)}</span>
            <span><b>일자리:</b> ${escapeHtml(r.jobHint)}</span>
          </div>
          <span class="seo-city-cta">${escapeHtml(r.shortName)} 맞춤 체크리스트 열기 →</span>
        </a>`
    )
    .join("\n");

  const countryItems = DATA.items.filter((it) => it.country === c.id && !it.region);
  let openedFirstPhase = false;
  const phaseSections = DATA.phases
    .map((ph) => {
      const pItems = countryItems.filter((it) => it.phaseId === ph.id);
      if (pItems.length === 0) return "";
      const isOpen = !openedFirstPhase;
      openedFirstPhase = true;
      const lis = pItems
        .map(
          (it) =>
            `            <li><span class="badge ${it.required ? "badge-required" : "badge-country"}">${it.required ? "필수" : "핵심"}</span> <strong>${escapeHtml(cleanTitle(it))}</strong>${it.tip ? `<p>${escapeHtml(it.tip)}</p>` : ""}</li>`
        )
        .join("\n");
      return `        <details class="seo-phase-details"${isOpen ? " open" : ""}>
          <summary><span>${escapeHtml(ph.icon)} ${escapeHtml(ph.title)}</span><span class="seo-phase-count">${pItems.length}개 항목 ▾</span></summary>
          <ul>
${lis}
          </ul>
        </details>`;
    })
    .filter(Boolean)
    .join("\n");

  const otherLinks = countries
    .filter((oc) => oc.id !== c.id)
    .map(
      (oc) =>
        `          <a class="country-pill" href="../${encodeURIComponent(oc.id)}/">${escapeHtml(oc.flag)} ${escapeHtml(oc.name)}</a>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="ko" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <meta name="theme-color" content="#0071e3" />
  <link rel="canonical" href="${escapeHtml(canonical)}" />
${verifyTags.join("\n")}
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%230071e3'/%3E%3Cpath d='M18 33l9 9 19-20' fill='none' stroke='%23ffffff' stroke-width='6' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E" />
  <meta property="og:type" content="article" />
  <meta property="og:locale" content="ko_KR" />
  <meta property="og:site_name" content="워킹홀리데이 체크리스트" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(desc)}" />
  <meta property="og:url" content="${escapeHtml(canonical)}" />
  <meta property="og:image" content="${escapeHtml(SITE_URL)}assets/og-image.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(desc)}" />
  <meta name="twitter:image" content="${escapeHtml(SITE_URL)}assets/og-image.png" />
  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin />
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard-dynamic-subset.min.css" />
  <link rel="stylesheet" href="../styles.css" />
  <script type="application/ld+json">${JSON.stringify(breadcrumbLd)}</script>
  <script type="application/ld+json">${JSON.stringify(faqLd)}</script>
  <style>
    .seo-hero { display: flex; flex-direction: column; gap: 10px; }
    .seo-breadcrumb { font-size: 0.8rem; color: var(--text-muted); display: flex; gap: 6px; align-items: center; }
    .seo-hero h1 { margin: 0; font-size: clamp(1.4rem, 2.8vw, 1.85rem); font-weight: 800; letter-spacing: -0.025em; }
    .seo-lead { margin: 0; font-size: 0.92rem; color: var(--text-secondary); }
    .seo-facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 8px; }
    .seo-fact { background: var(--surface-subtle); border: 1px solid var(--border); border-radius: 14px; padding: 10px 13px; }
    .seo-fact span { display: block; font-size: 0.72rem; font-weight: 650; color: var(--text-muted); margin-bottom: 2px; }
    .seo-fact strong { font-size: 0.9rem; color: var(--text); font-variant-numeric: tabular-nums; }
    .seo-cta-row { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 2px; }
    .seo-city-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; margin-top: 10px; }
    .seo-city-card { display: flex; flex-direction: column; gap: 6px; padding: 13px 15px; border-radius: 15px; background: var(--surface-subtle); border: 1px solid var(--border); color: var(--text); text-decoration: none; transition: border-color .16s ease, transform .16s ease, box-shadow .16s ease; }
    .seo-city-card:hover { border-color: var(--teal-border); box-shadow: var(--shadow-sm); transform: translateY(-2px); text-decoration: none; }
    .seo-city-top { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; }
    .seo-city-desc { margin: 0; font-size: 0.82rem; color: var(--text-secondary); }
    .seo-city-meta { display: flex; flex-direction: column; gap: 2px; font-size: 0.76rem; color: var(--text-muted); }
    .seo-city-cta { margin-top: auto; font-size: 0.79rem; font-weight: 700; color: var(--teal); }
    .seo-phase-details { border: 1px solid var(--border); border-radius: 14px; background: var(--surface-subtle); overflow: hidden; margin-top: 8px; }
    .seo-phase-details:first-child { margin-top: 0; }
    .seo-phase-details summary { list-style: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 11px 14px; font-size: 0.9rem; font-weight: 700; color: var(--text); cursor: pointer; user-select: none; }
    .seo-phase-details summary::-webkit-details-marker { display: none; }
    .seo-phase-details summary:hover { background: var(--surface-hover); }
    .seo-phase-count { font-size: 0.76rem; font-weight: 600; color: var(--text-muted); white-space: nowrap; }
    .seo-phase-details ul { margin: 0; padding: 8px 12px 12px; list-style: none; display: flex; flex-direction: column; gap: 7px; border-top: 1px solid var(--border); background: var(--surface); }
    .seo-phase-details li { padding: 9px 12px; border-radius: 12px; background: var(--surface-subtle); border: 1px solid var(--border); font-size: 0.85rem; }
    .seo-phase-details li p { margin: 4px 0 0; font-size: 0.79rem; color: var(--text-muted); }
    .seo-other-grid { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a class="brand" href="../?country=${encodeURIComponent(c.id)}&amp;ref=seo_${escapeHtml(c.id)}" style="text-decoration:none;color:inherit;">
        <div class="brand-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
          </svg>
        </div>
        <div>
          <span class="brand-title">워킹홀리데이 체크리스트</span>
          <p class="brand-subtitle">${escapeHtml(c.name)} 전용 준비 가이드</p>
        </div>
      </a>
      <div class="header-actions">
        <a class="btn btn-primary btn-sm" href="../?country=${encodeURIComponent(c.id)}&amp;ref=seo_${escapeHtml(c.id)}">앱에서 체크하기 →</a>
      </div>
    </div>
  </header>

  <main class="container main-content">
    <section class="panel seo-hero">
      <nav class="seo-breadcrumb" aria-label="경로">
        <a href="../">전체 홈</a><span>/</span><span>${escapeHtml(c.name)} 워킹홀리데이</span>
      </nav>
      <h1>${escapeHtml(c.flag)} ${escapeHtml(c.name)} 워킹홀리데이 체크리스트 · 초기비용 · 도시 가이드</h1>
      <p class="seo-lead">${escapeHtml(c.summary)}</p>
      <div class="seo-facts">
        <div class="seo-fact"><span>비자명</span><strong>${escapeHtml(c.visa)}</strong></div>
        <div class="seo-fact"><span>예상 초기 자금 (참고치)</span><strong>약 ${defaultTotal.toLocaleString("ko-KR")}만원</strong></div>
        <div class="seo-fact"><span>전압 · 어댑터</span><strong>${escapeHtml(c.voltage)}</strong></div>
        <div class="seo-fact"><span>긴급 전화</span><strong>${escapeHtml(c.emergency)}</strong></div>
      </div>
      <div class="seo-fact">
        <span>공식 잔고증명 참고 기준</span>
        <strong>${escapeHtml(proofText)}</strong>
      </div>
      <div class="seo-cta-row">
        <a class="btn btn-primary" href="../?country=${encodeURIComponent(c.id)}&amp;ref=seo_${escapeHtml(c.id)}">✅ ${escapeHtml(c.name)} 체크리스트 바로 시작</a>
        <a class="btn btn-secondary" href="../?country=${encodeURIComponent(c.id)}&amp;tab=explore&amp;ref=seo_${escapeHtml(c.id)}">🗺️ ${escapeHtml(c.name)} 도시 지도로 비교</a>
        <a class="btn btn-secondary" href="../?country=${encodeURIComponent(c.id)}&amp;tab=budget&amp;ref=seo_${escapeHtml(c.id)}">💰 ${escapeHtml(c.name)} 예산 계산하기</a>
        <a class="btn btn-ghost" href="${escapeHtml(c.officialUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(c.officialLabel)} 공식 사이트 ↗</a>
      </div>
    </section>

    <section class="panel">
      <h2 class="panel-title">📍 ${escapeHtml(c.name)} 주요 거주 예정 도시 (${(c.regions || []).length}곳)</h2>
      <p class="panel-hint">도시 카드를 클릭하면 해당 도시의 물가·교통·전용 체크리스트가 앱에서 바로 적용됩니다.</p>
      <div class="seo-city-grid">
${cityCards}
      </div>
    </section>

    <section class="panel">
      <h2 class="panel-title">📋 ${escapeHtml(c.name)} 전용 핵심 체크리스트 미리보기</h2>
      <p class="panel-hint">공통 준비 항목을 포함한 전체 체크리스트와 진행률 저장·캘린더(.ics)·보딩패스 기능은 웹 앱에서 무료로 이용할 수 있습니다.</p>
      <div style="margin-top:12px;">
${phaseSections}
      </div>
    </section>

    <section class="panel">
      <h2 class="panel-title">🌍 다른 워킹홀리데이 국가 가이드</h2>
      <div class="seo-other-grid">
${otherLinks}
      </div>
    </section>

    <div class="notice-banner">
      <strong>안내:</strong> 비자 신청 일정, 쿼터, 수수료, 보험 요건, 잔고증명 기준 및 참고 주거비는 수시로 변경될 수 있습니다. 실제 신청·출국 전 반드시 ${escapeHtml(c.officialLabel)} 등 공식 사이트의 최신 공지를 확인하세요.
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <p>데이터는 브라우저(<code>localStorage</code>)에만 저장되며 로그인 없이 무료로 이용할 수 있습니다.</p>
      <p><a href="../">체크리스트 앱</a> · <a href="${escapeHtml(c.docUrl)}" target="_blank" rel="noopener noreferrer">마크다운 원문</a></p>
    </div>
  </footer>
</body>
</html>
`;
}

let count = 0;
countries.forEach((c) => {
  const dir = path.join(DOCS, c.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), buildCountryHtml(c), "utf8");
  count++;
});

// Regenerate sitemap.xml with clean canonical directory URLs
const urls = [
  `  <url>\n    <loc>${SITE_URL}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ...countries.map(
    (c) =>
      `  <url>\n    <loc>${SITE_URL}${c.id}/</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.9</priority>\n  </url>`
  ),
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
fs.writeFileSync(path.join(DOCS, "sitemap.xml"), sitemap, "utf8");

console.log(`Generated ${count} country SEO landing pages and updated docs/sitemap.xml (lastmod=${TODAY}).`);
