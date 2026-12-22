(function () {
  "use strict";

  const ATLAS = window.TRAVEL_ATLAS;
  const KEYS = {
    favs: "7mo-v2-favs",
    bookings: "7mo-v2-bookings",
    notes: "7mo-v2-booking-notes",
    layer: "7mo-v2-map-layer",
    customTrips: "7mo-v3-custom-trips",
    tripExtras: "7mo-v3-trip-extras",
    legacyDrafts: "7mo-v2-drafts"
  };

  const THEME_PALETTES = {
    sage:     { accent: "linear-gradient(135deg, #34d399 0%, #059669 100%)", accentInk: "rgba(255,255,255,0.28)" },
    ocean:    { accent: "linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)", accentInk: "rgba(255,255,255,0.28)" },
    sunset:   { accent: "linear-gradient(135deg, #ff8f5c 0%, #ff4f7b 100%)", accentInk: "rgba(255,255,255,0.28)" },
    gold:     { accent: "linear-gradient(135deg, #ffd15c 0%, #f97316 100%)", accentInk: "rgba(255,255,255,0.32)" },
    lavender: { accent: "linear-gradient(135deg, #a78bfa 0%, #6366f1 100%)", accentInk: "rgba(255,255,255,0.28)" }
  };

  const STATUS_META = {
    upcoming: { label: "即将出发" },
    wishlist: { label: "心愿单" },
    done:     { label: "已走过" }
  };

  const PRESETS = {
    japan:   { title: "日本海岸与古都慢旅行", country: "日本", countryEn: "Japan", lat: 35.6762, lng: 139.6503, theme: "ocean", days: 7 },
    iceland: { title: "冰岛南岸追极光与看海", country: "冰岛", countryEn: "Iceland", lat: 64.1466, lng: -21.9426, theme: "ocean", days: 8 },
    nz:      { title: "新西兰南岛湖泊自驾环线", country: "新西兰", countryEn: "New Zealand", lat: -45.0312, lng: 168.6626, theme: "sage", days: 10 },
    swiss:   { title: "瑞士湖山观景列车之旅", country: "瑞士", countryEn: "Switzerland", lat: 46.6863, lng: 7.8632, theme: "sage", days: 7 },
    italy:   { title: "意大利托斯卡纳与阿马尔菲海岸", country: "意大利", countryEn: "Italy", lat: 43.7696, lng: 11.2558, theme: "sunset", days: 8 },
    hk:      { title: "香港维港与迪士尼周末游", country: "中国香港", countryEn: "Hong Kong", lat: 22.3193, lng: 114.1694, theme: "gold", days: 3 }
  };

  const TYPE_META = {
    sunset:     { label: "黄金日落", badge: "🌅 黄金日落" },
    attraction: { label: "景点与古迹", badge: "景点" },
    food:       { label: "美食与咖啡", badge: "美食" },
    hotel:      { label: "住宿", badge: "住宿" },
    transit:    { label: "交通与租车", badge: "交通" }
  };

  const TILE_LAYERS = {
    google_road: {
      name: "Google 街道",
      url: "https://mt{s}.google.com/vt/lyrs=m&hl=zh-CN&x={x}&y={y}&z={z}",
      subdomains: ["0", "1", "2", "3"],
      attribution: "&copy; Google Maps"
    },
    google_hybrid: {
      name: "Google 卫星",
      url: "https://mt{s}.google.com/vt/lyrs=y&hl=zh-CN&x={x}&y={y}&z={z}",
      subdomains: ["0", "1", "2", "3"],
      attribution: "&copy; Google Maps Satellite"
    },
    google_terrain: {
      name: "Google 地形",
      url: "https://mt{s}.google.com/vt/lyrs=p&hl=zh-CN&x={x}&y={y}&z={z}",
      subdomains: ["0", "1", "2", "3"],
      attribution: "&copy; Google Maps Terrain"
    },
    amap_road: {
      name: "高德直连",
      url: "https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}",
      subdomains: ["1", "2", "3", "4"],
      attribution: "&copy; 高德地图"
    },
    osm: {
      name: "OSM 备用",
      url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      subdomains: ["a", "b", "c"],
      attribution: "&copy; OpenStreetMap contributors"
    }
  };

  // ==================== PERSISTENCE ====================
  let activeModalPlaceId = null;

  const PrivatePhotoDB = {
    dbPromise: null,
    open() {
      if (this.dbPromise) return this.dbPromise;
      this.dbPromise = new Promise((resolve, reject) => {
        if (!window.indexedDB) return resolve(null);
        const req = indexedDB.open("seven-mo-private-photos-v1", 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("photos")) {
            const st = db.createObjectStore("photos", { keyPath: "id" });
            st.createIndex("by_place", "placeId", { unique: false });
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }).catch(() => null);
      return this.dbPromise;
    },
    async listByPlace(placeId) {
      const db = await this.open();
      if (!db) return [];
      return new Promise((resolve) => {
        const tx = db.transaction("photos", "readonly");
        const idx = tx.objectStore("photos").index("by_place");
        const req = idx.getAll(placeId);
        req.onsuccess = () => resolve((req.result || []).sort((a, b) => a.createdAt - b.createdAt));
        req.onerror = () => resolve([]);
      });
    },
    async add(placeId, dataUrl, label) {
      const db = await this.open();
      if (!db) return null;
      const rec = {
        id: `priv-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        placeId,
        dataUrl,
        label: label || "我的私密参考图",
        createdAt: Date.now()
      };
      return new Promise((resolve) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").put(rec);
        tx.oncomplete = () => resolve(rec);
        tx.onerror = () => resolve(null);
      });
    },
    async remove(photoId) {
      const db = await this.open();
      if (!db) return false;
      return new Promise((resolve) => {
        const tx = db.transaction("photos", "readwrite");
        tx.objectStore("photos").delete(photoId);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    }
  };

  function compressImageFile(file, maxSide = 1400, quality = 0.84) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("read failed"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("img decode failed"));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (Math.max(w, h) > maxSide) {
            const scale = maxSide / Math.max(w, h);
            w = Math.round(w * scale);
            h = Math.round(h * scale);
          }
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL("image/jpeg", quality));
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  function openLightbox(src, caption) {
    const dlg = document.getElementById("photo-lightbox");
    const img = document.getElementById("lightbox-img");
    const cap = document.getElementById("lightbox-caption");
    if (!dlg || !img) return;
    img.src = src;
    img.alt = caption || "";
    cap.textContent = caption || "";
    cap.style.display = caption ? "block" : "none";
    if (!dlg.open) dlg.showModal();
  }

  function renderSwatchesHtml(palette) {
    if (!Array.isArray(palette) || !palette.length) return "";
    return `<div class="outfit-swatches">${palette
      .map(([hex, name]) => `<span class="swatch-pill"><i class="swatch-dot" style="background:${esc(hex)};"></i>${esc(name)}</span>`)
      .join("")}</div>`;
  }

  function renderBookingBadge(p) {
    const kind = p.bookingKind;
    if (kind === "ticket") return `<span class="badge ticket-req">🎫 景点必提前购票</span>`;
    if (kind === "ticket-opt") return `<span class="badge ticket-opt">🎫 如入内需提前购票</span>`;
    if (kind === "restaurant") return `<span class="badge rest-req">🍽️ 餐厅必提前预约</span>`;
    if (kind === "restaurant-opt") return `<span class="badge rest-opt">🍽️ 建议提前留位</span>`;
    if (kind === "walkin") return `<span class="badge rest-opt">🍽️ 现场排位免预约</span>`;
    if (kind === "car") return `<span class="badge ticket-req">🚗 租车已订</span>`;
    return p.bookingRequired ? `<span class="badge booking">需预约 / 购票</span>` : "";
  }

  function renderBookingCallout(p) {
    if (!p.bookingNote) return "";
    const cls = p.bookingKind === "restaurant"
      ? "is-restaurant"
      : (p.bookingKind === "ticket" || p.bookingKind === "car" ? "is-ticket" : "is-opt");
    return `<div class="booking-callout ${cls}">
      <span>${esc(p.bookingNote)}</span>
      ${p.bookingUrl ? `<a href="${esc(p.bookingUrl)}" target="_blank" rel="noopener">官网预约 ↗</a>` : ""}
    </div>`;
  }

  async function refreshModalPhotoGallery(place, toastText = "") {
    const wrap = document.getElementById("modal-photo-gallery");
    if (!wrap || !place) return;
    const privs = await PrivatePhotoDB.listByPlace(place.id);
    const hasBuiltin = Boolean(place.photoGuide && place.photoGuide.image);
    const hasPersonal = Array.isArray(place.photos) && place.photos.length > 0;
    const totalTiles = (hasBuiltin ? 1 : 0) + (hasPersonal ? place.photos.length : 0) + privs.length;
    wrap.className = `modal-photo-gallery ${totalTiles <= 1 ? "is-single" : ""}`;

    const builtinHtml = hasBuiltin ? `
      <div class="ref-photo-tile">
        <img src="${esc(place.photoGuide.image)}" alt="${esc(place.name)} 实景机位参考" loading="lazy"
             data-zoom-src="${esc(place.photoGuide.image)}"
             data-zoom-cap="${esc(place.name)} · 实景机位参考（点右上角 × 关闭）" />
        <span class="ref-photo-tag">📷 实景机位 · 点击放大</span>
      </div>
    ` : "";

    const personalHtml = hasPersonal ? place.photos.map((ph, idx) => `
      <div class="ref-photo-tile">
        <img src="${esc(ph.src)}" alt="${esc(ph.caption || place.name)}" loading="lazy"
             data-zoom-src="${esc(ph.src)}"
             data-zoom-cap="${esc(place.name)} · ${esc(ph.caption || `实拍回忆 #${idx + 1}`)}" />
        <span class="ref-photo-tag">${esc(ph.caption || `实拍 #${idx + 1}`)}</span>
      </div>
    `).join("") : "";

    const privHtml = privs.map((item, idx) => `
      <div class="ref-photo-tile">
        <img src="${item.dataUrl}" alt="我的参考图 ${idx + 1}"
             data-zoom-src="${item.dataUrl}"
             data-zoom-cap="${esc(place.name)} · 我的私密参考图 #${idx + 1}（仅存本机）" />
        <span class="ref-photo-tag is-private">📌 我的参考 #${idx + 1}</span>
        <button type="button" class="ref-photo-del" data-del-private-photo="${esc(item.id)}" title="删除这张本地参考图">×</button>
      </div>
    `).join("");

    const dropHtml = `
      <label class="photo-dropzone" id="local-photo-dropzone">
        <strong>＋ 贴入 / 上传我的参考图</strong>
        <span>刷小红书截图后直接 Cmd+V 粘贴或拖入<br/>仅存本机浏览器，不公开上传</span>
        <input type="file" id="local-photo-input" accept="image/*" multiple />
      </label>
    `;

    wrap.innerHTML = builtinHtml + personalHtml + privHtml + dropHtml;
    const toast = document.getElementById("private-photo-toast");
    if (toast && toastText) {
      toast.textContent = toastText;
      setTimeout(() => {
        if (toast.textContent === toastText) toast.textContent = "";
      }, 3200);
    }
  }

  async function saveLocalFilesToPlace(files, placeId) {
    if (!files || !files.length || !placeId) return;
    const found = findPlaceAcrossAllTrips(placeId);
    if (!found) return;
    let added = 0;
    for (const f of Array.from(files)) {
      if (!f || !String(f.type || "").startsWith("image/")) continue;
      try {
        const dataUrl = await compressImageFile(f);
        const rec = await PrivatePhotoDB.add(placeId, dataUrl, f.name || "参考截图");
        if (rec) added++;
      } catch {}
    }
    if (added > 0) {
      await refreshModalPhotoGallery(found.place, `✓ 已保存 ${added} 张参考图到本机相册（仅自己可见）`);
    }
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }
  function saveJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }

  function migrateLegacyDrafts(customTrips) {
    const legacy = loadJSON(KEYS.legacyDrafts, []);
    if (!Array.isArray(legacy) || !legacy.length) return customTrips;
    const migrated = [...customTrips];
    legacy.forEach((d, idx) => {
      if (!d || !d.dest) return;
      const id = `custom-legacy-${Date.now()}-${idx}`;
      migrated.push(buildCustomTripObject({
        id,
        title: d.dest,
        country: d.dest,
        countryEn: "Next Trip",
        status: "wishlist",
        start: d.start || "",
        end: d.end || "",
        daysCount: 5,
        theme: "ocean",
        lat: 35.6762,
        lng: 139.6503,
        summary: d.note || "从旧版下一站草稿自动迁移而来，点进去继续完善日程吧。"
      }));
    });
    saveJSON(KEYS.customTrips, migrated);
    saveJSON(KEYS.legacyDrafts, []);
    return migrated;
  }

  function buildDaysSkeleton(daysCount, startDateStr, countryName) {
    const n = Math.max(1, Math.min(21, Number(daysCount) || 5));
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const baseDate = startDateStr ? new Date(startDateStr + "T00:00:00") : null;
    const days = [];
    for (let i = 1; i <= n; i++) {
      let shortDate = `D${i}`;
      let dateIso = "";
      let weekday = "";
      if (baseDate && !Number.isNaN(baseDate.getTime())) {
        const dt = new Date(baseDate);
        dt.setDate(dt.getDate() + (i - 1));
        shortDate = `${dt.getMonth() + 1}/${dt.getDate()}`;
        dateIso = dt.toISOString().slice(0, 10);
        weekday = weekdays[dt.getDay()];
      }
      days.push({
        day: i,
        date: dateIso,
        shortDate,
        weekday,
        city: countryName || "探索中",
        region: countryName || "主区域",
        mode: "drive",
        modeLabel: "自由探索",
        title: `Day ${i} · ${countryName || "新旅程"}漫游`,
        subtitle: "点击上方「＋ 添加地点」，把这天想看的风景、日落和好吃的加进来。",
        sunrise: "",
        sunset: "",
        sunsetSpot: "待定日落机位",
        waterHighlight: "海 / 河风光待添加",
        transport: "待规划交通方式",
        stay: "待定住宿",
        slowNote: "慢慢走，每天安排 1–2 个真正心动的高光点位就好。",
        gmapsTravelMode: "driving",
        routePlaceIds: []
      });
    }
    return days;
  }

  function buildCustomTripObject(opts) {
    const pal = THEME_PALETTES[opts.theme] || THEME_PALETTES.sage;
    const daysCount = Math.max(1, Math.min(21, Number(opts.daysCount) || 5));
    const dateRange = (opts.start && opts.end)
      ? `${opts.start.replace(/-/g, ".")} — ${opts.end.replace(/-/g, ".")}`
      : (opts.start ? `${opts.start.replace(/-/g, ".")} 出发` : "日期灵活待定");
    const stampDates = (opts.start && opts.end)
      ? `${opts.start.slice(5).replace("-", "/")} — ${opts.end.slice(5).replace("-", "/")}`
      : `${daysCount} DAYS`;
    const lat = Number.isFinite(Number(opts.lat)) ? Number(opts.lat) : 35.6762;
    const lng = Number.isFinite(Number(opts.lng)) ? Number(opts.lng) : 139.6503;

    return {
      id: opts.id || `trip-${Date.now()}`,
      isCustom: true,
      status: opts.status || "wishlist",
      statusLabel: (STATUS_META[opts.status] || STATUS_META.wishlist).label,
      country: opts.country,
      countryEn: opts.countryEn || opts.country,
      regionLabel: (opts.countryEn || opts.country).toUpperCase(),
      theme: opts.theme || "sage",
      accent: pal.accent,
      accentInk: pal.accentInk,
      center: [lat, lng],
      zoom: 8,
      daysCount,
      nightsCount: Math.max(0, daysCount - 1),
      start: opts.start || "",
      end: opts.end || "",
      summary: opts.summary || "7 & mo 的下一段慢旅行，随时点击进入添加每日景点、海景与日落机位。",
      meta: {
        title: opts.title,
        subtitle: `${dateRange} · ${daysCount}天 · 自由定制路线`,
        dateRange,
        stampDates
      },
      logistics: null,
      stays: opts.stays || [],
      loopSegments: [],
      days: opts.days || buildDaysSkeleton(daysCount, opts.start, opts.country),
      places: opts.places || [],
      bookings: opts.bookings || []
    };
  }

  // ==================== STATE ====================
  const state = {
    view: "home",
    activeTripId: ATLAS.trips[0].id,
    homeStatus: "all",
    day: null,
    q: "",
    type: "all",
    favOnly: false,
    mapRegion: "all",
    mapDay: "all",
    mapType: "all",
    mapQ: "",
    mapInBounds: false,
    selectedPlaceId: null,
    layerKey: loadJSON(KEYS.layer, "google_road"),
    favs: new Set(loadJSON(KEYS.favs, [])),
    bookingStatus: loadJSON(KEYS.bookings, {}),
    bookingNotes: loadJSON(KEYS.notes, {}),
    customTrips: migrateLegacyDrafts(loadJSON(KEYS.customTrips, [])),
    tripExtras: loadJSON(KEYS.tripExtras, {})
  };

  if (!TILE_LAYERS[state.layerKey]) state.layerKey = "google_road";

  // Map instances
  let map = null;
  let currentTileLayer = null;
  let tileErrorCount = 0;
  let markersLayer = null;
  let routesLayer = null;
  const markerById = new Map();
  let miniMaps = [];
  let miniMapObserver = null;
  let worldMap = null;

  // ==================== DATA ACCESSORS ====================
  function getAllTrips() {
    const combined = [...ATLAS.trips, ...state.customTrips];
    return combined.map((t, idx) => {
      const extras = state.tripExtras[t.id] || { places: [], stays: [], bookings: [] };
      const places = [...(t.places || []), ...(extras.places || [])];
      const stays = [...(t.stays || []), ...(extras.stays || [])];
      const bookings = [...(t.bookings || []), ...(extras.bookings || [])];
      return {
        ...t,
        code: String(idx + 1).padStart(2, "0"),
        places,
        stays,
        bookings
      };
    });
  }

  function getActiveTrip() {
    const all = getAllTrips();
    return all.find((t) => t.id === state.activeTripId) || all[0];
  }

  function findPlaceAcrossAllTrips(placeId) {
    for (const t of getAllTrips()) {
      const p = t.places.find((x) => x.id === placeId);
      if (p) return { trip: t, place: p };
    }
    return null;
  }

  // ==================== HELPERS ====================
  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function norm(str) {
    return String(str ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function highlight(text, query) {
    const safe = esc(text);
    const q = (query || "").trim();
    if (!q) return safe;
    const tokens = q.split(/\s+/).filter(Boolean).map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!tokens.length) return safe;
    const re = new RegExp(`(${tokens.join("|")})`, "gi");
    return safe.replace(re, '<mark class="search-highlight">$1</mark>');
  }

  function parseGoogleMapsCoords(input) {
    if (!input) return null;
    const str = String(input).trim();
    const patterns = [
      /@(-?\d+\.\d+),(-?\d+\.\d+)/,
      /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
      /[?&](?:q|ll|center)=(-?\d+\.\d+)[,%20+]+(-?\d+\.\d+)/,
      /^\s*(-?\d+\.\d+)\s*[,，\s]\s*(-?\d+\.\d+)\s*$/
    ];
    for (const re of patterns) {
      const m = str.match(re);
      if (m) {
        const lat = parseFloat(m[1]);
        const lng = parseFloat(m[2]);
        if (lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
          return { lat, lng };
        }
      }
    }
    return null;
  }

  function gmapsNavUrl(lat, lng) {
    return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  }
  function gmapsSearchUrl(name, lat, lng) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(name)}&center=${lat},${lng}`;
  }
  function appleMapsUrl(name, lat, lng) {
    return `https://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(name)}`;
  }
  function xhsSearchUrl(query) {
    return `https://www.xiaohongshu.com/search_result?keyword=${encodeURIComponent(query)}`;
  }

  function buildDayGoogleMapsRoute(trip, dayObj) {
    const pts = trip.places
      .filter((p) => p.day === dayObj.day && !p.optional)
      .sort((a, b) => a.order - b.order);
    if (pts.length < 2) {
      const first = pts[0];
      return first ? gmapsNavUrl(first.lat, first.lng) : gmapsNavUrl(trip.center[0], trip.center[1]);
    }
    const origin = `${pts[0].lat},${pts[0].lng}`;
    const dest = `${pts[pts.length - 1].lat},${pts[pts.length - 1].lng}`;
    const mids = pts.slice(1, -1).map((p) => `${p.lat},${p.lng}`);
    const params = new URLSearchParams({
      api: "1",
      origin,
      destination: dest,
      travelmode: dayObj.gmapsTravelMode || "driving"
    });
    if (mids.length) params.set("waypoints", mids.join("|"));
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }

  function buildTripOverviewGoogleMapsUrl(trip) {
    if (trip.id === "portugal-2027") {
      const params = new URLSearchParams({
        api: "1",
        origin: "38.7204,-9.1466",
        destination: "38.7204,-9.1466",
        travelmode: "driving",
        waypoints: [
          "39.6046,-9.0853",
          "41.1351,-8.6169",
          "41.1604,-7.7885",
          "41.1823,-7.5525",
          "41.1985,-7.5321",
          "39.6038,-8.4191",
          "39.4619,-8.3839"
        ].join("|")
      });
      return `https://www.google.com/maps/dir/?${params.toString()}`;
    }
    const pts = trip.places.filter((p) => !p.optional).slice(0, 10);
    if (pts.length < 2) {
      const c = pts[0] ? [pts[0].lat, pts[0].lng] : trip.center;
      return `https://www.google.com/maps/search/?api=1&query=${c[0]},${c[1]}`;
    }
    const params = new URLSearchParams({
      api: "1",
      origin: `${pts[0].lat},${pts[0].lng}`,
      destination: `${pts[pts.length - 1].lat},${pts[pts.length - 1].lng}`,
      travelmode: "driving"
    });
    const mids = pts.slice(1, -1).map((p) => `${p.lat},${p.lng}`);
    if (mids.length) params.set("waypoints", mids.join("|"));
    return `https://www.google.com/maps/dir/?${params.toString()}`;
  }

  function matchesPlace(trip, place, query, typeFilter, favOnly) {
    if (favOnly && !state.favs.has(place.id)) return false;
    if (typeFilter === "water" && !place.waterHighlight) return false;
    if (typeFilter === "sunset" && !place.sunsetHighlight) return false;
    if (typeFilter === "photo" && !place.photoGuide && !(place.photos && place.photos.length)) return false;
    if (typeFilter !== "all" && typeFilter !== "water" && typeFilter !== "sunset" && typeFilter !== "photo" && place.type !== typeFilter) {
      return false;
    }
    const q = norm(query).trim();
    if (!q) return true;
    const dayObj = trip.days.find((d) => d.day === place.day);
    const hay = norm([
      place.name,
      place.enName,
      place.city,
      place.region,
      place.desc,
      place.tips,
      place.time,
      (place.tags || []).join(" "),
      place.bookingRequired ? "预约 购票" : "",
      place.sunsetHighlight ? "日落 晚霞 夕阳" : "",
      place.waterHighlight ? "海 河 大西洋 杜罗河 特茹河 湖" : "",
      place.photoGuide ? `拍照 机位 姿势 穿搭 小红书 ${place.photoGuide.spot} ${place.photoGuide.pose} ${place.photoGuide.outfit}` : "",
      dayObj ? `${dayObj.shortDate} 第${dayObj.day}天 day${dayObj.day} ${dayObj.title}` : ""
    ].join(" "));
    return q.split(/\s+/).every((tok) => hay.includes(tok));
  }

  // ==================== MINI MAPS & WORLD MAP ====================
  function cleanupMiniMaps() {
    if (miniMapObserver) {
      miniMapObserver.disconnect();
      miniMapObserver = null;
    }
    miniMaps.forEach((m) => {
      try { m.remove(); } catch {}
    });
    miniMaps = [];
  }

  function cleanupWorldMap() {
    if (worldMap) {
      try { worldMap.remove(); } catch {}
      worldMap = null;
    }
  }

  function attachTileLayerWithFallback(targetMap, maxZoom = 18, noticeEl = null) {
    const cfg = TILE_LAYERS[state.layerKey] || TILE_LAYERS.google_road;
    let errs = 0;
    const tl = L.tileLayer(cfg.url, {
      subdomains: cfg.subdomains,
      maxZoom,
      attribution: cfg.attribution
    });
    tl.on("tileerror", () => {
      errs += 1;
      if (errs === 4 && state.layerKey.startsWith("google_")) {
        targetMap.removeLayer(tl);
        L.tileLayer(TILE_LAYERS.amap_road.url, { subdomains: TILE_LAYERS.amap_road.subdomains, maxZoom }).addTo(targetMap);
        if (noticeEl) {
          noticeEl.textContent = "当前网络无法直连 Google 地图瓦片，已自动切换至高德国内直连街道图。";
          noticeEl.hidden = false;
        }
      }
    });
    tl.addTo(targetMap);
    return tl;
  }

  function drawDayRouteLines(trip, d, dayPlaces, targetLayer, isMini = false) {
    const sorted = [...dayPlaces].sort((a, b) => a.order - b.order);
    const mainPlaces = sorted.filter((p) => !p.optional);
    const optPlaces = sorted.filter((p) => p.optional);
    const mainColor = d && d.mode === "drive" ? "#0ea5e9" : "#ff5e6c";
    const mainWeight = isMini ? 3.4 : 4.2;
    const optWeight = isMini ? 2.6 : 3.2;
    const isPtDay7 = trip && trip.id === "portugal-2027" && d && d.day === 7;
    const douroStart = [41.1823, -7.5525];
    const allBoundPts = sorted.map((p) => [p.lat, p.lng]);

    // 1. Main route line
    const mainPts = mainPlaces.map((p) => [p.lat, p.lng]);
    if (isPtDay7 && mainPts.length) {
      mainPts.unshift(douroStart);
      allBoundPts.push(douroStart);
      if (!isMini) {
        L.circleMarker(douroStart, {
          radius: 6,
          color: "#0ea5e9",
          weight: 2.5,
          fillColor: "#ffffff",
          fillOpacity: 1
        }).bindTooltip("Day 7 起点：Quinta de la Rosa 杜罗河谷酒庄退房出发", { sticky: true }).addTo(targetLayer);
      }
    }
    if (mainPts.length >= 2) {
      const line = L.polyline(mainPts, {
        color: mainColor,
        weight: mainWeight,
        opacity: 0.9,
        dashArray: d && d.mode === "drive" ? undefined : (isMini ? "6, 6" : "7, 7")
      });
      if (!isMini) line.bindTooltip(`Day ${d.day} 主线行程`, { sticky: true });
      line.addTo(targetLayer);
    }

    // 2. Optional / detour branch lines so no pin is ever disconnected
    optPlaces.forEach((opt) => {
      if (isPtDay7 && opt.id === "d7-coimbra") {
        // Alternate Route B: Douro Valley -> Coimbra -> Lisbon SIXT return (no north-south zig-zag)
        const sixt = mainPlaces.find((p) => p.id === "d7-sixt-return") || mainPlaces[mainPlaces.length - 1];
        const branchPts = [douroStart, [opt.lat, opt.lng]];
        if (sixt) branchPts.push([sixt.lat, sixt.lng]);
        const branch = L.polyline(branchPts, {
          color: "#f59e0b",
          weight: optWeight,
          opacity: 0.88,
          dashArray: "6, 6"
        });
        if (!isMini) branch.bindTooltip(`备选线 B：经 ${opt.name}`, { sticky: true });
        branch.addTo(targetLayer);
        return;
      }

      const idx = sorted.findIndex((p) => p.id === opt.id);
      let prevMain = null;
      for (let i = idx - 1; i >= 0; i--) {
        if (!sorted[i].optional) { prevMain = sorted[i]; break; }
      }
      let nextMain = null;
      for (let i = idx + 1; i < sorted.length; i++) {
        if (!sorted[i].optional) { nextMain = sorted[i]; break; }
      }
      const branchPts = [];
      if (prevMain) branchPts.push([prevMain.lat, prevMain.lng]);
      branchPts.push([opt.lat, opt.lng]);
      if (nextMain) branchPts.push([nextMain.lat, nextMain.lng]);
      if (branchPts.length >= 2) {
        const branch = L.polyline(branchPts, {
          color: "#f59e0b",
          weight: optWeight,
          opacity: 0.88,
          dashArray: "6, 6"
        });
        if (!isMini) branch.bindTooltip(`可选支线：${opt.name}`, { sticky: true });
        branch.addTo(targetLayer);
      }
    });

    return { hasOptional: optPlaces.length > 0, boundPts: allBoundPts };
  }

  function createMiniMapInstance(el, mode) {
    if (!el || el.dataset.mounted === "1" || typeof L === "undefined") return;
    el.dataset.mounted = "1";
    const trip = getActiveTrip();

    const mm = L.map(el, {
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      touchZoom: false,
      boxZoom: false,
      keyboard: false,
      tap: false
    });
    attachTileLayerWithFallback(mm, 18);

    if (mode === "all") {
      const allPts = [];
      if (trip.loopSegments && trip.loopSegments.length) {
        trip.loopSegments.forEach((seg) => {
          L.polyline(seg.points, {
            color: seg.color,
            weight: seg.dash ? 2.6 : 3.4,
            opacity: 0.9,
            dashArray: seg.dash || undefined
          }).addTo(mm);
          seg.points.forEach((pt) => allPts.push(pt));
        });
      }
      const ptsToMark = trip.id === "portugal-2027"
        ? [
            { lat: 38.7074, lng: -9.1413, label: "1", type: "hotel" },
            { lat: 39.6046, lng: -9.0853, label: "2", type: "attraction" },
            { lat: 41.1380, lng: -8.6072, label: "3", type: "sunset" },
            { lat: 41.1823, lng: -7.5525, label: "4", type: "sunset" },
            { lat: 39.4619, lng: -8.3839, label: "5", type: "attraction" }
          ]
        : trip.places.slice(0, 12).map((p) => ({ lat: p.lat, lng: p.lng, label: `D${p.day}`, type: p.type }));

      if (!trip.loopSegments?.length && ptsToMark.length >= 2) {
        L.polyline(ptsToMark.map((p) => [p.lat, p.lng]), { color: "#0ea5e9", weight: 3.4, opacity: 0.9 }).addTo(mm);
      }
      ptsToMark.forEach((pt) => {
        allPts.push([pt.lat, pt.lng]);
        L.marker([pt.lat, pt.lng], {
          interactive: false,
          icon: L.divIcon({
            className: "",
            html: `<div class="mini-pin type-${pt.type}">${pt.label}</div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11]
          })
        }).addTo(mm);
      });
      if (allPts.length >= 2) mm.fitBounds(L.latLngBounds(allPts), { padding: [18, 18], maxZoom: 13 });
      else if (allPts.length === 1) mm.setView(allPts[0], 11);
      else mm.setView(trip.center || [39.9, -8.5], trip.zoom || 7);
    } else {
      const dayNum = Number(mode);
      const d = trip.days.find((x) => x.day === dayNum);
      const dayPlaces = trip.places.filter((p) => p.day === dayNum).sort((a, b) => a.order - b.order);
      const { boundPts } = drawDayRouteLines(trip, d, dayPlaces, mm, true);
      dayPlaces.forEach((p) => {
        L.marker([p.lat, p.lng], {
          interactive: false,
          icon: L.divIcon({
            className: "",
            html: `<div class="mini-pin type-${p.type}">${p.order}</div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11]
          })
        }).addTo(mm);
      });
      if (boundPts.length === 1) mm.setView(boundPts[0], 13);
      else if (boundPts.length > 1) mm.fitBounds(L.latLngBounds(boundPts), { padding: [26, 26], maxZoom: 14 });
      else mm.setView(trip.center || [39.9, -8.5], trip.zoom || 7);
    }

    miniMaps.push(mm);
    setTimeout(() => { try { mm.invalidateSize(); } catch {} }, 80);
  }

  function mountMiniMaps() {
    const targets = Array.from(document.querySelectorAll(".minimap-canvas[data-minimap-day]"));
    if (!targets.length) return;
    if ("IntersectionObserver" in window) {
      miniMapObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            miniMapObserver.unobserve(el);
            createMiniMapInstance(el, el.dataset.minimapDay);
          }
        });
      }, { rootMargin: "240px 0px" });
      targets.forEach((el) => miniMapObserver.observe(el));
    } else {
      targets.forEach((el) => createMiniMapInstance(el, el.dataset.minimapDay));
    }
  }

  function renderWorldFootprintMap() {
    const el = document.getElementById("world-footprint-map");
    if (!el || typeof L === "undefined") return;
    cleanupWorldMap();

    const trips = getAllTrips();
    worldMap = L.map(el, {
      zoomControl: true,
      scrollWheelZoom: false
    }).setView([32, 20], 2);

    attachTileLayerWithFallback(worldMap, 12);

    const pts = [];
    trips.forEach((t) => {
      if (!t.center || t.center.length < 2) return;
      pts.push(t.center);
      const icon = L.divIcon({
        className: "",
        html: `<div class="world-pin ${esc(t.status)}">${t.code} · ${esc(t.country)}</div>`,
        iconSize: [96, 26],
        iconAnchor: [48, 13]
      });
      const marker = L.marker(t.center, { icon }).addTo(worldMap);
      marker.bindPopup(`
        <div class="popup-card">
          <small>${esc((STATUS_META[t.status] || STATUS_META.wishlist).label)} · ${esc(t.meta.dateRange)}</small>
          <strong>${esc(t.meta.title)}</strong>
          <p>${esc(t.summary.slice(0, 68))}${t.summary.length > 68 ? "..." : ""}</p>
          <div class="popup-actions">
            <button type="button" data-open-trip="${esc(t.id)}" data-target-view="trip">进入每日行程 →</button>
            <button type="button" data-open-trip="${esc(t.id)}" data-target-view="map" style="color:var(--water);">地图探索 ↗</button>
          </div>
        </div>
      `);
    });

    if (pts.length === 1) {
      worldMap.setView(pts[0], 4);
    } else if (pts.length > 1) {
      worldMap.fitBounds(L.latLngBounds(pts), { padding: [44, 44], maxZoom: 6 });
    }
    setTimeout(() => { try { worldMap.invalidateSize(); } catch {} }, 80);
  }

  // ==================== URL & NAVIGATION ====================
  function parseUrl() {
    const params = new URLSearchParams(window.location.search);
    const tid = params.get("trip");
    if (tid && getAllTrips().some((t) => t.id === tid)) state.activeTripId = tid;
    const v = params.get("view");
    if (["home", "trip", "map", "bookings"].includes(v)) state.view = v;
    const d = params.get("day");
    const active = getActiveTrip();
    if (d && Number(d) >= 1 && Number(d) <= active.days.length) state.day = Number(d);
    else state.day = null;
    state.q = params.get("q") || "";
    state.type = params.get("type") || "all";
    state.mapDay = params.get("mapDay") || "all";
    const pid = params.get("place");
    state.selectedPlaceId = (pid && active.places.some((p) => p.id === pid)) ? pid : null;
  }

  function syncUrl(push) {
    const params = new URLSearchParams();
    params.set("view", state.view);
    if (state.view !== "home") {
      params.set("trip", state.activeTripId);
    }
    if (state.view === "trip") {
      if (state.day) params.set("day", String(state.day));
      if (state.q) params.set("q", state.q);
      if (state.type !== "all") params.set("type", state.type);
    }
    if (state.view === "map") {
      if (state.mapDay !== "all") params.set("mapDay", String(state.mapDay));
      if (state.selectedPlaceId) params.set("place", state.selectedPlaceId);
    }
    const url = `?${params.toString()}`;
    if (push) history.pushState(null, "", url);
    else history.replaceState(null, "", url);
  }

  function updateTripSwitcher() {
    const wrap = document.getElementById("trip-switcher-wrap");
    const sel = document.getElementById("trip-switcher");
    const trips = getAllTrips();
    wrap.hidden = state.view === "home";
    sel.innerHTML = trips.map((t) => `
      <option value="${esc(t.id)}" ${t.id === state.activeTripId ? "selected" : ""}>
        ${t.code} · ${esc(t.country)} (${t.daysCount}天)
      </option>
    `).join("");
  }

  function updateHeaderBadges() {
    const trip = getActiveTrip();
    const requiredItems = trip.bookings.filter((b) => b.required);
    const doneReq = requiredItems.filter((b) => state.bookingStatus[b.id] === "done").length;
    document.getElementById("booking-count").textContent = `${doneReq}/${requiredItems.length}`;
    const favDot = document.getElementById("fav-dot");
    if (favDot) favDot.hidden = state.favs.size === 0;
  }

  function switchTrip(tripId, targetView = null) {
    if (!getAllTrips().some((t) => t.id === tripId)) return;
    state.activeTripId = tripId;
    state.day = null;
    state.q = "";
    state.type = "all";
    state.favOnly = false;
    state.mapRegion = "all";
    state.mapDay = "all";
    state.mapType = "all";
    state.mapQ = "";
    state.mapInBounds = false;
    state.selectedPlaceId = null;
    updateHeaderBadges();
    setView(targetView || state.view, { push: true });
  }

  function setView(view, opts = {}) {
    state.view = view;
    if (opts.tripId) state.activeTripId = opts.tripId;
    if (opts.day !== undefined) state.day = opts.day;
    if (opts.mapDay !== undefined) state.mapDay = String(opts.mapDay);
    if (opts.selectedPlaceId !== undefined) state.selectedPlaceId = opts.selectedPlaceId;

    document.querySelectorAll(".view").forEach((sec) => {
      sec.hidden = sec.id !== `view-${view}`;
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === view);
    });

    updateTripSwitcher();
    updateHeaderBadges();
    syncUrl(Boolean(opts.push));
    if (!opts.noScroll) window.scrollTo({ top: 0, behavior: "instant" });

    if (view !== "trip") cleanupMiniMaps();
    if (view !== "home") cleanupWorldMap();

    if (view === "home") renderHomeView();
    if (view === "trip") renderTripView();
    if (view === "map") {
      initMapIfNeeded();
      renderMapView(Boolean(opts.focusSelected));
      setTimeout(() => map && map.invalidateSize(), 60);
    }
    if (view === "bookings") renderBookingsView();
  }

  // ==================== HOME VIEW (MULTI-TRIP ARCHIVE) ====================
  function renderHomeView() {
    const trips = getAllTrips();
    const active = getActiveTrip();
    const totalPlaces = trips.reduce((acc, t) => acc + t.places.length, 0);
    const totalSunsets = trips.reduce((acc, t) => acc + t.places.filter((p) => p.sunsetHighlight).length, 0);

    document.getElementById("hero-active-label").textContent = `打开当前旅程 · ${active.country}`;
    document.getElementById("atlas-stats").textContent =
      `已收录 ${trips.length} 趟旅程 · ${totalPlaces} 个精选点位 · ${totalSunsets} 场黄金日落`;

    document.querySelectorAll("#home-status-chips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.tripStatus === state.homeStatus);
    });

    const filtered = state.homeStatus === "all"
      ? trips
      : trips.filter((t) => t.status === state.homeStatus);

    const grid = document.getElementById("journey-grid");
    const cardsHtml = filtered.map((t) => {
      const stLabel = (STATUS_META[t.status] || STATUS_META.wishlist).label;
      const sunsetCount = t.places.filter((p) => p.sunsetHighlight).length;
      const isCurrent = t.id === state.activeTripId;
      return `
        <article class="journey-card portugal-card ${isCurrent ? "is-active-trip" : ""}">
          <div class="country-art" style="background:${esc(t.accent || "#d5dccd")};">
            <span style="color:${esc(t.accentInk || "#6e8062")};">${t.code}</span>
            <i>${esc(t.countryEn || t.country)}</i>
            <b>${esc(t.regionLabel || t.country)}</b>
          </div>
          <div class="journey-body">
            <div>
              <div class="journey-card-head">
                <span class="trip-status-pill ${esc(t.status)}">${esc(stLabel)} · ${esc(t.meta.dateRange)}</span>
                ${t.isCustom ? `
                  <div class="card-mini-ops">
                    <button type="button" data-edit-trip="${esc(t.id)}">编辑</button>
                    <button type="button" data-del-trip="${esc(t.id)}">删除</button>
                  </div>
                ` : ""}
              </div>
              <h3>${esc(t.meta.title)} <span>${esc(t.country)}</span></h3>
              <p>${esc(t.summary)}</p>
              <div class="journey-meta">
                <span>✦ ${t.daysCount} 天行程</span>
                <span>✦ ${t.places.length} 个点位</span>
                ${sunsetCount ? `<span>✦ ${sunsetCount} 场日落</span>` : `<span>✦ 可随时添加点位</span>`}
              </div>
            </div>
            <div class="journey-actions">
              <button type="button" class="text-btn" data-open-trip="${esc(t.id)}" data-target-view="trip">进入每日行程 →</button>
              <button type="button" class="text-btn" data-open-trip="${esc(t.id)}" data-target-view="map">地图探索 ↗</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    const nextNumber = String(trips.length + 1).padStart(2, "0");
    grid.innerHTML = cardsHtml + `
      <div class="next-card">
        <div class="next-number">${nextNumber}</div>
        <h3>Where next?</h3>
        <p>想把冰岛、日本、新西兰、瑞士或周末短途也放进来？点下面新建一个完整旅程，随时增删每日地点和日落机位。</p>
        <button type="button" class="outlined-btn" id="open-new-trip-card">＋ 新建第 ${nextNumber} 趟旅程</button>
      </div>
    `;

    renderWorldFootprintMap();
  }

  // ==================== TRIP VIEW ====================
  function renderTripView() {
    cleanupMiniMaps();
    const trip = getActiveTrip();

    document.getElementById("trip-eyebrow").textContent = `${(trip.countryEn || trip.country).toUpperCase()} · ${(STATUS_META[trip.status] || STATUS_META.upcoming).label}`;
    document.getElementById("trip-heading").textContent = trip.meta.title;
    document.getElementById("trip-subheading").textContent = trip.meta.subtitle;
    document.getElementById("trip-stamp-dates").textContent = trip.meta.stampDates || `${trip.daysCount}D`;
    document.getElementById("trip-stamp-meta").textContent = trip.meta.dateRange || "SLOW TRAVEL";

    const searchInput = document.getElementById("trip-search");
    if (searchInput.value !== state.q) searchInput.value = state.q;
    document.getElementById("trip-search-clear").hidden = !state.q;
    document.getElementById("trip-fav-only").checked = state.favOnly;
    document.getElementById("trip-reset-btn").hidden = !(state.q || state.type !== "all" || state.favOnly);

    document.querySelectorAll("#trip-type-chips .chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.type === state.type);
    });

    const strip = document.getElementById("day-strip");
    strip.innerHTML = `
      <button type="button" class="day-pill ${state.day === null ? "active" : ""}" data-select-day="all">
        <div class="day-pill-top"><small>ALL DAYS</small><span class="day-mode-dot">${trip.days.length}天</span></div>
        <strong>全程</strong>
        <span>${esc(trip.country)}总览</span>
      </button>
      ${trip.days.map((d) => `
        <button type="button" class="day-pill ${state.day === d.day ? "active" : ""}" data-select-day="${d.day}">
          <div class="day-pill-top">
            <small>DAY ${d.day}</small>
            <span class="day-mode-dot">${d.mode === "drive" ? "🚗 自驾" : (d.sunset ? "🌅 " + d.sunset : `${trip.places.filter((p) => p.day === d.day).length}点`)}</span>
          </div>
          <strong>${esc(d.shortDate)}</strong>
          <span>${esc(d.city.split("→")[0].trim())}</span>
        </button>
      `).join("")}
    `;

    const hasGlobalFilter = Boolean(state.q.trim() || state.type !== "all" || state.favOnly);
    const scopeBanner = document.getElementById("trip-search-banner");
    if (hasGlobalFilter && state.day !== null) {
      const cnt = trip.places.filter((p) => matchesPlace(trip, p, state.q, state.type, state.favOnly)).length;
      scopeBanner.hidden = false;
      scopeBanner.innerHTML = `
        <span>当前正在<strong>全 ${trip.days.length} 天</strong>范围内筛选匹配点位（共找到 ${cnt} 处）</span>
        <button type="button" class="text-btn" id="clear-scope-filters">恢复查看第 ${state.day} 天</button>
      `;
    } else {
      scopeBanner.hidden = true;
    }

    const daysToRender = (hasGlobalFilter || state.day === null)
      ? trip.days
      : trip.days.filter((d) => d.day === state.day);

    const timeline = document.getElementById("trip-timeline");
    let renderedCount = 0;
    const htmlParts = [];

    for (const d of daysToRender) {
      const places = trip.places
        .filter((p) => p.day === d.day && matchesPlace(trip, p, state.q, state.type, state.favOnly))
        .sort((a, b) => a.order - b.order);

      if (hasGlobalFilter && !places.length) continue;
      renderedCount += places.length;

      const dayRouteUrl = buildDayGoogleMapsRoute(trip, d);
      const showSunBar = Boolean(d.sunrise || d.sunset);

      htmlParts.push(`
        <section class="day-section" id="day-${d.day}">
          <div class="day-banner">
            <div class="day-banner-top">
              <div>
                <div class="day-mode-badge ${d.mode === "drive" ? "drive" : ""}">
                  DAY ${d.day}${d.shortDate !== `D${d.day}` ? ` · ${d.shortDate} ${d.weekday}` : ""} · ${esc(d.modeLabel)}
                </div>
                <h2>${highlight(d.title, state.q)}</h2>
                <p class="day-sub">${highlight(d.subtitle, state.q)}</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="outlined-btn small-btn" data-add-place-day="${d.day}">＋ 本日加点</button>
                <a class="gmaps-btn" href="${dayRouteUrl}" target="_blank" rel="noopener">🧭 Google 当日路线 ↗</a>
              </div>
            </div>
            ${showSunBar ? `
              <div class="sun-water-bar">
                <div class="sw-pill">
                  <small>🌤️ 当日日出（不早起）</small>
                  <strong>${esc(d.sunrise)} 当地时间</strong>
                </div>
                <div class="sw-pill sunset">
                  <small>🌅 黄金日落 ${esc(d.sunset)}</small>
                  <strong>${esc(d.sunsetSpot)}</strong>
                </div>
                <div class="sw-pill water">
                  <small>🌊 今日海 / 河亮点</small>
                  <strong>${esc(d.waterHighlight)}</strong>
                </div>
              </div>
            ` : ""}
            <div class="minimap-wrap ${state.day !== null ? "is-single" : ""}" data-open-map-day="${d.day}" role="button" tabindex="0" aria-label="点击打开 Day ${d.day} 地图探索">
              <div class="minimap-canvas" data-minimap-day="${d.day}"></div>
              <div class="minimap-overlay">
                <span class="minimap-tag">📍 Day ${d.day} · ${places.length} 个点位路线预览</span>
                <span class="minimap-cta">🗺️ 点击进入地图探索 ↗</span>
              </div>
            </div>
          </div>

          ${places.length
            ? places.map((p) => renderPlaceCard(p, state.q)).join("")
            : `<div class="empty-state" style="padding:24px;">
                 <p>Day ${d.day} 还没有安排具体点位，点右上方「＋ 本日加点」即可把想看的风景和日落加进来。</p>
                 <button type="button" class="outlined-btn small-btn" style="margin-top:10px;" data-add-place-day="${d.day}">＋ 添加第一个点位</button>
               </div>`}
        </section>
      `);
    }

    if (hasGlobalFilter && !renderedCount) {
      timeline.innerHTML = `
        <div class="empty-state">
          <p>没有找到符合条件的点位，试试换个关键词或重置筛选。</p>
          <button type="button" class="outlined-btn" id="empty-reset-btn" style="margin-top:12px;">重置全部筛选</button>
        </div>
      `;
    } else {
      timeline.innerHTML = htmlParts.join("");
    }

    renderTripSidebar(trip);
    renderStays(trip);
    mountMiniMaps();
  }

  function renderPlaceCard(p, query) {
    const saved = state.favs.has(p.id);
    const typeInfo = TYPE_META[p.type] || { badge: "地点" };
    return `
      <article class="place-card ${p.sunsetHighlight ? "is-sunset" : ""} ${p.optional ? "is-optional" : ""}">
        <button type="button" class="pin-badge type-${p.type}" data-jump-map="${p.id}" title="在地图上定位">
          ${p.order}
        </button>
        <div>
          <div class="card-top">
            <div>
              <div class="card-time">${highlight(p.time || "自由安排", query)}${p.duration ? ` · ${esc(p.duration)}` : ""}</div>
              <button type="button" class="card-title-btn" data-open-place="${p.id}">
                ${highlight(p.name, query)}
              </button>
              <div class="card-en">${highlight(p.enName || p.city || "", query)}${p.rating ? ` · ★ ${p.rating}` : ""}</div>
            </div>
            <button type="button" class="fav-btn ${saved ? "saved" : ""}" data-toggle-fav="${p.id}" aria-label="${saved ? "取消收藏" : "收藏"}">
              ${saved ? "★" : "☆"}
            </button>
          </div>

          <div class="card-badges">
            ${p.sunsetHighlight ? `<span class="badge sunset">🌅 黄金日落机位</span>` : `<span class="badge">${typeInfo.badge}</span>`}
            ${p.waterHighlight ? `<span class="badge water">🌊 海 / 河风光</span>` : ""}
            ${p.photos && p.photos.length ? `<span class="badge photo">📷 ${p.photos.length} 张实拍</span>` : ""}
            ${p.photoGuide ? `<span class="badge photo">📸 机位与姿势</span>` : ""}
            ${renderBookingBadge(p)}
            ${p.optional ? `<span class="badge optional">备选 · 可按心情取舍</span>` : ""}
            ${p.isCustom ? `<span class="badge">自建点位</span>` : ""}
            ${(p.tags || []).slice(0, 2).map((t) => `<span class="badge">${highlight(t, query)}</span>`).join("")}
          </div>

          <p class="card-desc">${highlight(p.desc || "", query)}</p>

          ${renderBookingCallout(p)}

          ${p.tips ? `<div class="card-tip"><strong>Tips：</strong>${highlight(p.tips, query)}</div>` : ""}

          ${p.photos && p.photos.length ? `
            <div class="memory-box">
              <div class="memory-box-head">
                <span>📷 7 &amp; mo 实拍回忆（${p.photos.length} 张）</span>
                <small>点击任意照片看大图</small>
              </div>
              <div class="memory-grid ${p.photos.length === 1 ? "is-one" : p.photos.length === 2 ? "is-two" : ""}">
                ${p.photos.map((ph, idx) => `
                  <button type="button" class="memory-tile" data-zoom-src="${esc(ph.src)}" data-zoom-cap="${esc(p.name)} · ${esc(ph.caption || `实拍 #${idx + 1}`)}">
                    <img src="${esc(ph.src)}" alt="${esc(ph.caption || p.name)}" loading="lazy" />
                    ${ph.caption ? `<span class="memory-cap">${esc(ph.caption)}</span>` : ""}
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ""}

          ${p.photoGuide ? `
            <div class="photo-guide-box">
              <div class="photo-guide-head">
                <span>📸 机位实景参考 · 拍照姿势与穿搭</span>
              </div>
              ${p.photoGuide.image ? `
                <button type="button" class="photo-guide-thumb" data-zoom-src="${esc(p.photoGuide.image)}" data-zoom-cap="${esc(p.name)} · 实景机位参考">
                  <img src="${esc(p.photoGuide.image)}" alt="${esc(p.name)} 实景机位参考" loading="lazy" />
                  <span class="photo-thumb-badge">📷 实景机位 · 点击看大图</span>
                  <span class="photo-thumb-badge is-right">详情可贴私密样片</span>
                </button>
              ` : ""}
              <div><b>📐 机位：</b>${highlight(p.photoGuide.spot, query)}</div>
              <div><b>💃 姿势：</b>${highlight(p.photoGuide.pose, query)}</div>
              <div><b>🧥 穿搭：</b>${highlight(p.photoGuide.outfit, query)}${renderSwatchesHtml(p.photoGuide.palette)}</div>
            </div>
          ` : ""}

          <div class="card-links">
            <button type="button" data-open-place="${p.id}">详情与 Google 实景 ↗</button>
            <button type="button" data-jump-map="${p.id}">地图定位</button>
            <a class="gmaps-inline" href="${gmapsNavUrl(p.lat, p.lng)}" target="_blank" rel="noopener">Google 导航 ↗</a>
            ${p.photoGuide ? `<a class="xhs-inline" href="${xhsSearchUrl(p.photoGuide.xhsQuery)}" target="_blank" rel="noopener">📕 小红书实拍 ↗</a>` : ""}
            ${p.bookingUrl ? `<a href="${esc(p.bookingUrl)}" target="_blank" rel="noopener">官方预约 ↗</a>` : ""}
            ${p.isCustom ? `<button type="button" style="color:var(--rust);" data-del-place="${esc(p.id)}">删除</button>` : ""}
          </div>
        </div>
      </article>
    `;
  }

  function renderTripSidebar(trip) {
    const sb = document.getElementById("trip-sidebar");
    if (state.day === null) {
      sb.innerHTML = `
        <div class="side-card">
          <div class="eyebrow">TRIP OVERVIEW</div>
          <h3>${esc(trip.meta.title)}</h3>
          <div class="minimap-wrap is-sidebar" data-open-map-day="all" role="button" tabindex="0" aria-label="点击打开全程地图探索">
            <div class="minimap-canvas" data-minimap-day="all"></div>
            <div class="minimap-overlay">
              <span class="minimap-tag">🗺️ 全程路线总览</span>
              <span class="minimap-cta">放大探索 ↗</span>
            </div>
          </div>
          <div class="side-row">
            <strong>行程概况</strong>
            ${esc(trip.summary)}
          </div>
          ${trip.id === "portugal-2027" ? `
            <div class="side-row">
              <strong>🚗 自驾窗口（4天同店取还）</strong>
              2/10 09:00 取车 → 2/13 17:00 还车<br/>SIXT Lisbon / Tivoli
            </div>
            <div class="side-row">
              <strong>🌅 2月日出日落</strong>
              日出 07:29–07:38 · 日落 18:00–18:12
            </div>
          ` : `
            <div class="side-row">
              <strong>当前进度</strong>
              已安排 ${trip.places.length} 个点位 · ${trip.stays.length} 处住宿 · ${trip.bookings.length} 项待办
            </div>
          `}
          <div class="side-actions">
            ${trip.meta.articleUrl ? `<a class="article-btn" href="${esc(trip.meta.articleUrl)}" target="_blank" rel="noopener">📖 阅读公众号游记全文 ↗</a>` : ""}
            <a class="gmaps-btn" href="${buildTripOverviewGoogleMapsUrl(trip)}" target="_blank" rel="noopener">🧭 Google Maps 打开全程路线 ↗</a>
            <button type="button" class="outlined-btn" data-nav="map">🗺️ 在站内地图探索</button>
            <button type="button" class="outlined-btn" id="print-trip-btn">🖨️ 打印 / 存为 PDF</button>
          </div>
        </div>
        <div class="side-card side-note-card">
          <div class="eyebrow">7 &amp; MO NOTE</div>
          <p>${trip.meta.journalNote
            ? esc(trip.meta.journalNote)
            : (trip.id === "portugal-2027"
              ? "2 月大西洋海风偏大（罗卡角、纳扎雷、盖亚高台），请随车常备防风外套；杜罗河谷品酒日请务必上午自驾，下午停车后专心微醺看晚霞。"
              : "随时点击「＋ 添加地点」粘贴 Google Maps 链接，即可自动解析坐标并同步更新小地图与导航路线。")}</p>
        </div>
        ${trip.photoPackingGuide && trip.photoPackingGuide.length ? `
          <div class="side-card side-note-card">
            <div class="eyebrow">OUTFIT &amp; PHOTO CHEAT SHEET</div>
            <h3 style="font-size:15.5px;margin-bottom:4px;">🧥 2月双人穿搭与拍照速查</h3>
            <div class="outfit-list">
              ${trip.photoPackingGuide.map((item) => `
                <div class="outfit-item">
                  <strong>${esc(item.zone)}</strong>
                  <span class="outfit-palette">🎨 ${esc(item.palette)}</span>
                  <span class="outfit-tip">${esc(item.tip)}</span>
                </div>
              `).join("")}
            </div>
          </div>
        ` : ""}
      `;
    } else {
      const d = trip.days.find((x) => x.day === state.day) || trip.days[0];
      const dayPlaces = trip.places.filter((p) => p.day === d.day).sort((a, b) => a.order - b.order);
      sb.innerHTML = `
        <div class="side-card">
          <div class="eyebrow">TODAY, AT A GLANCE · DAY ${d.day}</div>
          <h3>${esc(d.shortDate)} ${esc(d.weekday)} · ${esc(d.city)}</h3>
          <div class="side-row">
            <strong>交通方式</strong>
            ${esc(d.transport)}
          </div>
          <div class="side-row">
            <strong>今晚入住</strong>
            ${esc(d.stay)}
          </div>
          <div class="side-row">
            <strong>顺向顺序（点击看详情）</strong>
            <div class="side-route-pills">
              ${dayPlaces.length ? dayPlaces.map((p) => `
                <button type="button" class="side-route-pill" data-open-place="${p.id}">
                  ${p.order}. ${esc(p.name)}
                </button>
              `).join("") : `<span style="color:var(--muted);">暂未添加点位</span>`}
            </div>
          </div>
          <div class="side-actions">
            <a class="gmaps-btn" href="${buildDayGoogleMapsRoute(trip, d)}" target="_blank" rel="noopener">🧭 Google Maps 当日多点导航 ↗</a>
            <button type="button" class="outlined-btn" data-open-map-day="${d.day}">🗺️ 在地图看这一天</button>
            <button type="button" class="outlined-btn" id="print-trip-btn">🖨️ 打印当前行程</button>
          </div>
        </div>
        <div class="side-card side-note-card">
          <div class="eyebrow">TODAY'S RHYTHM</div>
          <p>${esc(d.slowNote)}</p>
        </div>
      `;
    }
  }

  function renderStays(trip) {
    const grid = document.getElementById("stay-grid");
    if (!trip.stays.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;padding:24px;">
          <p>当前旅程还没有记录住宿，点击右上角「＋ 添加住宿」可随时记下心仪的酒店或民宿。</p>
        </div>
      `;
      return;
    }
    grid.innerHTML = trip.stays.map((s) => `
      <article class="stay-card">
        <div>
          <div class="stay-dates">${esc(s.dates)}</div>
          <h3>${esc(s.cnName)}</h3>
          ${s.name ? `<span class="stay-en">${esc(s.name)}</span>` : ""}
          <p class="stay-info">${esc(s.highlight || "")}</p>
          ${s.parking ? `<div class="stay-parking">🅿️ ${esc(s.parking)}</div>` : ""}
        </div>
        <div class="stay-links">
          ${s.lat && s.lng ? `<a href="${gmapsNavUrl(s.lat, s.lng)}" target="_blank" rel="noopener">Google 导航 ↗</a>` : ""}
          ${s.lat && s.lng ? `<a href="${appleMapsUrl(s.name || s.cnName, s.lat, s.lng)}" target="_blank" rel="noopener">Apple 地图 ↗</a>` : ""}
          ${s.phone ? `<a href="tel:${esc(s.phone)}">致电酒店</a>` : ""}
          ${s.isCustom ? `<button type="button" style="color:var(--rust);" data-del-stay="${esc(s.id)}">删除</button>` : ""}
        </div>
      </article>
    `).join("");
  }

  // ==================== MAP VIEW ====================
  function initMapIfNeeded() {
    if (map) return;
    map = L.map("leaflet-map", {
      zoomControl: true,
      scrollWheelZoom: true
    }).setView([39.9, -8.5], 7);

    routesLayer = L.layerGroup().addTo(map);
    markersLayer = L.layerGroup().addTo(map);
    applyMapLayer(state.layerKey);

    map.on("moveend", () => {
      if (state.mapInBounds) renderMapListOnly();
    });
  }

  function applyMapLayer(layerKey) {
    if (!TILE_LAYERS[layerKey]) layerKey = "google_road";
    state.layerKey = layerKey;
    saveJSON(KEYS.layer, layerKey);
    tileErrorCount = 0;

    document.querySelectorAll(".layer-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.layer === layerKey);
    });

    const notice = document.getElementById("map-tile-notice");
    notice.hidden = true;
    if (currentTileLayer && map) map.removeLayer(currentTileLayer);

    if (map) {
      const cfg = TILE_LAYERS[layerKey];
      currentTileLayer = L.tileLayer(cfg.url, {
        subdomains: cfg.subdomains,
        maxZoom: 19,
        attribution: cfg.attribution
      });
      currentTileLayer.on("tileerror", () => {
        tileErrorCount += 1;
        if (tileErrorCount >= 4 && state.layerKey.startsWith("google_")) {
          notice.textContent = "当前网络无法直连 Google 地图瓦片，已自动为你切换至 OpenStreetMap 街道图。";
          notice.hidden = false;
          applyMapLayer("osm");
        }
      });
      currentTileLayer.addTo(map);
    }
  }

  function getFilteredMapPlaces(trip) {
    return trip.places.filter((p) => {
      if (state.mapRegion !== "all" && p.region !== state.mapRegion) return false;
      if (state.mapDay !== "all" && p.day !== Number(state.mapDay)) return false;
      return matchesPlace(trip, p, state.mapQ, state.mapType, false);
    });
  }

  function renderMapView(focusSelected) {
    if (!map) return;
    const trip = getActiveTrip();

    document.getElementById("map-eyebrow").textContent = `GOOGLE MAPS EXPLORER · ${(trip.countryEn || trip.country).toUpperCase()}`;
    document.getElementById("map-heading").textContent = `${trip.country} · 地图探索`;

    // Refresh region chips & day selector for active trip
    const regions = ["all", ...Array.from(new Set(trip.places.map((p) => p.region).filter(Boolean)))];
    if (!regions.includes(state.mapRegion)) state.mapRegion = "all";
    document.getElementById("map-region-chips").innerHTML = regions.map((r) => `
      <button type="button" class="chip ${r === state.mapRegion ? "active" : ""}" data-map-region="${esc(r)}">
        ${r === "all" ? "全部区域" : esc(r)}
      </button>
    `).join("");

    const daySel = document.getElementById("map-day-select");
    daySel.innerHTML = `
      <option value="all">全程路线（${trip.days.length}天）</option>
      ${trip.days.map((d) => `<option value="${d.day}">Day ${d.day} · ${esc(d.shortDate)} ${esc(d.city)}</option>`).join("")}
    `;
    daySel.value = String(state.mapDay);

    document.getElementById("map-search").value = state.mapQ;
    document.getElementById("map-search-clear").hidden = !state.mapQ;
    document.getElementById("map-type-select").value = state.mapType;
    document.getElementById("map-in-bounds").checked = state.mapInBounds;

    const places = getFilteredMapPlaces(trip);
    routesLayer.clearLayers();
    markersLayer.clearLayers();
    markerById.clear();

    const routeBar = document.getElementById("map-route-bar");
    if (state.mapDay === "all") {
      if (trip.loopSegments && trip.loopSegments.length) {
        routeBar.innerHTML = `
          <div class="loop-legend">
            ${trip.loopSegments.map((seg) => `
              <button type="button" class="legend-pill" data-zoom-segment="${seg.id}">
                <span class="legend-swatch" style="background:${seg.color};"></span>
                <span>${esc(seg.name)}</span>
              </button>
            `).join("")}
          </div>
          <a class="gmaps-btn" href="${buildTripOverviewGoogleMapsUrl(trip)}" target="_blank" rel="noopener">🧭 Google Maps 打开全程路线 ↗</a>
        `;
        trip.loopSegments.forEach((seg) => {
          L.polyline(seg.points, {
            color: seg.color,
            weight: seg.dash ? 3.2 : 4.2,
            opacity: 0.85,
            dashArray: seg.dash || undefined
          }).bindTooltip(seg.name, { sticky: true }).addTo(routesLayer);
        });
      } else {
        routeBar.innerHTML = `
          <div>
            <strong>${esc(trip.meta.title)}</strong>
            <span style="margin-left:10px;font-size:12.5px;color:var(--muted);">共 ${trip.places.length} 个点位</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="outlined-btn small-btn" id="map-add-place-btn">＋ 添加新点位</button>
            <a class="gmaps-btn" href="${buildTripOverviewGoogleMapsUrl(trip)}" target="_blank" rel="noopener">🧭 Google Maps 打开路线 ↗</a>
          </div>
        `;
        const ordered = [...trip.places].filter((p) => !p.optional).sort((a, b) => a.day - b.day || a.order - b.order);
        if (ordered.length >= 2) {
          L.polyline(ordered.map((p) => [p.lat, p.lng]), { color: "#0ea5e9", weight: 4, opacity: 0.9 }).addTo(routesLayer);
        }
      }
    } else {
      const d = trip.days.find((x) => x.day === Number(state.mapDay)) || trip.days[0];
      const dayPlaces = trip.places
        .filter((p) => p.day === d.day)
        .sort((a, b) => a.order - b.order);
      const { hasOptional } = drawDayRouteLines(trip, d, dayPlaces, routesLayer, false);

      routeBar.innerHTML = `
        <div>
          <strong>Day ${d.day}（${esc(d.shortDate)}）· ${esc(d.city)}</strong>
          ${d.sunset ? `<span style="margin-left:10px;font-size:12.5px;color:var(--muted);">🌅 日落 ${esc(d.sunset)} · ${esc(d.sunsetSpot)}</span>` : ""}
          ${hasOptional ? `<span style="margin-left:10px;font-size:12px;color:#d97706;font-weight:650;">┅ 橙虚线为可选支线</span>` : ""}
        </div>
        <a class="gmaps-btn" href="${buildDayGoogleMapsRoute(trip, d)}" target="_blank" rel="noopener">🧭 在 Google Maps 开始今日多点导航 ↗</a>
      `;
    }

    places.forEach((p) => {
      const isSelected = p.id === state.selectedPlaceId;
      const label = state.mapDay === "all" ? `D${p.day}` : String(p.order);
      const icon = L.divIcon({
        className: "",
        html: `<div class="custom-pin type-${p.type} ${isSelected ? "selected" : ""}">${label}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
      });
      const marker = L.marker([p.lat, p.lng], { icon });
      marker.bindPopup(`
        <div class="popup-card">
          <small>DAY ${p.day} · ${esc(p.time || "")}</small>
          <strong>${esc(p.name)}</strong>
          <p>${esc((p.desc || "").slice(0, 72))}${(p.desc || "").length > 72 ? "..." : ""}</p>
          <div class="popup-actions">
            <a href="${gmapsNavUrl(p.lat, p.lng)}" target="_blank" rel="noopener">🧭 Google 导航 ↗</a>
            <button type="button" data-open-place="${p.id}">详情与实景</button>
          </div>
        </div>
      `);
      marker.on("click", () => selectMapPlace(p.id, false));
      marker.addTo(markersLayer);
      markerById.set(p.id, marker);
    });

    if (focusSelected && state.selectedPlaceId && markerById.has(state.selectedPlaceId)) {
      const p = trip.places.find((x) => x.id === state.selectedPlaceId);
      map.setView([p.lat, p.lng], 13, { animate: true });
      setTimeout(() => markerById.get(p.id)?.openPopup(), 220);
    } else if (places.length) {
      fitMapToPlaces(places);
    } else {
      map.setView(trip.center || [39.9, -8.5], trip.zoom || 7);
    }

    renderMapSelectedCard();
    renderMapListOnly();
  }

  function fitMapToPlaces(places) {
    if (!map) return;
    const trip = getActiveTrip();
    if (!places.length) {
      map.setView(trip.center || [39.9, -8.5], trip.zoom || 7);
      return;
    }
    if (places.length === 1) {
      map.setView([places[0].lat, places[0].lng], 13);
    } else {
      map.fitBounds(L.latLngBounds(places.map((p) => [p.lat, p.lng])), { padding: [36, 36], maxZoom: 13 });
    }
  }

  function selectMapPlace(id, panToPin = true) {
    state.selectedPlaceId = id;
    syncUrl(false);

    markerById.forEach((m, pid) => {
      const el = m.getElement();
      if (!el) return;
      const pin = el.querySelector(".custom-pin");
      if (pin) pin.classList.toggle("selected", pid === id);
    });

    const trip = getActiveTrip();
    const p = trip.places.find((x) => x.id === id);
    if (p && panToPin && map) {
      map.panTo([p.lat, p.lng], { animate: true });
      markerById.get(id)?.openPopup();
    }
    renderMapSelectedCard();
    renderMapListOnly();
  }

  function renderMapSelectedCard() {
    const trip = getActiveTrip();
    const box = document.getElementById("map-selected-card");
    const mobileBar = document.getElementById("mobile-pin-bar");
    const p = state.selectedPlaceId ? trip.places.find((x) => x.id === state.selectedPlaceId) : null;
    if (!p) {
      box.innerHTML = "";
      mobileBar.hidden = true;
      mobileBar.classList.remove("show");
      return;
    }
    const saved = state.favs.has(p.id);
    box.innerHTML = `
      <div class="selected-card">
        <div class="selected-card-head">
          <div>
            <div class="card-time">DAY ${p.day} · ${esc(p.time || "")} · ${esc(p.city || "")}</div>
            <h4>${esc(p.name)}</h4>
          </div>
          <button type="button" class="fav-btn ${saved ? "saved" : ""}" data-toggle-fav="${p.id}">${saved ? "★" : "☆"}</button>
        </div>
        <p>${esc(p.desc || "")}</p>
        <div class="selected-card-actions">
          <a class="gmaps-btn" style="padding:6px 11px;font-size:12px;" href="${gmapsNavUrl(p.lat, p.lng)}" target="_blank" rel="noopener">🧭 Google 导航 ↗</a>
          <button type="button" class="outlined-btn small-btn" data-open-place="${p.id}">查看详情与实景</button>
        </div>
      </div>
    `;

    mobileBar.hidden = false;
    mobileBar.classList.add("show");
    mobileBar.innerHTML = `
      <div style="min-width:0;">
        <div style="font-size:11px;opacity:0.8;">DAY ${p.day} · ${esc(p.city || "")}</div>
        <strong style="display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(p.name)}</strong>
      </div>
      <div style="display:flex;gap:8px;flex-shrink:0;">
        <a style="background:#ffb82e;color:#18243d;padding:6px 10px;border-radius:8px;font-size:12px;font-weight:700;" href="${gmapsNavUrl(p.lat, p.lng)}" target="_blank" rel="noopener">导航</a>
        <button type="button" style="background:rgba(255,255,255,0.18);color:#fff;padding:6px 10px;border-radius:8px;font-size:12px;" data-open-place="${p.id}">详情</button>
      </div>
    `;
  }

  function renderMapListOnly() {
    const trip = getActiveTrip();
    let places = getFilteredMapPlaces(trip);
    if (state.mapInBounds && map) {
      const b = map.getBounds();
      places = places.filter((p) => b.contains([p.lat, p.lng]));
    }
    document.getElementById("map-list-count").textContent = `${places.length} 个点位`;
    const list = document.getElementById("map-list");
    if (!places.length) {
      list.innerHTML = `
        <div class="empty-state" style="padding:22px;">
          <p>当前旅程/筛选下暂无点位。</p>
          <button type="button" class="outlined-btn small-btn" style="margin-top:10px;" data-add-place-day="1">＋ 添加第一个点位</button>
        </div>
      `;
      return;
    }
    list.innerHTML = places.map((p) => `
      <button type="button" class="map-row ${p.id === state.selectedPlaceId ? "active" : ""}" data-select-map-place="${p.id}">
        <span class="pin-badge type-${p.type}" style="width:28px;height:28px;font-size:11px;margin:0;">
          ${state.mapDay === "all" ? `D${p.day}` : p.order}
        </span>
        <div>
          <strong>${highlight(p.name, state.mapQ)}</strong>
          <small>Day ${p.day} · ${esc(p.city || "")}${p.sunsetHighlight ? " · 🌅 日落" : ""}${p.waterHighlight ? " · 🌊 水景" : ""}</small>
        </div>
        <span style="font-size:13px;color:var(--gold-deep);">${state.favs.has(p.id) ? "★" : ""}</span>
      </button>
    `).join("");
  }

  // ==================== BOOKINGS & TOOLKIT ====================
  function renderBookingsView() {
    const trip = getActiveTrip();
    document.getElementById("bookings-eyebrow").textContent = `TRIP TOOLKIT · ${(trip.countryEn || trip.country).toUpperCase()}`;
    document.getElementById("bookings-heading").textContent = `${trip.country} · 出行工具箱与预约清单`;

    const req = trip.bookings.filter((b) => b.required);
    const doneReq = req.filter((b) => state.bookingStatus[b.id] === "done").length;
    const opt = trip.bookings.filter((b) => !b.required);
    const optHandled = opt.filter((b) => state.bookingStatus[b.id] === "done" || state.bookingStatus[b.id] === "skip").length;
    const pct = req.length ? Math.round((doneReq / req.length) * 100) : 0;

    document.getElementById("toolkit-summary").innerHTML = `
      <div>
        <div class="eyebrow">REQUIRED PROGRESS</div>
        <h3>必办预约与行前项：${doneReq} / ${req.length} 已完成</h3>
        <p style="font-size:12.5px;color:var(--muted);margin-top:4px;">可选备选项已处理 ${optHandled} / ${opt.length}（支持点击右上角随时追加新事项）</p>
      </div>
      <div class="progress-bar-wrap">
        <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;">
          <span>出发准备度</span><span>${pct}%</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </div>
    `;

    const grid = document.getElementById("bookings-grid");
    if (!trip.bookings.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <p>当前旅程还没有预约清单，点击右上角「＋ 添加预约 / 待办」开始记录机票、签证、门票或餐厅订位。</p>
        </div>
      `;
    } else {
      grid.innerHTML = trip.bookings.map((b) => {
        const st = state.bookingStatus[b.id] || "todo";
        const note = state.bookingNotes[b.id] || "";
        return `
          <article class="booking-card status-${st}">
            <div class="booking-head">
              <div>
                <div class="booking-day">${esc(b.dayLabel || "待办")}</div>
                <h3>${esc(b.title)}</h3>
              </div>
              <div class="booking-status-group">
                <button type="button" class="st-btn ${st === "done" ? "active-done" : ""}" data-book-status="${b.id}:done">✓ 已订</button>
                ${!b.required ? `<button type="button" class="st-btn ${st === "skip" ? "active-skip" : ""}" data-book-status="${b.id}:skip">跳过</button>` : ""}
                ${b.isCustom ? `<button type="button" class="st-btn" data-del-booking="${esc(b.id)}">删</button>` : ""}
              </div>
            </div>
            ${b.desc ? `<p>${esc(b.desc)}</p>` : ""}
            <input type="text" class="booking-note-input" data-book-note="${b.id}" value="${esc(note)}" placeholder="记下确认号、预约场次时间或备注..." />
            <div class="booking-foot">
              ${b.placeId ? `<button type="button" class="text-btn" data-open-place="${b.placeId}">查看关联地点 →</button>` : `<span></span>`}
              ${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">官方预约入口 ↗</a>` : ""}
            </div>
          </article>
        `;
      }).join("");
    }

    const logSec = document.getElementById("logistics-section");
    const logGrid = document.getElementById("logistics-grid");
    if (trip.logistics) {
      logSec.hidden = false;
      const { flights, carRental } = trip.logistics;
      logGrid.innerHTML = `
        <div class="log-card">
          <div class="eyebrow">FLIGHTS &amp; TRANSIT VISA</div>
          <h3>✈️ 往返航班与签证速查</h3>
          ${flights.map((f) => `
            <div class="log-item">
              <strong>${esc(f.direction)} · ${esc(f.date)}</strong>
              <div style="color:var(--rust);font-weight:600;margin-bottom:4px;">${esc(f.highlight)}</div>
              <p>${esc(f.details)}</p>
            </div>
          `).join("")}
        </div>
        <div class="log-card">
          <div class="eyebrow">${esc(carRental.eyebrow || "SELF-DRIVE BRIEF")}</div>
          <h3>${esc(carRental.cardTitle || "🚗 自驾与租车速查")}</h3>
          <div class="log-item">
            <strong>${esc(carRental.period)}</strong>
            <div style="color:var(--water);font-weight:600;margin-bottom:4px;">${esc(carRental.branch)} · ${esc(carRental.address)}</div>
            <p>${esc(carRental.referenceQuote)}</p>
          </div>
          <ul class="log-list">
            ${carRental.tips.map((t) => `<li>${esc(t)}</li>`).join("")}
          </ul>
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:14px;">
            <a class="gmaps-btn" href="${gmapsNavUrl(carRental.coords[0], carRental.coords[1])}" target="_blank" rel="noopener">${esc(carRental.navLabel || "🧭 导航去取车门店 ↗")}</a>
            ${carRental.branchUrl ? `<a class="outlined-btn small-btn" href="${esc(carRental.branchUrl)}" target="_blank" rel="noopener">${esc(carRental.branchLabel || "门店官网 ↗")}</a>` : ""}
          </div>
        </div>
      `;
    } else {
      logSec.hidden = true;
    }
  }

  // ==================== MODALS ====================
  function openPlaceModal(id) {
    const found = findPlaceAcrossAllTrips(id);
    if (!found) return;
    const { trip, place: p } = found;
    const d = trip.days.find((x) => x.day === p.day) || { shortDate: `D${p.day}`, weekday: "", sunset: "" };
    const saved = state.favs.has(p.id);
    const embedUrl = `https://maps.google.com/maps?q=${p.lat},${p.lng}&hl=zh-CN&z=15&output=embed`;

    const body = document.getElementById("place-dialog-body");
    body.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="eyebrow">${esc(trip.country)} · DAY ${p.day} · ${esc(d.shortDate)} ${esc(d.weekday)} · ${esc(p.city || "")}</div>
          <h3>${esc(p.name)}</h3>
          <div class="card-en">${esc(p.enName || "")}${p.rating ? ` · ★ ${p.rating}` : ""}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px;">
          <button type="button" class="fav-btn ${saved ? "saved" : ""}" data-toggle-fav="${p.id}" style="font-size:22px;">${saved ? "★" : "☆"}</button>
          <button type="button" class="icon-close" data-close-dialog="place-dialog" aria-label="关闭">×</button>
        </div>
      </div>

      <div class="card-badges">
        ${p.sunsetHighlight ? `<span class="badge sunset">🌅 黄金日落${d.sunset ? " " + d.sunset : ""}</span>` : ""}
        ${p.waterHighlight ? `<span class="badge water">🌊 海 / 河风光</span>` : ""}
        ${renderBookingBadge(p)}
        ${(p.tags || []).map((t) => `<span class="badge">${esc(t)}</span>`).join("")}
      </div>

      <p class="card-desc" style="margin-top:8px;">${esc(p.desc || "")}</p>
      ${renderBookingCallout(p)}
      ${p.tips ? `<div class="card-tip"><strong>实用 Tips：</strong>${esc(p.tips)}</div>` : ""}

      ${p.photoGuide ? `
        <div class="modal-photo-card">
          <div class="modal-photo-card-head">
            <strong>📸 机位实景参考 · 拍照姿势与穿搭</strong>
            <a class="xhs-btn" style="padding:6px 12px;font-size:12px;" href="${xhsSearchUrl(p.photoGuide.xhsQuery)}" target="_blank" rel="noopener">📕 去小红书看实拍 ↗</a>
          </div>
          <div id="modal-photo-gallery" class="modal-photo-gallery is-single"></div>
          <div id="private-photo-toast" class="private-photo-toast"></div>
          <div class="modal-photo-rows">
            <div class="modal-photo-row"><small>📐 最佳机位与构图</small>${esc(p.photoGuide.spot)}</div>
            <div class="modal-photo-row"><small>💃 推荐姿势（单人 / 双人）</small>${esc(p.photoGuide.pose)}</div>
            <div class="modal-photo-row"><small>${esc(p.photoGuide.outfitLabel || "🧥 穿搭配色参考")}</small>${esc(p.photoGuide.outfit)}${renderSwatchesHtml(p.photoGuide.palette)}</div>
          </div>
        </div>
      ` : (p.photos && p.photos.length ? `
        <div class="modal-photo-card">
          <div class="modal-photo-card-head">
            <strong>📷 7 &amp; mo 旅途实拍相册（${p.photos.length} 张）</strong>
          </div>
          <div id="modal-photo-gallery" class="modal-photo-gallery"></div>
          <div id="private-photo-toast" class="private-photo-toast"></div>
        </div>
      ` : "")}

      <div class="modal-meta-grid">
        <div><small>建议时段</small><strong>${esc(p.time || "自由安排")} ${p.duration ? `(${esc(p.duration)})` : ""}</strong></div>
        <div><small>参考费用</small><strong>${esc(p.cost || "视现场而定")}</strong></div>
        <div style="grid-column:1 / -1;"><small>地址与坐标</small><strong>${esc(p.address || p.city || "已标定坐标")} (${Number(p.lat).toFixed(4)}, ${Number(p.lng).toFixed(4)})</strong></div>
      </div>

      <div class="gmaps-embed-box">
        <iframe title="Google Maps 位置预览" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="${embedUrl}"></iframe>
      </div>

      <div class="modal-links">
        <a class="gmaps-btn" href="${gmapsNavUrl(p.lat, p.lng)}" target="_blank" rel="noopener">🧭 Google Maps 导航 ↗</a>
        <a class="outlined-btn small-btn xhs-outline" href="${xhsSearchUrl(p.photoGuide ? p.photoGuide.xhsQuery : `${p.city || trip.country} ${p.name} 拍照`)}" target="_blank" rel="noopener">📕 小红书实拍 ↗</a>
        <a class="outlined-btn small-btn" href="${gmapsSearchUrl(p.enName || p.name, p.lat, p.lng)}" target="_blank" rel="noopener">Google 实景与评价 ↗</a>
        <a class="outlined-btn small-btn" href="${appleMapsUrl(p.enName || p.name, p.lat, p.lng)}" target="_blank" rel="noopener">Apple 地图 ↗</a>
        <button type="button" class="outlined-btn small-btn" data-jump-map="${p.id}">在站内地图定位</button>
        <button type="button" class="outlined-btn small-btn" data-jump-day="${p.day}" data-jump-trip="${esc(trip.id)}">查看 Day ${p.day} 行程</button>
        ${p.bookingUrl ? `<a class="outlined-btn small-btn" style="border-color:var(--rust);color:var(--rust);" href="${esc(p.bookingUrl)}" target="_blank" rel="noopener">官方预约入口 ↗</a>` : ""}
        ${p.phone ? `<a class="outlined-btn small-btn" href="tel:${esc(p.phone)}">致电 ${esc(p.phone)}</a>` : ""}
      </div>
    `;

    activeModalPlaceId = p.id;
    const dlg = document.getElementById("place-dialog");
    if (!dlg.open) dlg.showModal();
    if (p.photoGuide || (p.photos && p.photos.length)) {
      refreshModalPhotoGallery(p);
    }
  }

  function openTripModal(editTripId = null) {
    const form = document.getElementById("trip-form");
    form.reset();
    document.getElementById("tf-error").hidden = true;
    document.getElementById("tf-id").value = "";
    document.getElementById("trip-dialog-title").textContent = "新建一段旅程";

    if (editTripId) {
      const t = state.customTrips.find((x) => x.id === editTripId);
      if (t) {
        document.getElementById("trip-dialog-title").textContent = `编辑旅程 · ${t.country}`;
        document.getElementById("tf-id").value = t.id;
        document.getElementById("tf-title").value = t.meta.title;
        document.getElementById("tf-status").value = t.status;
        document.getElementById("tf-country").value = t.country;
        document.getElementById("tf-country-en").value = t.countryEn || "";
        document.getElementById("tf-start").value = t.start || "";
        document.getElementById("tf-end").value = t.end || "";
        document.getElementById("tf-days").value = t.daysCount || 5;
        document.getElementById("tf-theme").value = t.theme || "sage";
        document.getElementById("tf-lat").value = t.center?.[0] ?? "";
        document.getElementById("tf-lng").value = t.center?.[1] ?? "";
        document.getElementById("tf-summary").value = t.summary || "";
      }
    }
    document.getElementById("trip-dialog").showModal();
  }

  function openAddPlaceModal(defaultDay = null) {
    const trip = getActiveTrip();
    const form = document.getElementById("add-place-form");
    form.reset();
    document.getElementById("ap-error").hidden = true;
    const sel = document.getElementById("ap-day");
    sel.innerHTML = trip.days.map((d) => `<option value="${d.day}">Day ${d.day} · ${esc(d.shortDate)} ${esc(d.city)}</option>`).join("");
    const targetDay = defaultDay || state.day || 1;
    sel.value = String(Math.min(Math.max(1, Number(targetDay)), trip.days.length));
    document.getElementById("ap-city").value = trip.country;
    if (trip.center) {
      document.getElementById("ap-lat").placeholder = String(trip.center[0]);
      document.getElementById("ap-lng").placeholder = String(trip.center[1]);
    }
    document.getElementById("add-place-dialog").showModal();
  }

  function openDrawer() {
    const favItems = Array.from(state.favs).map(findPlaceAcrossAllTrips).filter(Boolean);
    const body = document.getElementById("drawer-body");
    body.innerHTML = `
      <div class="modal-head">
        <div>
          <div class="eyebrow">7 &amp; MO · FAVORITES &amp; FULL ATLAS SYNC</div>
          <h3>双人收藏夹与全站数据同步</h3>
        </div>
        <button type="button" class="icon-close" data-close-dialog="drawer-dialog" aria-label="关闭">×</button>
      </div>

      <div style="margin-bottom:18px;">
        <div class="eyebrow">全部旅程已收藏点位（${favItems.length}）</div>
        ${favItems.length ? favItems.map(({ trip, place: p }) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 10px;background:var(--paper);border-radius:9px;margin-bottom:7px;">
            <button type="button" style="text-align:left;font-weight:600;font-size:13.5px;" data-open-place="${p.id}">
              ${esc(trip.country)} · Day ${p.day} · ${esc(p.name)}
            </button>
            <div style="display:flex;gap:8px;font-size:12px;">
              <a style="color:var(--water);" href="${gmapsNavUrl(p.lat, p.lng)}" target="_blank" rel="noopener">导航</a>
              <button type="button" style="color:var(--rust);" data-toggle-fav="${p.id}">移除</button>
            </div>
          </div>
        `).join("") : `<p style="font-size:13px;color:var(--muted);">还没有收藏点位，点击任意景点右上角的 ☆ 即可加入心愿单。</p>`}
      </div>

      <div style="border-top:1px solid var(--line);padding-top:16px;">
        <div class="eyebrow">SYNC FULL ATLAS WITH PARTNER</div>
        <p style="font-size:12.8px;color:var(--muted);margin-bottom:12px;">一键打包导出所有新建旅程、自定义地点/住宿、收藏夹及预约进度，发给对方在手机上导入即可完全同步。</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="primary-btn compact" id="export-backup-btn">导出全站备份 JSON</button>
          <label class="outlined-btn small-btn" style="cursor:pointer;">
            导入同步文件
            <input type="file" id="import-backup-input" accept="application/json" hidden />
          </label>
        </div>
        <p id="sync-msg" style="font-size:12px;color:var(--green);margin-top:8px;"></p>
      </div>
    `;
    const dlg = document.getElementById("drawer-dialog");
    if (!dlg.open) dlg.showModal();
  }

  // ==================== ACTIONS ====================
  function toggleFav(id) {
    if (state.favs.has(id)) state.favs.delete(id);
    else state.favs.add(id);
    saveJSON(KEYS.favs, Array.from(state.favs));
    updateHeaderBadges();
    if (state.view === "trip") renderTripView();
    if (state.view === "map") {
      renderMapSelectedCard();
      renderMapListOnly();
    }
    if (document.getElementById("place-dialog").open) openPlaceModal(id);
    if (document.getElementById("drawer-dialog").open) openDrawer();
  }

  function ensureTripExtra(tripId) {
    if (!state.tripExtras[tripId]) {
      state.tripExtras[tripId] = { places: [], stays: [], bookings: [] };
    }
    return state.tripExtras[tripId];
  }

  document.addEventListener("click", (e) => {
    const nav = e.target.closest("[data-nav]");
    if (nav) {
      e.preventDefault();
      setView(nav.dataset.nav, { push: true });
      return;
    }

    const openTrip = e.target.closest("[data-open-trip]");
    if (openTrip) {
      switchTrip(openTrip.dataset.openTrip, openTrip.dataset.targetView || "trip");
      return;
    }

    if (e.target.id === "hero-open-active-btn" || e.target.closest("#hero-open-active-btn")) {
      setView("trip", { push: true });
      return;
    }

    if (["open-new-trip-hero", "open-new-trip-btn", "open-new-trip-card"].includes(e.target.id)) {
      openTripModal();
      return;
    }

    const editTrip = e.target.closest("[data-edit-trip]");
    if (editTrip) {
      openTripModal(editTrip.dataset.editTrip);
      return;
    }

    const delTrip = e.target.closest("[data-del-trip]");
    if (delTrip) {
      const tid = delTrip.dataset.delTrip;
      const t = state.customTrips.find((x) => x.id === tid);
      if (t && confirm(`确定删除自定义旅程「${t.meta.title}」吗？`)) {
        state.customTrips = state.customTrips.filter((x) => x.id !== tid);
        delete state.tripExtras[tid];
        saveJSON(KEYS.customTrips, state.customTrips);
        saveJSON(KEYS.tripExtras, state.tripExtras);
        if (state.activeTripId === tid) state.activeTripId = ATLAS.trips[0].id;
        renderHomeView();
        updateHeaderBadges();
      }
      return;
    }

    const statusChip = e.target.closest("[data-trip-status]");
    if (statusChip) {
      state.homeStatus = statusChip.dataset.tripStatus;
      renderHomeView();
      return;
    }

    const presetBtn = e.target.closest("[data-preset]");
    if (presetBtn) {
      const p = PRESETS[presetBtn.dataset.preset];
      if (p) {
        document.getElementById("tf-title").value = p.title;
        document.getElementById("tf-country").value = p.country;
        document.getElementById("tf-country-en").value = p.countryEn;
        document.getElementById("tf-lat").value = p.lat;
        document.getElementById("tf-lng").value = p.lng;
        document.getElementById("tf-theme").value = p.theme;
        document.getElementById("tf-days").value = p.days;
      }
      return;
    }

    if (e.target.id === "open-add-place-btn" || e.target.id === "map-add-place-btn") {
      openAddPlaceModal();
      return;
    }

    const addPlaceDay = e.target.closest("[data-add-place-day]");
    if (addPlaceDay) {
      openAddPlaceModal(Number(addPlaceDay.dataset.addPlaceDay));
      return;
    }

    if (e.target.id === "open-add-stay-btn") {
      document.getElementById("add-stay-form").reset();
      document.getElementById("add-stay-dialog").showModal();
      return;
    }

    if (e.target.id === "open-add-booking-btn") {
      document.getElementById("add-booking-form").reset();
      document.getElementById("add-booking-dialog").showModal();
      return;
    }

    const delPlace = e.target.closest("[data-del-place]");
    if (delPlace) {
      const pid = delPlace.dataset.delPlace;
      const trip = getActiveTrip();
      if (confirm("确定删除这个自定义地点吗？")) {
        const extra = ensureTripExtra(trip.id);
        extra.places = extra.places.filter((p) => p.id !== pid);
        saveJSON(KEYS.tripExtras, state.tripExtras);
        renderTripView();
      }
      return;
    }

    const delStay = e.target.closest("[data-del-stay]");
    if (delStay) {
      const sid = delStay.dataset.delStay;
      const trip = getActiveTrip();
      const extra = ensureTripExtra(trip.id);
      extra.stays = extra.stays.filter((s) => s.id !== sid);
      saveJSON(KEYS.tripExtras, state.tripExtras);
      renderTripView();
      return;
    }

    const delBook = e.target.closest("[data-del-booking]");
    if (delBook) {
      const bid = delBook.dataset.delBooking;
      const trip = getActiveTrip();
      const extra = ensureTripExtra(trip.id);
      extra.bookings = extra.bookings.filter((b) => b.id !== bid);
      saveJSON(KEYS.tripExtras, state.tripExtras);
      updateHeaderBadges();
      renderBookingsView();
      return;
    }

    const closeId = e.target.closest("[data-close-dialog]")?.dataset.closeDialog;
    if (closeId) {
      document.getElementById(closeId)?.close();
      return;
    }

    const openPlace = e.target.closest("[data-open-place]");
    if (openPlace) {
      document.getElementById("drawer-dialog")?.close();
      openPlaceModal(openPlace.dataset.openPlace);
      return;
    }

    const favBtn = e.target.closest("[data-toggle-fav]");
    if (favBtn) {
      e.stopPropagation();
      toggleFav(favBtn.dataset.toggleFav);
      return;
    }

    const jumpMap = e.target.closest("[data-jump-map]");
    if (jumpMap) {
      const pid = jumpMap.dataset.jumpMap;
      const found = findPlaceAcrossAllTrips(pid);
      document.getElementById("place-dialog")?.close();
      if (found) state.activeTripId = found.trip.id;
      setView("map", {
        push: true,
        mapDay: found ? String(found.place.day) : "all",
        selectedPlaceId: pid,
        focusSelected: true
      });
      return;
    }

    const jumpDay = e.target.closest("[data-jump-day]");
    if (jumpDay) {
      document.getElementById("place-dialog")?.close();
      if (jumpDay.dataset.jumpTrip) state.activeTripId = jumpDay.dataset.jumpTrip;
      setView("trip", { push: true, day: Number(jumpDay.dataset.jumpDay) });
      return;
    }

    const openMapDay = e.target.closest("[data-open-map-day]");
    if (openMapDay) {
      state.mapRegion = "all";
      state.mapType = "all";
      state.mapQ = "";
      state.mapInBounds = false;
      setView("map", { push: true, mapDay: openMapDay.dataset.openMapDay, selectedPlaceId: null });
      return;
    }

    const dayPill = e.target.closest("[data-select-day]");
    if (dayPill) {
      const v = dayPill.dataset.selectDay;
      state.day = v === "all" ? null : Number(v);
      syncUrl(false);
      renderTripView();
      return;
    }

    const chip = e.target.closest("#trip-type-chips .chip");
    if (chip) {
      state.type = chip.dataset.type;
      syncUrl(false);
      renderTripView();
      return;
    }

    const mapRegionChip = e.target.closest("[data-map-region]");
    if (mapRegionChip) {
      state.mapRegion = mapRegionChip.dataset.mapRegion;
      renderMapView(false);
      return;
    }

    const layerBtn = e.target.closest(".layer-btn");
    if (layerBtn) {
      applyMapLayer(layerBtn.dataset.layer);
      return;
    }

    const segBtn = e.target.closest("[data-zoom-segment]");
    if (segBtn && map) {
      const seg = (getActiveTrip().loopSegments || []).find((s) => s.id === segBtn.dataset.zoomSegment);
      if (seg) map.fitBounds(L.latLngBounds(seg.points), { padding: [36, 36] });
      return;
    }

    const selectMapRow = e.target.closest("[data-select-map-place]");
    if (selectMapRow) {
      selectMapPlace(selectMapRow.dataset.selectMapPlace, true);
      return;
    }

    const bookStatusBtn = e.target.closest("[data-book-status]");
    if (bookStatusBtn) {
      const [id, st] = bookStatusBtn.dataset.bookStatus.split(":");
      if (state.bookingStatus[id] === st) delete state.bookingStatus[id];
      else state.bookingStatus[id] = st;
      saveJSON(KEYS.bookings, state.bookingStatus);
      updateHeaderBadges();
      renderBookingsView();
      return;
    }

    if (e.target.id === "trip-reset-btn" || e.target.id === "empty-reset-btn" || e.target.id === "clear-scope-filters") {
      state.q = "";
      state.type = "all";
      state.favOnly = false;
      syncUrl(false);
      renderTripView();
      return;
    }

    if (e.target.id === "print-trip-btn") {
      window.print();
      return;
    }

    if (e.target.id === "export-backup-btn") {
      const payload = {
        version: 3,
        exportedAt: new Date().toISOString(),
        favs: Array.from(state.favs),
        bookingStatus: state.bookingStatus,
        bookingNotes: state.bookingNotes,
        customTrips: state.customTrips,
        tripExtras: state.tripExtras
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "7-and-mo-travel-atlas-backup.json";
      a.click();
      document.getElementById("sync-msg").textContent = "已导出全站备份文件，包含所有自建旅程、地点、收藏与预约进度。";
      return;
    }
  });

  // Trip switcher dropdown
  document.getElementById("trip-switcher").addEventListener("change", (e) => {
    switchTrip(e.target.value);
  });

  // Google Maps link auto-parser inputs
  document.getElementById("tf-gmaps").addEventListener("input", (e) => {
    const c = parseGoogleMapsCoords(e.target.value);
    if (c) {
      document.getElementById("tf-lat").value = c.lat.toFixed(4);
      document.getElementById("tf-lng").value = c.lng.toFixed(4);
    }
  });
  document.getElementById("ap-gmaps").addEventListener("input", (e) => {
    const c = parseGoogleMapsCoords(e.target.value);
    if (c) {
      document.getElementById("ap-lat").value = c.lat.toFixed(4);
      document.getElementById("ap-lng").value = c.lng.toFixed(4);
    }
  });
  document.getElementById("tf-start").addEventListener("change", autoCalcTripDays);
  document.getElementById("tf-end").addEventListener("change", autoCalcTripDays);
  function autoCalcTripDays() {
    const s = document.getElementById("tf-start").value;
    const e = document.getElementById("tf-end").value;
    if (s && e && e >= s) {
      const diff = Math.round((new Date(e) - new Date(s)) / 86400000) + 1;
      if (diff >= 1 && diff <= 21) document.getElementById("tf-days").value = diff;
    }
  }

  // Create / Edit Trip Form Submit
  document.getElementById("trip-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const editId = document.getElementById("tf-id").value;
    const title = document.getElementById("tf-title").value.trim();
    const country = document.getElementById("tf-country").value.trim();
    const countryEn = document.getElementById("tf-country-en").value.trim();
    const status = document.getElementById("tf-status").value;
    const start = document.getElementById("tf-start").value;
    const end = document.getElementById("tf-end").value;
    const daysCount = Number(document.getElementById("tf-days").value) || 5;
    const theme = document.getElementById("tf-theme").value;
    const lat = document.getElementById("tf-lat").value;
    const lng = document.getElementById("tf-lng").value;
    const summary = document.getElementById("tf-summary").value.trim();
    const err = document.getElementById("tf-error");

    if (!title || !country) {
      err.textContent = "请填写旅程标题与国家/地区。";
      err.hidden = false;
      return;
    }
    if (start && end && end < start) {
      err.textContent = "返回日期不能早于出发日期。";
      err.hidden = false;
      return;
    }

    if (editId) {
      const idx = state.customTrips.findIndex((t) => t.id === editId);
      if (idx >= 0) {
        const old = state.customTrips[idx];
        const updated = buildCustomTripObject({
          id: old.id,
          title, country, countryEn, status, start, end, daysCount, theme,
          lat: lat !== "" ? Number(lat) : old.center[0],
          lng: lng !== "" ? Number(lng) : old.center[1],
          summary,
          stays: old.stays,
          places: old.places,
          bookings: old.bookings,
          days: old.days.length === daysCount ? old.days : buildDaysSkeleton(daysCount, start, country)
        });
        state.customTrips[idx] = updated;
        saveJSON(KEYS.customTrips, state.customTrips);
        document.getElementById("trip-dialog").close();
        renderHomeView();
        return;
      }
    }

    const newTrip = buildCustomTripObject({
      title, country, countryEn, status, start, end, daysCount, theme,
      lat: lat !== "" ? Number(lat) : 35.6762,
      lng: lng !== "" ? Number(lng) : 139.6503,
      summary
    });
    state.customTrips.push(newTrip);
    saveJSON(KEYS.customTrips, state.customTrips);
    document.getElementById("trip-dialog").close();
    switchTrip(newTrip.id, "trip");
  });

  // Add Place Form Submit
  document.getElementById("add-place-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    const day = Number(document.getElementById("ap-day").value) || 1;
    const type = document.getElementById("ap-type").value;
    const name = document.getElementById("ap-name").value.trim();
    const time = document.getElementById("ap-time").value.trim() || "自由时段";
    const enName = document.getElementById("ap-en").value.trim();
    const city = document.getElementById("ap-city").value.trim() || trip.country;
    const lat = parseFloat(document.getElementById("ap-lat").value);
    const lng = parseFloat(document.getElementById("ap-lng").value);
    const sunsetHighlight = document.getElementById("ap-sunset").checked || type === "sunset";
    const waterHighlight = document.getElementById("ap-water").checked;
    const bookingRequired = document.getElementById("ap-booking").checked;
    const desc = document.getElementById("ap-desc").value.trim();
    const tips = document.getElementById("ap-tips").value.trim();
    const bookingUrl = document.getElementById("ap-url").value.trim();
    const err = document.getElementById("ap-error");

    if (!name || Number.isNaN(lat) || Number.isNaN(lng)) {
      err.textContent = "请填写地点名称及有效经纬度（也可直接粘贴 Google Maps 链接自动解析）。";
      err.hidden = false;
      return;
    }

    const existingSameDay = trip.places.filter((p) => p.day === day);
    const nextOrder = existingSameDay.reduce((m, p) => Math.max(m, p.order || 0), 0) + 1;
    const newPlace = {
      id: `cp-${Date.now()}`,
      isCustom: true,
      day,
      order: nextOrder,
      time,
      name,
      enName: enName || name,
      city,
      region: city,
      type,
      tags: [],
      lat,
      lng,
      address: city,
      desc: desc || "7 & mo 收藏的特别点位。",
      tips,
      bookingRequired,
      bookingUrl,
      optional: false,
      sunsetHighlight,
      waterHighlight
    };

    const extra = ensureTripExtra(trip.id);
    extra.places.push(newPlace);
    saveJSON(KEYS.tripExtras, state.tripExtras);
    document.getElementById("add-place-dialog").close();
    if (state.view === "trip") renderTripView();
    if (state.view === "map") renderMapView(false);
  });

  // Add Stay Form Submit
  document.getElementById("add-stay-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    const cnName = document.getElementById("as-cn").value.trim();
    const dates = document.getElementById("as-dates").value.trim();
    const name = document.getElementById("as-en").value.trim();
    const parking = document.getElementById("as-parking").value.trim();
    const highlightText = document.getElementById("as-highlight").value.trim();
    const coords = parseGoogleMapsCoords(document.getElementById("as-gmaps").value);
    if (!cnName || !dates) return;

    const extra = ensureTripExtra(trip.id);
    extra.stays.push({
      id: `cs-${Date.now()}`,
      isCustom: true,
      cnName,
      name: name || cnName,
      dates,
      parking,
      highlight: highlightText,
      lat: coords ? coords.lat : null,
      lng: coords ? coords.lng : null
    });
    saveJSON(KEYS.tripExtras, state.tripExtras);
    document.getElementById("add-stay-dialog").close();
    renderTripView();
  });

  // Add Booking Form Submit
  document.getElementById("add-booking-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const trip = getActiveTrip();
    const title = document.getElementById("ab-title").value.trim();
    const dayLabel = document.getElementById("ab-day").value.trim() || "行前待办";
    const desc = document.getElementById("ab-desc").value.trim();
    const url = document.getElementById("ab-url").value.trim();
    const required = document.getElementById("ab-req").checked;
    if (!title) return;

    const extra = ensureTripExtra(trip.id);
    extra.bookings.push({
      id: `cb-${Date.now()}`,
      isCustom: true,
      title,
      dayLabel,
      desc,
      url,
      required
    });
    saveJSON(KEYS.tripExtras, state.tripExtras);
    document.getElementById("add-booking-dialog").close();
    updateHeaderBadges();
    renderBookingsView();
  });

  // Backdrop click to close modals
  document.querySelectorAll("dialog.modal, dialog.lightbox-modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // Lightbox close button
  const lightboxCloseBtn = document.getElementById("lightbox-close-btn");
  if (lightboxCloseBtn) {
    lightboxCloseBtn.addEventListener("click", () => {
      document.getElementById("photo-lightbox")?.close();
    });
  }

  // Click delegation for photo zoom & deleting private local reference photos
  document.addEventListener("click", async (e) => {
    const delBtn = e.target.closest?.("[data-del-private-photo]");
    if (delBtn) {
      e.preventDefault();
      e.stopPropagation();
      const photoId = delBtn.dataset.delPrivatePhoto;
      await PrivatePhotoDB.remove(photoId);
      if (activeModalPlaceId) {
        const found = findPlaceAcrossAllTrips(activeModalPlaceId);
        if (found) await refreshModalPhotoGallery(found.place, "已移除该本地参考图");
      }
      return;
    }
    const zoomEl = e.target.closest?.("[data-zoom-src]");
    if (zoomEl) {
      e.preventDefault();
      openLightbox(zoomEl.dataset.zoomSrc, zoomEl.dataset.zoomCap || "");
    }
  });

  // Upload & Drag-and-drop for private local reference photos
  document.addEventListener("change", (e) => {
    if (e.target.id === "local-photo-input" && e.target.files?.length && activeModalPlaceId) {
      saveLocalFilesToPlace(e.target.files, activeModalPlaceId);
      e.target.value = "";
    }
  });

  document.addEventListener("dragover", (e) => {
    const dz = e.target.closest?.("#local-photo-dropzone");
    if (dz) {
      e.preventDefault();
      dz.classList.add("dragover");
    }
  });

  document.addEventListener("dragleave", (e) => {
    const dz = e.target.closest?.("#local-photo-dropzone");
    if (dz) dz.classList.remove("dragover");
  });

  document.addEventListener("drop", (e) => {
    const dz = e.target.closest?.("#local-photo-dropzone");
    if (dz && activeModalPlaceId) {
      e.preventDefault();
      dz.classList.remove("dragover");
      if (e.dataTransfer?.files?.length) {
        saveLocalFilesToPlace(e.dataTransfer.files, activeModalPlaceId);
      }
    }
  });

  // Cmd+V / Ctrl+V instant clipboard screenshot paste when spot detail modal is open
  document.addEventListener("paste", (e) => {
    const placeDlg = document.getElementById("place-dialog");
    if (!placeDlg || !placeDlg.open || !activeModalPlaceId) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const items = e.clipboardData?.items;
    if (!items) return;
    const imgFiles = [];
    for (const item of Array.from(items)) {
      if (item.type && item.type.startsWith("image/")) {
        const f = item.getAsFile();
        if (f) imgFiles.push(f);
      }
    }
    if (imgFiles.length) {
      e.preventDefault();
      saveLocalFilesToPlace(imgFiles, activeModalPlaceId);
    }
  });

  // Search & Filter listeners
  let tripTimer = null;
  document.getElementById("trip-search").addEventListener("input", (e) => {
    clearTimeout(tripTimer);
    tripTimer = setTimeout(() => {
      state.q = e.target.value;
      syncUrl(false);
      renderTripView();
    }, 150);
  });
  document.getElementById("trip-search-clear").addEventListener("click", () => {
    state.q = "";
    syncUrl(false);
    renderTripView();
  });
  document.getElementById("trip-fav-only").addEventListener("change", (e) => {
    state.favOnly = e.target.checked;
    renderTripView();
  });

  let mapTimer = null;
  document.getElementById("map-search").addEventListener("input", (e) => {
    clearTimeout(mapTimer);
    mapTimer = setTimeout(() => {
      state.mapQ = e.target.value;
      renderMapView(false);
    }, 150);
  });
  document.getElementById("map-search-clear").addEventListener("click", () => {
    state.mapQ = "";
    renderMapView(false);
  });
  document.getElementById("map-day-select").addEventListener("change", (e) => {
    state.mapDay = e.target.value;
    state.selectedPlaceId = null;
    syncUrl(false);
    renderMapView(false);
  });
  document.getElementById("map-type-select").addEventListener("change", (e) => {
    state.mapType = e.target.value;
    renderMapView(false);
  });
  document.getElementById("map-in-bounds").addEventListener("change", (e) => {
    state.mapInBounds = e.target.checked;
    renderMapListOnly();
  });
  document.getElementById("map-fit-btn").addEventListener("click", () => {
    fitMapToPlaces(getFilteredMapPlaces(getActiveTrip()));
  });

  document.addEventListener("input", (e) => {
    const id = e.target.dataset?.bookNote;
    if (id) {
      state.bookingNotes[id] = e.target.value;
      saveJSON(KEYS.notes, state.bookingNotes);
    }
  });

  // Full Atlas Backup Import
  document.addEventListener("change", (e) => {
    if (e.target.id === "import-backup-input" && e.target.files?.[0]) {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(String(reader.result));
          if (Array.isArray(obj.favs)) state.favs = new Set(obj.favs);
          if (obj.bookingStatus && typeof obj.bookingStatus === "object") state.bookingStatus = obj.bookingStatus;
          if (obj.bookingNotes && typeof obj.bookingNotes === "object") state.bookingNotes = obj.bookingNotes;
          if (Array.isArray(obj.customTrips)) state.customTrips = obj.customTrips;
          if (obj.tripExtras && typeof obj.tripExtras === "object") state.tripExtras = obj.tripExtras;
          saveJSON(KEYS.favs, Array.from(state.favs));
          saveJSON(KEYS.bookings, state.bookingStatus);
          saveJSON(KEYS.notes, state.bookingNotes);
          saveJSON(KEYS.customTrips, state.customTrips);
          saveJSON(KEYS.tripExtras, state.tripExtras);
          updateHeaderBadges();
          openDrawer();
          if (state.view === "home") renderHomeView();
          if (state.view === "trip") renderTripView();
          if (state.view === "map") renderMapView(false);
          if (state.view === "bookings") renderBookingsView();
          document.getElementById("sync-msg").textContent = "导入成功！全部旅程、自定义点位与预约进度已同步。";
        } catch {
          document.getElementById("sync-msg").textContent = "备份文件格式无效，请重新选择。";
        }
      };
      reader.readAsText(e.target.files[0]);
    }
  });

  document.getElementById("open-drawer-btn").addEventListener("click", openDrawer);

  document.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && e.target.closest?.(".minimap-wrap[data-open-map-day]")) {
      e.preventDefault();
      e.target.closest(".minimap-wrap[data-open-map-day]").click();
      return;
    }
    if (e.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) {
      if (state.view === "trip") {
        e.preventDefault();
        document.getElementById("trip-search").focus();
      } else if (state.view === "map") {
        e.preventDefault();
        document.getElementById("map-search").focus();
      }
    }
  });

  window.addEventListener("popstate", () => {
    parseUrl();
    setView(state.view, { push: false, noScroll: true });
  });

  // ==================== BOOT ====================
  parseUrl();
  updateHeaderBadges();
  setView(state.view, { push: false, noScroll: true, focusSelected: Boolean(state.selectedPlaceId) });
})();
