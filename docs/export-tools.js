(function () {
  "use strict";

  const SITE_URL = "https://lsi111.github.io/working-holiday-checklist/";
  const ATTR_STORAGE_KEY = "wh_attribution_v1";

  const IATA_CODES = {
    common: "WRL",
    au: "AUS", "au-sydney": "SYD", "au-melbourne": "MEL", "au-brisbane": "BNE", "au-perth": "PER", "au-regional": "CNS",
    ca: "CAN", "ca-vancouver": "YVR", "ca-toronto": "YYZ", "ca-calgary": "YYC", "ca-montreal": "YUL",
    jp: "JPN", "jp-tokyo": "TYO", "jp-osaka": "OSA", "jp-fukuoka": "FUK", "jp-sapporo": "CTS",
    nz: "NZL", "nz-auckland": "AKL", "nz-wellington": "WLG", "nz-christchurch": "CHC", "nz-queenstown": "ZQN",
    uk: "GBR", "uk-london": "LON", "uk-manchester": "MAN", "uk-edinburgh": "EDI", "uk-brighton": "LGW",
    de: "DEU", "de-berlin": "BER", "de-munich": "MUC", "de-frankfurt": "FRA", "de-hamburg": "HAM",
    ie: "IRL", "ie-dublin": "DUB", "ie-cork": "ORK", "ie-galway": "GWY",
    fr: "FRA", "fr-paris": "PAR", "fr-lyon": "LYS", "fr-nice": "NCE", "fr-bordeaux": "BOD",
    es: "ESP", "es-madrid": "MAD", "es-barcelona": "BCN", "es-valencia": "VLC", "es-seville": "SVQ",
  };

  function captureAttribution() {
    try {
      const params = new URLSearchParams(window.location.search);
      const keys = ["ref", "utm_source", "utm_medium", "utm_campaign"];
      const incoming = {};
      let hasAny = false;
      keys.forEach((k) => {
        const v = params.get(k);
        if (v) {
          incoming[k] = v.slice(0, 80);
          hasAny = true;
        }
      });
      if (!hasAny) return;
      let existing = {};
      try {
        existing = JSON.parse(localStorage.getItem(ATTR_STORAGE_KEY) || "{}") || {};
      } catch {
        existing = {};
      }
      const merged = {
        ...existing,
        ...incoming,
        firstSeenAt: existing.firstSeenAt || new Date().toISOString(),
        lastSeenAt: new Date().toISOString(),
        landingPath: window.location.pathname + window.location.search,
      };
      localStorage.setItem(ATTR_STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // ignore storage errors
    }
  }

  window.WH_TRACK = function (eventName, props) {
    try {
      const payload = props && typeof props === "object" ? props : {};
      if (typeof window.gtag === "function") {
        window.gtag("event", eventName, payload);
      }
      if (typeof window.plausible === "function") {
        window.plausible(eventName, { props: payload });
      }
      if (window.location.search.includes("debug_track=1")) {
        console.info("[WH_TRACK]", eventName, payload);
      }
    } catch {
      // silent no-op
    }
  };

  function buildShareUrl(countryId, regionId, extraParams) {
    const params = new URLSearchParams();
    if (countryId && countryId !== "common") {
      params.set("country", countryId);
      if (regionId && regionId !== "all" && regionId !== "custom") {
        params.set("region", regionId);
      }
    }
    if (extraParams && typeof extraParams === "object") {
      Object.entries(extraParams).forEach(([k, v]) => {
        if (v) params.set(k, v);
      });
    }
    const qs = params.toString();
    return SITE_URL + (qs ? "?" + qs : "");
  }

  // Community-friendly plain text (zero raw Markdown symbols)
  function buildCommunityText(opts) {
    const {
      country,
      regionId,
      regionLabel,
      departureDate,
      ddayText,
      phases,
      items,
      checked,
      budgetItems,
      budgetPaid,
      cleanTitleFn,
      formatManwonFn,
    } = opts;

    const dest = regionLabel ? country.name + " · " + regionLabel : country.name;
    const doneCount = items.filter((it) => Boolean(checked[it.id])).length;
    const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;
    const bTotal = budgetItems.reduce((s, it) => s + it.amount, 0);
    const bPaid = budgetItems.reduce((s, it) => s + (budgetPaid[it.id] ? it.amount : 0), 0);

    const lines = [];
    lines.push("✈️ [" + dest + "] 워킹홀리데이 준비 체크리스트");
    const metaParts = [];
    if (departureDate) metaParts.push("📅 출국일: " + departureDate + (ddayText ? " (" + ddayText + ")" : ""));
    metaParts.push("📊 진행률: " + doneCount + "/" + items.length + " (" + pct + "%)");
    lines.push(metaParts.join(" | "));
    lines.push("💰 예상 경비: " + formatManwonFn(bTotal) + " (확보 " + formatManwonFn(bPaid) + ")");
    lines.push("");

    phases.forEach((phase) => {
      const pItems = items.filter((it) => it.phaseId === phase.id);
      if (pItems.length === 0) return;
      const pDone = pItems.filter((it) => Boolean(checked[it.id])).length;
      lines.push("━━ " + phase.icon + " " + phase.title + " (" + pDone + "/" + pItems.length + ") ━━");
      pItems.forEach((it) => {
        const mark = checked[it.id] ? "✅" : "⬜";
        const req = it.required ? "[필수] " : "";
        lines.push(mark + " " + req + cleanTitleFn(it));
      });
      lines.push("");
    });

    lines.push("📌 내 체크리스트 직접 만들기 (9개국 · 36개 도시 무료)");
    lines.push(buildShareUrl(country.id, regionId, { ref: "copy" }));
    return lines.join("\n").trim();
  }

  // RFC 5545 helpers
  function escapeIcsText(str) {
    return String(str || "")
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,");
  }

  function formatIcsDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return "" + y + m + d;
  }

  function formatIcsStamp(dateObj) {
    return dateObj.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  }

  function addDays(base, delta) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate());
    dt.setDate(dt.getDate() + delta);
    return dt;
  }

  function buildIcsContent(opts) {
    const { country, regionId, regionLabel, departureDate, items, checked, cleanTitleFn } = opts;
    if (!departureDate) return { icsText: "", count: 0, filename: "" };
    const [y, m, d] = departureDate.split("-").map(Number);
    if (!y || !m || !d) return { icsText: "", count: 0, filename: "" };

    const dep = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const dest = regionLabel ? country.name + " · " + regionLabel : country.name;

    const milestones = [
      { offset: -90, phase: "d90", title: "D-90 비자 · 여권 · 예산 계획 점검" },
      { offset: -60, phase: "d60", title: "D-60 항공권 · 초기 숙소 · 워홀보험 준비" },
      { offset: -30, phase: "d30", title: "D-30 서류 백업 · 알뜰폰 · 은행 OTP 점검" },
      { offset: -7, phase: "d7", title: "D-7 eSIM · 환전 · 기내 서류 최종 확인" },
      { offset: -3, phase: "packing", title: "D-3 짐 싸기 & 수하물 무게 최종 점검" },
      { offset: 0, phase: "d7", title: "D-Day " + dest + " 출국일" },
      { offset: 3, phase: "arrival", title: "D+3 현지 초기 정착 (유심 · 은행 · 세금번호)" },
      { offset: 14, phase: "arrival", title: "D+14 거주지 등록 · 초기 행정 마감 확인" },
    ];

    const stamp = formatIcsStamp(now);
    const lines = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Working Holiday Checklist//KO",
      "CALSCALE:GREGORIAN",
      "METHOD:PUBLISH",
      "X-WR-CALNAME:" + escapeIcsText("워홀 타임라인 - " + dest),
    ];

    let count = 0;
    milestones.forEach((ms) => {
      const eventDate = addDays(dep, ms.offset);
      if (eventDate < today) return;
      count++;
      const dtStart = formatIcsDate(eventDate);
      const dtEnd = formatIcsDate(addDays(eventDate, 1));
      const phaseUrl = buildShareUrl(country.id, regionId, {
        tab: "checklist",
        phase: ms.phase,
        ref: "ics",
      });

      const todoReq = items
        .filter((it) => it.phaseId === ms.phase && it.required && !checked[it.id])
        .slice(0, 3)
        .map((it) => "• " + cleanTitleFn(it));

      const descParts = ["[" + dest + "] " + ms.title];
      if (todoReq.length > 0) {
        descParts.push("", "주요 미완료 필수 항목:", ...todoReq);
      }
      descParts.push("", "바로 열기: " + phaseUrl);

      lines.push(
        "BEGIN:VEVENT",
        "UID:wh-" + country.id + "-" + ms.offset + "-" + dtStart + "@working-holiday-checklist",
        "DTSTAMP:" + stamp,
        "DTSTART;VALUE=DATE:" + dtStart,
        "DTEND;VALUE=DATE:" + dtEnd,
        "SUMMARY:" + escapeIcsText("[" + dest + "] " + ms.title),
        "DESCRIPTION:" + escapeIcsText(descParts.join("\n")),
        "URL:" + phaseUrl,
        "BEGIN:VALARM",
        "TRIGGER:PT9H",
        "ACTION:DISPLAY",
        "DESCRIPTION:" + escapeIcsText(ms.title),
        "END:VALARM",
        "END:VEVENT"
      );
    });

    lines.push("END:VCALENDAR");
    return {
      icsText: lines.join("\r\n") + "\r\n",
      count,
      filename: "wh-timeline-" + country.id + "-" + departureDate + ".ics",
    };
  }

  // Boarding Pass Canvas Generator (1:1 or 9:16)
  async function drawBoardingPass(canvas, opts) {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
        // proceed with fallback font
      }
    }

    const isStory = opts.ratio === "9:16";
    const W = 1080;
    const H = isStory ? 1920 : 1080;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const fontStack =
      '"Pretendard Variable", Pretendard, "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0f172a");
    bg.addColorStop(0.55, "#1e3a8a");
    bg.addColorStop(1, "#0f766e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Ambient circles
    const orb1 = ctx.createRadialGradient(W * 0.85, H * 0.14, 10, W * 0.85, H * 0.14, 420);
    orb1.addColorStop(0, "rgba(56, 189, 248, 0.35)");
    orb1.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, W, H);

    const orb2 = ctx.createRadialGradient(W * 0.15, H * 0.86, 10, W * 0.15, H * 0.86, 460);
    orb2.addColorStop(0, "rgba(45, 212, 191, 0.28)");
    orb2.addColorStop(1, "rgba(45, 212, 191, 0)");
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, W, H);

    // Card frame
    const cardW = 920;
    const cardH = isStory ? 1320 : 880;
    const cx = (W - cardW) / 2;
    const cy = (H - cardH) / 2;
    const r = 40;

    // Shadow
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.42)";
    ctx.shadowBlur = 50;
    ctx.shadowOffsetY = 24;
    ctx.fillStyle = "#ffffff";
    roundRect(ctx, cx, cy, cardW, cardH, r);
    ctx.fill();
    ctx.restore();

    // Ticket Header Band
    ctx.save();
    roundRect(ctx, cx, cy, cardW, cardH, r);
    ctx.clip();
    const headH = isStory ? 180 : 140;
    const hGrad = ctx.createLinearGradient(cx, cy, cx + cardW, cy + headH);
    hGrad.addColorStop(0, "#2563eb");
    hGrad.addColorStop(1, "#0ea5e9");
    ctx.fillStyle = hGrad;
    ctx.fillRect(cx, cy, cardW, headH);
    ctx.restore();

    // Header text
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = "700 22px " + fontStack;
    ctx.textAlign = "left";
    ctx.fillText("WORKING HOLIDAY BOARDING PASS", cx + 52, cy + (isStory ? 72 : 56));
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 34px " + fontStack;
    ctx.fillText("워킹홀리데이 출국 패스", cx + 52, cy + (isStory ? 122 : 102));

    // D-Day pill on header right
    const ddayText = opts.ddayText || "D-Day 미정";
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    roundRect(ctx, cx + cardW - 245, cy + (isStory ? 52 : 36), 195, 70, 35);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 32px " + fontStack;
    ctx.textAlign = "center";
    ctx.fillText(ddayText, cx + cardW - 147, cy + (isStory ? 98 : 82));

    // Route Section (ICN -> DEST)
    const iata =
      (opts.regionId && IATA_CODES[opts.regionId]) || IATA_CODES[opts.country.id] || "WRL";
    const routeY = cy + (isStory ? 340 : 265);
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "700 20px " + fontStack;
    ctx.fillText("FROM", cx + 56, routeY - 68);
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 92px " + fontStack;
    ctx.fillText("ICN", cx + 56, routeY + 14);
    ctx.fillStyle = "#475569";
    ctx.font = "600 24px " + fontStack;
    ctx.fillText("SEOUL · 한국", cx + 56, routeY + 52);

    ctx.textAlign = "right";
    ctx.fillStyle = "#64748b";
    ctx.font = "700 20px " + fontStack;
    ctx.fillText("TO", cx + cardW - 56, routeY - 68);
    ctx.fillStyle = "#0f766e";
    ctx.font = "800 92px " + fontStack;
    ctx.fillText(iata, cx + cardW - 56, routeY + 14);
    ctx.fillStyle = "#475569";
    ctx.font = "600 24px " + fontStack;
    const destLabel = opts.regionLabel
      ? opts.country.name + " · " + opts.regionLabel
      : opts.country.name;
    ctx.fillText(destLabel.slice(0, 18), cx + cardW - 56, routeY + 52);

    // Dotted flight line + plane
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(cx + 280, routeY - 12);
    ctx.lineTo(cx + cardW - 280, routeY - 12);
    ctx.stroke();
    ctx.restore();
    ctx.textAlign = "center";
    ctx.fillStyle = "#2563eb";
    ctx.font = "700 44px " + fontStack;
    ctx.fillText("✈", cx + cardW / 2, routeY + 2);

    // Meta Grid (Passenger, Departure, Required)
    const metaY = cy + (isStory ? 520 : 410);
    ctx.textAlign = "left";
    const drawField = (x, y, label, val) => {
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 18px " + fontStack;
      ctx.fillText(label, x, y);
      ctx.fillStyle = "#0f172a";
      ctx.font = "800 30px " + fontStack;
      ctx.fillText(val, x, y + 40);
    };
    const nick = (opts.nickname || "").trim().slice(0, 16) || "WH TRAVELER";
    drawField(cx + 56, metaY, "PASSENGER", nick);
    drawField(cx + 380, metaY, "DEPARTURE", opts.departureDate || "미정");
    drawField(cx + 680, metaY, "REQUIRED", opts.reqDone + " / " + opts.reqTotal);

    // Progress Box
    const progY = cy + (isStory ? 660 : 515);
    const progH = isStory ? 210 : 155;
    ctx.fillStyle = "#f8fafc";
    roundRect(ctx, cx + 56, progY, cardW - 112, progH, 24);
    ctx.fill();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.font = "700 24px " + fontStack;
    ctx.fillText("준비 진행률", cx + 92, progY + 56);
    ctx.textAlign = "right";
    ctx.fillStyle = opts.percent === 100 ? "#16a34a" : "#2563eb";
    ctx.font = "800 50px " + fontStack;
    ctx.fillText(opts.percent + "%", cx + cardW - 92, progY + 66);

    // Progress Bar
    const barX = cx + 92;
    const barY = progY + (isStory ? 105 : 88);
    const barW = cardW - 184;
    const barH = 26;
    ctx.fillStyle = "#e2e8f0";
    roundRect(ctx, barX, barY, barW, barH, 13);
    ctx.fill();
    const fillW = Math.max(opts.percent > 0 ? 26 : 0, (barW * Math.min(100, opts.percent)) / 100);
    if (fillW > 0) {
      const fGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
      fGrad.addColorStop(0, "#2563eb");
      fGrad.addColorStop(1, opts.percent === 100 ? "#16a34a" : "#0ea5e9");
      ctx.fillStyle = fGrad;
      roundRect(ctx, barX, barY, fillW, barH, 13);
      ctx.fill();
    }

    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b";
    ctx.font = "600 22px " + fontStack;
    let statusNote = opts.done + " / " + opts.total + " 항목 완료";
    if (opts.showBudget) {
      statusNote += "  ·  예산 확보율 " + opts.budgetPercent + "%";
    }
    ctx.fillText(statusNote, barX, barY + (isStory ? 68 : 48));

    // Tear line + notches
    const tearY = cy + cardH - (isStory ? 280 : 165);
    ctx.save();
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(cx + 30, tearY);
    ctx.lineTo(cx + cardW - 30, tearY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#162d6b";
    ctx.beginPath();
    ctx.arc(cx, tearY, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + cardW, tearY, 24, 0, Math.PI * 2);
    ctx.fill();

    // Barcode + Footer
    const bcY = tearY + (isStory ? 54 : 30);
    const bcH = isStory ? 110 : 72;
    let bx = cx + 64;
    const widths = [4, 2, 6, 3, 2, 5, 2, 4, 7, 2, 3, 5, 2, 6, 3, 2, 4, 2, 5, 3, 6, 2, 4, 3, 2, 5, 4, 2, 6, 2, 3, 4];
    ctx.fillStyle = "#0f172a";
    for (let i = 0; i < widths.length; i++) {
      if (i % 2 === 0) ctx.fillRect(bx, bcY, widths[i] * 2.2, bcH);
      bx += widths[i] * 3.1;
      if (bx > cx + 440) break;
    }

    ctx.textAlign = "right";
    ctx.fillStyle = "#0f172a";
    ctx.font = "800 22px " + fontStack;
    ctx.fillText("나만의 워홀 체크리스트 만들기", cx + cardW - 56, bcY + (isStory ? 44 : 28));
    ctx.fillStyle = "#2563eb";
    ctx.font = "700 20px " + fontStack;
    ctx.fillText("lsi111.github.io/working-holiday-checklist", cx + cardW - 56, bcY + (isStory ? 82 : 60));

    if (isStory) {
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "700 28px " + fontStack;
      ctx.fillText("#워킹홀리데이 #워홀준비 #체크리스트", W / 2, cy + cardH + 92);
    }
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

  window.WH_EXPORT = {
    SITE_URL,
    IATA_CODES,
    captureAttribution,
    buildShareUrl,
    buildCommunityText,
    buildIcsContent,
    drawBoardingPass,
  };
})();
