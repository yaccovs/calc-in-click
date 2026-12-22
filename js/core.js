"use strict";

/* ============================================================
   חשבון בקליק — שכבת הליבה
   מטא־נתונים, עזרי תוכן ובניית האינדקס של כל הנושאים.
   ============================================================ */

const CURRICULUM = [];

const GRADES_META = [
  {
    grade: 3, label: "כיתה ג׳", short: "ג׳", color: "#f59e0b", color2: "#fb923c",
    tagline: "הרפתקה במספרים",
    desc: "מבנה עשרוני, חיבור וחיסור, לוח הכפל, שברים ראשונים, מדידות וצורות — היסודות של הכל."
  },
  {
    grade: 4, label: "כיתה ד׳", short: "ד׳", color: "#f97316", color2: "#fb7185",
    tagline: "מספרים גדולים לחשיבה גדולה",
    desc: "מספרים עד מיליון, כפל וחילוק רב־ספרתי, גורמים וראשוניים, שברים, עשרונים וגאומטריה."
  },
  {
    grade: 5, label: "כיתה ה׳", short: "ה׳", color: "#ef4444", color2: "#f472b6",
    tagline: "מחברים את כל החלקים",
    desc: "סדר פעולות, ארבע פעולות בשברים ובעשרוניים, אחוזים, יחס, נפח וסטטיסטיקה."
  },
  {
    grade: 6, label: "כיתה ו׳", short: "ו׳", color: "#ec4899", color2: "#a855f7",
    tagline: "השער אל האלגברה",
    desc: "מספרים שליליים, ביטויים ומשוואות, יחס ופרופורציה, אחוזים, חזקות, גאומטריה והסתברות."
  },
  {
    grade: 7, label: "כיתה ז׳", short: "ז׳", color: "#7c3aed", color2: "#4f46e5",
    tagline: "חושבים כמו מתמטיקאים",
    desc: "שלמים, מספרים רציונליים, ביטויים אלגבריים, משוואות ואי־שוויונות, גאומטריה וסטטיסטיקה."
  },
  {
    grade: 8, label: "כיתה ח׳", short: "ח׳", color: "#4f46e5", color2: "#2563eb",
    tagline: "אלגברה וגאומטריה בעוצמה",
    desc: "חזקות וכתיב מדעי, פולינומים וזהויות, פירוק לגורמים, פונקציה קווית, מערכות, פיתגורס ודמיון."
  },
  {
    grade: 9, label: "כיתה ט׳", short: "ט׳", color: "#3b82f6", color2: "#06b6d4",
    tagline: "משוואה אחת, עולם שלם",
    desc: "ריבועיות ופרבולות, שברים אלגבריים, מעגל, טריגונומטריה, סדרות ופונקציות מתקדמות."
  },
  {
    grade: 10, label: "כיתה י׳", short: "י׳", color: "#0ea5e9", color2: "#14b8a6",
    tagline: "פונקציות, מעגלים ולוגים",
    desc: "חזקות ולוגריתמים, פונקציות מעריכיות, טריגונומטריה במעגל היחידה, גאומטריה אנליטית, סדרות, קומבינטוריקה וחדו״א."
  },
  {
    grade: 11, label: "כיתה י״א", short: "י״א", color: "#10b981", color2: "#84cc16",
    tagline: "לפני בגרות — בפוקוס",
    desc: "נגזרות וחקירת פונקציות, אופטימיזציה, אינטגרלים ושטחים, וקטורים, מספרים מרוכבים וטריגונומטריה מתקדמת."
  }
];

const GRADE_META_MAP = {};
for (const g of GRADES_META) GRADE_META_MAP[g.grade] = g;

const GRADE_NAMES = {
  3: "שלישית", 4: "רביעית", 5: "חמישית", 6: "שישית",
  7: "שביעית", 8: "שמינית", 9: "תשיעית", 10: "עשירית", 11: "אחת־עשרה"
};

/* ---------- עזרי כתיבה לקבצי התוכן (מקצרים את הנתונים) ---------- */

