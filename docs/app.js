(function () {
  "use strict";

  const STORAGE_KEY = "wh_checklist_v1";
  const DATA = window.WH_DATA;

  const DEFAULT_STATE = {
    country: "common",
    region: "all",
    customCity: "",
    departureDate: "",
    checked: {},
    customItems: [],
    collapsedPhases: {},
    theme: "light",
    budget: {
      myBudget: "",
      paid: {},
      customAmounts: {},
      customExpenses: [],
    },
  };

  let state = loadState();
  let filterStatus = "all"; // all | todo | done
  let requiredOnly = false;
  let searchQuery = "";
  let openTips = new Set();
  let toastTimer = null;
  let prevProgressPercent = null;
  let mapInstance = null;
  let tileLayer = null;
  let markerLayer = null;
  let markersByRegionId = {};
  let lastMapCountry = null;

  const TILE_LIGHT = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
  const TILE_DARK = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
  const TILE_ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener noreferrer">CARTO</a>';

  // Elements
  const countryPillsEl = document.getElementById("countryPills");
  const countryInfoEl = document.getElementById("countryInfo");
  const headerContextEl = document.getElementById("headerContext");
  const compareCountriesBtn = document.getElementById("compareCountriesBtn");
  const compareModalEl = document.getElementById("compareModal");
  const closeCompareModalBtn = document.getElementById("closeCompareModalBtn");
  const compareTableWrapEl = document.getElementById("compareTableWrap");
  const regionSectionEl = document.getElementById("regionSection");
  const regionPillsEl = document.getElementById("regionPills");
  const customCityWrapEl = document.getElementById("customCityWrap");
  const customCityInputEl = document.getElementById("customCityInput");
  const regionMapWrapEl = document.getElementById("regionMapWrap");
  const regionMapTitleEl = document.getElementById("regionMapTitle");
  const resetMapViewBtn = document.getElementById("resetMapViewBtn");
  const regionMapEl = document.getElementById("regionMap");
  const regionInfoEl = document.getElementById("regionInfo");
  const progressPercentEl = document.getElementById("progressPercent");
  const progressCountEl = document.getElementById("progressCount");
  const requiredCountEl = document.getElementById("requiredCount");
  const progressBarTrackEl = document.getElementById("progressBarTrack");
  const progressBarFillEl = document.getElementById("progressBarFill");
  const progressRingCircleEl = document.getElementById("progressRingCircle");
  const progressRingLabelEl = document.getElementById("progressRingLabel");
  const departureDateEl = document.getElementById("departureDate");
  const ddayBadgeEl = document.getElementById("ddayBadge");
  const ddaySubEl = document.getElementById("ddaySub");
  const searchInputEl = document.getElementById("searchInput");
  const statusButtons = document.querySelectorAll(".status-filters .chip");
  const requiredOnlyEl = document.getElementById("requiredOnly");
  const expandAllBtn = document.getElementById("expandAllBtn");
  const collapseAllBtn = document.getElementById("collapseAllBtn");
  const toggleAllTipsBtn = document.getElementById("toggleAllTipsBtn");
  const shareLinkBtn = document.getElementById("shareLinkBtn");
  const copyMdBtn = document.getElementById("copyMdBtn");
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  const importJsonInput = document.getElementById("importJsonInput");
  const printBtn = document.getElementById("printBtn");
  const resetBtn = document.getElementById("resetBtn");
  const customItemForm = document.getElementById("customItemForm");
  const customPhaseEl = document.getElementById("customPhase");
  const customTitleEl = document.getElementById("customTitle");
  const customTipEl = document.getElementById("customTip");
  const customRequiredEl = document.getElementById("customRequired");
  const phaseNavEl = document.getElementById("phaseNav");
  const phasesContainerEl = document.getElementById("phasesContainer");
  const emptyStateEl = document.getElementById("emptyState");
  const clearFiltersBtn = document.getElementById("clearFiltersBtn");
  const scrollTopBtn = document.getElementById("scrollTopBtn");
  const themeToggleBtn = document.getElementById("themeToggle");
  const toastEl = document.getElementById("toast");
  const budgetTotalTextEl = document.getElementById("budgetTotalText");
  const budgetPaidTextEl = document.getElementById("budgetPaidText");
  const budgetDiffBadgeEl = document.getElementById("budgetDiffBadge");
  const budgetProofBoxEl = document.getElementById("budgetProofBox");
  const myBudgetInputEl = document.getElementById("myBudgetInput");
  const budgetPaidPercentEl = document.getElementById("budgetPaidPercent");
  const budgetProgressFillEl = document.getElementById("budgetProgressFill");
  const resetBudgetDefaultsBtn = document.getElementById("resetBudgetDefaultsBtn");
  const budgetListEl = document.getElementById("budgetList");
  const customExpenseForm = document.getElementById("customExpenseForm");
  const customExpenseGroupEl = document.getElementById("customExpenseGroup");
  const customExpenseTitleEl = document.getElementById("customExpenseTitle");
  const customExpenseAmountEl = document.getElementById("customExpenseAmount");

  function normalizeBudgetState(raw) {
    if (!raw || typeof raw !== "object") {
      return { myBudget: "", paid: {}, customAmounts: {}, customExpenses: [] };
    }
    const groups = Array.isArray(DATA.budgetGroups) ? DATA.budgetGroups : [];
    return {
      myBudget: raw.myBudget === "" || raw.myBudget == null ? "" : String(Math.max(0, Math.round(Number(raw.myBudget) || 0))),
      paid: raw.paid && typeof raw.paid === "object" ? raw.paid : {},
      customAmounts: raw.customAmounts && typeof raw.customAmounts === "object" ? raw.customAmounts : {},
      customExpenses: Array.isArray(raw.customExpenses)
        ? raw.customExpenses
            .filter((it) => it && typeof it.title === "string" && groups.some((g) => g.id === it.group))
            .map((it) => ({
              id: typeof it.id === "string" && it.id ? it.id : "exp-c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
              group: it.group,
              title: it.title.slice(0, 60),
              amount: Math.max(0, Math.round(Number(it.amount) || 0)),
            }))
        : [],
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_STATE, budget: normalizeBudgetState(null) };
      const parsed = JSON.parse(raw);
      const country = isValidCountry(parsed.country) ? parsed.country : "common";
      const region = isValidRegion(country, parsed.region) ? parsed.region : "all";
      return {
        country,
        region,
        customCity: typeof parsed.customCity === "string" ? parsed.customCity.slice(0, 40) : "",
        departureDate: typeof parsed.departureDate === "string" ? parsed.departureDate : "",
        checked: parsed.checked && typeof parsed.checked === "object" ? parsed.checked : {},
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
        collapsedPhases: parsed.collapsedPhases && typeof parsed.collapsedPhases === "object" ? parsed.collapsedPhases : {},
        theme: parsed.theme === "dark" ? "dark" : "light",
        budget: normalizeBudgetState(parsed.budget),
      };
    } catch {
      return { ...DEFAULT_STATE, budget: normalizeBudgetState(null) };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast("저장 공간이 부족해 변경사항을 저장하지 못했습니다.");
    }
  }

  function isValidCountry(id) {
    return DATA.countries.some((c) => c.id === id);
  }

  function getCountryObj(id) {
    return DATA.countries.find((c) => c.id === id) || DATA.countries[0];
  }

  function isValidRegion(countryId, regionId) {
    if (!regionId || regionId === "all" || regionId === "custom") return true;
    const c = getCountryObj(countryId);
    return Array.isArray(c.regions) && c.regions.some((r) => r.id === regionId);
  }

  function getRegionObj(countryId, regionId) {
    const c = getCountryObj(countryId);
    if (!Array.isArray(c.regions)) return null;
    return c.regions.find((r) => r.id === regionId) || null;
  }

  function getRegionLabel() {
    if (state.country === "common" || state.region === "all") return "";
    if (state.region === "custom") return state.customCity.trim() || "기타 지역";
    const r = getRegionObj(state.country, state.region);
    return r ? r.shortName : "";
  }

  function getActiveItems() {
    const baseItems = DATA.items.filter((item) => {
      if (item.country === "common") return true;
      if (state.country === "common" || item.country !== state.country) return false;
      if (item.region) return state.region !== "all" && state.region !== "custom" && item.region === state.region;
      return true;
    });
    const custom = state.customItems.map((item) => ({
      id: item.id,
      phaseId: item.phaseId,
      country: "custom",
      region: "",
      required: Boolean(item.required),
      title: String(item.title || ""),
      tip: String(item.tip || ""),
      isCustom: true,
    }));
    return [...baseItems, ...custom];
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    updateMapTiles();
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function ensureMap() {
    if (typeof window.L === "undefined" || !regionMapEl) {
      if (regionMapWrapEl) regionMapWrapEl.hidden = true;
      return null;
    }
    if (!mapInstance) {
      mapInstance = window.L.map(regionMapEl, {
        scrollWheelZoom: false,
        zoomControl: true,
      });
      markerLayer = window.L.layerGroup().addTo(mapInstance);
      updateMapTiles();
    }
    return mapInstance;
  }

  function updateMapTiles() {
    if (!mapInstance || typeof window.L === "undefined") return;
    const url = state.theme === "dark" ? TILE_DARK : TILE_LIGHT;
    if (tileLayer) {
      mapInstance.removeLayer(tileLayer);
    }
    tileLayer = window.L.tileLayer(url, {
      attribution: TILE_ATTR,
      maxZoom: 18,
      subdomains: "abcd",
    }).addTo(mapInstance);
  }

  function fitCountryBounds(c, regions) {
    if (!mapInstance) return;
    const coords = regions
      .filter((r) => Array.isArray(r.coords) && r.coords.length === 2)
      .map((r) => r.coords);
    if (coords.length > 1) {
      const bounds = window.L.latLngBounds(coords);
      mapInstance.fitBounds(bounds, { padding: [46, 46], maxZoom: 6 });
    } else if (coords.length === 1) {
      mapInstance.setView(coords[0], c.mapView ? c.mapView.zoom : 6);
    } else if (c.mapView) {
      mapInstance.setView(c.mapView.center, c.mapView.zoom);
    }
  }

  function renderRegionMap() {
    const c = getCountryObj(state.country);
    const regions = Array.isArray(c.regions) ? c.regions : [];

    if (!regionMapWrapEl || state.country === "common" || regions.length === 0) {
      return;
    }

    const map = ensureMap();
    if (!map) return;

    regionMapWrapEl.hidden = false;

    const selectedObj = getRegionObj(state.country, state.region);
    if (selectedObj) {
      regionMapTitleEl.textContent = c.name + " · " + selectedObj.shortName + " 위치 표시 중";
    } else if (state.region === "custom" && state.customCity.trim()) {
      regionMapTitleEl.textContent = c.name + " 주요 도시 지도 (직접 입력: " + state.customCity.trim() + ")";
    } else {
      regionMapTitleEl.textContent = c.name + " 주요 거주 도시 지도 — 핀을 클릭해 선택하세요";
    }

    markerLayer.clearLayers();
    markersByRegionId = {};

    regions.forEach((r) => {
      if (!Array.isArray(r.coords) || r.coords.length !== 2) return;
      const isActive = state.region === r.id;
      const icon = window.L.divIcon({
        className: "wh-pin-icon",
        html:
          '<div class="wh-pin-wrap' +
          (isActive ? " active" : "") +
          '"><span class="wh-pin-dot"></span><span class="wh-pin-label">' +
          escapeHtml(r.shortName) +
          "</span></div>",
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = window.L.marker(r.coords, {
        icon,
        zIndexOffset: isActive ? 1000 : 0,
      }).addTo(markerLayer);

      const popupEl = document.createElement("div");
      const titleEl = document.createElement("div");
      titleEl.className = "wh-popup-title";
      titleEl.textContent = r.name;
      const metaEl = document.createElement("div");
      metaEl.className = "wh-popup-meta";
      if (r.rentRange) {
        const rentLine = document.createElement("div");
        rentLine.textContent = "주거비: " + r.rentRange;
        metaEl.appendChild(rentLine);
      }
      const transitLine = document.createElement("div");
      transitLine.textContent = "교통: " + r.transit;
      metaEl.appendChild(transitLine);
      popupEl.appendChild(titleEl);
      popupEl.appendChild(metaEl);

      marker.bindPopup(popupEl, { closeButton: false, offset: [0, -8] });
      marker.on("click", () => {
        if (state.region !== r.id) {
          state.region = r.id;
          saveState();
          renderRegionSection();
          renderBudgetSection();
          renderProgress();
          renderPhases();
        } else {
          marker.openPopup();
        }
      });

      markersByRegionId[r.id] = marker;
    });

    const countryChanged = lastMapCountry !== state.country;
    lastMapCountry = state.country;

    requestAnimationFrame(() => {
      map.invalidateSize();
      if (selectedObj && Array.isArray(selectedObj.coords)) {
        const targetZoom = c.mapView ? Math.min(7, Math.max(c.mapView.zoom + 1, 6)) : 6;
        map.setView(selectedObj.coords, targetZoom, { animate: !countryChanged });
        if (markersByRegionId[selectedObj.id]) {
          markersByRegionId[selectedObj.id].openPopup();
        }
      } else if (countryChanged || state.region === "all" || state.region === "custom") {
        fitCountryBounds(c, regions);
      }
    });
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  function renderCountryPills() {
    countryPillsEl.textContent = "";
    DATA.countries.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "country-pill" + (state.country === c.id ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.country === c.id ? "true" : "false");

      const flagSpan = document.createElement("span");
      flagSpan.textContent = c.flag;
      flagSpan.setAttribute("aria-hidden", "true");

      const nameSpan = document.createElement("span");
      nameSpan.textContent = c.name;

      btn.appendChild(flagSpan);
      btn.appendChild(nameSpan);
      btn.addEventListener("click", () => {
        if (state.country !== c.id) {
          state.country = c.id;
          state.region = "all";
          state.customCity = "";
          saveState();
          renderAll();
        }
      });

      countryPillsEl.appendChild(btn);
    });
  }

  function renderCountryInfo() {
    const c = getCountryObj(state.country);
    countryInfoEl.textContent = "";

    const meta = document.createElement("div");
    meta.className = "country-meta";

    const addMeta = (label, value) => {
      const span = document.createElement("span");
      const strong = document.createElement("strong");
      strong.textContent = label + " ";
      span.appendChild(strong);
      span.appendChild(document.createTextNode(value));
      meta.appendChild(span);
    };

    addMeta("비자:", c.visa);
    addMeta("전압:", c.voltage);
    addMeta("긴급전화:", c.emergency);

    const summary = document.createElement("div");
    summary.style.width = "100%";
    summary.textContent = c.summary;

    const links = document.createElement("div");
    links.className = "country-links";

    const officialLink = document.createElement("a");
    officialLink.href = c.officialUrl;
    officialLink.target = "_blank";
    officialLink.rel = "noopener noreferrer";
    officialLink.textContent = c.officialLabel + " ↗";

    const docLink = document.createElement("a");
    docLink.href = c.docUrl;
    docLink.target = "_blank";
    docLink.rel = "noopener noreferrer";
    docLink.textContent = "상세 마크다운 가이드 ↗";

    links.appendChild(officialLink);
    links.appendChild(docLink);

    countryInfoEl.appendChild(meta);
    countryInfoEl.appendChild(links);
    countryInfoEl.appendChild(summary);
  }

  function renderRegionSection() {
    const c = getCountryObj(state.country);
    const regions = Array.isArray(c.regions) ? c.regions : [];

    if (state.country === "common" || regions.length === 0) {
      regionSectionEl.hidden = true;
      return;
    }

    regionSectionEl.hidden = false;
    regionPillsEl.textContent = "";

    const addRegionPill = (id, label) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "region-pill" + (state.region === id ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.region === id ? "true" : "false");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        state.region = id;
        saveState();
        renderRegionSection();
        renderBudgetSection();
        renderProgress();
        renderPhases();
      });
      regionPillsEl.appendChild(btn);
    };

    addRegionPill("all", "전체 / 미정");
    regions.forEach((r) => addRegionPill(r.id, r.name));
    addRegionPill("custom", "직접 입력");

    customCityWrapEl.hidden = state.region !== "custom";
    if (customCityInputEl.value !== state.customCity) {
      customCityInputEl.value = state.customCity;
    }

    regionInfoEl.textContent = "";
    if (state.region === "all") {
      regionInfoEl.hidden = true;
      renderRegionMap();
      return;
    }

    if (state.region === "custom") {
      regionInfoEl.hidden = false;
      const customName = state.customCity.trim();
      const text = document.createElement("div");
      text.textContent = customName
        ? c.name + " · " + customName + " 기준으로 공통 및 " + c.name + " 체크리스트를 관리합니다."
        : "도시/지역명을 입력하면 체크리스트 요약과 마크다운 복사 시 함께 표시됩니다.";
      regionInfoEl.appendChild(text);
      renderRegionMap();
      return;
    }

    const r = getRegionObj(state.country, state.region);
    if (!r) {
      regionInfoEl.hidden = true;
      renderRegionMap();
      return;
    }

    regionInfoEl.hidden = false;
    const grid = document.createElement("div");
    grid.className = "region-details-grid";

    const addDetail = (label, value, isFull) => {
      if (!value) return;
      const cell = document.createElement("div");
      cell.className = "region-detail-item" + (isFull ? " full" : "");
      const strong = document.createElement("strong");
      strong.textContent = label + ": ";
      cell.appendChild(strong);
      cell.appendChild(document.createTextNode(value));
      grid.appendChild(cell);
    };

    addDetail("교통카드", r.transit, false);
    addDetail("참고 주거비", r.rentRange ? r.rentRange + " (" + r.livingCost + ")" : r.livingCost, false);
    addDetail("날씨", r.weather, false);
    addDetail("주요 일자리", r.jobHint, false);
    addDetail("추천 동네", r.neighborhoods, true);

    const summary = document.createElement("div");
    summary.textContent = r.summary;

    const tip = document.createElement("div");
    tip.className = "region-tip";
    const tipStrong = document.createElement("strong");
    tipStrong.textContent = "지역 팁: ";
    tip.appendChild(tipStrong);
    tip.appendChild(document.createTextNode(r.tip));

    const disclaimer = document.createElement("div");
    disclaimer.className = "region-disclaimer";
    disclaimer.textContent = "* 참고 주거비는 셰어하우스 1인실 기준 대략적 참고 범위이며 시기·위치·공과금 포함 여부에 따라 달라집니다.";

    regionInfoEl.appendChild(grid);
    regionInfoEl.appendChild(summary);
    regionInfoEl.appendChild(tip);
    regionInfoEl.appendChild(disclaimer);
    renderRegionMap();
  }

  function renderDday() {
    departureDateEl.value = state.departureDate;
    ddayBadgeEl.className = "dday-badge";

    if (!state.departureDate) {
      ddayBadgeEl.textContent = "날짜 선택";
      ddaySubEl.textContent = "출국일을 설정하면 남은 일수를 자동으로 계산합니다.";
      return;
    }

    const [y, m, d] = state.departureDate.split("-").map(Number);
    if (!y || !m || !d) {
      ddayBadgeEl.textContent = "날짜 오류";
      return;
    }

    const target = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));

    if (diffDays > 0) {
      ddayBadgeEl.textContent = "D-" + diffDays;
      ddayBadgeEl.classList.add("upcoming");
      if (diffDays >= 60) ddaySubEl.textContent = "비자 신청·여권·예산 준비에 집중할 시기입니다.";
      else if (diffDays >= 30) ddaySubEl.textContent = "항공권·초기 숙소·보험·카드 발급을 점검하세요.";
      else if (diffDays >= 7) ddaySubEl.textContent = "서류 백업·휴대폰 유지·국내 정리를 마무리하세요.";
      else ddaySubEl.textContent = "출국이 코앞이에요! 기내 서류와 수하물을 최종 확인하세요.";
    } else if (diffDays === 0) {
      ddayBadgeEl.textContent = "D-Day";
      ddayBadgeEl.classList.add("today");
      ddaySubEl.textContent = "드디어 출국날입니다! 안전한 워홀 되세요.";
    } else {
      ddayBadgeEl.textContent = "D+" + Math.abs(diffDays);
      ddayBadgeEl.classList.add("past");
      ddaySubEl.textContent = "현지 생활 " + (Math.abs(diffDays) + 1) + "일차입니다. 초기 정착 항목을 챙겨보세요!";
    }
  }

  function renderHeaderContext() {
    if (!headerContextEl) return;
    const c = getCountryObj(state.country);
    const regionLabel = getRegionLabel();
    const items = getActiveItems();
    const done = items.filter((item) => Boolean(state.checked[item.id])).length;
    const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
    const parts = [c.flag + " " + c.name];
    if (regionLabel) parts.push(regionLabel);
    parts.push(pct + "%");
    headerContextEl.textContent = parts.join(" · ");
    headerContextEl.hidden = false;
  }

  function renderProgress() {
    const items = getActiveItems();
    const total = items.length;
    const done = items.filter((item) => Boolean(state.checked[item.id])).length;
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    const reqItems = items.filter((item) => item.required);
    const reqDone = reqItems.filter((item) => Boolean(state.checked[item.id])).length;

    progressPercentEl.textContent = percent + "%";
    progressCountEl.textContent = done + " / " + total + " 완료";
    requiredCountEl.textContent = reqDone + " / " + reqItems.length;
    progressBarFillEl.style.width = percent + "%";
    progressBarTrackEl.setAttribute("aria-valuenow", String(percent));

    if (progressRingCircleEl && progressRingLabelEl) {
      const circumference = 150.8;
      progressRingCircleEl.style.strokeDashoffset = String(circumference * (1 - percent / 100));
      progressRingCircleEl.classList.toggle("complete", percent === 100);
      progressRingLabelEl.textContent = percent + "%";
    }

    if (prevProgressPercent !== null && prevProgressPercent < 100 && percent === 100 && total > 0) {
      showToast("축하합니다! 선택한 체크리스트를 100% 완료했습니다!");
    }
    prevProgressPercent = percent;
    renderHeaderContext();
  }

  function populateCustomPhaseSelect() {
    customPhaseEl.textContent = "";
    DATA.phases.forEach((p) => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.title;
      customPhaseEl.appendChild(opt);
    });
  }

  function matchesFilters(item) {
    const isChecked = Boolean(state.checked[item.id]);
    if (filterStatus === "todo" && isChecked) return false;
    if (filterStatus === "done" && !isChecked) return false;
    if (requiredOnly && !item.required) return false;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      const hay = (item.title + " " + (item.tip || "")).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function createChevronSvg() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", "chevron");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "m6 9 6 6 6-6");
    svg.appendChild(path);
    return svg;
  }

  function renderPhases() {
    const allActiveItems = getActiveItems();
    const countryMap = {};
    DATA.countries.forEach((c) => {
      countryMap[c.id] = c;
    });

    phasesContainerEl.textContent = "";
    if (phaseNavEl) phaseNavEl.textContent = "";
    let visiblePhaseCount = 0;

    DATA.phases.forEach((phase) => {
      const phaseAll = allActiveItems.filter((item) => item.phaseId === phase.id);
      const phaseVisible = phaseAll.filter(matchesFilters);

      if (phaseVisible.length === 0) return;
      visiblePhaseCount++;

      const doneCount = phaseAll.filter((item) => Boolean(state.checked[item.id])).length;
      const isComplete = phaseAll.length > 0 && doneCount === phaseAll.length;
      const phasePct = phaseAll.length > 0 ? Math.round((doneCount / phaseAll.length) * 100) : 0;
      const isCollapsed = Boolean(state.collapsedPhases[phase.id]) && !searchQuery.trim();

      const card = document.createElement("article");
      card.id = "phase-" + phase.id;
      card.className = "phase-card" + (isCollapsed ? " collapsed" : "");

      let navPill = null;
      let navCountSpan = null;
      if (phaseNavEl) {
        navPill = document.createElement("button");
        navPill.type = "button";
        navPill.className = "phase-nav-pill" + (isComplete ? " done" : "");
        const shortTitle = phase.title.split("·")[0].trim();
        const iconSpan = document.createElement("span");
        iconSpan.textContent = phase.icon;
        iconSpan.setAttribute("aria-hidden", "true");
        const labelSpan = document.createElement("span");
        labelSpan.textContent = shortTitle;
        navCountSpan = document.createElement("span");
        navCountSpan.className = "phase-nav-count";
        navCountSpan.textContent = doneCount + "/" + phaseAll.length;
        navPill.appendChild(iconSpan);
        navPill.appendChild(labelSpan);
        navPill.appendChild(navCountSpan);
        navPill.addEventListener("click", () => {
          if (state.collapsedPhases[phase.id]) {
            state.collapsedPhases[phase.id] = false;
            saveState();
            card.classList.remove("collapsed");
            header.setAttribute("aria-expanded", "true");
          }
          card.scrollIntoView({ behavior: "smooth", block: "start" });
        });
        phaseNavEl.appendChild(navPill);
      }

      const header = document.createElement("button");
      header.type = "button";
      header.className = "phase-header";
      header.setAttribute("aria-expanded", isCollapsed ? "false" : "true");

      const titleGroup = document.createElement("div");
      titleGroup.className = "phase-title-group";

      const icon = document.createElement("div");
      icon.className = "phase-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = phase.icon;

      const textWrap = document.createElement("div");
      const h2 = document.createElement("h2");
      h2.className = "phase-title";
      h2.textContent = phase.title;

      const desc = document.createElement("p");
      desc.className = "phase-desc";
      desc.textContent = phase.description;

      textWrap.appendChild(h2);
      textWrap.appendChild(desc);
      titleGroup.appendChild(icon);
      titleGroup.appendChild(textWrap);

      const right = document.createElement("div");
      right.className = "phase-right";

      const badge = document.createElement("span");
      badge.className = "phase-badge" + (isComplete ? " complete" : "");
      badge.textContent = doneCount + " / " + phaseAll.length;

      right.appendChild(badge);
      right.appendChild(createChevronSvg());

      header.appendChild(titleGroup);
      header.appendChild(right);

      header.addEventListener("click", () => {
        state.collapsedPhases[phase.id] = !state.collapsedPhases[phase.id];
        saveState();
        card.classList.toggle("collapsed");
        header.setAttribute("aria-expanded", card.classList.contains("collapsed") ? "false" : "true");
      });

      const miniBar = document.createElement("div");
      miniBar.className = "phase-mini-bar";
      const miniFill = document.createElement("div");
      miniFill.className = "phase-mini-fill" + (isComplete ? " complete" : "");
      miniFill.style.width = phasePct + "%";
      miniBar.appendChild(miniFill);

      const list = document.createElement("ul");
      list.className = "phase-list";

      phaseVisible.forEach((item) => {
        const isChecked = Boolean(state.checked[item.id]);
        const li = document.createElement("li");
        li.className = "check-item" + (isChecked ? " checked" : "");

        const itemMain = document.createElement("div");
        itemMain.className = "item-main";

        const label = document.createElement("label");
        label.className = "item-label";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.className = "item-checkbox";
        checkbox.checked = isChecked;
        checkbox.addEventListener("change", () => {
          state.checked[item.id] = checkbox.checked;
          if (!checkbox.checked) delete state.checked[item.id];
          saveState();
          renderProgress();
          li.classList.toggle("checked", checkbox.checked);

          // Update phase counter badge, mini bar, and quick nav pill
          const newDone = phaseAll.filter((it) => Boolean(state.checked[it.id])).length;
          const newDoneAll = newDone === phaseAll.length;
          const newPct = phaseAll.length > 0 ? Math.round((newDone / phaseAll.length) * 100) : 0;
          badge.textContent = newDone + " / " + phaseAll.length;
          badge.classList.toggle("complete", newDoneAll);
          miniFill.style.width = newPct + "%";
          miniFill.classList.toggle("complete", newDoneAll);
          if (navPill && navCountSpan) {
            navCountSpan.textContent = newDone + "/" + phaseAll.length;
            navPill.classList.toggle("done", newDoneAll);
          }

          if (filterStatus !== "all") {
            renderPhases();
          }
        });

        const content = document.createElement("div");
        content.className = "item-content";

        const titleRow = document.createElement("div");
        titleRow.className = "item-title-row";

        const reqBadge = document.createElement("span");
        reqBadge.className = "badge " + (item.required ? "badge-required" : "badge-optional");
        reqBadge.textContent = item.required ? "필수" : "선택";
        titleRow.appendChild(reqBadge);

        if (item.isCustom) {
          const customBadge = document.createElement("span");
          customBadge.className = "badge badge-custom";
          customBadge.textContent = "내 항목";
          titleRow.appendChild(customBadge);
        } else if (item.region && countryMap[item.country]) {
          const rObj = getRegionObj(item.country, item.region);
          const rBadge = document.createElement("span");
          rBadge.className = "badge badge-region";
          rBadge.textContent = rObj ? rObj.shortName : countryMap[item.country].name;
          titleRow.appendChild(rBadge);
        } else if (item.country !== "common" && countryMap[item.country]) {
          const cBadge = document.createElement("span");
          cBadge.className = "badge badge-country";
          cBadge.textContent = countryMap[item.country].name;
          titleRow.appendChild(cBadge);
        }

        const titleSpan = document.createElement("span");
        titleSpan.className = "item-title";
        titleSpan.textContent = item.title;
        titleRow.appendChild(titleSpan);

        content.appendChild(titleRow);
        label.appendChild(checkbox);
        label.appendChild(content);

        const actions = document.createElement("div");
        actions.className = "item-actions";

        let tipEl = null;
        if (item.tip && item.tip.trim()) {
          const tipBtn = document.createElement("button");
          tipBtn.type = "button";
          const isOpen = openTips.has(item.id);
          tipBtn.className = "mini-btn" + (isOpen ? " active" : "");
          tipBtn.textContent = isOpen ? "팁 닫기" : "팁";
          tipBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");

          tipEl = document.createElement("div");
          tipEl.className = "item-tip";
          tipEl.textContent = item.tip;
          tipEl.hidden = !isOpen;

          tipBtn.addEventListener("click", () => {
            const nowOpen = !openTips.has(item.id);
            if (nowOpen) openTips.add(item.id);
            else openTips.delete(item.id);
            tipEl.hidden = !nowOpen;
            tipBtn.classList.toggle("active", nowOpen);
            tipBtn.textContent = nowOpen ? "팁 닫기" : "팁";
            tipBtn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
          });

          actions.appendChild(tipBtn);
        }

        if (item.isCustom) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "mini-btn delete";
          delBtn.textContent = "삭제";
          delBtn.addEventListener("click", () => {
            state.customItems = state.customItems.filter((c) => c.id !== item.id);
            delete state.checked[item.id];
            openTips.delete(item.id);
            saveState();
            renderProgress();
            renderPhases();
            showToast("추가 항목을 삭제했습니다.");
          });
          actions.appendChild(delBtn);
        }

        itemMain.appendChild(label);
        itemMain.appendChild(actions);
        li.appendChild(itemMain);
        if (tipEl) li.appendChild(tipEl);
        list.appendChild(li);
      });

      card.appendChild(header);
      card.appendChild(miniBar);
      card.appendChild(list);
      phasesContainerEl.appendChild(card);
    });

    if (phaseNavEl) {
      phaseNavEl.hidden = visiblePhaseCount === 0;
    }
    emptyStateEl.hidden = visiblePhaseCount > 0;
    updateToggleTipsButton();
  }

  function updateToggleTipsButton() {
    if (!toggleAllTipsBtn) return;
    const tipIds = getActiveItems().filter((it) => it.tip && it.tip.trim()).map((it) => it.id);
    const allOpen = tipIds.length > 0 && tipIds.every((id) => openTips.has(id));
    toggleAllTipsBtn.textContent = allOpen ? "팁 모두 접기" : "팁 모두 펼치기";
  }

  function openCompareModal() {
    if (!compareModalEl || !compareTableWrapEl) return;
    compareTableWrapEl.textContent = "";

    const table = document.createElement("table");
    table.className = "compare-table";

    const thead = document.createElement("thead");
    const hRow = document.createElement("tr");
    ["국가 · 비자", "예상 총 자금*", "잔고증명 참고*", "대표 도시", "전압 · 긴급전화"].forEach((label) => {
      const th = document.createElement("th");
      th.textContent = label;
      hRow.appendChild(th);
    });
    thead.appendChild(hRow);
    table.appendChild(thead);

    const tbody = document.createElement("tbody");
    DATA.countries
      .filter((c) => c.id !== "common")
      .forEach((c) => {
        const tr = document.createElement("tr");
        if (state.country === c.id) tr.className = "active";

        const tdCountry = document.createElement("td");
        tdCountry.className = "compare-country-cell";
        tdCountry.textContent = c.flag + " " + c.name;
        const visaSub = document.createElement("div");
        visaSub.style.fontSize = "0.73rem";
        visaSub.style.fontWeight = "500";
        visaSub.style.color = "var(--text-muted)";
        visaSub.textContent = c.visa;
        tdCountry.appendChild(visaSub);

        const defaultTotal = c.budget && c.budget.defaults
          ? Object.values(c.budget.defaults).reduce((s, n) => s + n, 0)
          : 0;
        const tdTotal = document.createElement("td");
        tdTotal.textContent = "약 " + formatManwon(defaultTotal);

        const tdProof = document.createElement("td");
        tdProof.textContent = c.budget && c.budget.proofOfFunds ? c.budget.proofOfFunds.replace(/\s*\([^)]*확인[^)]*\)/g, "") : "-";

        const tdCities = document.createElement("td");
        tdCities.textContent = (c.regions || []).map((r) => r.shortName).join(", ");

        const tdMeta = document.createElement("td");
        tdMeta.textContent = c.voltage + " / " + c.emergency;

        tr.appendChild(tdCountry);
        tr.appendChild(tdTotal);
        tr.appendChild(tdProof);
        tr.appendChild(tdCities);
        tr.appendChild(tdMeta);

        tr.addEventListener("click", () => {
          state.country = c.id;
          state.region = "all";
          state.customCity = "";
          saveState();
          renderAll();
          closeCompareModal();
          showToast(c.flag + " " + c.name + " 체크리스트로 전환했습니다.");
        });

        tbody.appendChild(tr);
      });

    table.appendChild(tbody);
    compareTableWrapEl.appendChild(table);
    compareModalEl.hidden = false;
  }

  function closeCompareModal() {
    if (compareModalEl) compareModalEl.hidden = true;
  }

  function shareCurrentLink() {
    const params = new URLSearchParams();
    if (state.country && state.country !== "common") {
      params.set("country", state.country);
      if (state.region && state.region !== "all" && state.region !== "custom") {
        params.set("region", state.region);
      }
    }
    const qs = params.toString();
    const url = window.location.origin + window.location.pathname + (qs ? "?" + qs : "");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast("현재 국가·도시 선택 링크를 복사했습니다!"))
        .catch(() => fallbackCopy(url));
    } else {
      fallbackCopy(url);
    }
  }

  function getDefaultExpenseAmount(cat) {
    const c = getCountryObj(state.country);
    const base = c.budget && c.budget.defaults && typeof c.budget.defaults[cat.id] === "number" ? c.budget.defaults[cat.id] : 0;
    const r = getRegionObj(state.country, state.region);
    if (cat.scalable && r && typeof r.costMultiplier === "number") {
      return Math.max(0, Math.round((base * r.costMultiplier) / 5) * 5);
    }
    return base;
  }

  function getExpenseAmount(cat) {
    const overrides = state.budget.customAmounts;
    if (overrides && Object.prototype.hasOwnProperty.call(overrides, cat.id)) {
      return Math.max(0, Math.round(Number(overrides[cat.id]) || 0));
    }
    return getDefaultExpenseAmount(cat);
  }

  function getAllBudgetItems() {
    const c = getCountryObj(state.country);
    const notes = (c.budget && c.budget.notes) || {};
    const cats = Array.isArray(DATA.budgetCategories) ? DATA.budgetCategories : [];
    const baseList = cats.map((cat) => ({
      id: cat.id,
      group: cat.group,
      required: Boolean(cat.required),
      title: cat.title,
      note: notes[cat.id] || cat.note || "",
      amount: getExpenseAmount(cat),
      isCustom: false,
    }));
    const customList = (state.budget.customExpenses || []).map((it) => ({
      id: it.id,
      group: it.group,
      required: false,
      title: it.title,
      note: "직접 추가한 경비 항목",
      amount: Math.max(0, Math.round(Number(it.amount) || 0)),
      isCustom: true,
    }));
    return [...baseList, ...customList];
  }

  function formatManwon(val) {
    return Math.round(val).toLocaleString("ko-KR") + "만원";
  }

  function populateCustomExpenseGroupSelect() {
    if (!customExpenseGroupEl) return;
    customExpenseGroupEl.textContent = "";
    (DATA.budgetGroups || []).forEach((g) => {
      const opt = document.createElement("option");
      opt.value = g.id;
      opt.textContent = g.title;
      customExpenseGroupEl.appendChild(opt);
    });
  }

  function updateBudgetSummary() {
    const items = getAllBudgetItems();
    const total = items.reduce((sum, it) => sum + it.amount, 0);
    const paid = items.reduce((sum, it) => sum + (state.budget.paid[it.id] ? it.amount : 0), 0);
    const pct = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0;

    budgetTotalTextEl.textContent = formatManwon(total);
    budgetPaidTextEl.textContent = formatManwon(paid);
    budgetPaidPercentEl.textContent = pct + "%";
    budgetProgressFillEl.style.width = pct + "%";

    const myVal = state.budget.myBudget === "" ? null : Math.max(0, Math.round(Number(state.budget.myBudget) || 0));
    if (myVal === null) {
      budgetDiffBadgeEl.hidden = true;
    } else {
      const diff = myVal - total;
      budgetDiffBadgeEl.hidden = false;
      budgetDiffBadgeEl.className = "budget-diff-badge " + (diff >= 0 ? "ok" : "short");
      budgetDiffBadgeEl.textContent = diff >= 0 ? "여유 +" + formatManwon(diff) : "부족 " + formatManwon(Math.abs(diff));
    }
  }

  function renderBudgetSection() {
    if (!budgetListEl) return;
    const c = getCountryObj(state.country);
    const bInfo = c.budget || {};

    budgetProofBoxEl.textContent = "";
    const line1 = document.createElement("div");
    const s1 = document.createElement("strong");
    s1.textContent = c.name + " 잔고증명 참고 기준: ";
    line1.appendChild(s1);
    line1.appendChild(document.createTextNode(bInfo.proofOfFunds || "공식 공지 확인 필요"));
    budgetProofBoxEl.appendChild(line1);
    if (bInfo.currencyNote) {
      const line2 = document.createElement("div");
      line2.textContent = bInfo.currencyNote;
      budgetProofBoxEl.appendChild(line2);
    }

    if (document.activeElement !== myBudgetInputEl) {
      myBudgetInputEl.value = state.budget.myBudget;
    }

    const items = getAllBudgetItems();
    const groups = DATA.budgetGroups || [];
    budgetListEl.textContent = "";

    groups.forEach((g) => {
      const groupItems = items.filter((it) => it.group === g.id);
      if (groupItems.length === 0) return;
      const groupTotal = groupItems.reduce((sum, it) => sum + it.amount, 0);

      const groupEl = document.createElement("div");
      groupEl.className = "budget-group";

      const header = document.createElement("div");
      header.className = "budget-group-header";
      const hTitle = document.createElement("span");
      hTitle.textContent = g.title;
      const hSum = document.createElement("span");
      hSum.textContent = "소계 " + formatManwon(groupTotal);
      header.appendChild(hTitle);
      header.appendChild(hSum);
      groupEl.appendChild(header);

      groupItems.forEach((it) => {
        const isPaid = Boolean(state.budget.paid[it.id]);
        const row = document.createElement("div");
        row.className = "budget-row" + (isPaid ? " paid" : "");

        const left = document.createElement("label");
        left.className = "budget-row-left";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.checked = isPaid;
        cb.addEventListener("change", () => {
          if (cb.checked) state.budget.paid[it.id] = true;
          else delete state.budget.paid[it.id];
          saveState();
          row.classList.toggle("paid", cb.checked);
          updateBudgetSummary();
        });

        const textWrap = document.createElement("div");
        textWrap.className = "budget-row-text";
        const titleLine = document.createElement("div");
        titleLine.className = "budget-row-title-line";
        const badge = document.createElement("span");
        badge.className = "badge " + (it.isCustom ? "badge-custom" : it.required ? "badge-required" : "badge-optional");
        badge.textContent = it.isCustom ? "추가" : it.required ? "필수" : "선택";
        const titleSpan = document.createElement("span");
        titleSpan.className = "budget-row-title";
        titleSpan.textContent = it.title;
        titleLine.appendChild(badge);
        titleLine.appendChild(titleSpan);
        textWrap.appendChild(titleLine);

        if (it.note) {
          const noteDiv = document.createElement("div");
          noteDiv.className = "budget-row-note";
          noteDiv.textContent = it.note;
          textWrap.appendChild(noteDiv);
        }

        left.appendChild(cb);
        left.appendChild(textWrap);

        const right = document.createElement("div");
        right.className = "budget-row-right";
        const amtWrap = document.createElement("div");
        amtWrap.className = "budget-amount-wrap";
        const numInput = document.createElement("input");
        numInput.type = "number";
        numInput.min = "0";
        numInput.step = "5";
        numInput.value = String(it.amount);
        numInput.setAttribute("aria-label", it.title + " 금액(만원)");
        numInput.addEventListener("input", () => {
          const val = Math.max(0, Math.round(Number(numInput.value) || 0));
          if (it.isCustom) {
            const target = state.budget.customExpenses.find((x) => x.id === it.id);
            if (target) target.amount = val;
          } else {
            state.budget.customAmounts[it.id] = val;
          }
          it.amount = val;
          saveState();
          const newGroupSum = groupItems.reduce((sum, item) => sum + item.amount, 0);
          hSum.textContent = "소계 " + formatManwon(newGroupSum);
          updateBudgetSummary();
        });
        const unit = document.createElement("span");
        unit.textContent = "만원";
        amtWrap.appendChild(numInput);
        amtWrap.appendChild(unit);
        right.appendChild(amtWrap);

        if (it.isCustom) {
          const delBtn = document.createElement("button");
          delBtn.type = "button";
          delBtn.className = "mini-btn delete";
          delBtn.textContent = "삭제";
          delBtn.addEventListener("click", () => {
            state.budget.customExpenses = state.budget.customExpenses.filter((x) => x.id !== it.id);
            delete state.budget.paid[it.id];
            saveState();
            renderBudgetSection();
            showToast("추가 경비 항목을 삭제했습니다.");
          });
          right.appendChild(delBtn);
        }

        row.appendChild(left);
        row.appendChild(right);
        groupEl.appendChild(row);
      });

      budgetListEl.appendChild(groupEl);
    });

    updateBudgetSummary();
  }

  function renderAll() {
    applyTheme();
    renderCountryPills();
    renderCountryInfo();
    renderRegionSection();
    renderBudgetSection();
    renderDday();
    renderProgress();
    renderPhases();
  }

  function generateMarkdown() {
    const c = getCountryObj(state.country);
    const regionLabel = getRegionLabel();
    const headerLabel = regionLabel ? c.name + " · " + regionLabel : c.name;
    const items = getActiveItems();
    const lines = [];
    lines.push("# 워킹홀리데이 체크리스트 (" + headerLabel + ")");
    if (state.departureDate) {
      lines.push("- 출국 예정일: " + state.departureDate);
    }
    const doneCount = items.filter((it) => Boolean(state.checked[it.id])).length;
    lines.push("- 진행률: " + doneCount + " / " + items.length);
    lines.push("");

    DATA.phases.forEach((phase) => {
      const phaseItems = items.filter((it) => it.phaseId === phase.id);
      if (phaseItems.length === 0) return;
      lines.push("## " + phase.title);
      phaseItems.forEach((it) => {
        const mark = state.checked[it.id] ? "x" : " ";
        const req = it.required ? "**[필수]** " : "[선택] ";
        lines.push("- [" + mark + "] " + req + it.title);
      });
      lines.push("");
    });

    const bItems = getAllBudgetItems();
    const bTotal = bItems.reduce((sum, it) => sum + it.amount, 0);
    const bPaid = bItems.reduce((sum, it) => sum + (state.budget.paid[it.id] ? it.amount : 0), 0);
    lines.push("## 예산 · 필요경비 체크 (참고 추정치)");
    lines.push("- 총 필요 추정액: " + formatManwon(bTotal));
    lines.push("- 확보/결제 완료: " + formatManwon(bPaid));
    if (state.budget.myBudget !== "") {
      lines.push("- 내 준비 예산: " + formatManwon(Number(state.budget.myBudget) || 0));
    }
    bItems.forEach((it) => {
      const mark = state.budget.paid[it.id] ? "x" : " ";
      lines.push("- [" + mark + "] " + it.title + " — " + formatManwon(it.amount));
    });

    return lines.join("\n").trim();
  }

  function copyMarkdown() {
    const md = generateMarkdown();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(md)
        .then(() => showToast("마크다운 체크리스트를 클립보드에 복사했습니다!"))
        .catch(() => fallbackCopy(md));
    } else {
      fallbackCopy(md);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
      showToast("마크다운 체크리스트를 복사했습니다!");
    } catch {
      showToast("복사에 실패했습니다. 브라우저 권한을 확인하세요.");
    }
    document.body.removeChild(ta);
  }

  function exportJson() {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const dateStr = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = "wh-checklist-backup-" + dateStr + ".json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("JSON 백업 파일을 다운로드했습니다.");
  }

  function importJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ""));
        if (!parsed || typeof parsed !== "object") throw new Error("invalid");
        const nextCountry = isValidCountry(parsed.country) ? parsed.country : state.country;
        const nextRegion = isValidRegion(nextCountry, parsed.region) ? parsed.region : "all";
        state = {
          country: nextCountry,
          region: nextRegion,
          customCity: typeof parsed.customCity === "string" ? parsed.customCity.slice(0, 40) : "",
          departureDate: typeof parsed.departureDate === "string" ? parsed.departureDate : "",
          checked: parsed.checked && typeof parsed.checked === "object" ? parsed.checked : {},
          customItems: Array.isArray(parsed.customItems)
            ? parsed.customItems
                .filter((it) => it && typeof it.title === "string" && DATA.phases.some((p) => p.id === it.phaseId))
                .map((it) => ({
                  id: typeof it.id === "string" && it.id ? it.id : "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
                  phaseId: it.phaseId,
                  title: it.title.slice(0, 100),
                  tip: typeof it.tip === "string" ? it.tip.slice(0, 240) : "",
                  required: Boolean(it.required),
                }))
            : [],
          collapsedPhases: parsed.collapsedPhases && typeof parsed.collapsedPhases === "object" ? parsed.collapsedPhases : {},
          theme: parsed.theme === "dark" ? "dark" : state.theme,
          budget: normalizeBudgetState(parsed.budget),
        };
        saveState();
        renderAll();
        showToast("백업 데이터를 성공적으로 불러왔습니다!");
      } catch {
        showToast("올바른 JSON 백업 파일이 아닙니다.");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  // Event listeners
  if (myBudgetInputEl) {
    myBudgetInputEl.addEventListener("input", () => {
      state.budget.myBudget = myBudgetInputEl.value === "" ? "" : String(Math.max(0, Math.round(Number(myBudgetInputEl.value) || 0)));
      saveState();
      updateBudgetSummary();
    });
  }

  if (resetBudgetDefaultsBtn) {
    resetBudgetDefaultsBtn.addEventListener("click", () => {
      state.budget.customAmounts = {};
      saveState();
      renderBudgetSection();
      showToast("선택한 국가·도시 기준 기본 경비로 재설정했습니다.");
    });
  }

  if (customExpenseForm) {
    customExpenseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = customExpenseTitleEl.value.trim();
      if (!title) return;
      const amount = Math.max(0, Math.round(Number(customExpenseAmountEl.value) || 0));
      state.budget.customExpenses.push({
        id: "exp-c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
        group: customExpenseGroupEl.value,
        title,
        amount,
      });
      saveState();
      customExpenseTitleEl.value = "";
      customExpenseAmountEl.value = "";
      renderBudgetSection();
      showToast("새 경비 항목을 추가했습니다!");
    });
  }

  if (resetMapViewBtn) {
    resetMapViewBtn.addEventListener("click", () => {
      const c = getCountryObj(state.country);
      const regions = Array.isArray(c.regions) ? c.regions : [];
      if (mapInstance && regions.length > 0) {
        mapInstance.closePopup();
        fitCountryBounds(c, regions);
      }
    });
  }

  customCityInputEl.addEventListener("input", () => {
    state.customCity = customCityInputEl.value.slice(0, 40);
    saveState();
    const customName = state.customCity.trim();
    const c = getCountryObj(state.country);
    if (state.region === "custom") {
      regionInfoEl.hidden = false;
      regionInfoEl.textContent = "";
      const text = document.createElement("div");
      text.textContent = customName
        ? c.name + " · " + customName + " 기준으로 공통 및 " + c.name + " 체크리스트를 관리합니다."
        : "도시/지역명을 입력하면 체크리스트 요약과 마크다운 복사 시 함께 표시됩니다.";
      regionInfoEl.appendChild(text);
    }
  });

  departureDateEl.addEventListener("change", () => {
    state.departureDate = departureDateEl.value;
    saveState();
    renderDday();
  });

  searchInputEl.addEventListener("input", () => {
    searchQuery = searchInputEl.value;
    renderPhases();
  });

  statusButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      statusButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      filterStatus = btn.dataset.status || "all";
      renderPhases();
    });
  });

  requiredOnlyEl.addEventListener("change", () => {
    requiredOnly = requiredOnlyEl.checked;
    renderPhases();
  });

  expandAllBtn.addEventListener("click", () => {
    state.collapsedPhases = {};
    saveState();
    renderPhases();
  });

  collapseAllBtn.addEventListener("click", () => {
    DATA.phases.forEach((p) => {
      state.collapsedPhases[p.id] = true;
    });
    saveState();
    renderPhases();
  });

  if (toggleAllTipsBtn) {
    toggleAllTipsBtn.addEventListener("click", () => {
      const tipIds = getActiveItems().filter((it) => it.tip && it.tip.trim()).map((it) => it.id);
      const allOpen = tipIds.length > 0 && tipIds.every((id) => openTips.has(id));
      if (allOpen) openTips.clear();
      else tipIds.forEach((id) => openTips.add(id));
      renderPhases();
    });
  }

  if (shareLinkBtn) shareLinkBtn.addEventListener("click", shareCurrentLink);
  if (compareCountriesBtn) compareCountriesBtn.addEventListener("click", openCompareModal);
  if (closeCompareModalBtn) closeCompareModalBtn.addEventListener("click", closeCompareModal);
  if (compareModalEl) {
    compareModalEl.addEventListener("click", (e) => {
      if (e.target === compareModalEl) closeCompareModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && compareModalEl && !compareModalEl.hidden) {
      closeCompareModal();
    }
  });

  if (scrollTopBtn) {
    window.addEventListener(
      "scroll",
      () => {
        scrollTopBtn.hidden = window.scrollY < 420;
      },
      { passive: true }
    );
    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  copyMdBtn.addEventListener("click", copyMarkdown);
  exportJsonBtn.addEventListener("click", exportJson);

  importJsonInput.addEventListener("change", () => {
    importJson(importJsonInput.files[0]);
    importJsonInput.value = "";
  });

  printBtn.addEventListener("click", () => window.print());

  resetBtn.addEventListener("click", () => {
    const ok = window.confirm("체크 상태, 출국일, 추가한 항목을 모두 초기화할까요?");
    if (!ok) return;
    const currentTheme = state.theme;
    const currentCountry = state.country;
    const currentRegion = state.region;
    const currentCustomCity = state.customCity;
    state = {
      ...DEFAULT_STATE,
      checked: {},
      customItems: [],
      collapsedPhases: {},
      theme: currentTheme,
      country: currentCountry,
      region: currentRegion,
      customCity: currentCustomCity,
      budget: normalizeBudgetState(null),
    };
    openTips.clear();
    saveState();
    renderAll();
    showToast("체크리스트를 초기화했습니다.");
  });

  customItemForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = customTitleEl.value.trim();
    if (!title) return;
    const phaseId = customPhaseEl.value;
    const newItem = {
      id: "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      phaseId: phaseId,
      title: title,
      tip: customTipEl.value.trim(),
      required: customRequiredEl.checked,
    };
    state.customItems.push(newItem);
    state.collapsedPhases[phaseId] = false;
    saveState();
    customTitleEl.value = "";
    customTipEl.value = "";
    customRequiredEl.checked = false;
    renderProgress();
    renderPhases();
    showToast("새 체크리스트 항목을 추가했습니다!");
  });

  clearFiltersBtn.addEventListener("click", () => {
    searchQuery = "";
    searchInputEl.value = "";
    filterStatus = "all";
    requiredOnly = false;
    requiredOnlyEl.checked = false;
    statusButtons.forEach((b) => b.classList.toggle("active", b.dataset.status === "all"));
    renderPhases();
  });

  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  });

  // Init (support ?country=au&region=au-sydney deep links)
  try {
    const params = new URLSearchParams(window.location.search);
    const qCountry = params.get("country");
    if (qCountry && isValidCountry(qCountry)) {
      state.country = qCountry;
      const qRegion = params.get("region");
      state.region = qRegion && isValidRegion(qCountry, qRegion) ? qRegion : "all";
      saveState();
    }
  } catch {
    // ignore URL parse errors
  }

  populateCustomPhaseSelect();
  populateCustomExpenseGroupSelect();
  renderAll();
})();
