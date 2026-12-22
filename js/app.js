"use strict";

/* ============================================================
   חשבון בקליק — שכבת האפליקציה
   מצב משתמש, ראוטר, תצוגות, סשנים, חיפוש, הישגים והגדרות.
   ============================================================ */

(function () {

  const STORAGE_KEY = "heshbon-beklik-v1";
  const MODES = {
    practice: { label: "תרגול", icon: "✍️", count: 10 },
    challenge: { label: "אתגר", icon: "🎯", count: 10 },
    test: { label: "מבחן כיתה", icon: "📝", count: 15 },
    review: { label: "תרגול טעויות", icon: "🩹", count: 10 }
  };
  const MAX_MISTAKES = 60;

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function stripTags(s) { return String(s || "").replace(/<[^>]*>/g, " "); }
  function mathIsolated(html) {
    const plain = stripTags(html);
    if (/[\u0590-\u05FF]/.test(plain)) return html;
    if (/dir=["']ltr["']/.test(html)) return html;
    return '<span class="expr" dir="ltr">' + html + "</span>";
  }
  function dayISO(d) {
    d = d || new Date();
    const p = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }
  function pickR(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ---------------- מצב ---------------- */

  function defaultState() {
    return {
      version: 1, name: "", theme: null, defaultGrade: null,
      xp: 0, streak: 0, lastActive: null,
      visited: [], topics: {}, tests: {}, mistakes: [],
      settings: { reduceMotion: false },
      stats: { challenges: 0, training: 0, correct: 0, answered: 0, perfects: 0, noHintPerfects: 0, fixed: 0, reviewed: 0 },
      unlocked: [], unlockDates: {}, lastPlayed: null
    };
  }
  let state = defaultState();
  let session = null;
  let achFilter = "all";
  let formulaGrade = "all";

  function sanitizeHTML(s) {
    return String(s == null ? "" : s)
      .replace(/<\s*(script|style|iframe|object|embed|svg|math|link|meta)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
      .replace(/<\s*\/?\s*(script|style|iframe|object|embed|svg|math|link|meta)\b[^>]*>/gi, "")
      .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/javascript:/gi, "");
  }

  function cleanMistake(m) {
    if (!m || typeof m !== "object") return null;
    if (typeof m.topicId !== "string" || !TOPIC_BY_ID[m.topicId]) return null;
    if (typeof m.gen !== "string" || !GEN[m.gen]) return null;
    if (typeof m.q !== "string" || m.q.length < 2) return null;
    if (m.a == null) return null;
    const a = sanitizeHTML(String(m.a)).slice(0, 500);
    let choices = Array.isArray(m.choices) && m.choices.length >= 2
      ? m.choices.slice(0, 8).map(function (c) { return sanitizeHTML(String(c)).slice(0, 300); })
      : null;
    if (choices) {
      const uniq = choices.filter(function (x, i) { return choices.indexOf(x) === i; });
      if (uniq.length !== choices.length || uniq.indexOf(a) === -1) choices = null;
    }
    return {
      topicId: m.topicId, gen: m.gen,
      q: sanitizeHTML(m.q).slice(0, 4000),
      a: a, choices: choices,
      explain: sanitizeHTML(m.explain || "").slice(0, 2000),
      hint: sanitizeHTML(m.hint || "").slice(0, 1000),
      given: String(m.given == null ? "" : m.given).slice(0, 500),
      at: Number(m.at) || Date.now()
    };
  }

  function normalizeState(parsed) {
    const base = defaultState();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return base;
    const s = Object.assign(base, parsed);
    s.stats = Object.assign(defaultState().stats, parsed.stats && typeof parsed.stats === "object" ? parsed.stats : {});
    Object.keys(defaultState().stats).forEach(function (k) { s.stats[k] = Math.max(0, Number(s.stats[k]) || 0); });
    s.settings = Object.assign(defaultState().settings, parsed.settings && typeof parsed.settings === "object" ? parsed.settings : {});
    s.settings.reduceMotion = !!s.settings.reduceMotion;
    s.name = typeof s.name === "string" ? s.name.slice(0, 24) : "";
    s.visited = Array.isArray(s.visited) ? s.visited.filter(function (x) { return typeof x === "string"; }) : [];
    s.unlocked = Array.isArray(s.unlocked) ? s.unlocked.filter(function (x) { return typeof x === "string"; }) : [];
    if (!s.topics || typeof s.topics !== "object" || Array.isArray(s.topics)) s.topics = {};
    if (!s.tests || typeof s.tests !== "object" || Array.isArray(s.tests)) s.tests = {};
    if (!s.unlockDates || typeof s.unlockDates !== "object" || Array.isArray(s.unlockDates)) s.unlockDates = {};
    s.mistakes = Array.isArray(parsed.mistakes) ? parsed.mistakes.map(cleanMistake).filter(Boolean).slice(0, MAX_MISTAKES) : [];
    s.xp = Math.max(0, Number(s.xp) || 0);
    s.streak = Math.max(0, Number(s.streak) || 0);
    s.defaultGrade = GRADE_META_MAP[Number(s.defaultGrade)] ? Number(s.defaultGrade) : null;
    s.theme = s.theme === "light" || s.theme === "dark" ? s.theme : null;
    s.lastPlayed = s.lastPlayed && typeof s.lastPlayed === "object" ? s.lastPlayed : null;
    return s;
  }

  function loadState() {
    let parsed = null;
    try { parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); } catch (e) { parsed = null; }
    state = normalizeState(parsed);
  }
  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  }

  function touchStreak() {
    const today = dayISO();
    if (state.lastActive === today) return false;
    const y = new Date();
    y.setDate(y.getDate() - 1);
    state.streak = state.lastActive === dayISO(y) ? (state.streak || 0) + 1 : 1;
    state.lastActive = today;
    return true;
  }

  /* ---------------- ערכת נושא ---------------- */

  function applyTheme() {
    let t = state.theme;
    if (t !== "light" && t !== "dark") {
      t = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    }
    document.documentElement.dataset.theme = t;
    const icon = $("[data-theme-icon]");
    if (icon) icon.textContent = t === "dark" ? "☀️" : "🌙";
    document.documentElement.classList.toggle("reduce-motion", !!(state.settings && state.settings.reduceMotion));
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#0b1020" : "#4f46e5");
    const btn = $('[data-action="toggle-theme"]');
    if (btn) btn.title = t === "dark" ? "מצב בהיר" : "מצב כהה";
  }
  function toggleTheme() {
    state.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme();
    saveState();
  }

  /* ---------------- עזרי תוכן ---------------- */

  function gradeMeta(g) { return GRADE_META_MAP[g]; }
  function relLum(hex) {
    const h = String(hex || "#4f46e5").replace("#", "");
    const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
    const lin = function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  }
  function contrastRatio(a, b) {
    const l1 = relLum(a), l2 = relLum(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function inkFor(c1, c2) {
    const white = Math.min(contrastRatio("#ffffff", c1), contrastRatio("#ffffff", c2 || c1));
    const dark = Math.min(contrastRatio("#0b1020", c1), contrastRatio("#0b1020", c2 || c1));
    return dark > white ? "#0b1020" : "#ffffff";
  }
  function topicRec(id) { return state.topics[id] || null; }
  function topicBest(id) { const r = topicRec(id); return r && r.best ? r.best : 0; }
  function topicStars(id) { const r = topicRec(id); return r && r.stars ? r.stars : 0; }

  function gradeStats(g) {
    const topics = getGradeTopics(g);
    let done = 0, stars = 0, sum = 0, practiced = 0;
    topics.forEach(function (t) {
      const r = state.topics[t.id];
      if (r && r.best >= 60) done++;
      if (r) { stars += r.stars || 0; sum += r.best || 0; if (r.tries) practiced++; }
    });
    return { total: topics.length, done: done, stars: stars, maxStars: topics.length * 3, avg: topics.length ? Math.round(sum / topics.length) : 0, practiced: practiced };
  }
  function overallStats() {
    let done = 0, stars = 0, practiced = 0;
    CUR_TOPICS.forEach(function (t) {
      const r = state.topics[t.id];
      if (r) { practiced++; if (r.best >= 60) done++; stars += r.stars || 0; }
    });
    return { total: CUR_TOPICS.length, done: done, stars: stars, practiced: practiced, visited: state.visited.length };
  }
  function levelInfo() {
    const lvl = 1 + Math.floor(state.xp / 500);
    return { level: lvl, into: state.xp % 500, need: 500 };
  }
  function initialOf() {
    const n = (state.name || "").trim();
    if (!n) return "?";
    const chars = Array.from(n);
    return chars[0].toUpperCase();
  }

  function markVisited(id) {
    if (state.visited.indexOf(id) === -1) { state.visited.push(id); saveState(); }
  }

  function gradeChip(g) {
    const m = gradeMeta(g);
    return '<a class="grade-chip" href="#/grade/' + g + '" style="--g:' + m.color + ';--g2:' + m.color2 + '">' + esc(m.label) + "</a>";
  }

  function starsBlock(n) { return starsHTML(n); }

  function topicCard(t) {
    const g = gradeMeta(t.grade);
    const best = topicBest(t.id);
    const stars = topicStars(t.id);
    const genLabels = (t.gens || []).map(function (n) { return GEN[n] ? GEN[n].label : null; }).filter(Boolean).slice(0, 3);
    return '<article class="topic-card" style="--g:' + g.color + ';--g2:' + g.color2 + '">'
      + '<div class="topic-card-top"><span class="topic-num">' + t.num + "</span>"
      + '<span class="topic-icon" aria-hidden="true">' + (t.icon || "📘") + "</span>"
      + '<div class="topic-score">' + starsBlock(stars) + '<span class="topic-best">' + (best ? pct(best) : "טרם תורגל") + "</span></div></div>"
      + '<h3 class="topic-title"><a href="#/topic/' + t.id + '">' + esc(t.title) + "</a></h3>"
      + '<p class="topic-desc">' + esc(t.desc) + "</p>"
      + '<div class="topic-tags">' + (t.tags || []).slice(0, 3).map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div>"
      + '<div class="mini-progress" aria-hidden="true"><i style="width:' + best + '%"></i></div>'
      + '<div class="topic-actions">'
      + '<a class="btn small soft" href="#/topic/' + t.id + '">לימוד</a>'
      + '<a class="btn small primary" href="#/practice/' + t.id + '">תרגול</a>'
      + '<a class="btn small ghost" href="#/challenge/' + t.id + '">אתגר</a>'
      + "</div>"
      + (genLabels.length ? '<div class="topic-gens">מתרגלים: ' + esc(genLabels.join(" · ")) + "</div>" : "")
      + "</article>";
  }

  function gradeCard(g, compact) {
    const m = gradeMeta(g);
    const st = gradeStats(g);
    const p = st.total ? Math.round(st.done / st.total * 100) : 0;
    return '<a class="grade-card' + (compact ? " compact" : "") + '" href="#/grade/' + g + '" style="--g:' + m.color + ';--g2:' + m.color2 + ';--ink:' + inkFor(m.color, m.color2) + '">'
      + '<span class="grade-num">' + esc(m.short) + "</span>"
      + '<span class="grade-card-body"><strong>' + esc(m.label) + "</strong><span class=\"grade-tag\">" + esc(m.tagline) + "</span></span>"
      + '<span class="grade-card-meta">' + st.total + " נושאים · " + st.done + " הושלמו</span>"
      + '<span class="mini-progress" aria-hidden="true"><i style="width:' + p + '%"></i></span>'
      + "</a>";
  }

  /* ---------------- ראוטר ---------------- */

  function parseHash() {
    const h = (location.hash || "#/").replace(/^#/, "");
    const parts = h.split("/").filter(Boolean);
    if (!parts.length) return { name: "home" };
    if (parts[0] === "grade") return { name: "grade", grade: Number(parts[1]) };
    if (parts[0] === "topic") return { name: "topic", id: parts[1] };
    if (parts[0] === "practice") return { name: "session", mode: "practice", id: parts[1] };
    if (parts[0] === "challenge") return { name: "session", mode: "challenge", id: parts[1] };
    if (parts[0] === "review") return { name: "session", mode: "review" };
    if (parts[0] === "test") return { name: "session", mode: "test", grade: Number(parts[1]) };
    if (parts[0] === "mistakes") return { name: "mistakes" };
    if (parts[0] === "formulas") return { name: "formulas" };
    if (parts[0] === "achievements") return { name: "achievements" };
    if (parts[0] === "view") return { name: "skip" };
    return { name: "home" };
  }

  function navigate(hash) {
    if (location.hash === hash) { route(); return; }
    location.hash = hash;
  }

  function setNav(r) {
    let active = "home";
    if (r.name === "formulas") active = "formulas";
    else if (r.name === "mistakes") active = "mistakes";
    else if (r.name === "achievements") active = "achievements";
    $$(".main-nav [data-nav]").forEach(function (a) {
      if (a.getAttribute("data-nav") === active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function setTitle(text) {
    document.title = text ? text + " · חשבון בקליק" : "חשבון בקליק · מתמטיקה לכיתות ג׳–י״א";
  }

  function route() {
    const r = parseHash();
    closeGrades(); closeDrawer(); closeSearch(); closeModal();
    const view = $("#view");
    setNav(r);
    if (!CUR_TOPICS.length) {
      setTitle("");
      view.innerHTML = '<div class="empty-state"><h2>התוכן עוד לא נטען</h2><p>לא נמצאו נושאי לימוד. רעננו את הדף.</p></div>';
      return;
    }
    if (r.name === "skip") {
      const v = $("#view");
      if (v) v.focus({ preventScroll: false });
      return;
    }
    if (r.name === "session") {
      const started = startSession(r.mode, r.id, r.grade);
      if (!started) {
        if (r.mode === "review") {
          renderMistakesPage();
        } else {
          setTitle("לא נמצא");
          view.innerHTML = notFound();
          return;
        }
      }
    } else if (r.name === "mistakes") {
      renderMistakesPage();
    } else if (r.name === "topic") {
      const t = TOPIC_BY_ID[r.id];
      if (!t) { setTitle("לא נמצא"); view.innerHTML = notFound(); return; }
      renderTopic(t);
    } else if (r.name === "grade") {
      if (!gradeMeta(r.grade)) { setTitle("לא נמצא"); view.innerHTML = notFound(); return; }
      renderGrade(r.grade);
    } else if (r.name === "formulas") {
      renderFormulas();
    } else if (r.name === "achievements") {
      renderAchievementsPage();
    } else {
      renderHome();
    }
    window.scrollTo({ top: 0, behavior: state.settings.reduceMotion ? "auto" : "smooth" });
    if (document.activeElement && document.activeElement.blur) {
      if (document.activeElement.tagName !== "INPUT") view.focus({ preventScroll: true });
    }
  }

  function notFound() {
    return '<div class="empty-state"><h2>הדף לא נמצא</h2><p>אולי הקישור שגוי או שהנושא הוסר.</p><a class="btn primary" href="#/">חזרה לדף הבית</a></div>';
  }

  /* ---------------- סגירה/פתיחה של שכבות ---------------- */

  function closeGrades() {
    const panel = $("#gradesPanel");
    const btn = $('[data-action="toggle-grades"]');
    if (panel && !panel.hidden) { panel.hidden = true; btn && btn.setAttribute("aria-expanded", "false"); btn && btn.classList.remove("open"); }
  }
  function openGrades() {
    const panel = $("#gradesPanel");
    const btn = $('[data-action="toggle-grades"]');
    renderGradesPanel();
    panel.hidden = false;
    btn && btn.setAttribute("aria-expanded", "true");
    btn && btn.classList.add("open");
  }
  function toggleGrades() { const p = $("#gradesPanel"); p && p.hidden ? openGrades() : closeGrades(); }

  function openDrawer() {
    const d = $("#mobileDrawer"), b = $("#drawerBackdrop");
    renderDrawerGrades();
    d.hidden = false; b.hidden = false;
    requestAnimationFrame(function () { d.classList.add("open"); b.classList.add("open"); });
    const btn = $('[data-action="toggle-mobile"]'); btn && btn.setAttribute("aria-expanded", "true");
    updateLock();
  }
  function closeDrawer() {
    const d = $("#mobileDrawer"), b = $("#drawerBackdrop");
    if (!d || d.hidden) return;
    d.classList.remove("open"); b.classList.remove("open");
    const btn = $('[data-action="toggle-mobile"]'); btn && btn.setAttribute("aria-expanded", "false");
    setTimeout(function () { d.hidden = true; b.hidden = true; updateLock(); }, 220);
  }

  function openSearch(prefill) {
    const ov = $("#searchOverlay");
    lastFocus = document.activeElement;
    ov.hidden = false;
    requestAnimationFrame(function () { ov.classList.add("open"); });
    const input = $("#searchInput");
    if (prefill) input.value = prefill;
    input.focus(); input.select();
    runSearch(input.value);
    updateLock();
  }
  function closeSearch() {
    const ov = $("#searchOverlay");
    if (!ov || ov.hidden) return;
    ov.classList.remove("open");
    setTimeout(function () { ov.hidden = true; updateLock(); }, 200);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }

  function updateLock() {
    const locked = !$("#searchOverlay").hidden || !$("#modalRoot").hidden || !$("#mobileDrawer").hidden;
    document.documentElement.classList.toggle("is-locked", locked);
  }

  /* ---------------- שלד ותפריטים ---------------- */

  function updateShell() {
    const xp = $('[data-bind="xp"]'); if (xp) xp.textContent = state.xp;
    const st = $('[data-bind="streak"]'); if (st) st.textContent = state.streak;
    const init = $('[data-bind="initial"]'); if (init) init.textContent = initialOf();
    const mCount = (state.mistakes || []).length;
    $$('[data-bind="mistake-count"]').forEach(function (el) {
      el.textContent = mCount;
      el.hidden = !mCount;
    });
    const xpPill = $(".xp-pill"); if (xpPill) { xpPill.title = "נקודות ניסיון: " + state.xp; xpPill.setAttribute("aria-label", "נקודות ניסיון: " + state.xp); }
    const stPill = $(".streak-pill"); if (stPill) { stPill.title = "רצף ימי למידה: " + state.streak; stPill.setAttribute("aria-label", "רצף ימי למידה: " + state.streak); }
  }

  function renderGradesPanel() {
    const grid = $("#gradesPanelGrid");
    if (!grid) return;
    grid.innerHTML = GRADES_META.map(function (m) { return gradeCard(m.grade, true); }).join("");
  }
  function renderDrawerGrades() {
    const box = $("#drawerGrades");
    if (!box) return;
    box.innerHTML = GRADES_META.map(function (m) {
      const st = gradeStats(m.grade);
      return '<a class="drawer-grade" href="#/grade/' + m.grade + '" data-action="close-mobile"><span class="dg-dot" style="background:' + m.color + '"></span><span class="dg-name">' + esc(m.label) + '</span><span class="dg-count">' + st.done + "/" + st.total + "</span></a>";
    }).join("");
  }

  /* ---------------- טוסט וקונפטי ---------------- */

  function toast(msg, opts) {
    const root = $("#toastRoot");
    if (!root) return;
    opts = opts || {};
    const t = document.createElement("div");
    t.className = "toast";
    t.innerHTML = (opts.icon ? '<span class="toast-icon" aria-hidden="true">' + opts.icon + "</span>" : "") + '<span class="toast-msg">' + esc(msg) + "</span>";
    root.appendChild(t);
    requestAnimationFrame(function () { t.classList.add("show"); });
    setTimeout(function () {
      t.classList.remove("show");
      setTimeout(function () { t.remove(); }, 320);
    }, 3200);
    while (root.children.length > 3) root.firstChild.remove();
  }

  function confetti() {
    if (state.settings.reduceMotion) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layer = $("#confettiLayer");
    if (!layer) return;
    const colors = ["#6366f1", "#8b5cf6", "#f59e0b", "#10b981", "#ef4444", "#0ea5e9", "#ec4899"];
    for (let i = 0; i < 70; i++) {
      const p = document.createElement("span");
      p.className = "confetti-piece";
      p.style.left = Math.random() * 100 + "%";
      p.style.background = pickR(colors);
      p.style.animationDelay = (Math.random() * 0.5).toFixed(2) + "s";
      p.style.animationDuration = (2 + Math.random() * 1.5).toFixed(2) + "s";
      p.style.transform = "rotate(" + Math.floor(Math.random() * 360) + "deg)";
      p.style.width = (6 + Math.random() * 7).toFixed(0) + "px";
      p.style.height = (8 + Math.random() * 8).toFixed(0) + "px";
      layer.appendChild(p);
    }
    setTimeout(function () { layer.innerHTML = ""; }, 3400);
  }

  /* ---------------- הישגים ---------------- */

  function syncAchievements(opts) {
    opts = opts || {};
    const newly = [];
    ACHIEVEMENTS.forEach(function (a) {
      if (state.unlocked.indexOf(a.id) === -1 && a.test(state)) {
        state.unlocked.push(a.id);
        state.unlockDates[a.id] = new Date().toISOString();
        newly.push(a);
      }
    });
    if (newly.length) {
      saveState();
      if (!opts.silent) {
        newly.forEach(function (a, i) {
          setTimeout(function () { toast("הישג חדש: " + a.title, { icon: a.icon }); }, i * 450);
        });
        confetti();
        if (session && session.finished) { /* summary already rendered; refresh it */ }
      }
    }
    return newly;
  }

  function achProgress(a) {
    try { const p = a.progress(state); return { cur: p[0], total: p[1] }; } catch (e) { return { cur: 0, total: 1 }; }
  }

  function renderAchCard(a) {
    const unlocked = a.test(state);
    const pr = achProgress(a);
    const p = pr.total ? Math.min(100, Math.round(pr.cur / pr.total * 100)) : 0;
    const date = state.unlockDates[a.id];
    let dateTxt = "";
    if (unlocked && date) {
      try { dateTxt = new Date(date).toLocaleDateString("he-IL", { day: "numeric", month: "short" }); } catch (e) {}
    }
    return '<article class="achievement-card ' + (unlocked ? "unlocked" : "locked") + '">'
      + '<span class="ach-icon" aria-hidden="true">' + a.icon + "</span>"
      + '<h3 class="ach-title">' + esc(a.title) + "</h3>"
      + '<p class="ach-desc">' + esc(a.desc) + "</p>"
      + '<div class="mini-progress big" aria-hidden="true"><i style="width:' + p + '%"></i></div>'
      + '<div class="ach-foot"><span>' + (unlocked ? "נפתח" + (dateTxt ? " · " + esc(dateTxt) : "") : pr.cur + " / " + pr.total) + "</span>"
      + '<span class="ach-badge ' + (unlocked ? "on" : "") + '">' + (unlocked ? "✓ הושג" : p + "%") + "</span></div>"
      + "</article>";
  }

  function renderAchList() {
    const grid = $("#achGrid");
    if (!grid) return;
    const all = ACHIEVEMENTS;
    let list = all;
    if (achFilter === "unlocked") list = all.filter(function (a) { return a.test(state); });
    if (achFilter === "locked") list = all.filter(function (a) { return !a.test(state); });
    grid.innerHTML = list.map(renderAchCard).join("") || '<div class="empty-state small"><p>אין הישגים להצגה בקטגוריה הזו.</p></div>';
  }

  function renderAchievementsPage() {
    syncAchievements({ silent: true });
    const total = ACHIEVEMENTS.length;
    const got = ACHIEVEMENTS.filter(function (a) { return a.test(state); }).length;
    const ov = overallStats();
    $("#view").innerHTML =
      '<div class="page">'
      + pageHead("מסע האוסף", "הישגים", "כל תרגול מקרב אותך להישג הבא. " + got + " מתוך " + total + " הושגו.")
      + '<div class="stats-row">'
      + statCard("🏆", got + " / " + total, "הישגים שהושגו")
      + statCard("⚡", state.xp, "נקודות ניסיון")
      + statCard("🔥", state.streak, "ימי רצף")
      + statCard("⭐", ov.stars + " / " + (ov.total * 3), "כוכבי שליטה")
      + "</div>"
      + '<div class="filters" role="tablist"><button class="chip ' + (achFilter === "all" ? "active" : "") + '" data-ach-filter="all" role="tab">הכול</button>'
      + '<button class="chip ' + (achFilter === "unlocked" ? "active" : "") + '" data-ach-filter="unlocked" role="tab">הושגו</button>'
      + '<button class="chip ' + (achFilter === "locked" ? "active" : "") + '" data-ach-filter="locked" role="tab">בתהליך</button></div>'
      + '<div class="grid achievements" id="achGrid"></div>'
      + "</div>";
    setTitle("הישגים");
    renderAchList();
  }

  /* ---------------- מחברת טעויות ---------------- */

  function mistakeKeyFor(topicId, gen, qText, a) {
    return topicId + "|" + gen + "|" + String(qText || "") + "|" + String(a == null ? "" : a);
  }
  function recordMistake(item, q, given) {
    if (!item || !item.topic || !q) return;
    const key = mistakeKeyFor(item.topic.id, item.gen, q.q, q.a);
    const entry = {
      topicId: item.topic.id, gen: item.gen, q: q.q, a: String(q.a),
      choices: q.choices ? q.choices.slice() : null,
      explain: q.explain || "", hint: q.hint || "",
      given: given == null ? "" : String(given), at: Date.now()
    };
    state.mistakes = [entry].concat((state.mistakes || []).filter(function (m) {
      return mistakeKeyFor(m.topicId, m.gen, m.q, m.a) !== key;
    })).slice(0, MAX_MISTAKES);
  }
  function removeMistake(key) {
    const list = state.mistakes || [];
    const next = list.filter(function (m) { return mistakeKeyFor(m.topicId, m.gen, m.q, m.a) !== key; });
    if (next.length === list.length) return false;
    state.mistakes = next;
    return true;
  }
  function mistakeGivenHTML(m) {
    if (m.choices && m.choices.indexOf(m.given) !== -1 && isRichHTML(m.given)) return fmtMathHTML(m.given);
    return '<span class="mono" dir="ltr">' + fmtMathHTML(esc(m.given || "—")) + "</span>";
  }
  function mistakesBanner() {
    const n = (state.mistakes || []).length;
    if (!n) return "";
    return '<section class="continue-card mistakes-cta"><div class="cont-copy"><span class="eyebrow">מחברת טעויות</span><h2>'
      + (n === 1 ? "יש טעות אחת לחזרה" : "יש " + n + " טעויות לחזרה")
      + '</h2><p>שאלות שטעיתן בהן מחכות לתיקון קצר — הדרך המהירה לסגור פערים.</p></div>'
      + '<a class="btn soft" href="#/mistakes">לתיקון</a></section>';
  }

  function renderMistakesPage() {
    syncAchievements({ silent: true });
    const list = state.mistakes || [];
    const fixed = state.stats.fixed || 0;
    const reviewed = state.stats.reviewed || 0;
    let body;
    if (!list.length) {
      body = '<div class="empty-state"><h2>המחברת ריקה</h2><p>כשתטעו בשאלה בתרגול, באתגר או במבחן — היא תישמר כאן אוטומטית, ותוכלו לחזור עליה ולתקן.</p>'
        + '<div class="mist-empty-actions"><a class="btn primary" href="#/">בחירת כיתה</a><a class="btn ghost" href="#/formulas">דף הנוסחאות</a></div></div>';
    } else {
      body = '<div class="mistake-toolbar"><a class="btn primary lg" href="#/review">🩹 תרגול הטעויות (' + list.length + ')</a>'
        + '<span class="mist-note">כל תשובה נכונה בתרגול הטעויות מסירה את השאלה מהמחברת.</span></div>'
        + '<div class="mistake-list">' + list.map(function (m, idx) {
          const t = TOPIC_BY_ID[m.topicId];
          if (!t) return "";
          const g = gradeMeta(t.grade);
          let dateTxt = "";
          try { dateTxt = new Date(m.at).toLocaleDateString("he-IL", { day: "numeric", month: "short" }); } catch (e) {}
          return '<article class="mistake-card" style="--g:' + g.color + ';--g2:' + g.color2 + '">'
            + '<div class="mist-head">'
            + '<a class="q-topic" href="#/topic/' + t.id + '">' + (t.icon || "📘") + " " + esc(t.title) + "</a>"
            + (dateTxt ? '<span class="mist-date">' + esc(dateTxt) + "</span>" : "")
            + '<button type="button" class="mini-link" data-mistake-remove="' + idx + '" aria-label="הסרת הטעות מהמחברת">הסרה</button>'
            + "</div>"
            + '<div class="mist-q">' + fmtMathHTML(m.q) + "</div>"
            + '<div class="mist-answers">'
            + '<span class="mist-answer bad"><b>התשובה שלך:</b> ' + mistakeGivenHTML(m) + "</span>"
            + '<span class="mist-answer ok"><b>התשובה הנכונה:</b> ' + answerHTML(m.a) + "</span>"
            + "</div>"
            + (m.explain ? '<div class="mist-explain">' + mathIsolated(fmtMathHTML(m.explain)) + "</div>" : "")
            + '<div class="mist-actions"><a class="mini-link" href="#/practice/' + t.id + '">לתרגול נוסף בנושא</a>'
            + '<a class="mini-link" href="#/topic/' + t.id + '">לשיעור</a></div>'
            + "</article>";
        }).join("") + "</div>";
    }
    $("#view").innerHTML =
      '<div class="page">'
      + pageHead("מחברת טעויות", "מה שכדאי לחזור עליו", list.length
        ? "יש כאן " + list.length + " " + (list.length === 1 ? "טעות" : "טעויות") + " שמורות. תרגול קצר מתקן אותן אחת־אחת."
        : "כל טעות היא הזדמנות ללמוד משהו חדש — וכאן היא מחכה לחזרה.")
      + '<div class="stats-row three">'
      + statCard("🩹", list.length, "טעויות לחזרה")
      + statCard("✅", fixed, "טעויות שתוקנו")
      + statCard("🔁", reviewed, "שאלות בתרגול טעויות")
      + "</div>"
      + body
      + "</div>";
    setTitle("מחברת טעויות");
  }

  /* ---------------- חיפוש ---------------- */

  let searchIndex = [];
  let searchItems = [];
  let searchHi = -1;

  function buildSearchIndex() {
    searchIndex = CUR_TOPICS.map(function (t) {
      const formulas = t.formulas || [];
      const fStr = formulas.map(function (f) { return f.label + " " + f.expr; }).join(" ");
      const secStr = (t.sections || []).map(function (s) { return s.title + " " + stripTags(s.body || ""); }).join(" ");
      const hay = [t.title, t.desc, (t.tags || []).join(" "), secStr, fStr, gradeMeta(t.grade).label, String(t.grade)].join(" ");
      return { id: t.id, grade: t.grade, title: t.title, desc: t.desc, icon: t.icon || "📘", tags: t.tags || [], formulas: formulas, hay: normSearch(hay) };
    });
  }
  function normSearch(s) {
    return String(s).toLowerCase().replace(/[\u0591-\u05C7]/g, "").replace(/[^0-9a-z\u05d0-\u05ea]+/g, " ").trim();
  }
  function highlight(text, tokens) {
    let out = esc(text);
    tokens.forEach(function (tk) {
      if (!tk) return;
      const re = new RegExp("(" + tk.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "gi");
      out = out.replace(re, '<mark class="hl">$1</mark>');
    });
    return out;
  }

  function runSearch(q) {
    const hint = $("#searchHint");
    const results = $("#searchResults");
    if (!results) return;
    const tokens = normSearch(q).split(/\s+/).filter(Boolean);
    searchItems = []; searchHi = -1;
    if (!tokens.length) {
      if (hint) hint.hidden = false;
      results.innerHTML = suggestHTML();
      return;
    }
    if (hint) hint.hidden = true;
    const scored = [];
    searchIndex.forEach(function (e) {
      if (!tokens.every(function (tk) { return e.hay.indexOf(tk) !== -1; })) return;
      let score = 0;
      const title = normSearch(e.title), tags = normSearch(e.tags.join(" "));
      tokens.forEach(function (tk) {
        if (title.indexOf(tk) === 0) score += 5;
        else if (title.indexOf(tk) !== -1) score += 3;
        if (tags.indexOf(tk) !== -1) score += 2;
        if (normSearch(e.formulas.map(function (f) { return f.label + " " + f.expr; }).join(" ")).indexOf(tk) !== -1) score += 2;
        if (normSearch(e.desc).indexOf(tk) !== -1) score += 1;
      });
      scored.push({ e: e, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score || a.e.grade - b.e.grade || a.e.title.localeCompare(b.e.title); });
    searchItems = scored.slice(0, 20).map(function (x) { return x.e; });
    if (!searchItems.length) {
      results.innerHTML = '<div class="empty-state small"><p>לא נמצאו תוצאות עבור „' + esc(q) + "”. נסו מילה אחרת, למשל: שברים, משוואה, פיתגורס.</p></div>";
      return;
    }
    results.innerHTML = searchItems.map(function (e, i) {
      const m = gradeMeta(e.grade);
      const f = e.formulas[0];
      return '<a class="search-result" href="#/topic/' + e.id + '" data-search-result data-idx="' + i + '">'
        + '<span class="sr-grade" style="--g:' + m.color + ';--g2:' + m.color2 + ';--ink:' + inkFor(m.color, m.color2) + '">' + esc(m.short) + "</span>"
        + '<span class="sr-body"><span class="sr-title">' + highlight(e.title, tokens) + "</span>"
        + '<span class="sr-desc">' + highlight(e.desc.slice(0, 110), tokens) + "</span>"
        + (f ? '<span class="sr-formula" dir="ltr">' + fmtMathHTML(highlight(f.label + ": " + f.expr, tokens)) + "</span>" : "")
        + "</span><span class=\"sr-arrow\" aria-hidden=\"true\">←</span></a>";
    }).join("");
  }

  function suggestHTML() {
    const ids = ["g3-fractions-intro", "g4-fractions", "g6-equations", "g8-pythagoras", "g9-quadratics", "g11-derivatives"];
    const items = ids.map(function (id) { return TOPIC_BY_ID[id]; }).filter(Boolean);
    return '<div class="search-suggest"><span class="eyebrow">נושאים פופולריים</span><div class="chips">'
      + items.map(function (t) { const m = gradeMeta(t.grade); return '<a class="chip suggest-chip" href="#/topic/' + t.id + '" data-search-result style="--g:' + m.color + '"><span aria-hidden="true">' + (t.icon || "") + "</span> " + esc(t.title) + "</a>"; }).join("")
      + "</div></div>";
  }

  function openSearchResult(i) {
    const e = searchItems[i];
    if (!e) return;
    navigate("#/topic/" + e.id);
    closeSearch();
  }

  /* ---------------- תצוגות ---------------- */

  function pageHead(eyebrow, title, sub) {
    return '<header class="page-head"><span class="eyebrow">' + esc(eyebrow) + "</span><h1>" + esc(title) + "</h1>"
      + (sub ? '<p class="page-sub">' + esc(sub) + "</p>" : "") + "</header>";
  }
  function statCard(icon, value, label) {
    return '<div class="stat-card"><span class="stat-icon" aria-hidden="true">' + icon + '</span><span class="stat-body"><b>' + esc(value) + "</b><small>" + esc(label) + "</small></span></div>";
  }

  function renderHome() {
    const ov = overallStats();
    const lvl = levelInfo();
    const lp = state.lastPlayed;
    const contTopic = lp && lp.id ? TOPIC_BY_ID[lp.id] : null;
    const contLink = contTopic ? (lp.mode === "test" ? "#/test/" + contTopic.grade : (lp.mode === "challenge" ? "#/challenge/" : "#/practice/") + contTopic.id) : null;
    const modeLabel = lp && MODES[lp.mode] ? MODES[lp.mode].label : "";

    $("#view").innerHTML =
      '<div class="page home">'
      + '<section class="hero">'
      + '<div class="hero-copy">'
      + '<span class="eyebrow">מתמטיקה ברורה · ללא הרשמה</span>'
      + '<h1>לומדים חשבון <span class="grad-text">בקליק</span></h1>'
      + '<p class="lead">שיעורים קצרים, דוגמאות פתורות, תרגול אינטראקטיבי, אתגרים והישגים — מכיתה ג׳ ועד י״א. ההתקדמות נשמרת במחשב שלכם בלבד.</p>'
      + '<div class="hero-actions"><button type="button" class="btn primary lg" data-action="toggle-grades">בחירת כיתה</button>'
      + '<a class="btn ghost lg" href="#/formulas">דף הנוסחאות</a></div>'
      + '<div class="hero-chips">'
      + ["שברים", "משוואות", "אחוזים", "פיתגורס", "פונקציה", "נגזרת"].map(function (q) { return '<button type="button" class="chip" data-q="' + esc(q) + '">' + esc(q) + "</button>"; }).join("")
      + "</div></div>"
      + '<div class="hero-art" aria-hidden="true">'
      + '<div class="art-card c1"><span class="art-k">זהות</span><span class="art-f" dir="ltr">a² + b² = c²</span></div>'
      + '<div class="art-card c2"><span class="art-k">נגזרת</span><span class="art-f" dir="ltr">(x³)′ = 3x²</span></div>'
      + '<div class="art-card c3"><span class="art-k">שברים</span><span class="art-f" dir="ltr">3/4 + 1/4 = 1</span></div>'
      + '<div class="art-orbit"><span></span><span></span><span></span></div>'
      + "</div>"
      + "</section>"
      + '<section class="stats-row">'
      + statCard("⚡", state.xp + " XP", "רמה " + lvl.level + " · עוד " + (lvl.need - lvl.into) + " לרמה הבאה")
      + statCard("🔥", state.streak, dayISO() === state.lastActive ? "רצף פעיל היום" : "ימי למידה ברצף")
      + statCard("🏁", ov.done + " / " + ov.total, "נושאים שהושלמו")
      + statCard("⭐", ov.stars + " / " + (ov.total * 3), "כוכבי שליטה")
      + "</section>"
      + (contTopic && contLink ? '<section class="continue-card"><div class="cont-copy"><span class="eyebrow">' + esc(modeLabel) + " אחרון</span><h2>" + esc(contTopic.title) + "</h2><p>" + esc(gradeMeta(contTopic.grade).label) + " · " + starsBlock(topicStars(contTopic.id)) + "</p></div>"
        + '<a class="btn primary" href="' + contLink + '">המשך</a></section>' : "")
      + mistakesBanner()
      + '<section class="section"><div class="section-head"><h2>בוחרים כיתה</h2><p>כל כיתה מחולקת לנושאים בסדר לימוד נוח, עם תרגול מותאם.</p></div>'
      + '<div class="grid grades">' + GRADES_META.map(function (m) { return gradeCard(m.grade); }).join("") + "</div></section>"
      + '<section class="section how"><div class="section-head"><h2>איך לומדים כאן?</h2></div>'
      + '<div class="grid steps">'
      + '<div class="step-card"><span class="step-num">1</span><h3>לומדים</h3><p>קוראים שיעור קצר עם דוגמאות פתורות ונוסחאות מסודרות.</p></div>'
      + '<div class="step-card"><span class="step-num">2</span><h3>מתרגלים</h3><p>פותרים שאלות שנוצרות באקראי, מקבלים רמז והסבר לכל שאלה.</p></div>'
      + '<div class="step-card"><span class="step-num">3</span><h3>מתקדמים</h3><p>אוספים כוכבים, XP והישגים — ורואים את ההתקדמות בכל כיתה.</p></div>'
      + "</div></section>"
      + "</div>";
    setTitle("");
  }

  function renderGrade(g) {
    const m = gradeMeta(g);
    const st = gradeStats(g);
    const topics = getGradeTopics(g);
    const p = st.total ? Math.round(st.done / st.total * 100) : 0;
    const test = state.tests[g];
    const idx = GRADES_META.findIndex(function (x) { return x.grade === g; });
    const prev = idx > 0 ? GRADES_META[idx - 1] : null;
    const next = idx < GRADES_META.length - 1 ? GRADES_META[idx + 1] : null;

    $("#view").innerHTML =
      '<div class="page" style="--g:' + m.color + ';--g2:' + m.color2 + ';--ink:' + inkFor(m.color, m.color2) + '">'
      + '<nav class="crumbs"><a href="#/">בית</a><span aria-hidden="true">›</span><span>' + esc(m.label) + "</span></nav>"
      + '<section class="grade-hero">'
      + '<div class="gh-badge">' + esc(m.short) + "</div>"
      + '<div class="gh-copy"><span class="eyebrow">' + esc(m.tagline) + "</span><h1>" + esc(m.label) + "</h1><p>" + esc(m.desc) + "</p></div>"
      + '<div class="gh-progress"><div class="ring" style="--p:' + p + '"><b>' + p + "%</b><span>הושלם</span></div>"
      + '<div class="gh-stats"><span>' + st.done + "/" + st.total + " נושאים</span><span>" + st.stars + "/" + st.maxStars + " כוכבים</span></div>"
      + '<a class="btn primary block" href="#/test/' + g + '">' + MODES.test.icon + " " + MODES.test.label + (test && test.best ? " · שיא " + test.best + "%" : "") + "</a>"
      + "</div></section>"
      + '<section class="section"><div class="section-head"><h2>נושאי הלימוד</h2><p>' + topics.length + " נושאים · " + st.practiced + " כבר תורגלו</p></div>"
      + '<div class="grid topics">' + topics.map(topicCard).join("") + "</div></section>"
      + '<nav class="grade-nav">'
      + (prev ? '<a class="btn ghost" href="#/grade/' + prev.grade + '">→ ' + esc(prev.label) + "</a>" : "<span></span>")
      + (next ? '<a class="btn ghost" href="#/grade/' + next.grade + '">' + esc(next.label) + " ←</a>" : "<span></span>")
      + "</nav></div>";
    setTitle(m.label);
  }

  function figureHTML(fig) {
    if (!fig) return "";
    if (Array.isArray(fig)) {
      const items = fig.map(function (item) { return figureHTML(item); }).filter(Boolean);
      return items.length ? '<div class="lesson-figures">' + items.join("") + "</div>" : "";
    }
    const isStr = typeof fig === "string";
    const svg = isStr ? fig : String(fig.svg || "");
    if (!svg) return "";
    const caption = isStr ? "" : (fig.caption || "");
    const alt = isStr ? "איור גאומטרי" : (fig.alt || caption || "איור גאומטרי");
    let outSvg = svg;
    if (/^<svg\b/i.test(outSvg) && !/\brole\s*=/.test(outSvg)) {
      outSvg = outSvg.replace("<svg", '<svg role="img" aria-label="' + esc(alt) + '"');
    }
    return '<figure class="lesson-figure">' + outSvg
      + (caption ? '<figcaption>' + fmtMathHTML(caption) + "</figcaption>" : "")
      + "</figure>";
  }

  function renderTopic(t) {
    markVisited(t.id);
    syncAchievements();
    const g = gradeMeta(t.grade);
    const best = topicBest(t.id), stars = topicStars(t.id);
    const rec = topicRec(t.id);
    const prev = getPrevTopic(t), next = getNextTopic(t);
    const genLabels = (t.gens || []).map(function (n) { return GEN[n] ? GEN[n].label : null; }).filter(Boolean);

    const sectionsHTML = (t.sections || []).map(function (s) {
      return '<section class="lesson-block"><h3>' + fmtMathHTML(s.title) + '</h3><div class="lesson-body">' + fmtMathHTML(s.body) + "</div>"
        + figureHTML(s.figure)
        + (s.example ? '<div class="lesson-example"><span class="ex-flag">דוגמה</span>' + fmtMathHTML(s.example) + "</div>" : "") + "</section>";
    }).join("");

    const examplesHTML = (t.examples || []).map(function (ex, i) {
      const steps = Array.isArray(ex.steps) ? ex.steps : ex.steps ? [ex.steps] : [];
      return '<details class="worked"' + (i === 0 ? " open" : "") + "><summary><span class=\"worked-icon\" aria-hidden=\"true\">💡</span>" + fmtMathHTML(ex.q) + "</summary>"
        + '<ol class="worked-steps">' + steps.map(function (s) { return "<li>" + mathIsolated(fmtMathHTML(s)) + "</li>"; }).join("") + "</ol>"
        + '<div class="worked-answer"><span>תשובה:</span> <b dir=\"ltr\">' + fmtMathHTML(esc(ex.a)) + "</b></div></details>";
    }).join("");

    const formulasHTML = (t.formulas || []).length
      ? '<section class="section narrow"><h2 class="h-inline">📐 נוסחאות</h2><div class="formula-grid">'
        + t.formulas.map(function (f) { return '<div class="formula-card"><span class="formula-label">' + fmtMathHTML(esc(f.label)) + '</span><span class="formula-expr" dir="ltr">' + fmtMathHTML(esc(f.expr)) + "</span></div>"; }).join("")
        + "</div></section>"
      : "";

    const tipsHTML = (t.tips || []).length
      ? '<aside class="tips-box"><h3><span aria-hidden="true">✨</span> טיפים לדרך</h3><ul>' + t.tips.map(function (x) { return "<li>" + mathIsolated(fmtMathHTML(x)) + "</li>"; }).join("") + "</ul></aside>"
      : "";

    $("#view").innerHTML =
      '<div class="page topic-page" style="--g:' + g.color + ';--g2:' + g.color2 + '">'
      + '<nav class="crumbs"><a href="#/">בית</a><span aria-hidden="true">›</span><a href="#/grade/' + t.grade + '">' + esc(g.label) + '</a><span aria-hidden="true">›</span><span>' + esc(t.title) + "</span></nav>"
      + '<header class="topic-hero">'
      + '<div class="th-icon" aria-hidden="true">' + (t.icon || "📘") + "</div>"
      + '<div class="th-copy"><span class="eyebrow">' + esc(g.label) + " · " + esc(t.level) + "</span><h1>" + esc(t.title) + "</h1><p>" + esc(t.desc) + "</p>"
      + '<div class="th-meta"><span class="tag">⏱ ' + t.minutes + " דק׳</span>" + (t.tags || []).map(function (x) { return '<span class="tag">' + esc(x) + "</span>"; }).join("") + "</div></div>"
      + '<div class="th-score">' + starsBlock(stars) + '<span class="th-best">' + (best ? "שיא: " + pct(best) : "טרם תורגל") + "</span>"
      + (rec && rec.tries ? '<span class="th-tries">' + rec.tries + " סבבים</span>" : "") + "</div></header>"
      + '<div class="topic-cta">'
      + '<a class="btn primary lg" href="#/practice/' + t.id + '">' + MODES.practice.icon + " " + MODES.practice.label + "</a>"
      + '<a class="btn soft lg" href="#/challenge/' + t.id + '">' + MODES.challenge.icon + " " + MODES.challenge.label + "</a>"
      + '<span class="cta-gens">' + (genLabels.length ? "מתרגלים: " + esc(genLabels.join(" · ")) : "") + "</span>"
      + "</div>"
      + '<div class="lesson">' + sectionsHTML + "</div>"
      + (examplesHTML ? '<section class="section narrow"><h2 class="h-inline">🧠 דוגמאות פתורות</h2>' + examplesHTML + "</section>" : "")
      + formulasHTML
      + tipsHTML
      + '<section class="practice-banner"><div><h2>מוכנים לתרגל?</h2><p>שאלות נוצרות באקראי בכל פעם — אין סוף לתרגול.</p></div>'
      + '<a class="btn primary lg" href="#/practice/' + t.id + '">מתחילים לתרגל</a></section>'
      + '<nav class="topic-nav">' + (prev ? '<a class="btn ghost" href="#/topic/' + prev.id + '">→ ' + esc(prev.title) + "</a>" : "<span></span>")
      + (next ? '<a class="btn ghost" href="#/topic/' + next.id + '">' + esc(next.title) + " ←</a>" : "<span></span>") + "</nav></div>";
    setTitle(t.title);
  }

  function renderFormulas() {
    $("#view").innerHTML =
      '<div class="page">'
      + pageHead("ריכוז מסודר", "דף הנוסחאות", "כל הנוסחאות של כיתות ג׳–י״א במקום אחד, מסוננות לפי נושא.")
      + '<div class="formula-toolbar">'
      + '<label class="search-field"><span aria-hidden="true">🔍</span><input id="formulaFilter" type="search" placeholder="סינון נוסחאות…" autocomplete="off" aria-label="סינון נוסחאות"></label>'
      + '<div class="chips" id="formulaGrades"></div>'
      + "</div>"
      + '<div id="formulaList"></div>'
      + "</div>";
    const gbox = $("#formulaGrades");
    const gradesWith = GRADES_META.filter(function (m) { return getGradeTopics(m.grade).some(function (t) { return (t.formulas || []).length; }); });
    gbox.innerHTML = '<button class="chip ' + (formulaGrade === "all" ? "active" : "") + '" data-formula-grade="all">הכול</button>'
      + gradesWith.map(function (m) { return '<button class="chip ' + (String(formulaGrade) === String(m.grade) ? "active" : "") + '" data-formula-grade="' + m.grade + '" style="--g:' + m.color + '">' + esc(m.short) + "</button>"; }).join("");
    setTitle("דף הנוסחאות");
    renderFormulaList();
  }

  function renderFormulaList() {
    const box = $("#formulaList");
    if (!box) return;
    const input = $("#formulaFilter");
    const tokens = normSearch(input ? input.value : "").split(/\s+/).filter(Boolean);
    let html = "";
    GRADES_META.forEach(function (m) {
      if (formulaGrade !== "all" && String(formulaGrade) !== String(m.grade)) return;
      const topics = getGradeTopics(m.grade).filter(function (t) { return (t.formulas || []).length; });
      const shown = topics.filter(function (t) {
        if (!tokens.length) return true;
        const hay = normSearch(t.title + " " + t.formulas.map(function (f) { return f.label + " " + f.expr; }).join(" "));
        return tokens.every(function (tk) { return hay.indexOf(tk) !== -1; });
      });
      if (!shown.length) return;
      html += '<section class="formula-group" style="--g:' + m.color + ';--g2:' + m.color2 + ';--ink:' + inkFor(m.color, m.color2) + '"><div class="fg-head"><span class="fg-badge">' + esc(m.short) + "</span><h2>" + esc(m.label) + "</h2></div>";
      shown.forEach(function (t) {
        html += '<div class="fg-topic"><a class="fg-topic-title" href="#/topic/' + t.id + '">' + (t.icon || "") + " " + esc(t.title) + "</a>"
          + '<div class="formula-grid">' + t.formulas.map(function (f) {
            return '<div class="formula-card"><span class="formula-label">' + fmtMathHTML(highlight(f.label, tokens)) + '</span><span class="formula-expr" dir="ltr">' + fmtMathHTML(highlight(f.expr, tokens)) + "</span></div>";
          }).join("") + "</div></div>";
      });
      html += "</section>";
    });
    box.innerHTML = html || '<div class="empty-state small"><p>לא נמצאו נוסחאות שמתאימות לחיפוש.</p></div>';
  }

  /* ---------------- סשנים ---------------- */

  function genNamesFor(topic) {
    const names = (topic.gens || []).filter(function (n) { return GEN[n]; });
    return names.length ? names : ["basic-arith"];
  }

  function normalizeQuestion(q, genName) {
    if (!q || typeof q.q !== "string" || q.a == null) {
      const fb = GEN["basic-arith"].make();
      q = { q: fb.q, a: fb.a, choices: null, explain: "", hint: "" };
    }
    const a = String(q.a);
    let choices = Array.isArray(q.choices) ? q.choices.map(String) : null;
    if (choices) {
      const uniq = choices.filter(function (x, i) { return choices.indexOf(x) === i; });
      if (uniq.length !== choices.length || uniq.indexOf(a) === -1) choices = null;
    }
    return { q: q.q, a: a, choices: choices, correctIndex: choices ? choices.indexOf(a) : -1, explain: q.explain || "", hint: q.hint || "", gen: genName, signature: q.signature || genName + "|" + q.q + "|" + a };
  }
  function makeQuestion(genName, recentSignatures) {
    const g = GEN[genName] || GEN["basic-arith"];
    const recent = recentSignatures || [];
    let fallback = null;
    for (let attempt = 0; attempt < 60; attempt++) {
      let q = null;
      try { q = g.make(); } catch (e) { q = null; }
      const normalized = normalizeQuestion(q, genName);
      if (!fallback) fallback = normalized;
      if (recent.indexOf(normalized.signature) === -1) return normalized;
    }
    return fallback;
  }
  function restoreStoredQuestion(m) {
    const a = String(m.a);
    let choices = Array.isArray(m.choices) ? m.choices.map(String) : null;
    if (choices) {
      const uniq = choices.filter(function (x, i) { return choices.indexOf(x) === i; });
      if (uniq.length !== choices.length || uniq.indexOf(a) === -1) choices = null;
    }
    return { q: m.q, a: a, choices: choices, correctIndex: choices ? choices.indexOf(a) : -1, explain: m.explain || "", hint: m.hint || "", gen: m.gen, signature: m.signature || m.gen + "|" + m.q + "|" + a };
  }
  function questionForItem(item, recentSignatures) {
    return item && item.stored ? restoreStoredQuestion(item.stored) : makeQuestion(item.gen, recentSignatures);
  }

  function buildTopicQueue(topic, n) {
    const names = genNamesFor(topic);
    const items = [];
    let last = null;
    for (let i = 0; i < n; i++) {
      let nm = names.length === 1 ? names[0] : pickR(names);
      if (names.length > 1 && nm === last) nm = pickR(names);
      last = nm;
      items.push({ topic: topic, gen: nm });
    }
    return items;
  }
  function buildReviewQueue(n) {
    const list = state.mistakes || [];
    const pool = shuffle(list.slice(0, Math.min(list.length, 20))).slice(0, n);
    return pool.map(function (m) {
      return { topic: TOPIC_BY_ID[m.topicId], gen: m.gen, stored: m };
    }).filter(function (item) { return !!item.topic; });
  }
  function buildTestQueue(grade, n) {
    const topics = getGradeTopics(grade).filter(function (t) { return (t.gens || []).length; });
    if (!topics.length) return [];
    const items = [];
    let guard = 0;
    while (items.length < n && guard < 200) {
      topics.forEach(function (t) {
        if (items.length >= n) return;
        const names = genNamesFor(t);
        items.push({ topic: t, gen: pickR(names) });
      });
      guard++;
    }
    // shuffle, but keep mixed topics
    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = items[i]; items[i] = items[j]; items[j] = tmp;
    }
    return items;
  }

  function startSession(mode, id, grade) {
    if (!MODES[mode]) return false;
    if (mode === "test") {
      if (!gradeMeta(grade)) return false;
      const items = buildTestQueue(grade, MODES.test.count);
      if (!items.length) return false;
      session = newSession(mode, null, grade, items);
    } else if (mode === "review") {
      const items = buildReviewQueue(MODES.review.count);
      if (!items.length) return false;
      const first = items[0].topic;
      session = newSession(mode, null, first ? first.grade : GRADES_META[0].grade, items);
    } else {
      const t = TOPIC_BY_ID[id];
      if (!t) return false;
      markVisited(t.id);
      session = newSession(mode, t, t.grade, buildTopicQueue(t, MODES[mode].count));
    }
    session.q = questionForItem(session.items[0], session.recentSignatures);
    if (session.q.signature) session.recentSignatures.push(session.q.signature);
    renderSession();
    return true;
  }
  function newSession(mode, topic, grade, items) {
    return {
      mode: mode, topic: topic, topicId: topic ? topic.id : null, grade: grade,
      items: items, index: 0, total: items.length,
      correct: 0, answered: 0, xp: 0, hintUsed: false,
      q: null, revealed: false, given: null, finished: false,
      results: [], startedAt: Date.now(), lastCorrect: false,
      recentSignatures: []
    };
  }

  function isRichHTML(s) {
    return /<(span|b|strong|i|em|br|sub|sup|div)\b/i.test(String(s));
  }
  function answerHTML(a) {
    if (isRichHTML(a)) return fmtMathHTML(a);
    return '<span class="mono" dir="ltr">' + fmtMathHTML(esc(disp(a))) + "</span>";
  }
  function choiceDisplayHTML(c) {
    if (isRichHTML(c)) return fmtMathHTML(c);
    const html = fmtMathHTML(esc(c));
    if (/[\u0590-\u05FF]/.test(String(c))) return html;
    return '<span class="mono" dir="ltr">' + html + "</span>";
  }

  function parseFraction(s) {
    const m = /^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/.exec(s);
    if (!m) return null;
    const n = Number(m[1]), d = Number(m[2]);
    if (!isFinite(n) || !isFinite(d) || d === 0) return null;
    return { n: n, d: d };
  }
  function safeEval(s, x) {
    try {
      let t = String(s).replace(/\^/g, "**")
        .replace(/(\d)(x)/g, "$1*$2")
        .replace(/(x)(\d)/g, "$1*$2")
        .replace(/(x)\(/g, "$1*(")
        .replace(/\)(\()/g, ")*(")
        .replace(/\)(x|\d)/g, ")*$1");
      if (!/^[0-9x+\-*/().\s]+$/.test(t)) return null;
      const fn = new Function("x", "return (" + t + ");");
      const v = fn(x);
      return typeof v === "number" && isFinite(v) ? v : null;
    } catch (e) { return null; }
  }
  function exprEquiv(a, b) {
    const xs = [0.7, 1.3, 2.1, -1.7];
    for (let i = 0; i < xs.length; i++) {
      const va = safeEval(a, xs[i]), vb = safeEval(b, xs[i]);
      if (va === null || vb === null) return false;
      if (Math.abs(va - vb) > 1e-6 * Math.max(1, Math.abs(vb))) return false;
    }
    return true;
  }
  function normalizeAnswer(s) {
    return String(s).trim().toLowerCase()
      .replace(/[\u2212\u2013\u2014]/g, "-")
      .replace(/[×✕✖⋅]/g, "*").replace(/÷/g, "/")
      .replace(/[\u200e\u200f\u202a-\u202e\u00a0]/g, "")
      .replace(/\s+/g, "").replace(/,/g, "")
      .replace(/(\d+(?:\.\d+)?)%$/, "$1/100")
      .replace(/[₪$€£]/g, "").replace(/°/g, "")
      .replace(/²/g, "^2").replace(/³/g, "^3")
      .replace(/\%$/, "")
      .replace(/^(?:y|x)\s*=/, "")
      .replace(/^\((.+)\)$/, "$1");
  }
  function checkAnswer(given, q) {
    const g = normalizeAnswer(given), e = normalizeAnswer(q.a);
    if (!g) return false;
    if (g === e) return true;
    const gf = parseFraction(g), ef = parseFraction(e);
    if (gf && ef) return Math.abs(gf.n * ef.d - ef.n * gf.d) <= 1e-6 * Math.max(1, Math.abs(ef.n * gf.d));
    const gn = Number(g), en = Number(e);
    if (ef && !gf && isFinite(gn)) return Math.abs(gn * ef.d - ef.n) <= 1e-6 * Math.max(1, Math.abs(ef.n));
    if (gf && !ef && isFinite(en)) return Math.abs(gf.n - en * gf.d) <= 1e-6 * Math.max(1, Math.abs(gf.n));
    if (g !== "" && e !== "" && isFinite(gn) && isFinite(en)) return Math.abs(gn - en) <= 1e-6 * Math.max(1, Math.abs(en));
    if (/x/i.test(e)) return exprEquiv(g, e);
    return false;
  }

  function awardAnswer(ok, given) {
    if (!session || session.finished || session.revealed) return;
    const q = session.q;
    const item = session.items[session.index];
    session.revealed = true; session.given = given; session.lastCorrect = ok;
    session.answered++;
    session.results.push({ ok: ok, topicId: item.topic ? item.topic.id : null, gen: item.gen, given: given, expected: q.a });
    state.stats.answered++;
    let gain = 1;
    if (ok) {
      session.correct++;
      state.stats.correct++;
      gain = session.mode === "test" ? 20 : session.mode === "challenge" ? 15 : 10;
    }
    if (session.mode === "practice") state.stats.training++;
    if (item.topic) {
      const key = mistakeKeyFor(item.topic.id, item.gen, q.q, q.a);
      if (ok) {
        if (removeMistake(key)) state.stats.fixed = (state.stats.fixed || 0) + 1;
      } else {
        recordMistake(item, q, given);
      }
    }
    state.xp += gain;
    session.xp += gain;
    touchStreak();
    saveState(); updateShell(); syncAchievements();
    renderSession();
  }
  function submitAnswer(value) {
    if (!session || session.finished || session.revealed) return;
    awardAnswer(checkAnswer(value, session.q), value);
  }
  function submitChoiceIndex(idx) {
    if (!session || session.finished || session.revealed) return;
    const q = session.q;
    if (!q.choices || idx < 0 || idx >= q.choices.length) return;
    awardAnswer(idx === q.correctIndex, q.choices[idx]);
  }

  function advanceSession() {
    if (!session || !session.revealed || session.finished) return;
    if (session.index + 1 < session.items.length) {
      session.index++;
      session.q = questionForItem(session.items[session.index], session.recentSignatures);
      if (session.q.signature) {
        session.recentSignatures.push(session.q.signature);
        if (session.recentSignatures.length > 50) session.recentSignatures.shift();
      }
      session.revealed = false; session.given = null; session.lastCorrect = false;
      renderSession();
    } else {
      finishSession();
    }
  }

  function finishSession() {
    const total = session.total;
    const percent = total ? Math.round(session.correct / total * 100) : 0;
    session.finished = true; session.percent = percent;
    const mode = session.mode;
    let bonus = 0;
    if (mode === "practice" && percent >= 80) bonus = 15;
    if (mode === "challenge") {
      state.stats.challenges++;
      if (percent === 100) {
        state.stats.perfects++;
        if (!session.hintUsed) state.stats.noHintPerfects++;
        bonus = 50;
      } else if (percent >= 80) bonus = 20;
    }
    if (mode === "test") {
      const rec = state.tests[session.grade] || { best: 0, attempts: 0 };
      rec.best = Math.max(rec.best || 0, percent);
      rec.last = percent;
      rec.attempts = (rec.attempts || 0) + 1;
      state.tests[session.grade] = rec;
      bonus = percent >= 90 ? 100 : 30;
    }
    if (mode === "review") {
      state.stats.reviewed = (state.stats.reviewed || 0) + session.total;
      bonus = percent === 100 ? 25 : percent >= 80 ? 10 : 0;
    }
    state.xp += bonus; session.xp += bonus;
    if (session.topic) {
      const rec = state.topics[session.topicId] || { best: 0, tries: 0 };
      rec.best = Math.max(rec.best || 0, percent);
      rec.tries = (rec.tries || 0) + 1;
      rec.stars = starsFor(rec.best);
      rec.last = percent;
      state.topics[session.topicId] = rec;
    }
    if (mode !== "review") {
      state.lastPlayed = { id: session.topicId, grade: session.grade, mode: mode, at: Date.now() };
    }
    saveState(); updateShell();
    syncAchievements();
    renderSummary();
    if (percent >= 90) confetti();
  }

  function sessionModeLabel() { return MODES[session.mode] ? MODES[session.mode].label : "תרגול"; }
  function sessionBackLink() {
    if (session.mode === "review") return "#/mistakes";
    if (session.topic) return "#/topic/" + session.topic.id;
    return "#/grade/" + session.grade;
  }
  function sessionHeading() {
    if (session.mode === "review") return sessionModeLabel();
    if (session.mode === "test") return sessionModeLabel() + " · " + gradeMeta(session.grade).label;
    return sessionModeLabel() + " · " + session.topic.title;
  }

  function renderSession() {
    if (!session) { route(); return; }
    if (session.finished) { renderSummary(); return; }
    const q = session.q;
    const item = session.items[session.index];
    const p = Math.round(session.index / session.total * 100);
    const m = gradeMeta(session.grade) || GRADES_META[0];

    let answerArea = "";
    if (q.choices) {
      answerArea = '<div class="choices" role="group" aria-label="בחירת תשובה">'
        + q.choices.map(function (c, i) {
          const stateCls = session.revealed ? (i === q.correctIndex ? " correct" : (session.given === c ? " chosen wrong" : "")) : "";
          return '<button type="button" class="choice-btn' + stateCls + '" data-choice-index="' + i + '"' + (session.revealed ? " disabled" : "") + '>'
            + '<span class="choice-key">' + (i + 1) + '</span><span class="choice-val">' + choiceDisplayHTML(c) + "</span></button>";
        }).join("") + "</div>";
    } else {
      answerArea = '<form id="answerForm" class="answer-row" autocomplete="off">'
        + '<input id="answerInput" name="answer" type="text" dir="ltr" inputmode="text" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="כתבו את התשובה…" aria-label="תשובה" value="' + (session.revealed ? esc(session.given || "") : "") + '"' + (session.revealed ? " disabled" : "") + ">"
        + (session.revealed ? "" : '<button class="btn primary" type="submit">בדיקה</button>')
        + "</form>";
    }

    let feedback = "";
    if (session.revealed) {
      const ok = session.lastCorrect;
      feedback = '<div class="feedback ' + (ok ? "ok" : "bad") + '" role="status">'
        + '<span class="fb-icon" aria-hidden="true">' + (ok ? "✓" : "✕") + "</span>"
        + '<div class="fb-body"><strong>' + (ok ? "נכון! כל הכבוד" : "כמעט…") + "</strong>"
        + (!ok ? '<p class="fb-correct">התשובה הנכונה: ' + answerHTML(q.a) + "</p>" : "")
        + (q.explain ? '<p class="fb-explain">' + mathIsolated(fmtMathHTML(q.explain)) + "</p>" : "")
        + "</div>"
        + '<form id="nextForm" class="fb-next"><button class="btn ' + (ok ? "primary" : "soft") + '" type="submit">' + (session.index + 1 < session.total ? "הבא ←" : "לסיכום") + "</button></form>"
        + "</div>";
    }

    let hint = "";
    if ((session.mode === "practice" || session.mode === "review") && q.hint && !session.revealed) {
      hint = '<div class="hint-wrap"><button type="button" class="mini-link" data-action="show-hint">💡 רמז</button>'
        + '<div class="hint-box" id="hintBox" hidden>' + mathIsolated(fmtMathHTML(q.hint)) + "</div></div>";
    }

    const topicChip = item.topic
      ? '<a class="q-topic" href="#/topic/' + item.topic.id + '" style="--g:' + gradeMeta(item.topic.grade).color + '">' + (item.topic.icon || "") + " " + esc(item.topic.title) + "</a>"
      : "";

    $("#view").innerHTML =
      '<div class="page session-page" style="--g:' + m.color + ';--g2:' + m.color2 + '">'
      + '<div class="session-top"><a class="mini-link back" href="' + sessionBackLink() + '">→ חזרה</a>'
      + '<div class="session-title"><span class="eyebrow">' + esc(sessionHeading()) + "</span>"
      + '<div class="progress-track" aria-label="התקדמות"><i style="width:' + p + '%"></i></div></div>'
      + '<div class="session-score"><span>נכון</span><b>' + session.correct + "/" + session.answered + '</b><span class="session-xp">+' + session.xp + " XP</span></div></div>"
      + '<div class="question-card">'
      + '<div class="q-top"><span class="q-counter">שאלה ' + (session.index + 1) + " מתוך " + session.total + "</span>" + topicChip + "</div>"
      + '<div class="q-prompt">' + fmtMathHTML(q.q) + "</div>"
      + answerArea + hint + feedback
      + "</div>"
      + '<div class="session-tips">' + (session.mode === "challenge" ? "אתגר ללא רמזים — בהצלחה!" : session.mode === "test" ? "מבחן כיתה — כל שאלה שווה XP." : session.mode === "review" ? "תרגול טעויות — כל תשובה נכונה מסירה את הטעות מהמחברת." : "מותר להיעזר ברמז. אין לחץ זמן.") + "</div>"
      + "</div>";
    setTitle(sessionHeading());

    if (!session.revealed && !q.choices && window.matchMedia && window.matchMedia("(pointer: fine)").matches) {
      const inp = $("#answerInput"); if (inp) inp.focus();
    }
    if (session.revealed) {
      const nb = $("#nextForm button"); if (nb) nb.focus({ preventScroll: true });
    }
  }

  function renderSummary() {
    const percent = session.percent || 0;
    const stars = starsFor(percent);
    let title = "עוד תרגול קטן";
    if (percent === 100) title = "מושלם! 🎉";
    else if (percent >= 90) title = "מצוין!";
    else if (percent >= 75) title = "כל הכבוד!";
    else if (percent >= 60) title = "עברת את הרף!";
    const m = gradeMeta(session.grade) || GRADES_META[0];

    let breakdown = "";
    if (session.mode === "test" || session.mode === "review") {
      const map = {};
      session.results.forEach(function (r) {
        if (!r.topicId) return;
        if (!map[r.topicId]) map[r.topicId] = { c: 0, t: 0 };
        map[r.topicId].t++;
        if (r.ok) map[r.topicId].c++;
      });
      const rows = Object.keys(map).map(function (id) {
        const t = TOPIC_BY_ID[id]; if (!t) return "";
        const p = Math.round(map[id].c / map[id].t * 100);
        return '<div class="bd-row"><span class="bd-title">' + (t.icon || "") + " " + esc(t.title) + '</span>'
          + '<span class="bd-bar"><i style="width:' + p + '%"></i></span>'
          + '<span class="bd-pct">' + p + '%</span>'
          + '<a class="mini-link" href="#/practice/' + id + '">לתרגול</a></div>';
      }).join("");
      if (rows) breakdown = '<section class="section narrow"><h3 class="h-inline">פירוט לפי נושא</h3><div class="breakdown">' + rows + "</div></section>";
    }

    const restart = '<button type="button" class="btn primary lg" data-action="restart-session">עוד סבב</button>';

    $("#view").innerHTML =
      '<div class="page summary-page" style="--g:' + m.color + ';--g2:' + m.color2 + '">'
      + '<div class="summary-card">'
      + '<span class="eyebrow">' + esc(sessionHeading()) + "</span>"
      + "<h1>" + title + "</h1>"
      + '<div class="score-ring big" style="--p:' + percent + '"><b>' + percent + '%</b><span>' + session.correct + " / " + session.total + "</span></div>"
      + '<div class="summary-stars">' + starsBlock(stars) + "</div>"
      + '<div class="summary-stats">'
      + '<div class="sum-stat"><b>+' + session.xp + "</b><span>XP שנצברו</span></div>"
      + '<div class="sum-stat"><b>' + session.correct + "</b><span>תשובות נכון</span></div>"
      + '<div class="sum-stat"><b>' + (session.total - session.correct) + "</b><span>לתרגול נוסף</span></div>"
      + "</div>"
      + (session.mode !== "test" && session.topic ? '<div class="summary-best">שיא בנושא: <b>' + pct(topicBest(session.topicId)) + "</b> " + starsBlock(topicStars(session.topicId)) + "</div>" : "")
      + '<div class="summary-actions">' + restart
      + (session.topic ? '<a class="btn soft lg" href="#/challenge/' + session.topicId + '">' + MODES.challenge.icon + " אתגר</a>" : "")
      + '<a class="btn ghost lg" href="' + sessionBackLink() + '">' + (session.topic ? "לשיעור" : session.mode === "review" ? "למחברת הטעויות" : "לחזרה לכיתה") + "</a>"
      + "</div></div>"
      + breakdown
      + "</div>";
    setTitle(sessionHeading() + " — תוצאות");
  }

  /* ---------------- הגדרות ---------------- */

  let lastFocus = null;
  function openSettings() {
    lastFocus = document.activeElement;
    const root = $("#modalRoot");
    root.hidden = false;
    root.innerHTML =
      '<div class="modal-backdrop" data-action="close-modal-backdrop"></div>'
      + '<div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">'
      + '<div class="modal-head"><h2 id="settingsTitle">הגדרות ופרופיל</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="סגירה">✕</button></div>'
      + '<form id="settingsForm">'
      + '<label class="field"><span>איך לקרוא לך?</span><input name="name" maxlength="24" placeholder="אורח/ת" value="' + esc(state.name) + '"></label>'
      + '<label class="field"><span>כיתה מועדפת</span><select name="grade"><option value="">ללא</option>'
      + GRADES_META.map(function (g) { return '<option value="' + g.grade + '"' + (Number(state.defaultGrade) === g.grade ? " selected" : "") + ">" + esc(g.label) + "</option>"; }).join("") + "</select></label>"
      + '<fieldset class="field radio-field"><legend>מצב תאורה</legend>'
      + ["auto", "light", "dark"].map(function (v) {
        const lbl = v === "auto" ? "לפי המערכת" : v === "light" ? "בהיר" : "כהה";
        const checked = (v === "auto" && !state.theme) || state.theme === v;
        return '<label class="radio"><input type="radio" name="theme" value="' + v + '"' + (checked ? " checked" : "") + "><span>" + lbl + "</span></label>";
      }).join("") + "</fieldset>"
      + '<label class="field check"><input type="checkbox" name="reduceMotion"' + (state.settings.reduceMotion ? " checked" : "") + '><span>צמצום אנימציות ותנועה</span></label>'
      + '<p class="settings-note">ההתקדמות נשמרת במחשב הזה בלבד (localStorage). אין הרשמה ואין שליחת נתונים לשום מקום.</p>'
      + '<input type="file" id="importFile" accept=".json,application/json" hidden>'
      + '<div class="modal-actions" id="settingsActions">'
      + '<button type="submit" class="btn primary">שמירת הגדרות</button>'
      + '<button type="button" class="btn ghost" data-action="export-progress">ייצוא התקדמות</button>'
      + '<button type="button" class="btn ghost" data-action="import-progress">ייבוא התקדמות</button>'
      + '<button type="button" class="btn danger" data-action="reset-progress">איפוס התקדמות</button>'
      + "</div></form></div>";
    requestAnimationFrame(function () { root.classList.add("open"); });
    updateLock();
    const inp = root.querySelector('input[name="name"]'); if (inp) inp.focus();
  }
  function closeModal() {
    const root = $("#modalRoot");
    if (!root || root.hidden) return;
    root.classList.remove("open");
    setTimeout(function () { root.hidden = true; root.innerHTML = ""; updateLock(); }, 220);
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
  }
  function saveSettings(form) {
    state.name = String(form.elements.name.value || "").trim().slice(0, 24);
    const g = form.elements.grade.value;
    state.defaultGrade = g ? Number(g) : null;
    const themeEl = form.querySelector('input[name="theme"]:checked');
    const t = themeEl ? themeEl.value : "auto";
    state.theme = t === "auto" ? null : t;
    state.settings.reduceMotion = !!form.elements.reduceMotion.checked;
    applyTheme(); saveState(); updateShell(); closeModal(); toast("ההגדרות נשמרו", { icon: "✅" });
  }
  function exportProgress() {
    try {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "heshbon-beklik-progress.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      toast("קובץ ההתקדמות הורד", { icon: "📥" });
    } catch (e) { toast("לא הצלחנו לייצא כרגע"); }
  }
  function importProgressFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast("הקובץ גדול מדי לייבוא", { icon: "⚠️" }); return; }
    const reader = new FileReader();
    reader.onload = function () {
      let parsed = null;
      try { parsed = JSON.parse(String(reader.result || "")); } catch (e) { parsed = null; }
      const looksValid = parsed && typeof parsed === "object" && !Array.isArray(parsed)
        && ("xp" in parsed || "topics" in parsed || "stats" in parsed || "visited" in parsed);
      if (!looksValid) {
        toast("הקובץ אינו קובץ התקדמות תקין", { icon: "⚠️" });
        return;
      }
      state = normalizeState(parsed);
      session = null;
      saveState(); applyTheme(); updateShell(); renderGradesPanel(); renderDrawerGrades();
      closeModal();
      if (parseHash().name === "session") navigate("#/"); else route();
      toast("ההתקדמות יובאה בהצלחה", { icon: "📤" });
    };
    reader.onerror = function () { toast("לא הצלחנו לקרוא את הקובץ", { icon: "⚠️" }); };
    reader.readAsText(file);
  }
  function askReset() {
    const acts = $("#settingsActions");
    if (!acts) return;
    acts.innerHTML = '<p class="reset-q">לאפס את כל ההתקדמות? הפעולה בלתי הפיכה.</p>'
      + '<button type="button" class="btn danger" data-action="confirm-reset">כן, לאפס</button>'
      + '<button type="button" class="btn ghost" data-action="cancel-reset">ביטול</button>';
  }
  function doReset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    state = defaultState();
    session = null;
    applyTheme(); saveState(); updateShell(); closeModal();
    if (location.hash === "#/") route(); else location.hash = "#/";
    toast("ההתקדמות אופסה", { icon: "🧹" });
  }

  /* ---------------- אירועים ---------------- */

  const ACTIONS = {
    "toggle-grades": function (el) { toggleGrades(); },
    "close-grades": function () { closeGrades(); },
    "toggle-theme": function () { toggleTheme(); },
    "open-settings": function () { openSettings(); },
    "close-modal": function () { closeModal(); },
    "close-modal-backdrop": function () { closeModal(); },
    "toggle-mobile": function () { const d = $("#mobileDrawer"); d && d.hidden ? openDrawer() : closeDrawer(); },
    "close-mobile": function () { closeDrawer(); },
    "open-search": function (el) { openSearch(el && el.dataset ? el.dataset.search || "" : ""); },
    "close-search": function () { closeSearch(); },
    "show-hint": function () {
      const box = $("#hintBox");
      if (box) { box.hidden = false; }
      if (session) { session.hintUsed = true; }
      const btn = $('[data-action="show-hint"]'); if (btn) btn.remove();
    },
    "restart-session": function () {
      if (!session) return;
      const ok = startSession(session.mode, session.topicId, session.grade);
      if (!ok) {
        if (session.mode === "review") {
          navigate("#/mistakes");
          toast("אין טעויות לתרגול — המחברת נקייה", { icon: "🩹" });
        } else {
          route();
        }
      }
    },
    "reset-progress": function () { askReset(); },
    "cancel-reset": function () { openSettings(); },
    "confirm-reset": function () { doReset(); },
    "export-progress": function () { exportProgress(); },
    "import-progress": function () { const inp = $("#importFile"); if (inp) inp.click(); }
  };

  function onClick(e) {
    const actionEl = e.target.closest ? e.target.closest("[data-action]") : null;
    if (actionEl) {
      const fn = ACTIONS[actionEl.dataset.action];
      if (fn) {
        const isNavLink = actionEl.tagName === "A" && actionEl.getAttribute("href");
        if (!isNavLink) e.preventDefault();
        fn(actionEl, e);
      }
    }
    const choice = e.target.closest ? e.target.closest(".choice-btn") : null;
    if (choice && !choice.disabled) {
      submitChoiceIndex(Number(choice.dataset.choiceIndex));
      return;
    }
    const qs = e.target.closest ? e.target.closest("[data-q], .suggest-chip") : null;
    if (qs && !actionEl) {
      const q = qs.dataset.q || (qs.textContent || "").trim();
      if (qs.classList.contains("suggest-chip")) { closeSearch(); return; }
      openSearch(q);
      return;
    }
    const mr = e.target.closest ? e.target.closest("[data-mistake-remove]") : null;
    if (mr) {
      const idx = Number(mr.dataset.mistakeRemove);
      if (state.mistakes && idx >= 0 && idx < state.mistakes.length) {
        state.mistakes.splice(idx, 1);
        saveState(); updateShell(); renderMistakesPage();
        toast("הטעות הוסרה מהמחברת", { icon: "🧹" });
      }
      return;
    }
    const fg = e.target.closest ? e.target.closest("[data-formula-grade]") : null;
    if (fg) { formulaGrade = fg.dataset.formulaGrade; renderFormulas(); return; }
    const af = e.target.closest ? e.target.closest("[data-ach-filter]") : null;
    if (af) { achFilter = af.dataset.achFilter; renderAchievementsPage(); return; }
    if (e.target === $("#drawerBackdrop")) { closeDrawer(); return; }
    if (e.target === $("#searchOverlay")) { closeSearch(); return; }
    if (e.target.classList && e.target.classList.contains("modal-backdrop")) { closeModal(); return; }
    const panelOpen = $("#gradesPanel") && !$("#gradesPanel").hidden;
    if (panelOpen && !e.target.closest("#gradesPanel") && !e.target.closest('[data-action="toggle-grades"]')) closeGrades();
  }

  function onSubmit(e) {
    const f = e.target;
    if (f.id === "answerForm") {
      e.preventDefault();
      submitAnswer(f.elements.answer.value);
    } else if (f.id === "nextForm") {
      e.preventDefault();
      advanceSession();
    } else if (f.id === "settingsForm") {
      e.preventDefault();
      saveSettings(f);
    }
  }

  function onInput(e) {
    if (e.target.id === "searchInput") runSearch(e.target.value);
    else if (e.target.id === "formulaFilter") renderFormulaList();
  }

  function onChange(e) {
    if (e.target.id === "importFile") {
      const f = e.target.files && e.target.files[0];
      e.target.value = "";
      if (f) importProgressFile(f);
    }
  }

  function isTyping(t) {
    if (!t) return false;
    const tag = t.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
  }

  function trapFocus(e) {
    let box = null;
    if (!$("#modalRoot").hidden) box = $("#modalRoot .modal-card");
    else if (!$("#searchOverlay").hidden) box = $("#searchOverlay .search-card");
    else if (!$("#mobileDrawer").hidden) box = $("#mobileDrawer");
    if (!box) return;
    const items = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', box)
      .filter(function (el) { return !el.hidden && el.getClientRects().length > 0; });
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0], last = items[items.length - 1];
    const active = document.activeElement;
    if (!box.contains(active)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }

  function onKeydown(e) {
    if (e.key === "Escape") {
      if (!$("#modalRoot").hidden) { closeModal(); return; }
      if (!$("#searchOverlay").hidden) { closeSearch(); return; }
      if (!$("#mobileDrawer").hidden) { closeDrawer(); return; }
      if (!$("#gradesPanel").hidden) { closeGrades(); return; }
      return;
    }
    const searchOpen = !$("#searchOverlay").hidden;
    const modalOpen = !$("#modalRoot").hidden;
    const drawerOpen = !$("#mobileDrawer").hidden;
    if (e.key === "Tab" && (searchOpen || modalOpen || drawerOpen)) { trapFocus(e); return; }
    const overlayOpen = searchOpen || modalOpen || drawerOpen;
    if (searchOpen && e.target.id === "searchInput") {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!searchItems.length) return;
        searchHi += e.key === "ArrowDown" ? 1 : -1;
        if (searchHi < 0) searchHi = searchItems.length - 1;
        if (searchHi >= searchItems.length) searchHi = 0;
        $$(".search-result").forEach(function (el, i) { el.classList.toggle("active", i === searchHi); });
        const active = $(".search-result.active"); if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
        return;
      }
      if (e.key === "Enter") {
        e.preventDefault();
        openSearchResult(searchHi >= 0 ? searchHi : 0);
        return;
      }
    }
    if (session && !session.finished && !overlayOpen && !isTyping(e.target)) {
      if (!session.revealed && session.q && session.q.choices && /^[1-4]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const idx = Number(e.key) - 1;
        if (idx < session.q.choices.length) { e.preventDefault(); submitChoiceIndex(idx); return; }
      }
      if (session.revealed && e.key === "Enter") {
        e.preventDefault();
        advanceSession();
      }
    }
  }

  function bind() {
    document.addEventListener("click", onClick);
    document.addEventListener("submit", onSubmit);
    document.addEventListener("input", onInput);
    document.addEventListener("change", onChange);
    document.addEventListener("keydown", onKeydown);
    window.addEventListener("hashchange", route);
    const mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    if (mq) {
      const cb = function () { if (!state.theme) applyTheme(); };
      if (mq.addEventListener) mq.addEventListener("change", cb);
      else if (mq.addListener) mq.addListener(cb);
    }
  }

  /* ---------------- אתחול ---------------- */

  function init() {
    buildIndex();
    if (!CUR_TOPICS.length) {
      $("#view").innerHTML = '<div class="empty-state"><h2>שגיאה בטעינת התוכן</h2><p>קבצי הנושאים לא נטענו כראוי.</p></div>';
      return;
    }
    buildSearchIndex();
    loadState();
    applyTheme();
    updateShell();
    renderGradesPanel();
    renderDrawerGrades();
    syncAchievements({ silent: true });
    updateShell();
    bind();
    route();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

})();