function _s(title, body, example, figure) {
  const out = example ? { title: title, body: body, example: example } : { title: title, body: body };
  if (figure) out.figure = figure;
  return out;
}
function _fig(svg, caption, alt) {
  return { svg: svg, caption: caption || "", alt: alt || caption || "איור גאומטרי" };
}
function _f(label, expr) {
  return { label: label, expr: expr };
}
function _ex(q, a, steps) {
  return steps ? { q: q, a: a, steps: steps } : { q: q, a: a };
}

/* ---------- הישגים ---------- */

function _topicEntries(S) {
  return Object.entries(S.topics || {});
}
function _doneTopics(S, filter) {
  return _topicEntries(S).filter(function (e) {
    const t = TOPIC_BY_ID[e[0]];
    return t && (!filter || filter(t)) && e[1].best >= 60;
  }).length;
}
function _allDone(S, grades) {
  return CUR_TOPICS.filter(function (t) {
    return grades.indexOf(t.grade) !== -1;
  }).every(function (t) {
    const r = S.topics[t.id];
    return r && r.best >= 60;
  });
}

const ACHIEVEMENTS = [
  { id: "first-step", icon: "🚀", title: "הצעד הראשון", desc: "סיימת את התרגול הראשון שלך", test: function (S) { return S.stats.challenges + S.stats.training >= 1; }, progress: function (S) { return [Math.min(1, S.stats.challenges + S.stats.training), 1]; } },
  { id: "perfect", icon: "🎯", title: "בול בפוני", desc: "השגת 100% באתגר של 10 שאלות", test: function (S) { return S.stats.perfects >= 1; }, progress: function (S) { return [Math.min(1, S.stats.perfects), 1]; } },
  { id: "perfect-five", icon: "🖐️", title: "חמש אצבעות מושלמות", desc: "חמישה אתגרים מושלמים", test: function (S) { return S.stats.perfects >= 5; }, progress: function (S) { return [Math.min(5, S.stats.perfects), 5]; } },
  { id: "sharp-50", icon: "🧠", title: "מוח חד", desc: "50 תשובות נכונות בתרגול", test: function (S) { return S.stats.correct >= 50; }, progress: function (S) { return [Math.min(50, S.stats.correct), 50]; } },
  { id: "sharp-150", icon: "💡", title: "ניצוץ מתמטי", desc: "150 תשובות נכונות בתרגול", test: function (S) { return S.stats.correct >= 150; }, progress: function (S) { return [Math.min(150, S.stats.correct), 150]; } },
  { id: "xp-500", icon: "⚡", title: "טעינה מהירה", desc: "צברת 500 נקודות ניסיון", test: function (S) { return S.xp >= 500; }, progress: function (S) { return [Math.min(500, S.xp), 500]; } },
  { id: "xp-1500", icon: "🌟", title: "כוכב זוהר", desc: "צברת 1,500 נקודות ניסיון", test: function (S) { return S.xp >= 1500; }, progress: function (S) { return [Math.min(1500, S.xp), 1500]; } },
  { id: "xp-4000", icon: "👑", title: "מלך/מלכת המתמטיקה", desc: "צברת 4,000 נקודות ניסיון", test: function (S) { return S.xp >= 4000; }, progress: function (S) { return [Math.min(4000, S.xp), 4000]; } },
  { id: "streak-3", icon: "🔥", title: "רצף של שלושה", desc: "למדת שלושה ימים ברצף", test: function (S) { return S.streak >= 3; }, progress: function (S) { return [Math.min(3, S.streak), 3]; } },
  { id: "streak-7", icon: "🗓️", title: "שבוע מושלם", desc: "למדת שבעה ימים ברצף", test: function (S) { return S.streak >= 7; }, progress: function (S) { return [Math.min(7, S.streak), 7]; } },
  { id: "explorer-10", icon: "🧭", title: "מגלה ארצות", desc: "ביקרת ב־10 נושאים שונים", test: function (S) { return S.visited.length >= 10; }, progress: function (S) { return [Math.min(10, S.visited.length), 10]; } },
  { id: "explorer-30", icon: "🗺️", title: "קרטוגרף", desc: "ביקרת ב־30 נושאים שונים", test: function (S) { return S.visited.length >= 30; }, progress: function (S) { return [Math.min(30, S.visited.length), 30]; } },
  { id: "practiced-10", icon: "🧩", title: "עשרה כישורים", desc: "התנסית בעשרה נושאים שונים", test: function (S) { return _topicEntries(S).length >= 10; }, progress: function (S) { return [Math.min(10, _topicEntries(S).length), 10]; } },
  { id: "practiced-25", icon: "🏗️", title: "בונה ידע", desc: "התנסית ב־25 נושאים שונים", test: function (S) { return _topicEntries(S).length >= 25; }, progress: function (S) { return [Math.min(25, _topicEntries(S).length), 25]; } },
  { id: "three-stars", icon: "⭐", title: "שלושה כוכבים", desc: "השגת 90% ומעלה בנושא", test: function (S) { return _topicEntries(S).some(function (e) { return e[1].stars >= 3; }); }, progress: function (S) { return [_topicEntries(S).filter(function (e) { return e[1].stars >= 3; }).length, 1]; } },
  { id: "ten-stars", icon: "✨", title: "שמיים מלאים כוכבים", desc: "אספת 10 כוכבי שליטה", test: function (S) { return _topicEntries(S).reduce(function (n, e) { return n + (e[1].stars || 0); }, 0) >= 10; }, progress: function (S) { return [Math.min(10, _topicEntries(S).reduce(function (n, e) { return n + (e[1].stars || 0); }, 0)), 10]; } },
  { id: "grade3", icon: "🥇", title: "אלוף כיתה ג׳", desc: "השלמת את כל נושאי כיתה ג׳", test: function (S) { return _allDone(S, [3]); }, progress: function (S) { return [Math.min(_doneTopics(S, function (t) { return t.grade === 3; }), _gradeTopicCount(3)), _gradeTopicCount(3)]; } },
  { id: "elementary", icon: "🏫", title: "יסודי בגדול", desc: "השלמת את כל נושאי כיתות ג׳–ו׳", test: function (S) { return _allDone(S, [3, 4, 5, 6]); }, progress: function (S) { return [_doneTopics(S, function (t) { return t.grade <= 6; }), _gradesTopicCount([3, 4, 5, 6])]; } },
  { id: "middle", icon: "🎓", title: "שליטה בחטיבה", desc: "השלמת את כל נושאי כיתות ז׳–ט׳", test: function (S) { return _allDone(S, [7, 8, 9]); }, progress: function (S) { return [_doneTopics(S, function (t) { return t.grade >= 7 && t.grade <= 9; }), _gradesTopicCount([7, 8, 9])]; } },
  { id: "high", icon: "🏆", title: "מוכן לבגרות", desc: "השלמת את כל נושאי כיתות י׳–י״א", test: function (S) { return _allDone(S, [10, 11]); }, progress: function (S) { return [_doneTopics(S, function (t) { return t.grade >= 10; }), _gradesTopicCount([10, 11])]; } },
  { id: "all-rounder", icon: "🌈", title: "כל הכיתות ביחד", desc: "למדת לפחות נושא אחד בכל כיתה", test: function (S) { return GRADES_META.every(function (g) { return S.visited.filter(function (id) { return TOPIC_BY_ID[id] && TOPIC_BY_ID[id].grade === g.grade; }).length > 0; }); }, progress: function (S) { return [GRADES_META.filter(function (g) { return S.visited.some(function (id) { return TOPIC_BY_ID[id] && TOPIC_BY_ID[id].grade === g.grade; }); }).length, GRADES_META.length]; } },
  { id: "test-ace", icon: "📝", title: "מבחן מושלם", desc: "השגת 90% ומעלה במבחן כיתה", test: function (S) { return Object.values(S.tests).some(function (t) { return t.best >= 90; }); }, progress: function (S) { return [Object.values(S.tests).some(function (t) { return t.best >= 90; }) ? 1 : 0, 1]; } },
  { id: "no-hint", icon: "🧘", title: "בלי רמזים", desc: "אתגר מושלם בלי להשתמש ברמז", test: function (S) { return S.stats.noHintPerfects >= 1; }, progress: function (S) { return [Math.min(1, S.stats.noHintPerfects), 1]; } },
  { id: "mistake-fixer", icon: "🩹", title: "מתקן טעויות", desc: "תיקנת 5 טעויות מתוך מחברת הטעויות", test: function (S) { return (S.stats.fixed || 0) >= 5; }, progress: function (S) { return [Math.min(5, S.stats.fixed || 0), 5]; } },
  { id: "mistake-clean", icon: "🧹", title: "מחברת נקייה", desc: "תיקנת 25 טעויות מתוך מחברת הטעויות", test: function (S) { return (S.stats.fixed || 0) >= 25; }, progress: function (S) { return [Math.min(25, S.stats.fixed || 0), 25]; } }
];

