(function () {
  "use strict";

  const STORAGE_KEY = "wh_checklist_v1";
  const PWA_DISMISS_KEY = "wh_pwa_banner_dismissed";
  const VALID_TABS = ["checklist", "explore", "budget", "passport"];
  const DATA = window.WH_DATA;

  const DEFAULT_STATE = {
    country: "common",
    region: "all",
    customCity: "",
    departureDate: "",
    activeTab: "checklist",
    selectedPhase: "d90",
    checked: {},
    customItems: [],
    collapsedPhases: {},
    theme: "light",
    welcomeDismissed: false,
    largeFont: false,
    passport: {
      stamps: {},
      missionsDone: 0,
      currentMissionId: "",
    },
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
  const openOptionalPhases = new Set();
  const openDonePhases = new Set();
  const openPaidBudgetGroups = new Set();
  let selectedBudgetGroup = "pre";
  let nextUpExpanded = false;
  let toastTimer = null;
  let prevProgressPercent = null;
  let deferredInstallPrompt = null;
  let quizStep = 0;
  let quizAnswers = {};
  let bpRatio = "1:1";

  // Elements
  const quickCountrySelectEl = document.getElementById("quickCountrySelect");
  const quickRegionSelectEl = document.getElementById("quickRegionSelect");
  const progressPercentEl = document.getElementById("progressPercent");
  const progressCountEl = document.getElementById("progressCount");
  const requiredCountEl = document.getElementById("requiredCount");
  const progressRingCircleEl = document.getElementById("progressRingCircle");
  const departureDateEl = document.getElementById("departureDate");
  const ddayBadgeEl = document.getElementById("ddayBadge");
  const ddaySubEl = document.getElementById("ddaySub");
  const quickIcsBtn = document.getElementById("quickIcsBtn");
  const quickPassportBtn = document.getElementById("quickPassportBtn");
  const jumpBudgetBtn = document.getElementById("jumpBudgetBtn");
  const budgetTotalTextEl = document.getElementById("budgetTotalText");
  const budgetPaidTextEl = document.getElementById("budgetPaidText");
  const budgetDiffBadgeEl = document.getElementById("budgetDiffBadge");

  const mainTabButtons = document.querySelectorAll(".main-tab");
  const tabTodoBadgeEl = document.getElementById("tabTodoBadge");
  const tabDestBadgeEl = document.getElementById("tabDestBadge");
  const tabBudgetBadgeEl = document.getElementById("tabBudgetBadge");
  const tabPassportBadgeEl = document.getElementById("tabPassportBadge");
  const tabChecklistEl = document.getElementById("tabChecklist");
  const tabExploreEl = document.getElementById("tabExplore");
  const tabBudgetEl = document.getElementById("tabBudget");
  const tabPassportEl = document.getElementById("tabPassport");

  const quizOpenBtn = document.getElementById("quizOpenBtn");
  const exploreQuizBtn = document.getElementById("exploreQuizBtn");
  const quizModalEl = document.getElementById("quizModal");
  const closeQuizModalBtn = document.getElementById("closeQuizModalBtn");
  const quizProgressFillEl = document.getElementById("quizProgressFill");
  const quizStepLabelEl = document.getElementById("quizStepLabel");
  const quizBodyEl = document.getElementById("quizBody");

  const boardingPassBtn = document.getElementById("boardingPassBtn");
  const boardingPassModalEl = document.getElementById("boardingPassModal");
  const closeBoardingModalBtn = document.getElementById("closeBoardingModalBtn");
  const bpRatioSquareBtn = document.getElementById("bpRatioSquare");
  const bpRatioStoryBtn = document.getElementById("bpRatioStory");
  const bpNicknameInputEl = document.getElementById("bpNicknameInput");
  const bpShowBudgetEl = document.getElementById("bpShowBudget");
  const boardingPassCanvasEl = document.getElementById("boardingPassCanvas");
  const downloadBoardingPassBtn = document.getElementById("downloadBoardingPassBtn");

  const exportIcsBtn = document.getElementById("exportIcsBtn");
  const copyCommunityBtn = document.getElementById("copyCommunityBtn");
  const qrSyncBtn = document.getElementById("qrSyncBtn");
  const qrSyncModalEl = document.getElementById("qrSyncModal");
  const closeQrModalBtn = document.getElementById("closeQrModalBtn");
  const qrCanvasWrapEl = document.getElementById("qrCanvasWrap");
  const qrSyncSummaryEl = document.getElementById("qrSyncSummary");
  const qrCustomNoteEl = document.getElementById("qrCustomNote");
  const copySyncLinkBtn = document.getElementById("copySyncLinkBtn");
  let lastSyncUrl = "";
  const partnerGuideTitleEl = document.getElementById("partnerGuideTitle");
  const partnerGuideListEl = document.getElementById("partnerGuideList");
  const partnerDisclosureEl = document.getElementById("partnerDisclosure");

  const compareCountriesBtn = document.getElementById("compareCountriesBtn");
  const exploreCompareBtn = document.getElementById("exploreCompareBtn");
  const compareModalEl = document.getElementById("compareModal");
  const closeCompareModalBtn = document.getElementById("closeCompareModalBtn");
  const compareTableWrapEl = document.getElementById("compareTableWrap");
  const manageMenuBtn = document.getElementById("manageMenuBtn");
  const manageMenuEl = document.getElementById("manageMenu");
  const shareLinkBtn = document.getElementById("shareLinkBtn");
  const copyMdBtn = document.getElementById("copyMdBtn");
  const exportJsonBtn = document.getElementById("exportJsonBtn");
  const importJsonInput = document.getElementById("importJsonInput");
  const printBtn = document.getElementById("printBtn");
  const fontSizeToggleBtn = document.getElementById("fontSizeToggleBtn");
  const installAppBtn = document.getElementById("installAppBtn");
  const resetBtn = document.getElementById("resetBtn");
  const themeToggleBtn = document.getElementById("themeToggle");

  const welcomeHeroEl = document.getElementById("welcomeHero");
  const heroQuizBtn = document.getElementById("heroQuizBtn");
  const heroAlreadyHereBtn = document.getElementById("heroAlreadyHereBtn");
  const dismissWelcomeBtn = document.getElementById("dismissWelcomeBtn");
  const heroCountryGridEl = document.getElementById("heroCountryGrid");
  const pwaBannerEl = document.getElementById("pwaBanner");
  const pwaInstallNowBtn = document.getElementById("pwaInstallNowBtn");
  const pwaDismissBtn = document.getElementById("pwaDismissBtn");
  const mobileNavTabButtons = document.querySelectorAll(".mobile-nav-btn[data-mobile-tab]");
  const mobileShareBtn = document.getElementById("mobileShareBtn");

  const passportMascotWrapEl = document.getElementById("passportMascotWrap");
  const passportRankBadgeEl = document.getElementById("passportRankBadge");
  const passportStayBadgeEl = document.getElementById("passportStayBadge");
  const passportGreetingEl = document.getElementById("passportGreeting");
  const passportStayTextEl = document.getElementById("passportStayText");
  const passportXpFillEl = document.getElementById("passportXpFill");
  const passportXpLabelEl = document.getElementById("passportXpLabel");
  const passportSetDateBtn = document.getElementById("passportSetDateBtn");
  const passportShareCardBtn = document.getElementById("passportShareCardBtn");
  const missionDoneBadgeEl = document.getElementById("missionDoneBadge");
  const missionTagEl = document.getElementById("missionTag");
  const missionTextEl = document.getElementById("missionText");
  const rollMissionBtn = document.getElementById("rollMissionBtn");
  const completeMissionBtn = document.getElementById("completeMissionBtn");
  const bingoStatsEl = document.getElementById("bingoStats");
  const downloadBingoBtn = document.getElementById("downloadBingoBtn");
  const resetBingoBtn = document.getElementById("resetBingoBtn");
  const bingoGridEl = document.getElementById("bingoGrid");

  const phaseNavEl = document.getElementById("phaseNav");
  const expandAllBtn = document.getElementById("expandAllBtn");
  const collapseAllBtn = document.getElementById("collapseAllBtn");
  const toggleAllTipsBtn = document.getElementById("toggleAllTipsBtn");
  const nextUpSubtitleEl = document.getElementById("nextUpSubtitle");
  const nextUpPhaseTagEl = document.getElementById("nextUpPhaseTag");
  const nextUpListEl = document.getElementById("nextUpList");
  const nextUpToggleBtn = document.getElementById("nextUpToggleBtn");
  const searchInputEl = document.getElementById("searchInput");
  const statusButtons = document.querySelectorAll(".status-filters .chip");
  const requiredOnlyEl = document.getElementById("requiredOnly");
  const toggleAddBtn = document.getElementById("toggleAddBtn");
  const addItemPanelEl = document.getElementById("addItemPanel");
  const customItemForm = document.getElementById("customItemForm");
  const customPhaseEl = document.getElementById("customPhase");
  const customTitleEl = document.getElementById("customTitle");
  const customTipEl = document.getElementById("customTip");
  const customRequiredEl = document.getElementById("customRequired");
  const searchScopeBannerEl = document.getElementById("searchScopeBanner");
  const phasesContainerEl = document.getElementById("phasesContainer");
  const phasePagerEl = document.getElementById("phasePager");
  const prevPhaseBtn = document.getElementById("prevPhaseBtn");
  const nextPhaseBtn = document.getElementById("nextPhaseBtn");
  const emptyStateEl = document.getElementById("emptyState");
  const clearFiltersBtn = document.getElementById("clearFiltersBtn");

  const countryPillsEl = document.getElementById("countryPills");
  const countryInfoEl = document.getElementById("countryInfo");
  const regionSectionEl = document.getElementById("regionSection");
  const regionPillsEl = document.getElementById("regionPills");
  const customCityWrapEl = document.getElementById("customCityWrap");
  const customCityInputEl = document.getElementById("customCityInput");
  const regionMapWrapEl = document.getElementById("regionMapWrap");
  const regionMapTitleEl = document.getElementById("regionMapTitle");
  const resetMapViewBtn = document.getElementById("resetMapViewBtn");
  const regionMapEl = document.getElementById("regionMap");
  const regionInfoEl = document.getElementById("regionInfo");

  const budgetPanelTotalEl = document.getElementById("budgetPanelTotal");
  const budgetPanelPaidEl = document.getElementById("budgetPanelPaid");
  const budgetPanelDiffEl = document.getElementById("budgetPanelDiff");
  const budgetProofBoxEl = document.getElementById("budgetProofBox");
  const myBudgetInputEl = document.getElementById("myBudgetInput");
  const budgetPaidPercentEl = document.getElementById("budgetPaidPercent");
  const budgetProgressFillEl = document.getElementById("budgetProgressFill");
  const resetBudgetDefaultsBtn = document.getElementById("resetBudgetDefaultsBtn");
  const toggleCustomExpenseBtn = document.getElementById("toggleCustomExpenseBtn");
  const budgetGroupTabsEl = document.getElementById("budgetGroupTabs");
  const budgetListEl = document.getElementById("budgetList");
  const customExpenseForm = document.getElementById("customExpenseForm");
  const customExpenseGroupEl = document.getElementById("customExpenseGroup");
  const customExpenseTitleEl = document.getElementById("customExpenseTitle");
  const customExpenseAmountEl = document.getElementById("customExpenseAmount");

  const scrollTopBtn = document.getElementById("scrollTopBtn");
  const toastEl = document.getElementById("toast");

  // State helpers
  function isValidPhase(id) {
    return id === "all" || DATA.phases.some((p) => p.id === id);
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

  function normalizeBudgetState(raw) {
    if (!raw || typeof raw !== "object") {
      return { myBudget: "", paid: {}, customAmounts: {}, customExpenses: [] };
    }
    const groups = Array.isArray(DATA.budgetGroups) ? DATA.budgetGroups : [];
    return {
      myBudget:
        raw.myBudget === "" || raw.myBudget == null
          ? ""
          : String(Math.max(0, Math.round(Number(raw.myBudget) || 0))),
      paid: raw.paid && typeof raw.paid === "object" ? raw.paid : {},
      customAmounts:
        raw.customAmounts && typeof raw.customAmounts === "object" ? raw.customAmounts : {},
      customExpenses: Array.isArray(raw.customExpenses)
        ? raw.customExpenses
            .filter(
              (it) =>
                it && typeof it.title === "string" && groups.some((g) => g.id === it.group)
            )
            .map((it) => ({
              id:
                typeof it.id === "string" && it.id
                  ? it.id
                  : "exp-c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
              group: it.group,
              title: it.title.slice(0, 60),
              amount: Math.max(0, Math.round(Number(it.amount) || 0)),
            }))
        : [],
    };
  }

  function normalizePassportState(raw) {
    if (!raw || typeof raw !== "object") {
      return { stamps: {}, missionsDone: 0, currentMissionId: "" };
    }
    return {
      stamps: raw.stamps && typeof raw.stamps === "object" ? raw.stamps : {},
      missionsDone: Math.max(0, Math.floor(Number(raw.missionsDone) || 0)),
      currentMissionId:
        typeof raw.currentMissionId === "string" ? raw.currentMissionId.slice(0, 40) : "",
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return {
          ...DEFAULT_STATE,
          passport: normalizePassportState(null),
          budget: normalizeBudgetState(null),
        };
      }
      const parsed = JSON.parse(raw);
      const country = isValidCountry(parsed.country) ? parsed.country : "common";
      const region = isValidRegion(country, parsed.region) ? parsed.region : "all";
      const activeTab = VALID_TABS.includes(parsed.activeTab) ? parsed.activeTab : "checklist";
      const selectedPhase = isValidPhase(parsed.selectedPhase) ? parsed.selectedPhase : "d90";
      return {
        country,
        region,
        customCity: typeof parsed.customCity === "string" ? parsed.customCity.slice(0, 40) : "",
        departureDate: typeof parsed.departureDate === "string" ? parsed.departureDate : "",
        activeTab,
        selectedPhase,
        checked: parsed.checked && typeof parsed.checked === "object" ? parsed.checked : {},
        customItems: Array.isArray(parsed.customItems) ? parsed.customItems : [],
        collapsedPhases:
          parsed.collapsedPhases && typeof parsed.collapsedPhases === "object"
            ? parsed.collapsedPhases
            : {},
        theme: parsed.theme === "dark" ? "dark" : "light",
        welcomeDismissed: Boolean(parsed.welcomeDismissed),
        largeFont: Boolean(parsed.largeFont),
        passport: normalizePassportState(parsed.passport),
        budget: normalizeBudgetState(parsed.budget),
      };
    } catch {
      return {
        ...DEFAULT_STATE,
        passport: normalizePassportState(null),
        budget: normalizeBudgetState(null),
      };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast("저장 공간이 부족해 변경사항을 저장하지 못했습니다.");
    }
  }

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    if (state.activeTab === "explore") renderRegionMap();
  }

  function applyFontSize() {
    document.documentElement.setAttribute("data-font", state.largeFont ? "large" : "normal");
    if (fontSizeToggleBtn) {
      fontSizeToggleBtn.textContent =
        "🔤 큰 글씨 모드: " + (state.largeFont ? "켜짐" : "꺼짐");
    }
  }

  function isPwaBannerDismissed() {
    try {
      return localStorage.getItem(PWA_DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  }

  function maybeShowPwaBanner() {
    if (!pwaBannerEl) return;
    const checkedCount = Object.keys(state.checked || {}).filter((k) => state.checked[k]).length;
    const shouldShow =
      Boolean(deferredInstallPrompt) && checkedCount >= 3 && !isPwaBannerDismissed();
    pwaBannerEl.hidden = !shouldShow;
  }

  async function triggerPwaInstall() {
    if (!deferredInstallPrompt) return;
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    try {
      promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      const outcome = choice && choice.outcome ? choice.outcome : "unknown";
      if (typeof window.WH_TRACK === "function") {
        window.WH_TRACK("pwa_install", { outcome });
      }
      if (outcome === "accepted") {
        if (installAppBtn) installAppBtn.hidden = true;
        if (pwaBannerEl) pwaBannerEl.hidden = true;
        showToast("홈 화면에 앱을 추가했습니다!");
      }
    } catch {
      // ignore cancelled/unsupported prompt errors
    }
  }

  function renderWelcomeHero() {
    if (!welcomeHeroEl) return;
    const hasChecked = Object.keys(state.checked || {}).some((k) => Boolean(state.checked[k]));
    const shouldShow = state.country === "common" && !state.welcomeDismissed && !hasChecked;
    welcomeHeroEl.hidden = !shouldShow;
    if (!shouldShow || !heroCountryGridEl || heroCountryGridEl.childElementCount > 0) return;

    DATA.countries
      .filter((c) => c.id !== "common")
      .forEach((c) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "hero-country-btn";
        btn.textContent = c.flag + " " + c.name;
        btn.addEventListener("click", () => {
          state.country = c.id;
          state.region = "all";
          state.customCity = "";
          state.welcomeDismissed = true;
          state.activeTab = "checklist";
          saveState();
          renderAll();
          showToast(c.flag + " " + c.name + " 맞춤 체크리스트를 열었습니다!");
        });
        heroCountryGridEl.appendChild(btn);
      });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Strip redundant bracket prefixes so badges and titles stay clean
  function cleanDisplayTitle(item) {
    if (item.isCustom) return item.title;
    return String(item.title || "").replace(
      /^\[(호주|캐나다|일본|뉴질랜드|영국|독일|아일랜드|프랑스|스페인|선택)\]\s*/,
      ""
    );
  }

  function getActiveItems() {
    const baseItems = DATA.items.filter((item) => {
      if (item.country === "common") return true;
      if (state.country === "common" || item.country !== state.country) return false;
      if (item.region) {
        return (
          state.region !== "all" &&
          state.region !== "custom" &&
          item.region === state.region
        );
      }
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

  function getDepartureDiffDays() {
    if (!state.departureDate) return null;
    const [y, m, d] = state.departureDate.split("-").map(Number);
    if (!y || !m || !d) return null;
    const target = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((target - today) / (1000 * 60 * 60 * 24));
  }

  function getRecommendedPhaseId() {
    const diff = getDepartureDiffDays();
    if (diff === null) return "d90";
    if (diff > 60) return "d90";
    if (diff > 30) return "d60";
    if (diff > 7) return "d30";
    if (diff >= 0) return "d7";
    if (diff >= -14) return "arrival";
    return "living-home";
  }

  // Tabs
  function setActiveTab(tabId, skipSave) {
    const target = VALID_TABS.includes(tabId) ? tabId : "checklist";
    state.activeTab = target;
    if (!skipSave) saveState();

    tabChecklistEl.hidden = target !== "checklist";
    tabExploreEl.hidden = target !== "explore";
    tabBudgetEl.hidden = target !== "budget";
    if (tabPassportEl) tabPassportEl.hidden = target !== "passport";

    mainTabButtons.forEach((btn) => {
      const active = btn.dataset.tab === target;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    mobileNavTabButtons.forEach((btn) => {
      const active = btn.dataset.mobileTab === target;
      btn.classList.toggle("active", active);
      if (active) btn.setAttribute("aria-current", "page");
      else btn.removeAttribute("aria-current");
    });

    if (target === "explore") {
      renderRegionMap();
    }
  }

  // Quick Selectors (Overview Strip)
  function renderQuickSelectors() {
    quickCountrySelectEl.textContent = "";
    DATA.countries.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = c.id;
      opt.textContent = c.flag + " " + c.name;
      quickCountrySelectEl.appendChild(opt);
    });
    quickCountrySelectEl.value = state.country;

    const c = getCountryObj(state.country);
    const regions = Array.isArray(c.regions) ? c.regions : [];
    quickRegionSelectEl.textContent = "";

    if (state.country === "common" || regions.length === 0) {
      const opt = document.createElement("option");
      opt.value = "all";
      opt.textContent = "전체 지역";
      quickRegionSelectEl.appendChild(opt);
      quickRegionSelectEl.disabled = true;
    } else {
      quickRegionSelectEl.disabled = false;
      const allOpt = document.createElement("option");
      allOpt.value = "all";
      allOpt.textContent = "지역 전체 / 미정";
      quickRegionSelectEl.appendChild(allOpt);
      regions.forEach((r) => {
        const opt = document.createElement("option");
        opt.value = r.id;
        opt.textContent = r.shortName;
        quickRegionSelectEl.appendChild(opt);
      });
      const customOpt = document.createElement("option");
      customOpt.value = "custom";
      customOpt.textContent = state.customCity.trim() || "직접 입력";
      quickRegionSelectEl.appendChild(customOpt);
      quickRegionSelectEl.value = state.region;
    }

    const regionLabel = getRegionLabel();
    tabDestBadgeEl.textContent =
      state.country === "common" ? "공통" : regionLabel || c.name;

    // Dynamic page title for better SEO / bookmark clarity
    const titleDest =
      state.country === "common"
        ? "워킹홀리데이 체크리스트"
        : (regionLabel ? c.name + " " + regionLabel : c.name) + " 워킹홀리데이 체크리스트";
    document.title = titleDest + " | Working Holiday Checklist";
  }

  // D-Day & Progress
  function renderDday() {
    departureDateEl.value = state.departureDate;
    ddayBadgeEl.className = "dday-badge";
    const diffDays = getDepartureDiffDays();

    if (diffDays === null) {
      ddayBadgeEl.textContent = "미정";
      ddaySubEl.textContent = "날짜를 고르면 단계를 추천합니다";
      quickIcsBtn.hidden = true;
      if (quickPassportBtn) quickPassportBtn.hidden = true;
      return;
    }
    quickIcsBtn.hidden = diffDays < 0;
    if (quickPassportBtn) quickPassportBtn.hidden = diffDays >= 0;

    if (diffDays > 0) {
      ddayBadgeEl.textContent = "D-" + diffDays;
      ddayBadgeEl.classList.add("upcoming");
      if (diffDays > 60) ddaySubEl.textContent = "지금은 비자·여권·예산 단계";
      else if (diffDays > 30) ddaySubEl.textContent = "지금은 항공·숙소·보험 단계";
      else if (diffDays > 7) ddaySubEl.textContent = "지금은 서류·통신·정리 단계";
      else ddaySubEl.textContent = "지금은 최종 점검·짐 싸기 단계";
    } else if (diffDays === 0) {
      ddayBadgeEl.textContent = "D-Day";
      ddayBadgeEl.classList.add("today");
      ddaySubEl.textContent = "출국일입니다! 안전한 여정 되세요";
    } else {
      ddayBadgeEl.textContent = "D+" + Math.abs(diffDays);
      ddayBadgeEl.classList.add("past");
      ddaySubEl.textContent = "현지 " + (Math.abs(diffDays) + 1) + "일차 생활 중";
    }
  }

  function renderProgress() {
    const items = getActiveItems();
    const total = items.length;
    const done = items.filter((item) => Boolean(state.checked[item.id])).length;
    const todo = Math.max(0, total - done);
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;

    const reqItems = items.filter((item) => item.required);
    const reqDone = reqItems.filter((item) => Boolean(state.checked[item.id])).length;

    progressPercentEl.textContent = percent + "%";
    progressCountEl.textContent = done + "/" + total;
    requiredCountEl.textContent = "필수 " + reqDone + "/" + reqItems.length;
    tabTodoBadgeEl.textContent = String(todo);

    if (progressRingCircleEl) {
      const circumference = 125.66;
      progressRingCircleEl.style.strokeDashoffset = String(
        circumference * (1 - percent / 100)
      );
      progressRingCircleEl.classList.toggle("complete", percent === 100);
    }

    if (prevProgressPercent !== null && prevProgressPercent < 100 && percent === 100 && total > 0) {
      showToast("축하합니다! 선택한 체크리스트를 100% 완료했습니다!");
    }
    prevProgressPercent = percent;
    if (welcomeHeroEl && !welcomeHeroEl.hidden && Object.keys(state.checked || {}).some((k) => Boolean(state.checked[k]))) {
      welcomeHeroEl.hidden = true;
    }
    maybeShowPwaBanner();
  }

  // Next Up Top 3
  function renderNextUp() {
    const items = getActiveItems();
    const recPhaseId = getRecommendedPhaseId();
    const phaseMap = {};
    DATA.phases.forEach((p, idx) => {
      phaseMap[p.id] = { phase: p, idx };
    });

    const uncheckedReq = items.filter((it) => it.required && !state.checked[it.id]);
    const recIdx = phaseMap[recPhaseId] ? phaseMap[recPhaseId].idx : 0;

    // Sort: recommended phase first, then upcoming phases, then earlier phases
    uncheckedReq.sort((a, b) => {
      const ia = phaseMap[a.phaseId] ? phaseMap[a.phaseId].idx : 99;
      const ib = phaseMap[b.phaseId] ? phaseMap[b.phaseId].idx : 99;
      const pa = ia === recIdx ? -1 : ia > recIdx ? ia : 100 + ia;
      const pb = ib === recIdx ? -1 : ib > recIdx ? ib : 100 + ib;
      return pa - pb;
    });

    const top3 = uncheckedReq.slice(0, 3);
    const recPhase = phaseMap[recPhaseId] ? phaseMap[recPhaseId].phase : null;

    if (recPhase && state.departureDate) {
      nextUpPhaseTagEl.hidden = false;
      nextUpPhaseTagEl.textContent = "집중: " + recPhase.title.split("·")[0].trim();
      nextUpSubtitleEl.textContent = "출국일 기준 최우선 필수 항목";
    } else {
      nextUpPhaseTagEl.hidden = true;
      nextUpSubtitleEl.textContent = "미완료 필수 항목 중 최우선 순서";
    }

    nextUpListEl.textContent = "";
    if (top3.length === 0) {
      if (nextUpToggleBtn) nextUpToggleBtn.hidden = true;
      const doneDiv = document.createElement("li");
      doneDiv.className = "next-up-empty";
      doneDiv.textContent = "🎉 모든 필수 항목을 완료했습니다!";
      nextUpListEl.appendChild(doneDiv);
      return;
    }

    const visibleItems = nextUpExpanded ? top3 : top3.slice(0, 1);
    if (nextUpToggleBtn) {
      nextUpToggleBtn.hidden = top3.length <= 1;
      nextUpToggleBtn.textContent = nextUpExpanded
        ? "접기 ▴"
        : "+" + (top3.length - 1) + "개 더보기 ▾";
    }

    visibleItems.forEach((item) => {
      const li = document.createElement("li");
      li.className = "next-up-row";
      const label = document.createElement("label");
      label.className = "next-up-item";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = false;
      cb.addEventListener("change", () => {
        state.checked[item.id] = true;
        saveState();
        renderProgress();
        renderNextUp();
        renderPhases();
      });

      const text = document.createElement("span");
      text.className = "next-up-text";
      text.textContent = cleanDisplayTitle(item);

      const phaseTag = document.createElement("button");
      phaseTag.type = "button";
      phaseTag.className = "mini-btn";
      const pInfo = phaseMap[item.phaseId];
      phaseTag.textContent = pInfo ? pInfo.phase.title.split("·")[0].trim() : "";
      phaseTag.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        selectPhase(item.phaseId);
        const card = document.getElementById("phase-" + item.phaseId);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      label.appendChild(cb);
      label.appendChild(text);
      li.appendChild(label);
      li.appendChild(phaseTag);
      nextUpListEl.appendChild(li);
    });
  }

  // Country & Region Map Explorer
  function renderCountryPills() {
    countryPillsEl.textContent = "";
    DATA.countries.forEach((c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "country-pill" + (state.country === c.id ? " active" : "");
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", state.country === c.id ? "true" : "false");
      btn.textContent = c.flag + " " + c.name;
      btn.addEventListener("click", () => selectCountry(c.id));
      countryPillsEl.appendChild(btn);
    });
  }

  function selectCountry(countryId) {
    if (state.country !== countryId) {
      state.country = countryId;
      state.region = "all";
      state.customCity = "";
      saveState();
      renderAll();
    }
  }

  function selectRegion(regionId) {
    state.region = regionId;
    saveState();
    renderQuickSelectors();
    renderRegionSection();
    renderBudgetSection();
    renderProgress();
    renderNextUp();
    renderPhases();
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
    docLink.textContent = "상세 가이드 ↗";
    links.appendChild(officialLink);
    links.appendChild(docLink);

    const summaryDetails = document.createElement("details");
    summaryDetails.className = "inline-disclosure";
    const summaryToggle = document.createElement("summary");
    summaryToggle.textContent = "국가 요약 보기 ▾";
    const summaryBody = document.createElement("p");
    summaryBody.className = "inline-disclosure-body";
    summaryBody.textContent = c.summary;
    summaryDetails.appendChild(summaryToggle);
    summaryDetails.appendChild(summaryBody);

    countryInfoEl.appendChild(meta);
    countryInfoEl.appendChild(links);
    countryInfoEl.appendChild(summaryDetails);
  }

  function renderRegionMap() {
    if (state.activeTab !== "explore") return;
    const c = getCountryObj(state.country);
    const regions = Array.isArray(c.regions) ? c.regions : [];
    if (!regionMapWrapEl || !regionMapEl || state.country === "common" || regions.length === 0) return;

    regionMapWrapEl.hidden = false;

    const selectedObj = getRegionObj(state.country, state.region);
    if (selectedObj) {
      regionMapTitleEl.textContent = c.name + " · " + selectedObj.shortName + " 위치";
    } else if (state.region === "custom" && state.customCity.trim()) {
      regionMapTitleEl.textContent = c.name + " 지도 (직접 입력: " + state.customCity.trim() + ")";
    } else {
      regionMapTitleEl.textContent = c.name + " 주요 도시 — 핀을 클릭해 선택";
    }

    if (window.WH_MAPS && typeof window.WH_MAPS.render === "function") {
      window.WH_MAPS.render(regionMapEl, {
        country: c,
        regions,
        selectedRegionId: state.region,
        customCity: state.customCity,
        theme: state.theme,
        onSelectRegion: (id) => selectRegion(id),
      });
    }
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
      btn.addEventListener("click", () => selectRegion(id));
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
      const heading = document.createElement("h4");
      heading.className = "region-card-title";
      heading.textContent = c.name + " 추천 거주 도시 비교";
      const desc = document.createElement("div");
      desc.textContent = "아래 도시나 지도 핀을 클릭하면 추천 동네·주거비·맞춤 체크리스트가 열립니다.";
      const list = document.createElement("div");
      list.className = "quick-city-grid";
      regions.forEach((r) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "quick-city-btn";
        const nameSpan = document.createElement("span");
        nameSpan.textContent = r.name;
        const rentSpan = document.createElement("span");
        rentSpan.className = "quick-city-rent";
        rentSpan.textContent = r.rentRange || r.livingCost;
        btn.appendChild(nameSpan);
        btn.appendChild(rentSpan);
        btn.addEventListener("click", () => selectRegion(r.id));
        list.appendChild(btn);
      });
      const disc = document.createElement("div");
      disc.className = "region-disclaimer";
      disc.textContent = "* 참고 주거비는 셰어하우스 1인실 기준 대략적 참고 범위입니다.";
      regionInfoEl.appendChild(heading);
      regionInfoEl.appendChild(desc);
      regionInfoEl.appendChild(list);
      regionInfoEl.appendChild(disc);
      renderRegionMap();
      return;
    }

    if (state.region === "custom") {
      const heading = document.createElement("h4");
      heading.className = "region-card-title";
      heading.textContent = c.name + " · " + (state.customCity.trim() || "직접 입력 도시");
      const text = document.createElement("div");
      text.textContent =
        "입력한 도시명이 상단 요약 바와 마크다운 복사 시 함께 표시되며, 공통 + " +
        c.name +
        " 체크리스트가 적용됩니다.";
      const cta = document.createElement("button");
      cta.type = "button";
      cta.className = "btn btn-primary btn-sm";
      cta.textContent = "체크리스트로 이동 →";
      cta.addEventListener("click", () => setActiveTab("checklist"));
      regionInfoEl.appendChild(heading);
      regionInfoEl.appendChild(text);
      regionInfoEl.appendChild(cta);
      renderRegionMap();
      return;
    }

    const r = getRegionObj(state.country, state.region);
    if (!r) {
      renderRegionMap();
      return;
    }

    const heading = document.createElement("h4");
    heading.className = "region-card-title";
    heading.textContent = r.name;

    const grid = document.createElement("div");
    grid.className = "region-details-grid";
    const addDetail = (label, value) => {
      if (!value) return;
      const cell = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = label + ": ";
      cell.appendChild(strong);
      cell.appendChild(document.createTextNode(value));
      grid.appendChild(cell);
    };
    addDetail("참고 주거비", r.rentRange ? r.rentRange + " (" + r.livingCost + ")" : r.livingCost);
    addDetail("교통카드", r.transit);
    addDetail("추천 동네", r.neighborhoods);

    const summary = document.createElement("div");
    summary.className = "region-summary-line";
    summary.textContent = r.summary;

    const moreDetails = document.createElement("details");
    moreDetails.className = "inline-disclosure";
    const moreToggle = document.createElement("summary");
    moreToggle.textContent = "💡 날씨 · 일자리 · 현지 팁 더보기 ▾";
    const moreBody = document.createElement("div");
    moreBody.className = "inline-disclosure-body region-more-list";
    const addMore = (label, value) => {
      if (!value) return;
      const line = document.createElement("div");
      const strong = document.createElement("strong");
      strong.textContent = label + ": ";
      line.appendChild(strong);
      line.appendChild(document.createTextNode(value));
      moreBody.appendChild(line);
    };
    addMore("날씨", r.weather);
    addMore("주요 일자리", r.jobHint);
    addMore("지역 팁", r.tip);
    moreDetails.appendChild(moreToggle);
    moreDetails.appendChild(moreBody);

    const cta = document.createElement("button");
    cta.type = "button";
    cta.className = "btn btn-primary btn-sm";
    cta.textContent = r.shortName + " 맞춤 체크리스트 보기 →";
    cta.addEventListener("click", () => setActiveTab("checklist"));

    const disclaimer = document.createElement("div");
    disclaimer.className = "region-disclaimer";
    disclaimer.textContent = "* 참고 주거비는 셰어 1인실 기준 대략적 참고 범위이며 시기·위치에 따라 다릅니다.";

    regionInfoEl.appendChild(heading);
    regionInfoEl.appendChild(grid);
    regionInfoEl.appendChild(summary);
    regionInfoEl.appendChild(moreDetails);
    regionInfoEl.appendChild(cta);
    regionInfoEl.appendChild(disclaimer);
    renderRegionMap();
  }

  // Budget & Expenses
  function getDefaultExpenseAmount(cat) {
    const c = getCountryObj(state.country);
    const base =
      c.budget && c.budget.defaults && typeof c.budget.defaults[cat.id] === "number"
        ? c.budget.defaults[cat.id]
        : 0;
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
    budgetPanelTotalEl.textContent = formatManwon(total);
    budgetPanelPaidEl.textContent = formatManwon(paid);
    budgetPaidPercentEl.textContent = pct + "%";
    budgetProgressFillEl.style.width = pct + "%";
    tabBudgetBadgeEl.textContent = pct + "%";

    const myVal =
      state.budget.myBudget === ""
        ? null
        : Math.max(0, Math.round(Number(state.budget.myBudget) || 0));

    [budgetDiffBadgeEl, budgetPanelDiffEl].forEach((badge) => {
      if (myVal === null) {
        badge.hidden = true;
      } else {
        const diff = myVal - total;
        badge.hidden = false;
        badge.className = "budget-diff-badge " + (diff >= 0 ? "ok" : "short");
        badge.textContent =
          diff >= 0
            ? "여유 +" + formatManwon(diff)
            : "부족 " + formatManwon(Math.abs(diff));
      }
    });
  }

  function createBudgetRow(it, groupItems, hSum) {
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
      renderBudgetSection();
    });

    const textWrap = document.createElement("div");
    textWrap.className = "budget-row-text";
    const titleLine = document.createElement("div");
    titleLine.className = "budget-row-title-line";
    if (it.isCustom || it.required) {
      const badge = document.createElement("span");
      badge.className = "badge " + (it.isCustom ? "badge-custom" : "badge-required");
      badge.textContent = it.isCustom ? "추가" : "필수";
      titleLine.appendChild(badge);
    }
    const titleSpan = document.createElement("span");
    titleSpan.className = "budget-row-title";
    titleSpan.textContent = it.title;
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
    return row;
  }

  function renderBudgetSection() {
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

    // Segmented group tabs (pre / settlement / safety / all)
    if (budgetGroupTabsEl) {
      budgetGroupTabsEl.textContent = "";
      const shortLabels = {
        pre: "출국 전",
        settlement: "초기 정착",
        safety: "안전망·선택",
      };
      const tabDefs = [
        ...groups.map((g) => ({
          id: g.id,
          label: shortLabels[g.id] || g.title,
          count: items.filter((it) => it.group === g.id && !state.budget.paid[it.id]).length,
        })),
        {
          id: "all",
          label: "전체",
          count: items.filter((it) => !state.budget.paid[it.id]).length,
        },
      ];
      tabDefs.forEach((td) => {
        const btn = document.createElement("button");
        btn.type = "button";
        const active = selectedBudgetGroup === td.id;
        btn.className = "budget-group-tab" + (active ? " active" : "");
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.textContent = td.label + " (" + td.count + ")";
        btn.addEventListener("click", () => {
          selectedBudgetGroup = td.id;
          if (td.id !== "all" && customExpenseGroupEl) {
            customExpenseGroupEl.value = td.id;
          }
          renderBudgetSection();
        });
        budgetGroupTabsEl.appendChild(btn);
      });
    }

    budgetListEl.textContent = "";

    groups.forEach((g) => {
      const groupItems = items.filter((it) => it.group === g.id);
      if (groupItems.length === 0) return;
      const groupTotal = groupItems.reduce((sum, it) => sum + it.amount, 0);
      const isHiddenGroup = selectedBudgetGroup !== "all" && selectedBudgetGroup !== g.id;

      const groupEl = document.createElement("div");
      groupEl.className = "budget-group" + (isHiddenGroup ? " budget-group-hidden" : "");

      const header = document.createElement("div");
      header.className = "budget-group-header";
      const hTitle = document.createElement("span");
      hTitle.textContent = g.title;
      const hSum = document.createElement("span");
      hSum.textContent = "소계 " + formatManwon(groupTotal);
      header.appendChild(hTitle);
      header.appendChild(hSum);
      groupEl.appendChild(header);

      const unpaidItems = groupItems.filter((it) => !state.budget.paid[it.id]);
      const paidItems = groupItems.filter((it) => Boolean(state.budget.paid[it.id]));

      if (unpaidItems.length > 0) {
        unpaidItems.forEach((it) => groupEl.appendChild(createBudgetRow(it, groupItems, hSum)));
      } else {
        const doneNote = document.createElement("div");
        doneNote.className = "phase-core-done";
        doneNote.textContent = "✨ 이 분류의 경비를 모두 확보/결제했어요!";
        groupEl.appendChild(doneNote);
      }

      if (paidItems.length > 0) {
        const isOpen = openPaidBudgetGroups.has(g.id);
        const drawer = document.createElement("div");
        drawer.className = "phase-subdrawer done-drawer";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "phase-subdrawer-btn";
        btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        btn.textContent = isOpen
          ? "✓ 확보/결제 완료 " + paidItems.length + "개 접기 ▴"
          : "✓ 확보/결제 완료 " + paidItems.length + "개 보기 ▾";
        const wrap = document.createElement("div");
        wrap.className = "budget-rows-wrap";
        wrap.hidden = !isOpen;
        paidItems.forEach((it) => wrap.appendChild(createBudgetRow(it, groupItems, hSum)));
        btn.addEventListener("click", () => {
          if (openPaidBudgetGroups.has(g.id)) openPaidBudgetGroups.delete(g.id);
          else openPaidBudgetGroups.add(g.id);
          renderBudgetSection();
        });
        drawer.appendChild(btn);
        drawer.appendChild(wrap);
        groupEl.appendChild(drawer);
      }

      budgetListEl.appendChild(groupEl);
    });

    updateBudgetSummary();
    renderPartnerGuide();
  }

  function renderPartnerGuide() {
    if (!partnerGuideListEl || !window.WH_PARTNERS) return;
    const P = window.WH_PARTNERS;
    const c = getCountryObj(state.country);
    partnerGuideTitleEl.textContent = c.name + " 준비 필수 서비스 비교 가이드";
    partnerDisclosureEl.textContent = P.hasAnyAffiliate()
      ? P.disclosureAffiliate
      : P.disclosureOfficial;

    partnerGuideListEl.textContent = "";
    P.categories.forEach((cat) => {
      const matched = P.items.filter(
        (it) =>
          it.category === cat.id &&
          (it.countries.includes(state.country) ||
            (state.country === "common" && it.countries.includes("common")))
      );
      if (matched.length === 0) return;

      const catWrap = document.createElement("div");
      const catTitle = document.createElement("div");
      catTitle.className = "partner-cat-title";
      catTitle.textContent = cat.icon + " " + cat.label;
      catWrap.appendChild(catTitle);

      const list = document.createElement("div");
      list.className = "partner-cat-list";
      matched.forEach((it) => {
        const resolved = P.resolveLink(it);
        const card = document.createElement("div");
        card.className = "partner-item";

        const top = document.createElement("div");
        top.className = "partner-item-top";
        const name = document.createElement("span");
        name.className = "partner-name";
        name.textContent = it.name;

        const link = document.createElement("a");
        link.className = "partner-link";
        link.href = resolved.href;
        link.target = "_blank";
        link.rel = resolved.isAffiliate
          ? "noopener noreferrer sponsored"
          : "noopener noreferrer";
        link.textContent = resolved.isAffiliate ? "제휴 보기 ↗" : "공식 사이트 ↗";
        link.addEventListener("click", () => {
          if (typeof window.WH_TRACK === "function") {
            window.WH_TRACK("partner_click", {
              id: it.id,
              category: it.category,
              country: state.country,
              affiliate: resolved.isAffiliate,
            });
          }
        });

        top.appendChild(name);
        top.appendChild(link);

        const summary = document.createElement("div");
        summary.className = "partner-summary";
        summary.textContent = it.summary;

        const check = document.createElement("div");
        check.className = "partner-check";
        check.textContent = "확인 포인트: " + it.checkPoint;

        card.appendChild(top);
        card.appendChild(summary);
        card.appendChild(check);
        list.appendChild(card);
      });

      catWrap.appendChild(list);
      partnerGuideListEl.appendChild(catWrap);
    });
  }

  // 1-Minute Quiz Modal
  function openQuizModal() {
    if (!window.WH_QUIZ) return;
    quizStep = 0;
    quizAnswers = {};
    quizModalEl.hidden = false;
    renderQuizView();
  }

  function closeQuizModal() {
    quizModalEl.hidden = true;
  }

  function renderQuizView() {
    const Q = window.WH_QUIZ;
    const total = Q.questions.length;
    quizBodyEl.textContent = "";

    if (quizStep < total) {
      const q = Q.questions[quizStep];
      quizProgressFillEl.style.width = Math.round(((quizStep + 1) / total) * 100) + "%";
      quizStepLabelEl.textContent = "질문 " + (quizStep + 1) + " / " + total;

      const h3 = document.createElement("h3");
      h3.className = "quiz-question";
      h3.textContent = q.title;
      quizBodyEl.appendChild(h3);

      const opts = document.createElement("div");
      opts.className = "quiz-options";
      q.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className =
          "quiz-option-btn" + (quizAnswers[q.id] === opt.value ? " selected" : "");
        const lSpan = document.createElement("span");
        lSpan.className = "quiz-opt-label";
        lSpan.textContent = opt.label;
        const dSpan = document.createElement("span");
        dSpan.className = "quiz-opt-desc";
        dSpan.textContent = opt.desc;
        btn.appendChild(lSpan);
        btn.appendChild(dSpan);
        btn.addEventListener("click", () => {
          quizAnswers[q.id] = opt.value;
          quizStep++;
          renderQuizView();
        });
        opts.appendChild(btn);
      });
      quizBodyEl.appendChild(opts);

      const nav = document.createElement("div");
      nav.className = "quiz-nav-row";
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "btn btn-ghost btn-sm";
      prevBtn.textContent = "← 이전";
      prevBtn.disabled = quizStep === 0;
      prevBtn.style.visibility = quizStep === 0 ? "hidden" : "visible";
      prevBtn.addEventListener("click", () => {
        quizStep = Math.max(0, quizStep - 1);
        renderQuizView();
      });
      nav.appendChild(prevBtn);
      quizBodyEl.appendChild(nav);
      return;
    }

    // Results screen
    quizProgressFillEl.style.width = "100%";
    quizStepLabelEl.textContent = "분석 완료! 36개 도시 중 잘 맞는 Top 3입니다.";
    const top3 = Q.scoreRegions(quizAnswers, DATA);

    if (typeof window.WH_TRACK === "function" && top3[0]) {
      window.WH_TRACK("quiz_complete", {
        topCountry: top3[0].country.id,
        topRegion: top3[0].region.id,
      });
    }

    const wrap = document.createElement("div");
    wrap.className = "quiz-results";
    top3.forEach((res, idx) => {
      const card = document.createElement("div");
      card.className = "quiz-result-card" + (idx === 0 ? " top1" : "");

      const head = document.createElement("div");
      head.className = "quiz-result-head";
      const title = document.createElement("div");
      title.className = "quiz-result-title";
      title.textContent =
        (idx === 0 ? "🥇 " : idx === 1 ? "🥈 " : "🥉 ") +
        res.country.flag +
        " " +
        res.country.name +
        " · " +
        res.region.name;

      const applyBtn = document.createElement("button");
      applyBtn.type = "button";
      applyBtn.className = "btn " + (idx === 0 ? "btn-primary" : "btn-secondary") + " btn-sm";
      applyBtn.textContent = "이 도시로 시작";
      applyBtn.addEventListener("click", () => {
        state.country = res.country.id;
        state.region = res.region.id;
        state.customCity = "";
        saveState();
        closeQuizModal();
        renderAll();
        setActiveTab("checklist");
        showToast(res.country.name + " · " + res.region.shortName + " 맞춤 체크리스트를 적용했습니다!");
        if (typeof window.WH_TRACK === "function") {
          window.WH_TRACK("quiz_apply", { country: res.country.id, region: res.region.id });
        }
      });

      head.appendChild(title);
      head.appendChild(applyBtn);

      const meta = document.createElement("div");
      meta.className = "quiz-result-meta";
      meta.textContent =
        "참고 주거비 " +
        (res.region.rentRange || res.region.livingCost) +
        "  ·  예상 총 초기자금 약 " +
        formatManwon(res.estimatedTotal);

      const tags = document.createElement("div");
      tags.className = "quiz-tags";
      res.matchTags.forEach((tag) => {
        const sp = document.createElement("span");
        sp.className = "badge " + (idx === 0 ? "badge-country" : "badge-region");
        sp.textContent = tag;
        tags.appendChild(sp);
      });

      card.appendChild(head);
      card.appendChild(meta);
      card.appendChild(tags);
      wrap.appendChild(card);
    });
    quizBodyEl.appendChild(wrap);

    const footer = document.createElement("div");
    footer.className = "quiz-nav-row";
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "btn btn-ghost btn-sm";
    retryBtn.textContent = "↺ 다시 테스트";
    retryBtn.addEventListener("click", () => {
      quizStep = 0;
      quizAnswers = {};
      renderQuizView();
    });

    const shareResBtn = document.createElement("button");
    shareResBtn.type = "button";
    shareResBtn.className = "btn btn-secondary btn-sm";
    shareResBtn.textContent = "🔗 1위 추천 링크 복사";
    shareResBtn.addEventListener("click", () => {
      if (!top3[0]) return;
      const url = window.WH_EXPORT.buildShareUrl(top3[0].country.id, top3[0].region.id, {
        ref: "quiz",
      });
      copyText(url, "추천 도시 링크를 복사했습니다!");
    });

    footer.appendChild(retryBtn);
    footer.appendChild(shareResBtn);
    quizBodyEl.appendChild(footer);
  }

  // Boarding Pass Modal
  function getBoardingPassOpts() {
    const c = getCountryObj(state.country);
    const items = getActiveItems();
    const total = items.length;
    const done = items.filter((it) => Boolean(state.checked[it.id])).length;
    const reqItems = items.filter((it) => it.required);
    const reqDone = reqItems.filter((it) => Boolean(state.checked[it.id])).length;
    const bItems = getAllBudgetItems();
    const bTotal = bItems.reduce((s, it) => s + it.amount, 0);
    const bPaid = bItems.reduce((s, it) => s + (state.budget.paid[it.id] ? it.amount : 0), 0);
    return {
      ratio: bpRatio,
      country: c,
      regionId: state.region,
      regionLabel: getRegionLabel(),
      departureDate: state.departureDate,
      ddayText: ddayBadgeEl.textContent,
      nickname: bpNicknameInputEl.value,
      percent: total > 0 ? Math.round((done / total) * 100) : 0,
      done,
      total,
      reqDone,
      reqTotal: reqItems.length,
      showBudget: bpShowBudgetEl.checked,
      budgetPercent: bTotal > 0 ? Math.min(100, Math.round((bPaid / bTotal) * 100)) : 0,
    };
  }

  function renderBoardingPassPreview() {
    if (!window.WH_EXPORT || !boardingPassCanvasEl) return;
    window.WH_EXPORT.drawBoardingPass(boardingPassCanvasEl, getBoardingPassOpts());
  }

  function openBoardingPassModal() {
    boardingPassModalEl.hidden = false;
    renderBoardingPassPreview();
  }

  function closeBoardingPassModal() {
    boardingPassModalEl.hidden = true;
  }

  function openQrSyncModal() {
    if (!window.WH_EXPORT || !window.WH_EXPORT.encodeSyncPayload) return;
    const payload = window.WH_EXPORT.encodeSyncPayload(state, DATA);
    lastSyncUrl = payload.url;

    const c = getCountryObj(state.country);
    const regionLabel = getRegionLabel();
    const doneCount = getActiveItems().filter((it) => Boolean(state.checked[it.id])).length;
    qrSyncSummaryEl.textContent =
      c.flag +
      " " +
      c.name +
      (regionLabel ? " · " + regionLabel : "") +
      "  |  완료 " +
      doneCount +
      "개" +
      (state.departureDate ? "  |  출국 " + state.departureDate : "");

    if (!payload.includesCustom) {
      qrCustomNoteEl.hidden = false;
      qrCustomNoteEl.textContent =
        "추가 항목이 많아 QR 안정성을 위해 기본 체크·예산 상태만 포함했습니다. 전체 백업은 JSON 내보내기를 이용하세요.";
    } else {
      qrCustomNoteEl.hidden = true;
    }

    qrCanvasWrapEl.textContent = "";
    if (typeof window.qrcode === "function") {
      try {
        const qr = window.qrcode(0, "M");
        qr.addData(payload.url);
        qr.make();
        const img = document.createElement("img");
        img.alt = "모바일 이어하기 QR 코드";
        img.src = qr.createDataURL(6, 2);
        qrCanvasWrapEl.appendChild(img);
      } catch {
        qrCanvasWrapEl.textContent = "QR 생성에 실패했습니다. 아래 링크 복사를 이용하세요.";
      }
    } else {
      qrCanvasWrapEl.textContent = "오프라인 상태입니다. 아래 동기화 링크를 복사해 전달하세요.";
    }

    qrSyncModalEl.hidden = false;
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("qr_sync_open", { country: state.country, len: payload.encoded.length });
    }
  }

  function closeQrSyncModal() {
    qrSyncModalEl.hidden = true;
  }

  function handleExportIcs() {
    if (!state.departureDate) {
      showToast("먼저 상단에서 출국 예정일을 선택해 주세요.");
      departureDateEl.focus();
      return;
    }
    const res = window.WH_EXPORT.buildIcsContent({
      country: getCountryObj(state.country),
      regionId: state.region,
      regionLabel: getRegionLabel(),
      departureDate: state.departureDate,
      items: getActiveItems(),
      checked: state.checked,
      cleanTitleFn: cleanDisplayTitle,
    });
    if (res.count === 0) {
      showToast("남은 향후 일정이 없습니다. 출국일을 확인해 주세요.");
      return;
    }
    const blob = new Blob([res.icsText], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = res.filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("캘린더 일정 " + res.count + "개를 .ics 파일로 저장했습니다!");
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("ics_export", { country: state.country, count: res.count });
    }
  }

  // Checklist Phases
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

  function selectPhase(phaseId) {
    state.selectedPhase = isValidPhase(phaseId) ? phaseId : "d90";
    if (state.selectedPhase !== "all") {
      state.collapsedPhases[state.selectedPhase] = false;
      customPhaseEl.value = state.selectedPhase;
    }
    saveState();
    renderPhases();
  }

  function createChecklistItemLi(item, countryMap, phase, phaseAll, wasComplete) {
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
      if (checkbox.checked) state.checked[item.id] = true;
      else delete state.checked[item.id];
      saveState();

      const newDone = phaseAll.filter((it) => Boolean(state.checked[it.id])).length;
      const newDoneAll = newDone === phaseAll.length;
      if (!wasComplete && newDoneAll && phaseAll.length > 0 && window.WH_PASSPORT) {
        window.WH_PASSPORT.launchConfetti();
        showToast(phase.icon + " 이 단계를 모두 완료했어요! 🎉");
      }

      renderProgress();
      renderNextUp();
      renderPhases();
    });

    const content = document.createElement("div");
    content.className = "item-content";
    const titleRow = document.createElement("div");
    titleRow.className = "item-title-row";

    if (item.required) {
      const reqBadge = document.createElement("span");
      reqBadge.className = "badge badge-required";
      reqBadge.textContent = "필수";
      titleRow.appendChild(reqBadge);
    }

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
    titleSpan.textContent = cleanDisplayTitle(item);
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
      tipBtn.textContent = isOpen ? "닫기" : "팁";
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
        tipBtn.textContent = nowOpen ? "닫기" : "팁";
        tipBtn.setAttribute("aria-expanded", nowOpen ? "true" : "false");
        updateToggleTipsButton();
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
        renderNextUp();
        renderPhases();
        showToast("추가 항목을 삭제했습니다.");
      });
      actions.appendChild(delBtn);
    }

    itemMain.appendChild(label);
    itemMain.appendChild(actions);
    li.appendChild(itemMain);
    if (tipEl) li.appendChild(tipEl);
    return li;
  }

  function renderPhases() {
    const allActiveItems = getActiveItems();
    const recPhaseId = state.departureDate ? getRecommendedPhaseId() : null;
    const isSearching = searchQuery.trim().length > 0;
    const showAll = isSearching || state.selectedPhase === "all";
    const countryMap = {};
    DATA.countries.forEach((c) => {
      countryMap[c.id] = c;
    });

    if (isSearching) {
      searchScopeBannerEl.hidden = false;
      searchScopeBannerEl.textContent =
        "전체 단계에서 '" + searchQuery.trim() + "' 검색 결과를 표시합니다.";
    } else {
      searchScopeBannerEl.hidden = true;
    }

    expandAllBtn.hidden = !showAll;
    collapseAllBtn.hidden = !showAll;

    phasesContainerEl.textContent = "";
    phaseNavEl.textContent = "";

    const sidebarGroups = [
      { label: "출국 전", ids: ["d90", "d60", "d30", "d7", "packing"] },
      { label: "현지 정착 · 생활", ids: ["arrival", "living-home", "living-life"] },
      { label: "귀국", ids: ["return"] },
    ];
    const phaseById = {};
    DATA.phases.forEach((p) => {
      phaseById[p.id] = p;
    });

    sidebarGroups.forEach((grp) => {
      const grpLabel = document.createElement("div");
      grpLabel.className = "sidebar-group-label";
      grpLabel.textContent = grp.label;
      phaseNavEl.appendChild(grpLabel);

      grp.ids.forEach((pid) => {
        const phase = phaseById[pid];
        if (!phase) return;
        const phaseAll = allActiveItems.filter((item) => item.phaseId === phase.id);
        const doneCount = phaseAll.filter((item) => Boolean(state.checked[item.id])).length;
        const isComplete = phaseAll.length > 0 && doneCount === phaseAll.length;
        const isFocus = recPhaseId === phase.id && !isComplete;
        const isSelected = !isSearching && state.selectedPhase === phase.id;

        const navPill = document.createElement("button");
        navPill.type = "button";
        navPill.className =
          "phase-nav-pill" +
          (isSelected ? " active" : "") +
          (isComplete ? " done" : "") +
          (isFocus && !isSelected ? " focus" : "");

        const navTop = document.createElement("div");
        navTop.className = "phase-nav-top";
        const navLabel = document.createElement("span");
        navLabel.className = "phase-nav-label";
        const shortParts = phase.title.split("·");
        navLabel.textContent = phase.icon + " " + (shortParts[0] || phase.title).trim();
        const navCount = document.createElement("span");
        navCount.className = "phase-nav-count";
        navCount.textContent = doneCount + "/" + phaseAll.length;
        navTop.appendChild(navLabel);
        navTop.appendChild(navCount);

        navPill.appendChild(navTop);
        navPill.addEventListener("click", () => {
          if (searchQuery) {
            searchQuery = "";
            searchInputEl.value = "";
          }
          selectPhase(phase.id);
        });
        phaseNavEl.appendChild(navPill);
      });
    });

    // Subtle "전체 보기" link at the bottom of the sidebar
    const divider = document.createElement("div");
    divider.className = "sidebar-divider";
    phaseNavEl.appendChild(divider);

    const totalAll = allActiveItems.length;
    const doneAllGlobal = allActiveItems.filter((it) => Boolean(state.checked[it.id])).length;
    const allPill = document.createElement("button");
    allPill.type = "button";
    allPill.className =
      "phase-nav-pill" +
      (!isSearching && state.selectedPhase === "all" ? " active" : "") +
      (totalAll > 0 && doneAllGlobal === totalAll ? " done" : "");
    const allTop = document.createElement("div");
    allTop.className = "phase-nav-top";
    const allLabel = document.createElement("span");
    allLabel.className = "phase-nav-label";
    allLabel.textContent = "📑 전체 보기";
    const allCount = document.createElement("span");
    allCount.className = "phase-nav-count";
    allCount.textContent = doneAllGlobal + "/" + totalAll;
    allTop.appendChild(allLabel);
    allTop.appendChild(allCount);
    allPill.appendChild(allTop);
    allPill.addEventListener("click", () => {
      if (searchQuery) {
        searchQuery = "";
        searchInputEl.value = "";
      }
      selectPhase("all");
    });
    phaseNavEl.appendChild(allPill);

    let visibleOnScreenCount = 0;

    DATA.phases.forEach((phase) => {
      const phaseAll = allActiveItems.filter((item) => item.phaseId === phase.id);
      const phaseVisible = phaseAll.filter(matchesFilters);
      const doneCount = phaseAll.filter((item) => Boolean(state.checked[item.id])).length;
      const isComplete = phaseAll.length > 0 && doneCount === phaseAll.length;
      const phasePct = phaseAll.length > 0 ? Math.round((doneCount / phaseAll.length) * 100) : 0;
      const isFocus = recPhaseId === phase.id && !isComplete;

      if (phaseVisible.length === 0) return;

      const isHiddenOnScreen = !showAll && phase.id !== state.selectedPhase;
      if (!isHiddenOnScreen) visibleOnScreenCount++;
      const isCollapsed = showAll
        ? Boolean(state.collapsedPhases[phase.id]) && !isSearching
        : false;

      const card = document.createElement("article");
      card.id = "phase-" + phase.id;
      card.className =
        "phase-card" +
        (isCollapsed ? " collapsed" : "") +
        (isFocus ? " focus-phase" : "") +
        (isHiddenOnScreen ? " phase-hidden" : "");

      // Card Header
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
      const titleLine = document.createElement("div");
      titleLine.className = "phase-title-line";
      const h2 = document.createElement("h2");
      h2.className = "phase-title";
      h2.textContent = phase.title;
      titleLine.appendChild(h2);
      if (isFocus) {
        const focusBadge = document.createElement("span");
        focusBadge.className = "badge badge-country";
        focusBadge.textContent = "지금 집중";
        titleLine.appendChild(focusBadge);
      }

      const desc = document.createElement("p");
      desc.className = "phase-desc";
      desc.textContent = phase.description;
      textWrap.appendChild(titleLine);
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
        header.setAttribute(
          "aria-expanded",
          card.classList.contains("collapsed") ? "false" : "true"
        );
      });

      const miniBar = document.createElement("div");
      miniBar.className = "phase-mini-bar";
      const miniFill = document.createElement("div");
      miniFill.className = "phase-mini-fill" + (isComplete ? " complete" : "");
      miniFill.style.width = phasePct + "%";
      miniBar.appendChild(miniFill);

      const list = document.createElement("ul");
      list.className = "phase-list";

      const useProgressive = !isSearching && filterStatus !== "done";
      if (!useProgressive) {
        phaseVisible.forEach((item) => {
          list.appendChild(createChecklistItemLi(item, countryMap, phase, phaseAll, isComplete));
        });
        card.appendChild(header);
        card.appendChild(miniBar);
        card.appendChild(list);
      } else {
        const coreItems = phaseVisible.filter(
          (it) => !state.checked[it.id] && (it.required || it.isCustom)
        );
        const optionalItems = phaseVisible.filter(
          (it) => !state.checked[it.id] && !it.required && !it.isCustom
        );
        const doneItems =
          filterStatus === "all" ? phaseVisible.filter((it) => Boolean(state.checked[it.id])) : [];

        if (coreItems.length > 0) {
          coreItems.forEach((item) => {
            list.appendChild(createChecklistItemLi(item, countryMap, phase, phaseAll, isComplete));
          });
        } else {
          const coreDoneNote = document.createElement("li");
          coreDoneNote.className = "phase-core-done";
          coreDoneNote.textContent = "✨ 이 단계의 필수 항목을 모두 끝냈어요!";
          list.appendChild(coreDoneNote);
        }

        card.appendChild(header);
        card.appendChild(miniBar);
        card.appendChild(list);

        if (optionalItems.length > 0) {
          const optOpen = openOptionalPhases.has(phase.id);
          const optDrawer = document.createElement("div");
          optDrawer.className = "phase-subdrawer";
          const optBtn = document.createElement("button");
          optBtn.type = "button";
          optBtn.className = "phase-subdrawer-btn";
          optBtn.setAttribute("aria-expanded", optOpen ? "true" : "false");
          optBtn.textContent = optOpen
            ? "💡 선택 · 참고 항목 " + optionalItems.length + "개 접기 ▴"
            : "💡 선택 · 참고 항목 " + optionalItems.length + "개 더보기 ▾";
          const optList = document.createElement("ul");
          optList.className = "phase-list";
          optList.hidden = !optOpen;
          optionalItems.forEach((item) => {
            optList.appendChild(createChecklistItemLi(item, countryMap, phase, phaseAll, isComplete));
          });
          optBtn.addEventListener("click", () => {
            if (openOptionalPhases.has(phase.id)) openOptionalPhases.delete(phase.id);
            else openOptionalPhases.add(phase.id);
            renderPhases();
          });
          optDrawer.appendChild(optBtn);
          optDrawer.appendChild(optList);
          card.appendChild(optDrawer);
        }

        if (doneItems.length > 0) {
          const doneOpen = openDonePhases.has(phase.id);
          const doneDrawer = document.createElement("div");
          doneDrawer.className = "phase-subdrawer done-drawer";
          const doneBtn = document.createElement("button");
          doneBtn.type = "button";
          doneBtn.className = "phase-subdrawer-btn";
          doneBtn.setAttribute("aria-expanded", doneOpen ? "true" : "false");
          doneBtn.textContent = doneOpen
            ? "✓ 완료한 항목 " + doneItems.length + "개 접기 ▴"
            : "✓ 완료한 항목 " + doneItems.length + "개 보기 ▾";
          const doneList = document.createElement("ul");
          doneList.className = "phase-list";
          doneList.hidden = !doneOpen;
          doneItems.forEach((item) => {
            doneList.appendChild(createChecklistItemLi(item, countryMap, phase, phaseAll, isComplete));
          });
          doneBtn.addEventListener("click", () => {
            if (openDonePhases.has(phase.id)) openDonePhases.delete(phase.id);
            else openDonePhases.add(phase.id);
            renderPhases();
          });
          doneDrawer.appendChild(doneBtn);
          doneDrawer.appendChild(doneList);
          card.appendChild(doneDrawer);
        }
      }

      phasesContainerEl.appendChild(card);
    });

    emptyStateEl.hidden = visibleOnScreenCount > 0;

    if (!showAll) {
      const idx = DATA.phases.findIndex((p) => p.id === state.selectedPhase);
      phasePagerEl.hidden = idx < 0;
      if (idx >= 0) {
        const prev = idx > 0 ? DATA.phases[idx - 1] : null;
        const next = idx < DATA.phases.length - 1 ? DATA.phases[idx + 1] : null;
        prevPhaseBtn.hidden = !prev;
        if (prev) {
          prevPhaseBtn.textContent = "← " + prev.icon + " " + prev.title.split("·")[0].trim();
          prevPhaseBtn.onclick = () => selectPhase(prev.id);
        }
        nextPhaseBtn.hidden = !next;
        if (next) {
          nextPhaseBtn.textContent = next.icon + " " + next.title.split("·")[0].trim() + " →";
          nextPhaseBtn.onclick = () => selectPhase(next.id);
        }
      }
    } else {
      phasePagerEl.hidden = true;
    }

    updateToggleTipsButton();
  }

  function updateToggleTipsButton() {
    const tipIds = getActiveItems().filter((it) => it.tip && it.tip.trim()).map((it) => it.id);
    const allOpen = tipIds.length > 0 && tipIds.every((id) => openTips.has(id));
    toggleAllTipsBtn.textContent = allOpen ? "팁 모두 접기" : "팁 모두 펼치기";
  }

  // 9-Country Comparison Modal
  function openCompareModal() {
    compareTableWrapEl.textContent = "";
    const table = document.createElement("table");
    table.className = "compare-table";

    const thead = document.createElement("thead");
    const hRow = document.createElement("tr");
    ["국가 · 비자", "예상 총 자금*", "잔고증명 참고*", "대표 도시", "전압 · 긴급전화"].forEach(
      (label) => {
        const th = document.createElement("th");
        th.textContent = label;
        hRow.appendChild(th);
      }
    );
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

        const defaultTotal =
          c.budget && c.budget.defaults
            ? Object.values(c.budget.defaults).reduce((s, n) => s + n, 0)
            : 0;
        const tdTotal = document.createElement("td");
        tdTotal.textContent = "약 " + formatManwon(defaultTotal);

        const tdProof = document.createElement("td");
        tdProof.textContent =
          c.budget && c.budget.proofOfFunds
            ? c.budget.proofOfFunds.replace(/\s*\([^)]*확인[^)]*\)/g, "")
            : "-";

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
    compareModalEl.hidden = true;
  }

  // Export & Share
  function generateMarkdown() {
    const c = getCountryObj(state.country);
    const regionLabel = getRegionLabel();
    const headerLabel = regionLabel ? c.name + " · " + regionLabel : c.name;
    const items = getActiveItems();
    const lines = [];
    lines.push("# 워킹홀리데이 체크리스트 (" + headerLabel + ")");
    if (state.departureDate) lines.push("- 출국 예정일: " + state.departureDate);
    const doneCount = items.filter((it) => Boolean(state.checked[it.id])).length;
    lines.push("- 진행률: " + doneCount + " / " + items.length);
    lines.push("");

    DATA.phases.forEach((phase) => {
      const phaseItems = items.filter((it) => it.phaseId === phase.id);
      if (phaseItems.length === 0) return;
      lines.push("## " + phase.title);
      phaseItems.forEach((it) => {
        const mark = state.checked[it.id] ? "x" : " ";
        const req = it.required ? "**[필수]** " : "";
        lines.push("- [" + mark + "] " + req + cleanDisplayTitle(it));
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

    if (window.WH_EXPORT) {
      lines.push("");
      lines.push(
        "---",
        "출처: [워킹홀리데이 체크리스트](" +
          window.WH_EXPORT.buildShareUrl(c.id, state.region, { ref: "md" }) +
          ")"
      );
    }

    return lines.join("\n").trim();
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
      showToast("클립보드에 복사했습니다!");
    } catch {
      showToast("복사에 실패했습니다. 브라우저 권한을 확인하세요.");
    }
    document.body.removeChild(ta);
  }

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => showToast(okMsg))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function shareCurrentLink() {
    const params = new URLSearchParams();
    if (state.country && state.country !== "common") {
      params.set("country", state.country);
      if (state.region && state.region !== "all" && state.region !== "custom") {
        params.set("region", state.region);
      }
    }
    if (state.activeTab && state.activeTab !== "checklist") {
      params.set("tab", state.activeTab);
    }
    if (state.activeTab === "checklist" && state.selectedPhase && state.selectedPhase !== "d90") {
      params.set("phase", state.selectedPhase);
    }
    const qs = params.toString();
    const url = window.location.origin + window.location.pathname + (qs ? "?" + qs : "");
    const c = getCountryObj(state.country);
    const regionLabel = getRegionLabel();
    const shareTitle =
      state.country === "common"
        ? "워킹홀리데이 체크리스트"
        : (regionLabel ? c.name + " " + regionLabel : c.name) + " 워킹홀리데이 체크리스트";
    const shareText = "9개국 36개 도시 맞춤 워홀 체크리스트·지도·예산 플래너를 확인해보세요.";

    if (typeof navigator.share === "function") {
      navigator
        .share({ title: shareTitle, text: shareText, url })
        .then(() => {
          if (typeof window.WH_TRACK === "function") {
            window.WH_TRACK("share_native", { country: state.country });
          }
        })
        .catch((err) => {
          if (err && err.name === "AbortError") return;
          copyText(url, "현재 국가·도시 선택 링크를 복사했습니다!");
        });
      return;
    }

    copyText(url, "현재 국가·도시 선택 링크를 복사했습니다!");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wh-checklist-backup-" + new Date().toISOString().slice(0, 10) + ".json";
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
          activeTab: VALID_TABS.includes(parsed.activeTab) ? parsed.activeTab : state.activeTab,
          selectedPhase: isValidPhase(parsed.selectedPhase) ? parsed.selectedPhase : state.selectedPhase,
          checked: parsed.checked && typeof parsed.checked === "object" ? parsed.checked : {},
          customItems: Array.isArray(parsed.customItems)
            ? parsed.customItems
                .filter(
                  (it) =>
                    it &&
                    typeof it.title === "string" &&
                    DATA.phases.some((p) => p.id === it.phaseId)
                )
                .map((it) => ({
                  id:
                    typeof it.id === "string" && it.id
                      ? it.id
                      : "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
                  phaseId: it.phaseId,
                  title: it.title.slice(0, 100),
                  tip: typeof it.tip === "string" ? it.tip.slice(0, 240) : "",
                  required: Boolean(it.required),
                }))
            : [],
          collapsedPhases:
            parsed.collapsedPhases && typeof parsed.collapsedPhases === "object"
              ? parsed.collapsedPhases
              : {},
          theme: parsed.theme === "dark" ? "dark" : state.theme,
          welcomeDismissed:
            typeof parsed.welcomeDismissed === "boolean"
              ? parsed.welcomeDismissed
              : state.welcomeDismissed,
          largeFont:
            typeof parsed.largeFont === "boolean" ? parsed.largeFont : state.largeFont,
          passport: normalizePassportState(parsed.passport),
          budget: normalizeBudgetState(parsed.budget),
        };
        saveState();
        renderAll();
        showToast("백업 데이터를 불러왔습니다!");
      } catch {
        showToast("올바른 JSON 백업 파일이 아닙니다.");
      }
    };
    reader.readAsText(file, "utf-8");
  }

  function closeManageMenu() {
    manageMenuEl.hidden = true;
    manageMenuBtn.setAttribute("aria-expanded", "false");
  }

  // Working Holiday Passport & 4x4 Life Bingo
  function renderPassportSection(mascotMood) {
    if (!window.WH_PASSPORT || !bingoGridEl) return;
    const WP = window.WH_PASSPORT;
    const tiles = WP.getBingoTiles(state.country);
    const stamps = state.passport.stamps || {};
    const evalRes = WP.evaluateBingo(tiles, stamps);
    const diffDays = getDepartureDiffDays();
    const levelInfo = WP.getLevelInfo(evalRes.stampedCount, state.passport.missionsDone, diffDays);

    if (tabPassportBadgeEl) {
      tabPassportBadgeEl.textContent = evalRes.stampedCount + "/16";
    }

    if (passportMascotWrapEl) {
      passportMascotWrapEl.textContent = "";
      passportMascotWrapEl.appendChild(
        WP.buildMascotSvg(state.country, mascotMood || (evalRes.completedLines > 0 ? "happy" : "normal"))
      );
    }
    if (passportRankBadgeEl) passportRankBadgeEl.textContent = levelInfo.badge;
    if (passportStayBadgeEl) {
      passportStayBadgeEl.hidden = !levelInfo.stayBadge;
      passportStayBadgeEl.textContent = levelInfo.stayBadge;
    }
    if (passportGreetingEl) passportGreetingEl.textContent = levelInfo.title;
    if (passportStayTextEl) passportStayTextEl.textContent = levelInfo.stayText;
    if (passportXpFillEl) passportXpFillEl.style.width = levelInfo.xpPercent + "%";
    if (passportXpLabelEl) passportXpLabelEl.textContent = levelInfo.xpLabel;
    if (missionDoneBadgeEl) {
      missionDoneBadgeEl.textContent = "완료 " + state.passport.missionsDone + "회";
    }

    // Current daily mission
    const pool = WP.getMissions(state.country);
    let currentMission = pool.find((m) => m.id === state.passport.currentMissionId);
    if (!currentMission) {
      currentMission = pool[0];
      state.passport.currentMissionId = currentMission ? currentMission.id : "";
    }
    if (currentMission) {
      if (missionTagEl) missionTagEl.textContent = currentMission.tag;
      if (missionTextEl) missionTextEl.textContent = currentMission.text;
    }

    if (bingoStatsEl) {
      bingoStatsEl.textContent =
        "스탬프 " + evalRes.stampedCount + "/16 · " + evalRes.completedLines + "줄 완성";
    }

    const winSet = new Set(evalRes.winningIndices || []);
    bingoGridEl.textContent = "";
    tiles.forEach((tile, idx) => {
      const isStamped = Boolean(stamps[tile.id]);
      const isLine = winSet.has(idx);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bingo-tile" + (isStamped ? " stamped" : "") + (isLine ? " bingo-line" : "");
      btn.setAttribute("aria-pressed", isStamped ? "true" : "false");

      const iconSpan = document.createElement("span");
      iconSpan.className = "bingo-icon";
      iconSpan.setAttribute("aria-hidden", "true");
      iconSpan.textContent = tile.icon;

      const labelSpan = document.createElement("span");
      labelSpan.className = "bingo-label";
      labelSpan.textContent = tile.label;

      btn.appendChild(iconSpan);
      btn.appendChild(labelSpan);

      if (isStamped) {
        const stampMark = document.createElement("span");
        stampMark.className = "bingo-stamp-mark";
        stampMark.setAttribute("aria-hidden", "true");
        stampMark.textContent = "STAMPED";
        btn.appendChild(stampMark);
      }

      btn.addEventListener("click", () => {
        const beforeLines = evalRes.completedLines;
        if (state.passport.stamps[tile.id]) {
          delete state.passport.stamps[tile.id];
        } else {
          state.passport.stamps[tile.id] = true;
        }
        saveState();
        const afterRes = WP.evaluateBingo(tiles, state.passport.stamps);
        const gainedLine = afterRes.completedLines > beforeLines;
        renderPassportSection(gainedLine || state.passport.stamps[tile.id] ? "happy" : "normal");

        if (gainedLine) {
          WP.launchConfetti();
          showToast("🎉 빙고 " + afterRes.completedLines + "줄 완성! 정말 멋져요!");
        } else if (state.passport.stamps[tile.id]) {
          showToast("스탬프 꾹! (" + afterRes.stampedCount + "/16)");
        }
        if (typeof window.WH_TRACK === "function") {
          window.WH_TRACK("bingo_stamp", {
            country: state.country,
            stamped: afterRes.stampedCount,
            lines: afterRes.completedLines,
          });
        }
      });

      bingoGridEl.appendChild(btn);
    });
  }

  function handleDownloadBingoCard() {
    if (!window.WH_PASSPORT) return;
    const WP = window.WH_PASSPORT;
    const tiles = WP.getBingoTiles(state.country);
    const evalRes = WP.evaluateBingo(tiles, state.passport.stamps);
    const levelInfo = WP.getLevelInfo(evalRes.stampedCount, state.passport.missionsDone, getDepartureDiffDays());
    WP.downloadBingoCard({
      country: getCountryObj(state.country),
      regionLabel: getRegionLabel(),
      tiles,
      stamps: state.passport.stamps,
      evalResult: evalRes,
      levelInfo,
    });
    showToast("빙고 카드 PNG 이미지를 저장했습니다!");
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("bingo_download", {
        country: state.country,
        stamped: evalRes.stampedCount,
        lines: evalRes.completedLines,
      });
    }
  }

  function renderAll() {
    applyTheme();
    applyFontSize();
    renderWelcomeHero();
    renderQuickSelectors();
    renderDday();
    renderCountryPills();
    renderCountryInfo();
    renderRegionSection();
    renderBudgetSection();
    renderPassportSection();
    renderProgress();
    renderNextUp();
    renderPhases();
    setActiveTab(state.activeTab, true);
  }

  // Event Listeners
  if (nextUpToggleBtn) {
    nextUpToggleBtn.addEventListener("click", () => {
      nextUpExpanded = !nextUpExpanded;
      renderNextUp();
    });
  }
  quickCountrySelectEl.addEventListener("change", () => selectCountry(quickCountrySelectEl.value));
  quickRegionSelectEl.addEventListener("change", () => selectRegion(quickRegionSelectEl.value));
  jumpBudgetBtn.addEventListener("click", () => setActiveTab("budget"));

  mainTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => setActiveTab(btn.dataset.tab));
  });

  mobileNavTabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setActiveTab(btn.dataset.mobileTab);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
  if (mobileShareBtn) mobileShareBtn.addEventListener("click", shareCurrentLink);
  if (heroQuizBtn) heroQuizBtn.addEventListener("click", openQuizModal);
  if (heroAlreadyHereBtn) {
    heroAlreadyHereBtn.addEventListener("click", () => {
      state.welcomeDismissed = true;
      saveState();
      if (welcomeHeroEl) welcomeHeroEl.hidden = true;
      setActiveTab("passport");
      window.scrollTo({ top: 0, behavior: "smooth" });
      showToast("워홀 여권과 4×4 라이프 빙고에 오신 걸 환영해요! 🛂");
    });
  }
  if (quickPassportBtn) {
    quickPassportBtn.addEventListener("click", () => {
      setActiveTab("passport");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  if (passportSetDateBtn) {
    passportSetDateBtn.addEventListener("click", () => {
      departureDateEl.scrollIntoView({ behavior: "smooth", block: "center" });
      window.setTimeout(() => departureDateEl.focus(), 250);
      showToast("출국/입국 날짜를 선택하면 현지 D+N 일차가 자동으로 계산돼요!");
    });
  }
  if (passportShareCardBtn) passportShareCardBtn.addEventListener("click", handleDownloadBingoCard);
  if (downloadBingoBtn) downloadBingoBtn.addEventListener("click", handleDownloadBingoCard);
  if (rollMissionBtn) {
    rollMissionBtn.addEventListener("click", () => {
      if (!window.WH_PASSPORT) return;
      const next = window.WH_PASSPORT.pickMission(state.country, state.passport.currentMissionId);
      state.passport.currentMissionId = next.id;
      saveState();
      renderPassportSection();
    });
  }
  if (completeMissionBtn) {
    completeMissionBtn.addEventListener("click", () => {
      if (!window.WH_PASSPORT) return;
      state.passport.missionsDone = (state.passport.missionsDone || 0) + 1;
      const next = window.WH_PASSPORT.pickMission(state.country, state.passport.currentMissionId);
      state.passport.currentMissionId = next.id;
      saveState();
      renderPassportSection("happy");
      window.WH_PASSPORT.launchConfetti();
      showToast("오늘의 미션 클리어! 정말 잘했어요 🎉");
      if (typeof window.WH_TRACK === "function") {
        window.WH_TRACK("mission_complete", {
          country: state.country,
          totalDone: state.passport.missionsDone,
        });
      }
    });
  }
  if (resetBingoBtn) {
    resetBingoBtn.addEventListener("click", () => {
      if (!window.WH_PASSPORT) return;
      if (!window.confirm("현재 국가의 빙고 스탬프를 초기화할까요?")) return;
      const tiles = window.WH_PASSPORT.getBingoTiles(state.country);
      tiles.forEach((t) => delete state.passport.stamps[t.id]);
      saveState();
      renderPassportSection();
      showToast("빙고 스탬프를 깨끗이 비웠어요!");
    });
  }
  if (dismissWelcomeBtn) {
    dismissWelcomeBtn.addEventListener("click", () => {
      state.welcomeDismissed = true;
      saveState();
      if (welcomeHeroEl) welcomeHeroEl.hidden = true;
      showToast("공통 체크리스트로 시작합니다.");
    });
  }
  if (fontSizeToggleBtn) {
    fontSizeToggleBtn.addEventListener("click", () => {
      state.largeFont = !state.largeFont;
      saveState();
      applyFontSize();
      closeManageMenu();
      showToast(state.largeFont ? "큰 글씨 모드를 켰습니다." : "기본 글씨 크기로 돌아왔습니다.");
    });
  }
  if (installAppBtn) {
    installAppBtn.addEventListener("click", () => {
      closeManageMenu();
      triggerPwaInstall();
    });
  }
  if (pwaInstallNowBtn) {
    pwaInstallNowBtn.addEventListener("click", triggerPwaInstall);
  }
  if (pwaDismissBtn) {
    pwaDismissBtn.addEventListener("click", () => {
      if (pwaBannerEl) pwaBannerEl.hidden = true;
      try {
        localStorage.setItem(PWA_DISMISS_KEY, "1");
      } catch {
        // ignore storage error
      }
    });
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installAppBtn) installAppBtn.hidden = false;
    maybeShowPwaBanner();
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    if (installAppBtn) installAppBtn.hidden = true;
    if (pwaBannerEl) pwaBannerEl.hidden = true;
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("pwa_install", { outcome: "installed" });
    }
  });

  departureDateEl.addEventListener("change", () => {
    state.departureDate = departureDateEl.value;
    saveState();
    renderDday();
    renderPassportSection();
    renderNextUp();
    renderPhases();
  });

  compareCountriesBtn.addEventListener("click", openCompareModal);
  exploreCompareBtn.addEventListener("click", openCompareModal);
  quizOpenBtn.addEventListener("click", openQuizModal);
  exploreQuizBtn.addEventListener("click", openQuizModal);
  closeQuizModalBtn.addEventListener("click", closeQuizModal);
  quizModalEl.addEventListener("click", (e) => {
    if (e.target === quizModalEl) closeQuizModal();
  });

  boardingPassBtn.addEventListener("click", () => {
    closeManageMenu();
    openBoardingPassModal();
  });
  closeBoardingModalBtn.addEventListener("click", closeBoardingPassModal);
  boardingPassModalEl.addEventListener("click", (e) => {
    if (e.target === boardingPassModalEl) closeBoardingPassModal();
  });
  bpRatioSquareBtn.addEventListener("click", () => {
    bpRatio = "1:1";
    bpRatioSquareBtn.classList.add("active");
    bpRatioStoryBtn.classList.remove("active");
    renderBoardingPassPreview();
  });
  bpRatioStoryBtn.addEventListener("click", () => {
    bpRatio = "9:16";
    bpRatioStoryBtn.classList.add("active");
    bpRatioSquareBtn.classList.remove("active");
    renderBoardingPassPreview();
  });
  bpNicknameInputEl.addEventListener("input", renderBoardingPassPreview);
  bpShowBudgetEl.addEventListener("change", renderBoardingPassPreview);
  downloadBoardingPassBtn.addEventListener("click", () => {
    const ratioTag = bpRatio === "9:16" ? "story" : "square";
    const link = document.createElement("a");
    link.download = "wh-boarding-pass-" + state.country + "-" + ratioTag + ".png";
    link.href = boardingPassCanvasEl.toDataURL("image/png");
    link.click();
    showToast("보딩패스 PNG 이미지를 저장했습니다!");
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("boarding_pass_download", { country: state.country, ratio: bpRatio });
    }
  });

  exportIcsBtn.addEventListener("click", () => {
    closeManageMenu();
    handleExportIcs();
  });
  quickIcsBtn.addEventListener("click", handleExportIcs);

  copyCommunityBtn.addEventListener("click", () => {
    closeManageMenu();
    const text = window.WH_EXPORT.buildCommunityText({
      country: getCountryObj(state.country),
      regionId: state.region,
      regionLabel: getRegionLabel(),
      departureDate: state.departureDate,
      ddayText: ddayBadgeEl.textContent,
      phases: DATA.phases,
      items: getActiveItems(),
      checked: state.checked,
      budgetItems: getAllBudgetItems(),
      budgetPaid: state.budget.paid,
      cleanTitleFn: cleanDisplayTitle,
      formatManwonFn: formatManwon,
    });
    copyText(text, "카페·블로그·카톡용 서식을 복사했습니다!");
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("copy_community", { country: state.country });
    }
  });

  closeCompareModalBtn.addEventListener("click", closeCompareModal);
  compareModalEl.addEventListener("click", (e) => {
    if (e.target === compareModalEl) closeCompareModal();
  });

  manageMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const willOpen = manageMenuEl.hidden;
    manageMenuEl.hidden = !willOpen;
    manageMenuBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
  });
  document.addEventListener("click", (e) => {
    if (!manageMenuEl.hidden && !manageMenuEl.contains(e.target) && e.target !== manageMenuBtn) {
      closeManageMenu();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!compareModalEl.hidden) closeCompareModal();
      if (!quizModalEl.hidden) closeQuizModal();
      if (!boardingPassModalEl.hidden) closeBoardingPassModal();
      if (!qrSyncModalEl.hidden) closeQrSyncModal();
      if (!manageMenuEl.hidden) closeManageMenu();
    }
  });

  shareLinkBtn.addEventListener("click", () => {
    closeManageMenu();
    shareCurrentLink();
  });
  qrSyncBtn.addEventListener("click", () => {
    closeManageMenu();
    openQrSyncModal();
  });
  closeQrModalBtn.addEventListener("click", closeQrSyncModal);
  qrSyncModalEl.addEventListener("click", (e) => {
    if (e.target === qrSyncModalEl) closeQrSyncModal();
  });
  copySyncLinkBtn.addEventListener("click", () => {
    if (!lastSyncUrl) return;
    copyText(lastSyncUrl, "모바일 동기화 링크를 복사했습니다!");
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("qr_sync_copy", { country: state.country });
    }
  });
  copyMdBtn.addEventListener("click", () => {
    closeManageMenu();
    copyText(generateMarkdown(), "노션·마크다운 체크리스트를 복사했습니다!");
    if (typeof window.WH_TRACK === "function") {
      window.WH_TRACK("copy_markdown", { country: state.country });
    }
  });
  exportJsonBtn.addEventListener("click", () => {
    closeManageMenu();
    exportJson();
  });
  importJsonInput.addEventListener("change", () => {
    closeManageMenu();
    importJson(importJsonInput.files[0]);
    importJsonInput.value = "";
  });
  printBtn.addEventListener("click", () => {
    closeManageMenu();
    window.print();
  });
  resetBtn.addEventListener("click", () => {
    closeManageMenu();
    if (!window.confirm("체크 상태, 출국일, 예산, 추가한 항목을 모두 초기화할까요?")) return;
    state = {
      ...DEFAULT_STATE,
      checked: {},
      customItems: [],
      collapsedPhases: {},
      theme: state.theme,
      welcomeDismissed: state.welcomeDismissed,
      largeFont: state.largeFont,
      country: state.country,
      region: state.region,
      customCity: state.customCity,
      activeTab: state.activeTab,
      selectedPhase: state.selectedPhase,
      passport: normalizePassportState(null),
      budget: normalizeBudgetState(null),
    };
    openTips.clear();
    prevProgressPercent = 0;
    saveState();
    renderAll();
    showToast("체크리스트를 초기화했습니다.");
  });

  themeToggleBtn.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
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
  toggleAllTipsBtn.addEventListener("click", () => {
    const tipIds = getActiveItems().filter((it) => it.tip && it.tip.trim()).map((it) => it.id);
    const allOpen = tipIds.length > 0 && tipIds.every((id) => openTips.has(id));
    if (allOpen) openTips.clear();
    else tipIds.forEach((id) => openTips.add(id));
    renderPhases();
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

  toggleAddBtn.addEventListener("click", () => {
    addItemPanelEl.hidden = !addItemPanelEl.hidden;
    if (!addItemPanelEl.hidden) customTitleEl.focus();
  });

  customItemForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = customTitleEl.value.trim();
    if (!title) return;
    const phaseId = customPhaseEl.value;
    state.customItems.push({
      id: "custom-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      phaseId,
      title,
      tip: customTipEl.value.trim(),
      required: customRequiredEl.checked,
    });
    state.collapsedPhases[phaseId] = false;
    saveState();
    customTitleEl.value = "";
    customTipEl.value = "";
    customRequiredEl.checked = false;
    renderProgress();
    renderNextUp();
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

  resetMapViewBtn.addEventListener("click", () => {
    if (window.WH_MAPS && typeof window.WH_MAPS.resetView === "function") {
      window.WH_MAPS.resetView(regionMapEl);
    }
  });

  customCityInputEl.addEventListener("input", () => {
    state.customCity = customCityInputEl.value.slice(0, 40);
    saveState();
    renderQuickSelectors();
    if (state.region === "custom") {
      const titleEl = regionInfoEl.querySelector(".region-card-title");
      const c = getCountryObj(state.country);
      if (titleEl) {
        titleEl.textContent = c.name + " · " + (state.customCity.trim() || "직접 입력 도시");
      }
      regionMapTitleEl.textContent = state.customCity.trim()
        ? c.name + " 지도 (직접 입력: " + state.customCity.trim() + ")"
        : c.name + " 주요 도시 — 핀을 클릭해 선택";
    }
  });

  myBudgetInputEl.addEventListener("input", () => {
    state.budget.myBudget =
      myBudgetInputEl.value === ""
        ? ""
        : String(Math.max(0, Math.round(Number(myBudgetInputEl.value) || 0)));
    saveState();
    updateBudgetSummary();
  });

  resetBudgetDefaultsBtn.addEventListener("click", () => {
    state.budget.customAmounts = {};
    saveState();
    renderBudgetSection();
    showToast("선택한 국가·도시 기준 기본 경비로 재설정했습니다.");
  });

  if (toggleCustomExpenseBtn) {
    toggleCustomExpenseBtn.addEventListener("click", () => {
      customExpenseForm.hidden = !customExpenseForm.hidden;
      if (!customExpenseForm.hidden) {
        if (selectedBudgetGroup !== "all" && customExpenseGroupEl) {
          customExpenseGroupEl.value = selectedBudgetGroup;
        }
        customExpenseTitleEl.focus();
      }
    });
  }

  customExpenseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = customExpenseTitleEl.value.trim();
    if (!title) return;
    const amount = Math.max(0, Math.round(Number(customExpenseAmountEl.value) || 0));
    const grp = customExpenseGroupEl.value;
    state.budget.customExpenses.push({
      id: "exp-c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      group: grp,
      title,
      amount,
    });
    if (selectedBudgetGroup !== "all" && selectedBudgetGroup !== grp) {
      selectedBudgetGroup = grp;
    }
    saveState();
    customExpenseTitleEl.value = "";
    customExpenseAmountEl.value = "";
    customExpenseForm.hidden = true;
    renderBudgetSection();
    showToast("새 경비 항목을 추가했습니다!");
  });

  window.addEventListener(
    "scroll",
    () => {
      scrollTopBtn.hidden = window.scrollY < 400;
    },
    { passive: true }
  );
  scrollTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Init (ops config + attribution + hash sync + deep links + PWA service worker)
  if (window.WH_EXPORT) {
    if (typeof window.WH_EXPORT.initOpsConfig === "function") {
      window.WH_EXPORT.initOpsConfig();
    }
    window.WH_EXPORT.captureAttribution();
  }

  // Handle #sync=... PC -> Mobile QR state transfer
  try {
    if (window.location.hash && window.location.hash.startsWith("#sync=") && window.WH_EXPORT) {
      const encoded = window.location.hash.slice("#sync=".length);
      const imported = window.WH_EXPORT.decodeSyncPayload(encoded, DATA);
      if (imported) {
        const hasLocal = Object.keys(state.checked || {}).length > 0;
        const proceed = !hasLocal || window.confirm("QR 동기화 상태로 현재 기기의 체크리스트를 덮어쓸까요?");
        if (proceed) {
          state.country = imported.country;
          state.region = imported.region;
          state.customCity = imported.customCity;
          state.departureDate = imported.departureDate;
          state.selectedPhase = imported.selectedPhase;
          state.checked = imported.checked;
          if (imported.customItems.length > 0) state.customItems = imported.customItems;
          state.budget = {
            myBudget: imported.budget.myBudget,
            paid: imported.budget.paid,
            customAmounts: imported.budget.customAmounts,
            customExpenses:
              imported.budget.customExpenses.length > 0
                ? imported.budget.customExpenses
                : state.budget.customExpenses,
          };
          saveState();
          setTimeout(() => showToast("모바일 동기화 상태를 불러왔습니다!"), 120);
          if (typeof window.WH_TRACK === "function") {
            window.WH_TRACK("qr_sync_import", { country: imported.country });
          }
        }
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
    }
  } catch {
    // ignore malformed sync hash
  }

  let autoOpenQuiz = false;
  try {
    const params = new URLSearchParams(window.location.search);
    const qCountry = params.get("country");
    if (qCountry && isValidCountry(qCountry)) {
      state.country = qCountry;
      const qRegion = params.get("region");
      state.region = qRegion && isValidRegion(qCountry, qRegion) ? qRegion : "all";
    }
    const qTab = params.get("tab");
    if (qTab && VALID_TABS.includes(qTab)) {
      state.activeTab = qTab;
    }
    const qPhase = params.get("phase");
    if (qPhase && isValidPhase(qPhase)) {
      state.selectedPhase = qPhase;
      state.collapsedPhases[qPhase] = false;
    }
    autoOpenQuiz = params.get("quiz") === "1";
    if (qCountry || qTab || qPhase) saveState();
  } catch {
    // ignore URL parse errors
  }

  populateCustomPhaseSelect();
  populateCustomExpenseGroupSelect();
  renderAll();
  if (autoOpenQuiz) openQuizModal();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {
        // ignore SW registration failure on unsupported/file origins
      });
    });
  }
})();
