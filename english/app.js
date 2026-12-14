(function () {
  "use strict";

  const DATA = window.ABROAD_ENGLISH_DATA;
  const LEXICON = window.ABROAD_LEXICON || { phrases: [], words: {} };
  const SORTED_PHRASES = [...(LEXICON.phrases || [])].sort((a, b) => b.term.length - a.term.length);
  const PHRASE_MAP = new Map(SORTED_PHRASES.map((p) => [p.term.toLowerCase(), p]));
  const STORAGE_KEY = "goabroad-english-v1";

  // ==================== PERSISTENCE ====================
  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }

  function loadStore() {
    const fallback = {
      mastered: [],
      mistakes: [],
      customSentences: [],
      accent: "en-US",
      rate: 0.96,
      autoAudio: true,
      streak: 1,
      lastStudyDate: todayKey(),
      todayDate: todayKey(),
      todayCount: 0
    };
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return { ...fallback, ...parsed };
    } catch {
      return fallback;
    }
  }

  const store = loadStore();
  const today = todayKey();
  if (store.todayDate !== today) {
    // Update streak
    const prev = new Date(store.lastStudyDate + "T00:00:00");
    const cur = new Date(today + "T00:00:00");
    const diffDays = Math.round((cur - prev) / 86400000);
    if (diffDays === 1) store.streak = (store.streak || 0) + 1;
    else if (diffDays > 1) store.streak = 1;
    store.todayDate = today;
    store.todayCount = 0;
  }

  const state = {
    view: "home",
    category: "all",
    search: "",
    activeMode: "dictation", // study | cloze | dictation
    queueType: "scenario", // scenario | mistakes | random
    activeScenarioId: DATA.scenarios[0].id,
    queueItems: [],
    currentIndex: 0,
    passedCurrent: false,
    showHint: false,
    showAnswer: false,
    mastered: new Set(store.mastered || []),
    mistakes: new Set(store.mistakes || []),
    customSentences: Array.isArray(store.customSentences) ? store.customSentences : []
  };

  function persist() {
    store.mastered = Array.from(state.mastered);
    store.mistakes = Array.from(state.mistakes);
    store.customSentences = state.customSentences;
    store.lastStudyDate = todayKey();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {}
  }

  // ==================== DATA ACCESSORS ====================
  function getAllScenarios() {
    return DATA.scenarios.map((sc) => {
      const extras = state.customSentences.filter((c) => c.scenarioId === sc.id);
      return {
        ...sc,
        sentences: [...sc.sentences, ...extras]
      };
    });
  }

  function getAllSentencesFlat() {
    const list = [];
    for (const sc of getAllScenarios()) {
      for (const s of sc.sentences) {
        list.push({ ...s, scenarioId: sc.id, scenarioTitle: sc.title, scenarioIcon: sc.icon });
      }
    }
    return list;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ==================== TEXT NORMALIZATION & DIFF ENGINE ====================
  const CONTRACTIONS = [
    [/\bi'm\b/g, "i am"],
    [/\bi'd\b/g, "i would"],
    [/\bi'll\b/g, "i will"],
    [/\bi've\b/g, "i have"],
    [/\bwe're\b/g, "we are"],
    [/\bwe'd\b/g, "we would"],
    [/\bwe'll\b/g, "we will"],
    [/\bwe've\b/g, "we have"],
    [/\byou're\b/g, "you are"],
    [/\byou'd\b/g, "you would"],
    [/\byou'll\b/g, "you will"],
    [/\byou've\b/g, "you have"],
    [/\bthey're\b/g, "they are"],
    [/\bthey've\b/g, "they have"],
    [/\bthey'll\b/g, "they will"],
    [/\bit's\b/g, "it is"],
    [/\bit'll\b/g, "it will"],
    [/\bthat's\b/g, "that is"],
    [/\bthere's\b/g, "there is"],
    [/\bhere's\b/g, "here is"],
    [/\bwhat's\b/g, "what is"],
    [/\bwhere's\b/g, "where is"],
    [/\bwhen's\b/g, "when is"],
    [/\bhow's\b/g, "how is"],
    [/\bwho's\b/g, "who is"],
    [/\blet's\b/g, "let us"],
    [/\beveryone's\b/g, "everyone is"],
    [/\bdon't\b/g, "do not"],
    [/\bdoesn't\b/g, "does not"],
    [/\bdidn't\b/g, "did not"],
    [/\bcan't\b/g, "cannot"],
    [/\bwon't\b/g, "will not"],
    [/\bisn't\b/g, "is not"],
    [/\baren't\b/g, "are not"],
    [/\bwasn't\b/g, "was not"],
    [/\bweren't\b/g, "were not"],
    [/\bhaven't\b/g, "have not"],
    [/\bhasn't\b/g, "has not"],
    [/\bcouldn't\b/g, "could not"],
    [/\bwouldn't\b/g, "would not"],
    [/\bshouldn't\b/g, "should not"],
    [/\bgonna\b/g, "going to"],
    [/\bwanna\b/g, "want to"],
    [/\bgotta\b/g, "got to"],
    [/\bkinda\b/g, "kind of"],
    [/\bsorta\b/g, "sort of"],
    [/\btill\b/g, "until"],
    [/\b'til\b/g, "until"],
    [/\blong's\b/g, "long is"],
    [/\btime's\b/g, "time is"],
    [/\broom's\b/g, "room is"],
    [/\breservation's\b/g, "reservation is"],
    [/\bstomach's\b/g, "stomach has"]
  ];

  function tokenizeNormalized(str) {
    let s = String(str || "")
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/-/g, " ");
    for (const [re, rep] of CONTRACTIONS) {
      s = s.replace(re, rep);
    }
    s = s.replace(/[^a-z0-9'\s]/g, " ");
    return s.split(/\s+/).filter(Boolean);
  }

  // Word-level LCS diff so missing/extra words stay aligned cleanly
  function diffWords(targetStr, userStr) {
    const expected = tokenizeNormalized(targetStr);
    const actual = tokenizeNormalized(userStr);
    const m = expected.length;
    const n = actual.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        if (expected[i] === actual[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }

    const tokens = [];
    let i = 0;
    let j = 0;
    let matched = 0;
    while (i < m && j < n) {
      if (expected[i] === actual[j]) {
        tokens.push({ kind: "ok", text: expected[i] });
        matched++;
        i++;
        j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        tokens.push({ kind: "expect", text: expected[i] });
        i++;
      } else {
        tokens.push({ kind: "wrong", text: actual[j] });
        j++;
      }
    }
    while (i < m) {
      tokens.push({ kind: "expect", text: expected[i++] });
    }
    while (j < n) {
      tokens.push({ kind: "wrong", text: actual[j++] });
    }

    const exactPass = matched === m && actual.length === m;
    const accuracy = m ? Math.round((matched / Math.max(m, n)) * 100) : 0;
    return { exactPass, accuracy, tokens, expectedCount: m };
  }

  function buildFirstLetterHint(text) {
    return String(text || "").replace(/[A-Za-z]+/g, (word) => {
      if (word.length <= 1) return word;
      return word[0] + "_".repeat(Math.min(word.length - 1, 6));
    });
  }

  function getClozeTarget(item) {
    if (item.blank && item.en.toLowerCase().includes(item.blank.toLowerCase())) {
      return item.blank;
    }
    const words = item.en.split(/\s+/);
    const start = Math.max(1, Math.floor(words.length / 3));
    return words.slice(start, start + 3).join(" ").replace(/[.,?!]+$/, "");
  }

  // ==================== AUDIO (TTS + CHIME) ====================
  function speakText(text) {
    if (!("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = store.accent || "en-US";
      u.rate = Number(store.rate) || 0.96;
      const voices = window.speechSynthesis.getVoices();
      const exact = voices.find((v) => v.lang === u.lang && !v.name.includes("Compact"))
        || voices.find((v) => v.lang.startsWith(u.lang.slice(0, 2)));
      if (exact) u.voice = exact;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function playChime(ok) {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const notes = ok ? [523.25, 659.25, 783.99] : [260, 210];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = ok ? "sine" : "triangle";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.08, ctx.currentTime + idx * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.2);
      });
    } catch {}
  }

  // ==================== VIEW MANAGEMENT ====================
  function setView(view) {
    state.view = view;
    document.querySelectorAll(".view").forEach((el) => {
      el.hidden = el.id !== `view-${view}`;
    });
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.nav === view);
    });
    window.scrollTo({ top: 0, behavior: "instant" });

    if (view === "home") renderHome();
    if (view === "practice") {
      if (!state.queueItems.length) {
        openScenario(state.activeScenarioId, state.activeMode);
        return;
      }
      renderPractice();
    }
    if (view === "mistakes") renderMistakes();
    updateTopBadges();
  }

  function updateTopBadges() {
    document.getElementById("mistake-badge").textContent = String(state.mistakes.size);
  }

  function openScenario(scenarioId, mode = "dictation", jumpSentenceId = null) {
    const scenarios = getAllScenarios();
    const sc = scenarios.find((x) => x.id === scenarioId) || scenarios[0];
    state.queueType = "scenario";
    state.activeScenarioId = sc.id;
    state.activeMode = mode;
    state.queueItems = sc.sentences.map((s) => ({
      ...s,
      scenarioId: sc.id,
      scenarioTitle: sc.title,
      scenarioIcon: sc.icon
    }));
    state.currentIndex = 0;
    if (jumpSentenceId) {
      const idx = state.queueItems.findIndex((x) => x.id === jumpSentenceId);
      if (idx >= 0) state.currentIndex = idx;
    }
    resetCardFlags();
    setView("practice");
  }

  function openMistakesPractice(mode = "dictation") {
    const all = getAllSentencesFlat();
    const items = all.filter((s) => state.mistakes.has(s.id));
    if (!items.length) {
      setView("mistakes");
      return;
    }
    state.queueType = "mistakes";
    state.activeMode = mode;
    state.queueItems = items;
    state.currentIndex = 0;
    resetCardFlags();
    setView("practice");
  }

  function openRandomQuiz(count = 10, mode = "dictation") {
    const all = getAllSentencesFlat();
    // Prefer unmastered sentences first, then shuffle
    const unmastered = all.filter((s) => !state.mastered.has(s.id));
    const pool = unmastered.length >= count ? [...unmastered] : [...all];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    state.queueType = "random";
    state.activeMode = mode;
    state.queueItems = pool.slice(0, count);
    state.currentIndex = 0;
    resetCardFlags();
    setView("practice");
  }

  function resetCardFlags() {
    state.passedCurrent = false;
    state.showHint = false;
    state.showAnswer = false;
  }

  // ==================== RENDER: HOME ====================
  function renderHome() {
    const scenarios = getAllScenarios();
    const allSentences = getAllSentencesFlat();
    const masteredCount = allSentences.filter((s) => state.mastered.has(s.id)).length;
    const pct = allSentences.length ? Math.round((masteredCount / allSentences.length) * 100) : 0;

    document.getElementById("stat-mastered").textContent = `${masteredCount} / ${allSentences.length}`;
    document.getElementById("stat-progress-fill").style.width = `${pct}%`;
    document.getElementById("stat-streak").textContent = `🔥 连续打卡 ${store.streak || 1} 天`;
    document.getElementById("stat-scenes").textContent = `${scenarios.length} 个`;
    document.getElementById("stat-mistakes").textContent = `${state.mistakes.size} 句`;
    document.getElementById("stat-today").textContent = `${store.todayCount || 0} 句`;

    // Category chips
    const catWrap = document.getElementById("category-chips");
    catWrap.innerHTML = DATA.categories.map((c) => {
      const cnt = c.id === "all"
        ? scenarios.length
        : scenarios.filter((s) => s.category === c.id).length;
      return `
        <button type="button" class="chip ${state.category === c.id ? "active" : ""}" data-cat="${c.id}">
          ${c.icon} ${esc(c.label)} (${cnt})
        </button>
      `;
    }).join("");

    const q = state.search.trim().toLowerCase();
    document.getElementById("home-search-clear").hidden = !q;

    // Global sentence search panel
    const searchPanel = document.getElementById("global-search-results");
    if (q) {
      const hits = allSentences.filter((s) =>
        s.en.toLowerCase().includes(q) ||
        s.zh.toLowerCase().includes(q) ||
        (s.tip || "").toLowerCase().includes(q) ||
        s.scenarioTitle.toLowerCase().includes(q)
      ).slice(0, 12);
      searchPanel.hidden = false;
      searchPanel.innerHTML = `
        <div class="eyebrow">SEARCH MATCHES · 匹配到 ${hits.length}${hits.length === 12 ? "+" : ""} 条实用句子</div>
        ${hits.length ? hits.map((s) => `
          <div class="search-hit-row">
            <div>
              <div class="search-hit-en">${esc(s.en)}</div>
              <div class="search-hit-zh">${s.scenarioIcon} ${esc(s.scenarioTitle)} · ${esc(s.zh)}</div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button type="button" class="small-chip-btn" data-speak="${esc(s.en)}">🔊</button>
              <button type="button" class="small-chip-btn active-coral" data-jump-dictate="${esc(s.scenarioId)}:${esc(s.id)}">⌨️ 默写</button>
            </div>
          </div>
        `).join("") : `<p class="muted-sub">没有找到包含「${esc(state.search)}」的句子，可以点上方「＋ 添加自定义句」直接加进去！</p>`}
      `;
    } else {
      searchPanel.hidden = true;
    }

    // Filtered scenario cards
    const filteredScenarios = scenarios.filter((sc) => {
      if (state.category !== "all" && sc.category !== state.category) return false;
      if (!q) return true;
      return sc.title.toLowerCase().includes(q)
        || sc.enTitle.toLowerCase().includes(q)
        || sc.desc.toLowerCase().includes(q)
        || sc.sentences.some((s) => s.en.toLowerCase().includes(q) || s.zh.toLowerCase().includes(q));
    });

    const grid = document.getElementById("scenario-grid");
    grid.innerHTML = filteredScenarios.map((sc, idx) => {
      const done = sc.sentences.filter((s) => state.mastered.has(s.id)).length;
      const total = sc.sentences.length;
      const barPct = total ? Math.round((done / total) * 100) : 0;
      const globalNum = String(scenarios.findIndex((x) => x.id === sc.id) + 1).padStart(2, "0");
      return `
        <article class="scenario-card">
          <div class="sc-banner" style="background:${sc.color};">
            <div class="sc-banner-left">
              <span class="sc-icon">${sc.icon}</span>
              <div>
                <h3>${esc(sc.title)}</h3>
                <small>${esc(sc.enTitle)}</small>
              </div>
            </div>
            <span class="sc-num">${globalNum}</span>
          </div>
          <div class="sc-body">
            <p class="sc-desc">${esc(sc.desc)}</p>
            <div>
              <div class="sc-progress-row">
                <span>${done === total && total > 0 ? "🏆 全部通关" : `已默对 ${done} / ${total}`}</span>
                <div class="sc-mini-track"><div class="sc-mini-fill" style="width:${barPct}%;"></div></div>
                <span>${barPct}%</span>
              </div>
              <div class="sc-actions" style="margin-top:12px;">
                <button type="button" class="sc-btn study" data-open-scene="${esc(sc.id)}" data-open-mode="study">📖 跟学 (${total}句)</button>
                <button type="button" class="sc-btn type" data-open-scene="${esc(sc.id)}" data-open-mode="dictation">⌨️ 手敲默写</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");
  }

  // ==================== RENDER: PRACTICE STUDIO ====================
  function renderPractice() {
    const scenarios = getAllScenarios();
    const sel = document.getElementById("scenario-switcher");
    let optionsHtml = scenarios.map((sc, i) => `
      <option value="${esc(sc.id)}" ${state.queueType === "scenario" && sc.id === state.activeScenarioId ? "selected" : ""}>
        ${String(i + 1).padStart(2, "0")}. ${sc.icon} ${esc(sc.title)} (${sc.sentences.length}句)
      </option>
    `).join("");
    if (state.queueType === "mistakes") {
      optionsHtml = `<option value="__mistakes__" selected>📕 错题攻克专练 (${state.queueItems.length}句)</option>` + optionsHtml;
    } else if (state.queueType === "random") {
      optionsHtml = `<option value="__random__" selected>🎲 随机跨场景抽查 (${state.queueItems.length}句)</option>` + optionsHtml;
    }
    sel.innerHTML = optionsHtml;

    const doneInQueue = state.queueItems.filter((s) => state.mastered.has(s.id)).length;
    document.getElementById("practice-scene-progress").textContent = `${doneInQueue} / ${state.queueItems.length} 已掌握`;

    document.querySelectorAll(".mode-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.mode === state.activeMode);
    });

    const isStudy = state.activeMode === "study";
    document.getElementById("panel-study").hidden = !isStudy;
    document.getElementById("panel-typing").hidden = isStudy;

    if (isStudy) renderStudyPanel();
    else renderTypingCard(false);
  }

  function escapeRegExp(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function lookupWordEntry(rawWord) {
    const clean = String(rawWord || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/^['-]+|['-]+$/g, "");
    if (!clean) return null;
    if (PHRASE_MAP.has(clean)) return { kind: "phrase", entry: PHRASE_MAP.get(clean) };
    const dict = LEXICON.words || {};
    if (dict[clean]) return { kind: "word", term: clean, entry: dict[clean] };
    // Try common inflections / contractions
    const candidates = [];
    if (clean.endsWith("'s")) candidates.push(clean.slice(0, -2));
    if (clean.endsWith("ies") && clean.length > 4) candidates.push(clean.slice(0, -3) + "y");
    if (clean.endsWith("es") && clean.length > 3) candidates.push(clean.slice(0, -2));
    if (clean.endsWith("s") && clean.length > 3) candidates.push(clean.slice(0, -1));
    if (clean.endsWith("ed") && clean.length > 4) {
      candidates.push(clean.slice(0, -2), clean.slice(0, -1));
    }
    if (clean.endsWith("ing") && clean.length > 5) {
      candidates.push(clean.slice(0, -3), clean.slice(0, -3) + "e");
    }
    for (const c of candidates) {
      if (PHRASE_MAP.has(c)) return { kind: "phrase", entry: PHRASE_MAP.get(c) };
      if (dict[c]) return { kind: "word", term: c, entry: dict[c] };
    }
    return null;
  }

  function findPhraseSpans(text) {
    const str = String(text || "");
    const spans = [];
    for (const p of SORTED_PHRASES) {
      const re = new RegExp(`(?<![A-Za-z0-9])${escapeRegExp(p.term)}(?![A-Za-z0-9])`, "gi");
      let m;
      while ((m = re.exec(str)) !== null) {
        const start = m.index;
        const end = start + m[0].length;
        const overlaps = spans.some((s) => !(end <= s.start || start >= s.end));
        if (!overlaps) {
          spans.push({ start, end, phrase: p, matched: m[0] });
        }
      }
    }
    spans.sort((a, b) => a.start - b.start);
    return spans;
  }

  function wrapWordsInteractive(segment) {
    const str = String(segment || "");
    const re = /[A-Za-z0-9][A-Za-z0-9'’-]*/g;
    let out = "";
    let last = 0;
    let m;
    while ((m = re.exec(str)) !== null) {
      if (m.index > last) out += esc(str.slice(last, m.index));
      const tok = m[0];
      if (/^\d+$/.test(tok)) {
        out += esc(tok);
      } else {
        const hit = lookupWordEntry(tok);
        const cls = hit ? "lex-word has-entry" : "lex-word";
        out += `<button type="button" class="${cls}" data-lex-word="${esc(tok)}" title="点击查看「${esc(tok)}」释义与发音">${esc(tok)}</button>`;
      }
      last = m.index + tok.length;
    }
    if (last < str.length) out += esc(str.slice(last));
    return out;
  }

  function renderInteractiveEn(text) {
    const str = String(text || "");
    const spans = findPhraseSpans(str);
    let out = "";
    let pos = 0;
    for (const sp of spans) {
      if (sp.start > pos) {
        out += wrapWordsInteractive(str.slice(pos, sp.start));
      }
      out += `<button type="button" class="lex-phrase" data-lex-phrase="${esc(sp.phrase.term)}" title="点击查看美式短语「${esc(sp.phrase.term)}」拆解">${esc(sp.matched)}</button>`;
      pos = sp.end;
    }
    if (pos < str.length) {
      out += wrapWordsInteractive(str.slice(pos));
    }
    return out;
  }

  function renderPhraseChipsHtml(text, compact = false) {
    const spans = findPhraseSpans(text);
    const seen = new Set();
    const unique = [];
    for (const sp of spans) {
      const key = sp.phrase.term.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(sp.phrase);
      }
    }
    if (!unique.length) return "";
    const pills = unique.map((p) => {
      const shortZh = p.zh.split(/[\/（]/)[0].trim();
      return `<button type="button" class="phrase-pill-btn" data-lex-phrase="${esc(p.term)}"><span>${esc(p.term)}</span><small>${esc(shortZh)}</small></button>`;
    }).join("");
    if (compact) {
      return `<div class="study-phrase-row"><span class="lex-hint-micro">🔍 点词拆解：</span>${pills}</div>`;
    }
    return `<span class="phrase-chips-label">🔍 本句美式表达拆解（点词看由来与发音）：</span>${pills}`;
  }

  function openLexiconModal(opts) {
    const dlg = document.getElementById("lexicon-dialog");
    const body = document.getElementById("lexicon-dialog-body");
    if (!dlg || !body) return;

    let phraseObj = null;
    let wordObj = null;
    let displayTerm = "";

    if (opts.phraseKey) {
      phraseObj = PHRASE_MAP.get(String(opts.phraseKey).toLowerCase()) || null;
      displayTerm = phraseObj ? phraseObj.term : opts.phraseKey;
    } else if (opts.word) {
      displayTerm = opts.word;
      const found = lookupWordEntry(opts.word);
      if (found && found.kind === "phrase") {
        phraseObj = found.entry;
        displayTerm = phraseObj.term;
      } else if (found && found.kind === "word") {
        wordObj = found;
      }
    }

    const cambridgeUrl = `https://dictionary.cambridge.org/dictionary/english-chinese-simplified/${encodeURIComponent(displayTerm.toLowerCase().replace(/\s+/g, "-"))}`;

    if (phraseObj) {
      const cleanExampleEn = phraseObj.example.replace(/（[^）]*）/g, "").trim();
      body.innerHTML = `
        <div class="lex-head">
          <div>
            <div style="font-size:11px;font-weight:750;color:#2563eb;letter-spacing:0.6px;margin-bottom:4px;">🇺🇸 地道美式表达精讲</div>
            <div class="lex-term-row">
              <span class="lex-term">${esc(phraseObj.term)}</span>
              ${phraseObj.ipa ? `<span class="lex-ipa">${esc(phraseObj.ipa)}</span>` : ""}
            </div>
          </div>
          <button type="button" class="icon-close" data-close-dialog="lexicon-dialog" aria-label="关闭">×</button>
        </div>
        <div class="lex-zh-box">${esc(phraseObj.zh)}</div>
        <div class="lex-section">
          <small>💡 为什么美国人这么说（字面由来 & 语感）</small>
          ${esc(phraseObj.origin)}
        </div>
        <div class="lex-section">
          <small>🗣️ 高频搭配 / 实用例句</small>
          ${esc(phraseObj.example)}
        </div>
        <div class="lex-actions">
          <button type="button" class="primary-btn compact" data-speak="${esc(phraseObj.term)}">🔊 朗读词组</button>
          ${cleanExampleEn ? `<button type="button" class="ocean-btn compact" data-speak="${esc(cleanExampleEn)}">🔊 听例句</button>` : ""}
          <a class="outlined-btn small-btn" href="${cambridgeUrl}" target="_blank" rel="noopener">剑桥词典 ↗</a>
        </div>
      `;
    } else if (wordObj) {
      body.innerHTML = `
        <div class="lex-head">
          <div>
            <div style="font-size:11px;font-weight:750;color:#2563eb;letter-spacing:0.6px;margin-bottom:4px;">📖 离线高频词典</div>
            <div class="lex-term-row">
              <span class="lex-term">${esc(displayTerm)}</span>
              ${wordObj.entry.pos ? `<span class="lex-pos">${esc(wordObj.entry.pos)}</span>` : ""}
              ${wordObj.entry.ipa ? `<span class="lex-ipa">${esc(wordObj.entry.ipa)}</span>` : ""}
            </div>
          </div>
          <button type="button" class="icon-close" data-close-dialog="lexicon-dialog" aria-label="关闭">×</button>
        </div>
        <div class="lex-zh-box">${esc(wordObj.entry.zh)}</div>
        <div class="lex-actions">
          <button type="button" class="primary-btn compact" data-speak="${esc(displayTerm)}">🔊 朗读这个词</button>
          <a class="outlined-btn small-btn" href="${cambridgeUrl}" target="_blank" rel="noopener">查看剑桥详细例句 ↗</a>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="lex-head">
          <div>
            <div style="font-size:11px;font-weight:750;color:#64748b;letter-spacing:0.6px;margin-bottom:4px;">🔤 单词速查与发音</div>
            <div class="lex-term-row">
              <span class="lex-term">${esc(displayTerm)}</span>
            </div>
          </div>
          <button type="button" class="icon-close" data-close-dialog="lexicon-dialog" aria-label="关闭">×</button>
        </div>
        <div class="lex-section">
          这个词属于基础常用词，可直接点下方按钮单独听它的美音读法，或一键查看剑桥双语释义。
        </div>
        <div class="lex-actions">
          <button type="button" class="primary-btn compact" data-speak="${esc(displayTerm)}">🔊 朗读这个词</button>
          <a class="outlined-btn small-btn" href="${cambridgeUrl}" target="_blank" rel="noopener">去剑桥词典查释义 ↗</a>
        </div>
      `;
    }

    if (!dlg.open) dlg.showModal();
  }

  function highlightBlankInEn(item) {
    return renderInteractiveEn(item.en);
  }

  function renderStudyPanel() {
    const panel = document.getElementById("panel-study");
    panel.innerHTML = `
      <div class="study-list">
        ${state.queueItems.map((item, idx) => {
          const isMastered = state.mastered.has(item.id);
          const isMistake = state.mistakes.has(item.id);
          return `
            <article class="study-card ${isMastered ? "is-mastered" : ""}">
              <div class="study-idx">${isMastered ? "✓" : idx + 1}</div>
              <div>
                <div class="study-en">${highlightBlankInEn(item)}</div>
                <div class="study-zh">${esc(item.zh)}</div>
                ${renderPhraseChipsHtml(item.en, true)}
                ${item.tip ? `<div class="study-tip">💡 ${esc(item.tip)}</div>` : ""}
              </div>
              <div class="study-ops">
                <button type="button" class="small-chip-btn" data-speak="${esc(item.en)}">🔊 朗读</button>
                <button type="button" class="small-chip-btn active-coral" data-study-dictate-idx="${idx}">⌨️ 默写这句</button>
                <button type="button" class="small-chip-btn ${isMastered ? "active-mint" : ""}" data-toggle-master="${esc(item.id)}">
                  ${isMastered ? "✓ 已掌握" : "标为掌握"}
                </button>
                <button type="button" class="small-chip-btn ${isMistake ? "active-coral" : ""}" data-toggle-mistake-id="${esc(item.id)}">
                  ${isMistake ? "📕 已在错题本" : "＋ 错题本"}
                </button>
              </div>
            </article>
          `;
        }).join("")}
      </div>
    `;
  }

  function renderTypingCard(autoSpeak) {
    const item = state.queueItems[state.currentIndex];
    if (!item) return;

    const isCloze = state.activeMode === "cloze";
    const targetPhrase = isCloze ? getClozeTarget(item) : item.en;
    const isMastered = state.mastered.has(item.id);
    const isMistake = state.mistakes.has(item.id);

    document.getElementById("typing-index-tag").textContent = `第 ${state.currentIndex + 1} / ${state.queueItems.length} 句`;
    document.getElementById("typing-scene-tag").textContent = `${item.scenarioIcon} ${item.scenarioTitle}`;
    document.getElementById("typing-mastered-tag").hidden = !isMastered;

    const mBtn = document.getElementById("btn-toggle-mistake");
    mBtn.textContent = isMistake ? "📕 已在错题本" : "📕 收藏错题";
    mBtn.classList.toggle("active-coral", isMistake);

    document.getElementById("typing-zh").textContent = item.zh;
    const tipEl = document.getElementById("typing-tip");
    tipEl.hidden = !item.tip;
    tipEl.textContent = item.tip ? `💡 场景提示：${item.tip}` : "";

    // Cloze box
    const clozeEl = document.getElementById("cloze-box");
    if (isCloze) {
      clozeEl.hidden = false;
      const idx = item.en.toLowerCase().indexOf(targetPhrase.toLowerCase());
      const before = idx >= 0 ? item.en.slice(0, idx) : "";
      const after = idx >= 0 ? item.en.slice(idx + targetPhrase.length) : "";
      const blankWordCount = tokenizeNormalized(targetPhrase).length;
      clozeEl.innerHTML = `${renderInteractiveEn(before)}<span class="cloze-blank-pill">${"_____ ".repeat(Math.min(blankWordCount, 4)).trim()}（${blankWordCount}词）</span>${renderInteractiveEn(after)}`;
    } else {
      clozeEl.hidden = true;
    }

    // Hint / Reveal strip + Interactive Phrase Breakdown Chips
    const hintEl = document.getElementById("hint-strip");
    const chipsEl = document.getElementById("phrase-chips-strip");
    if (state.showAnswer) {
      hintEl.hidden = false;
      hintEl.className = "hint-strip is-answer";
      hintEl.innerHTML = `👀 参考答案：${renderInteractiveEn(targetPhrase)} <span class="lex-hint-micro">（点任意词/蓝色短语看中文拆解）</span>`;
    } else if (state.showHint) {
      hintEl.hidden = false;
      hintEl.className = "hint-strip";
      hintEl.textContent = `💡 首字母提示：${buildFirstLetterHint(targetPhrase)}`;
    } else {
      hintEl.hidden = true;
    }

    if (chipsEl) {
      const chipsHtml = state.showAnswer ? renderPhraseChipsHtml(item.en, false) : "";
      chipsEl.hidden = !chipsHtml;
      chipsEl.innerHTML = chipsHtml;
    }

    const input = document.getElementById("typing-input");
    input.placeholder = isCloze
      ? "只敲出上面粉红色横线处缺失的核心短语，按 Enter 提交校对..."
      : "看中文直接盲打手敲完整英文句子（忽略大小写与标点），按 Enter 提交...";
    if (!state.passedCurrent) {
      input.classList.remove("state-pass", "state-fail");
    }
    updateWordCounter();

    document.getElementById("btn-prev").disabled = state.currentIndex === 0;
    document.getElementById("btn-next").textContent = state.currentIndex === state.queueItems.length - 1 ? "完成本组 🎉" : "下一句 →";
    document.getElementById("btn-retry").hidden = !document.getElementById("diff-panel").innerHTML || document.getElementById("diff-panel").hidden;
    document.getElementById("opt-auto-audio").checked = Boolean(store.autoAudio);

    // Sentence dots
    const dotsWrap = document.getElementById("sentence-dots");
    dotsWrap.innerHTML = state.queueItems.map((s, idx) => {
      const cls = [
        "s-dot",
        idx === state.currentIndex ? "is-current" : "",
        state.mastered.has(s.id) ? "is-mastered" : "",
        state.mistakes.has(s.id) && !state.mastered.has(s.id) ? "is-mistake" : ""
      ].filter(Boolean).join(" ");
      return `<button type="button" class="${cls}" data-dot-idx="${idx}">${idx + 1}</button>`;
    }).join("");

    if (autoSpeak && store.autoAudio) {
      speakText(item.en);
    }
    setTimeout(() => input.focus(), 30);
  }

  function updateWordCounter() {
    const val = document.getElementById("typing-input").value.trim();
    const count = val ? val.split(/\s+/).filter(Boolean).length : 0;
    const item = state.queueItems[state.currentIndex];
    const expectedLen = item
      ? tokenizeNormalized(state.activeMode === "cloze" ? getClozeTarget(item) : item.en).length
      : 0;
    document.getElementById("word-counter").textContent = `已敲 ${count} / 目标 ${expectedLen} 词`;
  }

  function checkCurrentTyping() {
    const item = state.queueItems[state.currentIndex];
    if (!item) return;

    const input = document.getElementById("typing-input");
    const raw = input.value.trim();
    if (!raw) {
      input.focus();
      return;
    }

    const isCloze = state.activeMode === "cloze";
    const targetPhrase = isCloze ? getClozeTarget(item) : item.en;
    const result = diffWords(targetPhrase, raw);
    const diffPanel = document.getElementById("diff-panel");
    diffPanel.hidden = false;

    if (result.exactPass) {
      state.passedCurrent = true;
      input.classList.remove("state-fail");
      input.classList.add("state-pass");
      playChime(true);

      if (!state.mastered.has(item.id)) {
        state.mastered.add(item.id);
        store.todayCount = (store.todayCount || 0) + 1;
      }
      // If practiced in full dictation and passed cleanly, offer easy removal from mistakes or auto-remove
      const wasMistake = state.mistakes.has(item.id);
      if (wasMistake && !isCloze) {
        state.mistakes.delete(item.id);
      }
      persist();
      updateTopBadges();

      diffPanel.className = "diff-panel pass";
      diffPanel.innerHTML = `
        <div class="diff-title">
          <span>🎉 100% 默写正确！已记入掌握进度${wasMistake && !isCloze ? "（并已攻克移出错题本）" : ""}</span>
          <span style="font-size:12px;">再按一次 Enter 直接进入下一句 →</span>
        </div>
        <div class="diff-answer-full">
          <strong>标准原句：</strong>${renderInteractiveEn(item.en)}
          ${renderPhraseChipsHtml(item.en, true)}
        </div>
      `;
      speakText(item.en);
    } else {
      state.passedCurrent = false;
      input.classList.remove("state-pass");
      input.classList.add("state-fail");
      playChime(false);

      state.mistakes.add(item.id);
      persist();
      updateTopBadges();

      diffPanel.className = "diff-panel fail";
      diffPanel.innerHTML = `
        <div class="diff-title">
          <span>📝 正确率 ${result.accuracy}% · 已自动加入错题本（绿色=对 · 红色=多敲/拼错 · 蓝色=漏敲/应为）</span>
        </div>
        <div class="diff-tokens">
          ${result.tokens.map((t) => `<span class="tok tok-${t.kind}">${esc(t.text)}</span>`).join("")}
        </div>
        <div class="diff-answer-full">
          <strong>标准参考：</strong>${renderInteractiveEn(targetPhrase)}
          ${isCloze ? `<br/><span style="font-size:12.5px;color:var(--muted);">完整原句：${renderInteractiveEn(item.en)}</span>` : ""}
          ${renderPhraseChipsHtml(item.en, true)}
        </div>
      `;
    }

    document.getElementById("btn-retry").hidden = false;
    const doneInQueue = state.queueItems.filter((s) => state.mastered.has(s.id)).length;
    document.getElementById("practice-scene-progress").textContent = `${doneInQueue} / ${state.queueItems.length} 已掌握`;
    renderTypingDotsOnly();
  }

  function renderTypingDotsOnly() {
    const item = state.queueItems[state.currentIndex];
    if (item) {
      document.getElementById("typing-mastered-tag").hidden = !state.mastered.has(item.id);
      const mBtn = document.getElementById("btn-toggle-mistake");
      const isMistake = state.mistakes.has(item.id);
      mBtn.textContent = isMistake ? "📕 已在错题本" : "📕 收藏错题";
      mBtn.classList.toggle("active-coral", isMistake);
    }
    const dotsWrap = document.getElementById("sentence-dots");
    dotsWrap.innerHTML = state.queueItems.map((s, idx) => {
      const cls = [
        "s-dot",
        idx === state.currentIndex ? "is-current" : "",
        state.mastered.has(s.id) ? "is-mastered" : "",
        state.mistakes.has(s.id) && !state.mastered.has(s.id) ? "is-mistake" : ""
      ].filter(Boolean).join(" ");
      return `<button type="button" class="${cls}" data-dot-idx="${idx}">${idx + 1}</button>`;
    }).join("");
  }

  function goToIndex(newIdx) {
    if (newIdx < 0) return;
    if (newIdx >= state.queueItems.length) {
      // Finished the whole group
      const diffPanel = document.getElementById("diff-panel");
      diffPanel.hidden = false;
      diffPanel.className = "diff-panel pass";
      diffPanel.innerHTML = `
        <div class="diff-title">
          <span>🏆 太棒了！你已经练完本组全部 ${state.queueItems.length} 个句子！</span>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px;">
          <button type="button" class="primary-btn compact" id="btn-replay-group">🔄 从第 1 句再刷一遍</button>
          <button type="button" class="ocean-btn compact" id="btn-next-random">🎲 随机抽查 10 句</button>
          <button type="button" class="outlined-btn small-btn" data-nav="home">📚 返回选择新场景</button>
        </div>
      `;
      return;
    }
    state.currentIndex = newIdx;
    resetCardFlags();
    const input = document.getElementById("typing-input");
    input.value = "";
    input.classList.remove("state-pass", "state-fail");
    document.getElementById("diff-panel").hidden = true;
    renderTypingCard(true);
  }

  // ==================== RENDER: MISTAKE NOTEBOOK ====================
  function renderMistakes() {
    const all = getAllSentencesFlat();
    const items = all.filter((s) => state.mistakes.has(s.id));
    const list = document.getElementById("mistakes-list");

    document.getElementById("btn-practice-mistakes-full").disabled = items.length === 0;
    document.getElementById("btn-practice-mistakes-cloze").disabled = items.length === 0;

    if (!items.length) {
      list.innerHTML = `
        <div class="empty-box">
          <h3 style="margin-bottom:8px;">🎉 错题本目前是空的！</h3>
          <p>去任意场景里手敲默写几句，拼错的句子会自动收进这里方便考前集中攻克。</p>
          <button type="button" class="primary-btn compact" style="margin-top:16px;" data-nav="home">去挑一个场景开始默写 →</button>
        </div>
      `;
      return;
    }

    list.innerHTML = items.map((item, idx) => `
      <article class="study-card">
        <div class="study-idx" style="background:var(--coral-soft);color:var(--coral);">${idx + 1}</div>
        <div>
          <div style="font-size:11.5px;font-weight:700;color:var(--ocean);margin-bottom:3px;">${item.scenarioIcon} ${esc(item.scenarioTitle)}</div>
          <div class="study-en">${highlightBlankInEn(item)}</div>
          <div class="study-zh">${esc(item.zh)}</div>
          ${renderPhraseChipsHtml(item.en, true)}
          ${item.tip ? `<div class="study-tip">💡 ${esc(item.tip)}</div>` : ""}
        </div>
        <div class="study-ops">
          <button type="button" class="small-chip-btn" data-speak="${esc(item.en)}">🔊 朗读</button>
          <button type="button" class="small-chip-btn active-coral" data-jump-dictate="${esc(item.scenarioId)}:${esc(item.id)}">⌨️ 马上默写</button>
          <button type="button" class="small-chip-btn" data-remove-mistake="${esc(item.id)}">✓ 移出错题本</button>
        </div>
      </article>
    `).join("");
  }

  // ==================== EVENTS ====================
  document.addEventListener("click", (e) => {
    const lexPhrase = e.target.closest("[data-lex-phrase]");
    if (lexPhrase) {
      e.preventDefault();
      e.stopPropagation();
      openLexiconModal({ phraseKey: lexPhrase.dataset.lexPhrase });
      return;
    }

    const lexWord = e.target.closest("[data-lex-word]");
    if (lexWord) {
      e.preventDefault();
      e.stopPropagation();
      openLexiconModal({ word: lexWord.dataset.lexWord });
      return;
    }

    const nav = e.target.closest("[data-nav]");
    if (nav) {
      e.preventDefault();
      setView(nav.dataset.nav);
      return;
    }

    const cat = e.target.closest("[data-cat]");
    if (cat) {
      state.category = cat.dataset.cat;
      renderHome();
      return;
    }

    const openScene = e.target.closest("[data-open-scene]");
    if (openScene) {
      openScenario(openScene.dataset.openScene, openScene.dataset.openMode || "dictation");
      return;
    }

    const jumpDictate = e.target.closest("[data-jump-dictate]");
    if (jumpDictate) {
      const [scId, sId] = jumpDictate.dataset.jumpDictate.split(":");
      openScenario(scId, "dictation", sId);
      return;
    }

    const speakBtn = e.target.closest("[data-speak]");
    if (speakBtn) {
      speakText(speakBtn.dataset.speak);
      return;
    }

    const studyDictate = e.target.closest("[data-study-dictate-idx]");
    if (studyDictate) {
      state.activeMode = "dictation";
      state.currentIndex = Number(studyDictate.dataset.studyDictateIdx) || 0;
      resetCardFlags();
      document.getElementById("typing-input").value = "";
      document.getElementById("diff-panel").hidden = true;
      renderPractice();
      return;
    }

    const toggleMaster = e.target.closest("[data-toggle-master]");
    if (toggleMaster) {
      const id = toggleMaster.dataset.toggleMaster;
      if (state.mastered.has(id)) state.mastered.delete(id);
      else state.mastered.add(id);
      persist();
      renderPractice();
      return;
    }

    const toggleMistakeId = e.target.closest("[data-toggle-mistake-id]");
    if (toggleMistakeId) {
      const id = toggleMistakeId.dataset.toggleMistakeId;
      if (state.mistakes.has(id)) state.mistakes.delete(id);
      else state.mistakes.add(id);
      persist();
      updateTopBadges();
      renderPractice();
      return;
    }

    const removeMistake = e.target.closest("[data-remove-mistake]");
    if (removeMistake) {
      state.mistakes.delete(removeMistake.dataset.removeMistake);
      persist();
      updateTopBadges();
      renderMistakes();
      return;
    }

    const modeTab = e.target.closest(".mode-tab");
    if (modeTab) {
      state.activeMode = modeTab.dataset.mode;
      resetCardFlags();
      document.getElementById("typing-input").value = "";
      document.getElementById("diff-panel").hidden = true;
      renderPractice();
      return;
    }

    const dotBtn = e.target.closest("[data-dot-idx]");
    if (dotBtn) {
      goToIndex(Number(dotBtn.dataset.dotIdx));
      return;
    }

    const closeId = e.target.closest("[data-close-dialog]")?.dataset.closeDialog;
    if (closeId) {
      document.getElementById(closeId)?.close();
      return;
    }

    if (e.target.id === "hero-start-dictation") {
      openScenario(state.activeScenarioId, "dictation");
      return;
    }
    if (e.target.id === "hero-random-quiz" || e.target.id === "btn-next-random") {
      openRandomQuiz(10, "dictation");
      return;
    }
    if (e.target.id === "btn-replay-group") {
      goToIndex(0);
      return;
    }
    if (e.target.id === "btn-practice-mistakes-full") {
      openMistakesPractice("dictation");
      return;
    }
    if (e.target.id === "btn-practice-mistakes-cloze") {
      openMistakesPractice("cloze");
      return;
    }
    if (e.target.id === "open-add-sentence-btn") {
      const sel = document.getElementById("cs-scene");
      sel.innerHTML = DATA.scenarios.map((sc, i) => `<option value="${esc(sc.id)}">${String(i + 1).padStart(2, "0")}. ${sc.icon} ${esc(sc.title)}</option>`).join("");
      document.getElementById("add-sentence-form").reset();
      document.getElementById("cs-error").hidden = true;
      document.getElementById("add-sentence-dialog").showModal();
      return;
    }
    if (e.target.id === "open-sync-btn") {
      document.getElementById("sync-status-msg").textContent = "";
      document.getElementById("sync-dialog").showModal();
      return;
    }
  });

  // Practice Studio Controls
  document.getElementById("scenario-switcher").addEventListener("change", (e) => {
    const val = e.target.value;
    if (val === "__mistakes__") openMistakesPractice(state.activeMode);
    else if (val === "__random__") openRandomQuiz(10, state.activeMode);
    else openScenario(val, state.activeMode);
  });

  document.getElementById("btn-play-audio").addEventListener("click", () => {
    const item = state.queueItems[state.currentIndex];
    if (item) speakText(item.en);
    document.getElementById("typing-input").focus();
  });

  document.getElementById("btn-toggle-mistake").addEventListener("click", () => {
    const item = state.queueItems[state.currentIndex];
    if (!item) return;
    if (state.mistakes.has(item.id)) state.mistakes.delete(item.id);
    else state.mistakes.add(item.id);
    persist();
    updateTopBadges();
    renderTypingDotsOnly();
  });

  document.getElementById("btn-hint").addEventListener("click", () => {
    state.showHint = !state.showHint;
    if (state.showHint) state.showAnswer = false;
    renderTypingCard(false);
  });

  document.getElementById("btn-reveal").addEventListener("click", () => {
    state.showAnswer = !state.showAnswer;
    if (state.showAnswer) state.showHint = false;
    renderTypingCard(false);
  });

  document.getElementById("btn-retry").addEventListener("click", () => {
    state.passedCurrent = false;
    const input = document.getElementById("typing-input");
    input.value = "";
    input.classList.remove("state-pass", "state-fail");
    document.getElementById("diff-panel").hidden = true;
    document.getElementById("btn-retry").hidden = true;
    updateWordCounter();
    input.focus();
  });

  document.getElementById("btn-check").addEventListener("click", checkCurrentTyping);
  document.getElementById("btn-prev").addEventListener("click", () => goToIndex(state.currentIndex - 1));
  document.getElementById("btn-next").addEventListener("click", () => goToIndex(state.currentIndex + 1));

  document.getElementById("opt-auto-audio").addEventListener("change", (e) => {
    store.autoAudio = e.target.checked;
    persist();
  });

  // Typing keyboard shortcuts
  const typingInput = document.getElementById("typing-input");
  typingInput.addEventListener("input", () => {
    updateWordCounter();
    if (state.passedCurrent) {
      state.passedCurrent = false;
      typingInput.classList.remove("state-pass");
    }
  });

  typingInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (state.passedCurrent) goToIndex(state.currentIndex + 1);
      else checkCurrentTyping();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const item = state.queueItems[state.currentIndex];
      if (item) speakText(item.en);
      return;
    }
    if (e.altKey && e.key.toLowerCase() === "h") {
      e.preventDefault();
      state.showHint = !state.showHint;
      state.showAnswer = false;
      renderTypingCard(false);
    }
  });

  // Search on Home
  document.getElementById("home-search").addEventListener("input", (e) => {
    state.search = e.target.value;
    renderHome();
  });
  document.getElementById("home-search-clear").addEventListener("click", () => {
    state.search = "";
    document.getElementById("home-search").value = "";
    renderHome();
  });

  // Voice settings
  const accentSel = document.getElementById("voice-accent");
  const rateSel = document.getElementById("voice-rate");
  accentSel.value = store.accent || "en-US";
  rateSel.value = String(store.rate || 0.96);
  accentSel.addEventListener("change", (e) => {
    store.accent = e.target.value;
    persist();
  });
  rateSel.addEventListener("change", (e) => {
    store.rate = Number(e.target.value) || 0.96;
    persist();
  });

  // Add Custom Sentence Submit
  document.getElementById("add-sentence-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const scenarioId = document.getElementById("cs-scene").value;
    const en = document.getElementById("cs-en").value.trim();
    const zh = document.getElementById("cs-zh").value.trim();
    const blank = document.getElementById("cs-blank").value.trim();
    const tip = document.getElementById("cs-tip").value.trim();
    const err = document.getElementById("cs-error");

    if (!en || !zh) {
      err.textContent = "请填写完整的英文句子和中文释义。";
      err.hidden = false;
      return;
    }
    if (blank && !en.toLowerCase().includes(blank.toLowerCase())) {
      err.textContent = "核心挖空短语必须是英文原句中连续出现的部分（或留空自动识别）。";
      err.hidden = false;
      return;
    }

    const newItem = {
      id: `custom-${Date.now()}`,
      scenarioId,
      en,
      zh,
      blank: blank || "",
      tip: tip || "我的自定义出国句"
    };
    state.customSentences.push(newItem);
    persist();
    document.getElementById("add-sentence-dialog").close();
    openScenario(scenarioId, "dictation", newItem.id);
  });

  // Sync / Backup
  document.getElementById("btn-export-json").addEventListener("click", () => {
    persist();
    const blob = new Blob([JSON.stringify(store, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "goabroad-english-progress.json";
    a.click();
    document.getElementById("sync-status-msg").textContent = "已导出学习进度与自定义句备份 JSON！";
  });

  document.getElementById("input-import-json").addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const obj = JSON.parse(String(reader.result));
        if (Array.isArray(obj.mastered)) state.mastered = new Set(obj.mastered);
        if (Array.isArray(obj.mistakes)) state.mistakes = new Set(obj.mistakes);
        if (Array.isArray(obj.customSentences)) state.customSentences = obj.customSentences;
        if (typeof obj.streak === "number") store.streak = obj.streak;
        if (typeof obj.todayCount === "number") store.todayCount = obj.todayCount;
        persist();
        updateTopBadges();
        if (state.view === "home") renderHome();
        if (state.view === "mistakes") renderMistakes();
        document.getElementById("sync-status-msg").textContent = "导入成功！学习进度已恢复。";
      } catch {
        document.getElementById("sync-status-msg").textContent = "文件格式无效，请选择之前导出的 JSON 文件。";
      }
    };
    reader.readAsText(file);
  });

  document.getElementById("btn-reset-progress").addEventListener("click", () => {
    if (!confirm("确定清空所有已掌握与错题记录吗？（自定义句子会保留）")) return;
    state.mastered.clear();
    state.mistakes.clear();
    store.todayCount = 0;
    persist();
    updateTopBadges();
    renderHome();
    document.getElementById("sync-status-msg").textContent = "已清空掌握进度与错题记录。";
  });

  // Close dialog on backdrop click
  document.querySelectorAll("dialog.modal").forEach((dlg) => {
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) dlg.close();
    });
  });

  // ==================== BOOT ====================
  if ("speechSynthesis" in window) {
    window.speechSynthesis.getVoices();
  }
  updateTopBadges();
  renderHome();
})();