/* ---------- אינדקס ---------- */

let CUR_TOPICS = [];
let TOPIC_BY_ID = {};
const GRADE_TOPICS = {};

function buildIndex() {
  CUR_TOPICS = [];
  TOPIC_BY_ID = {};
  for (const key in GRADE_TOPICS) delete GRADE_TOPICS[key];

  CURRICULUM.sort(function (a, b) { return a.grade - b.grade; });
  for (const group of CURRICULUM) {
    const meta = GRADE_META_MAP[group.grade];
    if (!meta) continue;
    group.topics.forEach(function (topic, i) {
      topic.grade = group.grade;
      topic.gradeMeta = meta;
      topic.index = i;
      topic.num = i + 1;
      topic.map = TOPIC_BY_ID;
      if (!GRADE_TOPICS[group.grade]) GRADE_TOPICS[group.grade] = [];
      GRADE_TOPICS[group.grade].push(topic);
      TOPIC_BY_ID[topic.id] = topic;
      CUR_TOPICS.push(topic);
    });
  }
}

function _gradeTopicCount(g) {
  return GRADE_TOPICS[g] ? GRADE_TOPICS[g].length : 0;
}
function _gradesTopicCount(arr) {
  return arr.reduce(function (n, g) { return n + _gradeTopicCount(g); }, 0);
}

