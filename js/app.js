(function () {
  const places = window.GAROPABA_PLACES || [];
  const categories = window.GAROPABA_CATEGORIES || [];
  const curated = window.GAROPABA_CURATED || [];
  const i18n = window.GAROPABA_I18N || {};
  const searchEngine = window.GAROPABA_SEARCH;

  // Clean 1.6px stroke SVG icons (no emojis)
  const ICONS = {
    all: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    restaurantes: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    lanchonetes: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/></svg>`,
    bares: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M8 22h8"/><path d="M12 11v11"/><path d="m19 3-7 8-7-8Z"/></svg>`,
    farmacias: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/></svg>`,
    hoteis: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/></svg>`,
    supermercados: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>`,
    postos: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M3 22V6a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/><path d="M3 10h12"/><path d="M15 10h2a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L19 5"/></svg>`,
    praias: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><path d="M2 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="12" cy="8" r="4"/></svg>`,
    saude: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>`,
    servicos: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
    pin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
    phone: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    arrowUpRight: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 17 17 7M7 7h10v10"/></svg>`,
    bookmark: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    bookmarkFilled: `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.75"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>`,
    star: `<svg class="star-icon" width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    share: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>`
  };

  const state = {
    lang: localStorage.getItem("pg_lang") || "pt",
    theme: localStorage.getItem("pg_theme") || "light",
    category: "all",
    neighborhood: "all",
    search: "",
    openNow: false,
    only24h: false,
    onlyFavorites: false,
    activeTag: null,
    activeCuratedId: null,
    sort: "featured",
    favorites: new Set(JSON.parse(localStorage.getItem("pg_favorites") || "[]")),
    liveResults: [],
    isSearchingLive: false,
    liveSeq: 0
  };

  const els = {
    liveClock: document.getElementById("liveClock"),
    openNowSummary: document.getElementById("openNowSummary"),
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    clearSearchBtn: document.getElementById("clearSearchBtn"),
    openNowFilter: document.getElementById("openNowFilter"),
    is24hFilter: document.getElementById("is24hFilter"),
    favoritesFilter: document.getElementById("favoritesFilter"),
    favCount: document.getElementById("favCount"),
    neighborhoodFilter: document.getElementById("neighborhoodFilter"),
    sortSelect: document.getElementById("sortSelect"),
    categoryList: document.getElementById("categoryList"),
    curatedGrid: document.getElementById("curatedGrid"),
    activeCategoryHeading: document.getElementById("activeCategoryHeading"),
    resultsCount: document.getElementById("resultsCount"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    emptyResetBtn: document.getElementById("emptyResetBtn"),
    liveSearchBanner: document.getElementById("liveSearchBanner"),
    liveBannerStatus: document.getElementById("liveBannerStatus"),
    externalHub: document.getElementById("externalHub"),
    placesGrid: document.getElementById("placesGrid"),
    emptyState: document.getElementById("emptyState"),
    placeModal: document.getElementById("placeModal"),
    modalBody: document.getElementById("modalBody"),
    closePlaceModal: document.getElementById("closePlaceModal"),
    emergencyModal: document.getElementById("emergencyModal"),
    openEmergencyBtn: document.getElementById("openEmergencyBtn"),
    footerEmergencyBtn: document.getElementById("footerEmergencyBtn"),
    closeEmergencyModal: document.getElementById("closeEmergencyModal"),
    themeToggle: document.getElementById("themeToggle"),
    toast: document.getElementById("toast")
  };

  function t(key) {
    return (i18n[state.lang] && i18n[state.lang][key]) || (i18n.pt && i18n.pt[key]) || key;
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.hidden = false;
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      els.toast.hidden = true;
    }, 2600);
  }

  function getGaropabaNow() {
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Sao_Paulo",
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    }).formatToParts(now);

    const map = {};
    parts.forEach((p) => {
      map[p.type] = p.value;
    });

    const weekdayMap = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    const day = weekdayMap[map.weekday] ?? now.getDay();
    const hour = parseInt(map.hour, 10) % 24;
    const minute = parseInt(map.minute, 10);
    return { day, minutes: hour * 60 + minute };
  }

  function toMinutes(hhmm) {
    const [h, m] = hhmm.split(":").map(Number);
    return h === 0 && m === 0 ? 24 * 60 : h * 60 + m;
  }

  function isPlaceOpenNow(place) {
    if (place.is24h) return true;
    if (!place.hours) return false;
    const now = getGaropabaNow();
    const todaySlots = place.hours[now.day];
    if (!todaySlots || !todaySlots.length) return false;
    return todaySlots.some(([start, end]) => {
      const s = toMinutes(start);
      const e = toMinutes(end);
      return now.minutes >= s && now.minutes < e;
    });
  }

  function updateClock() {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat(
      state.lang === "en" ? "en-US" : state.lang === "es" ? "es-ES" : "pt-BR",
      {
        timeZone: "America/Sao_Paulo",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit"
      }
    ).format(now);
    els.liveClock.textContent = `Garopaba • ${formatted}`;

    const openTotal = places.filter(isPlaceOpenNow).length;
    els.openNowSummary.textContent = `${openTotal} ${t("openSummaryText")}`;
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    localStorage.setItem("pg_theme", state.theme);
  }

  function applyLanguage() {
    document.documentElement.lang = state.lang === "pt" ? "pt-BR" : state.lang;
    localStorage.setItem("pg_lang", state.lang);

    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === state.lang);
    });

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = t(key);
      if (val.includes("<")) {
        el.innerHTML = val;
      } else {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });

    updateClock();
    renderCategories();
    renderCurated();
    renderPlaces();
  }

  function populateNeighborhoods() {
    const neighborhoods = [...new Set(places.map((p) => p.neighborhood))].sort((a, b) =>
      a.localeCompare(b, "pt-BR")
    );
    neighborhoods.forEach((n) => {
      const opt = document.createElement("option");
      opt.value = n;
      opt.textContent = n;
      els.neighborhoodFilter.appendChild(opt);
    });
  }

  function renderCategories() {
    els.categoryList.innerHTML = "";
    categories.forEach((cat) => {
      const count = cat.id === "all" ? places.length : places.filter((p) => p.category === cat.id).length;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `category-tab ${state.category === cat.id ? "active" : ""}`;
      btn.innerHTML = `${ICONS[cat.id] || ICONS.all}<span>${t(cat.labelKey)}</span><span class="cat-count">${count}</span>`;
      btn.addEventListener("click", () => {
        state.category = cat.id;
        renderCategories();
        renderPlaces();
      });
      els.categoryList.appendChild(btn);
    });
  }

  function renderCurated() {
    els.curatedGrid.innerHTML = "";
    curated.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `curated-card ${state.activeCuratedId === item.id ? "active" : ""}`;
      btn.innerHTML = `
        <div class="curated-top">
          <span class="curated-num">0${idx + 1}</span>
          ${ICONS.arrowUpRight}
        </div>
        <div>
          <span class="curated-title">${t(item.titleKey)}</span>
          <span class="curated-sub">${t(item.subKey)}</span>
        </div>
      `;
      btn.addEventListener("click", () => {
        if (state.activeCuratedId === item.id) {
          state.activeCuratedId = null;
          state.only24h = false;
          state.activeTag = null;
        } else {
          state.activeCuratedId = item.id;
          state.only24h = Boolean(item.filter.is24h);
          state.activeTag = item.filter.tag || null;
        }
        els.is24hFilter.setAttribute("aria-pressed", String(state.only24h));
        renderCurated();
        renderPlaces();
      });
      els.curatedGrid.appendChild(btn);
    });
  }

  let backendStatus = { checked: false, online: false, googleEnabled: false };

  async function checkBackendHealth() {
    const base = window.location.protocol === "file:" ? "http://localhost:3000" : "";
    try {
      const res = await fetch(`${base}/api/health`);
      if (res.ok) {
        const data = await res.json();
        backendStatus = { checked: true, online: true, googleEnabled: Boolean(data.googleEnabled || data.googlePlacesEnabled) };
        renderLiveBanner();
        return;
      }
    } catch (_) {}
    backendStatus = { checked: true, online: false, googleEnabled: false };
    renderLiveBanner();
  }

  function renderLiveBanner() {
    const q = state.search.trim();
    if (q.length < 2) {
      els.liveSearchBanner.hidden = true;
      return;
    }

    els.liveSearchBanner.hidden = false;

    if (state.isSearchingLive) {
      els.liveBannerStatus.innerHTML = `<span class="live-spinner"></span><span>${t("searchingLive")}</span>`;
    } else if (state.liveResults.length > 0) {
      els.liveBannerStatus.innerHTML = `<span class="pulse-dot"></span><span><strong>${state.liveResults.length}</strong> ${t("liveFoundText")}</span>`;
    } else if (backendStatus.checked && !backendStatus.online) {
      els.liveBannerStatus.innerHTML = `<span>Modo local (rode <code>python3 server.py</code> para busca web completa)</span>`;
    } else {
      els.liveBannerStatus.innerHTML = `<span>${t("liveDoneNone")}</span>`;
    }

    const links = searchEngine ? searchEngine.getExternalLinks(q) : [];
    els.externalHub.innerHTML =
      `<span class="external-hub-label">${t("externalLabel")}</span>` +
      links
        .map(
          (l) =>
            `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="external-pill">${l.label} ${ICONS.arrowUpRight}</a>`
        )
        .join("");
  }

  let liveDebounceTimer = null;

  async function triggerLiveSearch(immediate = false) {
    const q = state.search.trim();
    if (!searchEngine || q.length < 2) {
      state.liveResults = [];
      state.isSearchingLive = false;
      renderLiveBanner();
      renderPlaces();
      return;
    }

    clearTimeout(liveDebounceTimer);
    const run = async () => {
      const seq = ++state.liveSeq;
      state.isSearchingLive = true;
      renderLiveBanner();

      try {
        const live = await searchEngine.searchLiveCity(q);
        if (seq !== state.liveSeq) return;

        const curatedKeys = new Set();
        places.forEach((p) => {
          curatedKeys.add(searchEngine.normalizeText(p.name));
          const dk = searchEngine.dedupeKey(p.name);
          if (dk.length >= 4) curatedKeys.add(dk);
        });
        state.liveResults = live.filter((item) => {
          const k1 = searchEngine.normalizeText(item.name);
          const k2 = searchEngine.dedupeKey(item.name);
          return !curatedKeys.has(k1) && !(k2.length >= 4 && curatedKeys.has(k2));
        });
      } catch (_) {
        if (seq !== state.liveSeq) return;
        state.liveResults = [];
      } finally {
        if (seq === state.liveSeq) {
          state.isSearchingLive = false;
          renderLiveBanner();
          renderPlaces();
        }
      }
    };

    if (immediate) {
      run();
    } else {
      liveDebounceTimer = setTimeout(run, 480);
    }
  }

  function getFilteredPlaces() {
    const q = state.search.trim();
    const expanded = q && searchEngine ? searchEngine.expandQuery(q) : null;

    const matchedCurated = places
      .map((place) => {
        const score = expanded ? searchEngine.scoreLocalPlace(place, expanded) : 1;
        return { place, score };
      })
      .filter(({ place, score }) => {
        if (expanded && score === 0) return false;
        if (state.category !== "all" && place.category !== state.category) return false;
        if (state.neighborhood !== "all" && place.neighborhood !== state.neighborhood) return false;
        if (state.only24h && !place.is24h) return false;
        if (state.openNow && !isPlaceOpenNow(place)) return false;
        if (state.onlyFavorites && !state.favorites.has(place.id)) return false;
        if (state.activeTag && !place.tags.includes(state.activeTag)) return false;
        return true;
      });

    let combined = matchedCurated.map(({ place, score }) => ({ ...place, _score: score }));
    if (q.length >= 2 && state.liveResults.length > 0 && !state.onlyFavorites) {
      const liveFiltered = state.liveResults
        .filter((place) => {
          if (state.category !== "all" && place.category !== state.category) return false;
          if (state.neighborhood !== "all" && place.neighborhood !== state.neighborhood) return false;
          if (state.only24h && !place.is24h) return false;
          return true;
        })
        .map((place) => ({
          ...place,
          _score: expanded ? searchEngine.scoreLocalPlace(place, expanded) : 1
        }));
      combined = [...combined, ...liveFiltered];
    }

    combined.sort((a, b) => {
      if (Boolean(a.isLiveResult) !== Boolean(b.isLiveResult)) {
        return a.isLiveResult ? 1 : -1;
      }
      if (expanded && a._score !== b._score) {
        return b._score - a._score;
      }
      if (state.sort === "rating") return (b.rating || 0) - (a.rating || 0) || b.reviews - a.reviews;
      if (state.sort === "reviews") return b.reviews - a.reviews;
      if (state.sort === "name") return a.name.localeCompare(b.name, "pt-BR");

      const openDiff = Number(isPlaceOpenNow(b)) - Number(isPlaceOpenNow(a));
      if (openDiff !== 0) return openDiff;
      return (b.rating || 0) - (a.rating || 0) || b.reviews - a.reviews;
    });

    return combined;
  }

  function hasActiveFilters() {
    return (
      state.category !== "all" ||
      state.neighborhood !== "all" ||
      state.search.trim() !== "" ||
      state.openNow ||
      state.only24h ||
      state.onlyFavorites ||
      state.activeTag !== null
    );
  }

  function getCategoryInfo(catId) {
    return categories.find((c) => c.id === catId) || { labelKey: "catAll" };
  }

  function renderPlaces() {
    const list = getFilteredPlaces();
    els.favCount.textContent = String(state.favorites.size);
    els.resetFiltersBtn.hidden = !hasActiveFilters();

    const activeCat = getCategoryInfo(state.category);
    els.activeCategoryHeading.textContent = state.onlyFavorites ? t("filterFavorites") : t(activeCat.labelKey);

    const countWord = list.length === 1 ? t("resultsSingular") : t("resultsPlural");
    els.resultsCount.textContent = `— ${list.length} ${countWord}`;

    if (list.length === 0) {
      els.placesGrid.innerHTML = "";
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.placesGrid.innerHTML = "";

    list.forEach((place) => {
      const open = isPlaceOpenNow(place);
      const cat = getCategoryInfo(place.category);
      const isFav = state.favorites.has(place.id);

      let statusHtml = "";
      if (place.isLiveResult) {
        statusHtml = `<span class="status-pill live"><span class="status-dot" style="background:currentColor"></span>${t("statusLive")}</span>`;
      } else if (place.is24h) {
        statusHtml = `<span class="status-pill h24"><span class="status-dot" style="background:currentColor"></span>${t("status24h")}</span>`;
      } else if (open) {
        statusHtml = `<span class="status-pill open"><span class="status-dot" style="background:currentColor"></span>${t("statusOpen")}</span>`;
      } else {
        statusHtml = `<span class="status-pill closed"><span class="status-dot" style="background:currentColor"></span>${t("statusClosed")}</span>`;
      }

      const ratingHtml = place.rating
        ? `<span class="rating-badge">${ICONS.star} ${place.rating.toFixed(1)}</span><span>(${place.reviews.toLocaleString("pt-BR")})</span>`
        : `<span class="rating-badge">OpenStreetMap</span>`;

      const card = document.createElement("article");
      card.className = "place-card";
      card.innerHTML = `
        <div>
          <div class="card-header">
            <span class="card-kicker">${place.neighborhood} · ${t(cat.labelKey)}</span>
            <div class="card-header-right">
              ${statusHtml}
              <button type="button" class="fav-btn ${isFav ? "active" : ""}" aria-label="Salvar ${place.name}" title="${t("filterFavorites")}">
                ${isFav ? ICONS.bookmarkFilled : ICONS.bookmark}
              </button>
            </div>
          </div>

          <h3 class="place-name">${place.name}</h3>

          <div class="place-stats">
            ${ratingHtml}
            ${place.price ? `<span>·</span><span>${place.price}</span>` : ""}
          </div>

          <p class="place-desc">${place.description}</p>

          <p class="place-address">
            ${ICONS.pin}
            <span>${place.address}</span>
          </p>

          <div class="place-tags">
            ${place.tags
              .slice(0, 3)
              .map((tag) => `<span class="tag-chip">${tag}</span>`)
              .join("")}
          </div>
        </div>

        <div class="card-footer">
          <button type="button" class="btn-link-details">${t("btnDetails")} →</button>
          <div class="card-icon-actions">
            ${
              place.phone
                ? `<a href="tel:${place.phone.replace(/[^+\d]/g, "")}" class="btn-pill-sm">${ICONS.phone} ${t("btnCall")}</a>`
                : `<button type="button" class="btn-pill-sm btn-share-card">${ICONS.share} ${t("btnShare")}</button>`
            }
            <a href="${place.mapUrl}" target="_blank" rel="noopener noreferrer" class="btn-pill-sm primary">
              ${t("btnDirections")} ${ICONS.arrowUpRight}
            </a>
          </div>
        </div>
      `;

      card.querySelector(".fav-btn").addEventListener("click", () => toggleFavorite(place.id));
      card.querySelector(".btn-link-details").addEventListener("click", () => openPlaceModal(place));

      const shareBtn = card.querySelector(".btn-share-card");
      if (shareBtn) {
        shareBtn.addEventListener("click", () => sharePlace(place));
      }

      els.placesGrid.appendChild(card);
    });
  }

  function toggleFavorite(id) {
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast(t("favRemoved"));
    } else {
      state.favorites.add(id);
      showToast(t("favAdded"));
    }
    localStorage.setItem("pg_favorites", JSON.stringify([...state.favorites]));
    renderPlaces();
  }

  async function sharePlace(place) {
    const shareData = {
      title: `${place.name} — PROCURA GAROPABA`,
      text: `${place.name} (${place.neighborhood}) - ${place.address}`,
      url: place.mapUrl
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (_) {}
    }
    try {
      await navigator.clipboard.writeText(`${place.name} — ${place.mapUrl}`);
      showToast(t("copiedLink"));
    } catch (_) {
      showToast(place.mapUrl);
    }
  }

  function openPlaceModal(place) {
    const dayNames =
      state.lang === "en"
        ? ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]
        : state.lang === "es"
        ? ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
        : ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

    const today = getGaropabaNow().day;
    const cat = getCategoryInfo(place.category);

    let hoursHtml = "";
    if (place.is24h) {
      hoursHtml = `<p><strong>${t("hoursTitle")}:</strong> ${t("status24h")}</p>`;
    } else if (place.hours) {
      const rows = [1, 2, 3, 4, 5, 6, 0]
        .map((d) => {
          const slots = place.hours[d];
          const text = slots ? slots.map(([s, e]) => `${s} – ${e}`).join(" / ") : t("closedDay");
          return `<tr class="${d === today ? "today" : ""}"><td>${dayNames[d]}</td><td>${text}</td></tr>`;
        })
        .join("");
      hoursHtml = `<p style="margin-bottom:6px;"><strong>${t("hoursTitle")}</strong></p><table class="hours-table">${rows}</table>`;
    }

    const extLinks = searchEngine ? searchEngine.getExternalLinks(place.name) : [];

    els.modalBody.innerHTML = `
      <span class="section-kicker">${place.neighborhood} · ${t(cat.labelKey)}</span>
      <h2 id="modalTitle" class="modal-heading">${place.name}</h2>
      <div class="place-stats" style="margin-bottom:14px;">
        ${place.rating ? `<span class="rating-badge">${ICONS.star} ${place.rating.toFixed(1)}</span><span>(${place.reviews.toLocaleString("pt-BR")})</span>` : `<span class="rating-badge">OpenStreetMap Live</span>`}
        ${place.price ? `<span>·</span><span>${place.price}</span>` : ""}
      </div>
      <p style="margin:0;">${place.description}</p>
      <div class="modal-info-grid">
        <div class="place-address">${ICONS.pin}<span>${place.address}</span></div>
        ${place.phone ? `<div class="place-address">${ICONS.phone}<span>${place.phone}</span></div>` : ""}
      </div>
      <div class="place-tags" style="margin-bottom:16px;">
        ${(place.tags || []).map((tag) => `<span class="tag-chip">${tag}</span>`).join("")}
      </div>
      ${hoursHtml}
      <div class="modal-actions">
        <a href="${place.mapUrl}" target="_blank" rel="noopener noreferrer" class="btn-pill-sm primary">${t("btnDirections")} ${ICONS.arrowUpRight}</a>
        ${place.phone ? `<a href="tel:${place.phone.replace(/[^+\d]/g, "")}" class="btn-pill-sm">${ICONS.phone} ${t("btnCall")}</a>` : ""}
        ${extLinks.filter((l) => l.label !== "Google Maps").map((l) => `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="btn-pill-sm">${l.label} ${ICONS.arrowUpRight}</a>`).join("")}
        ${place.website ? `<a href="${place.website}" target="_blank" rel="noopener noreferrer" class="btn-pill-sm">Website ${ICONS.arrowUpRight}</a>` : ""}
        <button type="button" class="btn-pill-sm" id="modalShareBtn">${ICONS.share} ${t("btnShare")}</button>
      </div>
    `;

    document.getElementById("modalShareBtn").addEventListener("click", () => sharePlace(place));
    els.placeModal.hidden = false;
  }

  function resetAllFilters() {
    state.category = "all";
    state.neighborhood = "all";
    state.search = "";
    state.openNow = false;
    state.only24h = false;
    state.onlyFavorites = false;
    state.activeTag = null;
    state.activeCuratedId = null;
    state.liveResults = [];
    state.isSearchingLive = false;

    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    els.neighborhoodFilter.value = "all";
    els.openNowFilter.setAttribute("aria-pressed", "false");
    els.is24hFilter.setAttribute("aria-pressed", "false");
    els.favoritesFilter.setAttribute("aria-pressed", "false");

    renderLiveBanner();
    renderCategories();
    renderCurated();
    renderPlaces();
  }

  els.searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (state.search.trim().length > 0 && state.category !== "all") {
      state.category = "all";
      renderCategories();
    }
    triggerLiveSearch(true);
    document.getElementById("explorar").scrollIntoView({ behavior: "smooth" });
  });

  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    els.clearSearchBtn.hidden = state.search.length === 0;
    if (state.search.trim().length > 0 && state.category !== "all") {
      state.category = "all";
      renderCategories();
    }
    renderPlaces();
    triggerLiveSearch(false);
  });

  els.clearSearchBtn.addEventListener("click", () => {
    state.search = "";
    state.liveResults = [];
    state.isSearchingLive = false;
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    renderLiveBanner();
    renderPlaces();
    els.searchInput.focus();
  });

  document.querySelectorAll(".suggestion-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const q = chip.dataset.query || "";
      state.search = q;
      state.category = "all";
      els.searchInput.value = q;
      els.clearSearchBtn.hidden = false;
      renderCategories();
      renderPlaces();
      triggerLiveSearch(true);
      document.getElementById("explorar").scrollIntoView({ behavior: "smooth" });
    });
  });

  els.openNowFilter.addEventListener("click", () => {
    state.openNow = !state.openNow;
    els.openNowFilter.setAttribute("aria-pressed", String(state.openNow));
    renderPlaces();
  });

  els.is24hFilter.addEventListener("click", () => {
    state.only24h = !state.only24h;
    state.activeCuratedId = null;
    els.is24hFilter.setAttribute("aria-pressed", String(state.only24h));
    renderCurated();
    renderPlaces();
  });

  els.favoritesFilter.addEventListener("click", () => {
    state.onlyFavorites = !state.onlyFavorites;
    els.favoritesFilter.setAttribute("aria-pressed", String(state.onlyFavorites));
    renderPlaces();
  });

  els.neighborhoodFilter.addEventListener("change", (e) => {
    state.neighborhood = e.target.value;
    renderPlaces();
  });

  els.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderPlaces();
  });

  els.resetFiltersBtn.addEventListener("click", resetAllFilters);
  els.emptyResetBtn.addEventListener("click", resetAllFilters);

  els.themeToggle.addEventListener("click", () => {
    state.theme = state.theme === "light" ? "dark" : "light";
    applyTheme();
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      applyLanguage();
    });
  });

  els.closePlaceModal.addEventListener("click", () => {
    els.placeModal.hidden = true;
  });
  els.placeModal.addEventListener("click", (e) => {
    if (e.target === els.placeModal) els.placeModal.hidden = true;
  });

  els.openEmergencyBtn.addEventListener("click", () => {
    els.emergencyModal.hidden = false;
  });
  els.footerEmergencyBtn.addEventListener("click", () => {
    els.emergencyModal.hidden = false;
  });
  els.closeEmergencyModal.addEventListener("click", () => {
    els.emergencyModal.hidden = true;
  });
  els.emergencyModal.addEventListener("click", (e) => {
    if (e.target === els.emergencyModal) els.emergencyModal.hidden = true;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      els.placeModal.hidden = true;
      els.emergencyModal.hidden = true;
    }
  });

  applyTheme();
  populateNeighborhoods();
  applyLanguage();
  checkBackendHealth();
  setInterval(updateClock, 30000);
})();