function getGradeTopics(grade) {
  return GRADE_TOPICS[grade] || [];
}

function getNextTopic(topic) {
  const list = GRADE_TOPICS[topic.grade] || [];
  const i = list.findIndex(function (t) { return t.id === topic.id; });
  return i >= 0 && i < list.length - 1 ? list[i + 1] : null;
}
function getPrevTopic(topic) {
  const list = GRADE_TOPICS[topic.grade] || [];
  const i = list.findIndex(function (t) { return t.id === topic.id; });
  return i > 0 ? list[i - 1] : null;
}

/* ---------- עזרי תצוגה ---------- */

function formatNum(n, digits) {
  if (!isFinite(n)) return String(n);
  const d = typeof digits === "number" ? digits : 2;
  return Number(n.toFixed(d)).toLocaleString("he-IL", { maximumFractionDigits: d });
}

function pct(n) {
  return Math.round(n) + "%";
}

function starsFor(score) {
  if (score >= 90) return 3;
  if (score >= 75) return 2;
  if (score >= 50) return 1;
  return 0;
}

function starsHTML(stars, extraClass) {
  let out = '<span class="stars ' + (extraClass || "") + '" aria-label="' + stars + ' מתוך 3 כוכבים">';
  for (let i = 0; i < 3; i++) {
    out += '<span class="star ' + (i < stars ? "on" : "off") + '">★</span>';
  }
  return out + "</span>";
}

function topicProgress(rec) {
  return rec && typeof rec.best === "number" ? rec.best : 0;
}
