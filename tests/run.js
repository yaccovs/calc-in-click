"use strict";

/* ============================================================
   בדיקות בלי תלויות — node tests/run.js
   טוען את כל שכבות הנתונים ב־vm ומאמת:
   מבנה תוכן, ייחודיות מזהים, קיום מחוללים, ושאלות תקינות.
   ============================================================ */

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const JS = path.join(ROOT, "js");
let failures = 0;
let checks = 0;

function ok(cond, msg) {
  checks++;
  if (!cond) { failures++; console.error("✗ " + msg); }
}
function load(file) {
  const full = path.join(JS, file);
  vm.runInContext(fs.readFileSync(full, "utf8"), ctx, { filename: full });
}

const ctx = vm.createContext({ console, Math, Date, JSON, Number, String, Array, Object, isFinite, parseFloat, parseInt });
load("core.js");
load("gen-utils.js");
load("generators.js");
for (let g = 3; g <= 11; g++) load("data-g" + g + ".js");

const api = vm.runInContext("({ CURRICULUM, GEN, ACHIEVEMENTS, GRADES_META, GRADE_META_MAP, buildIndex, getGradeTopics, getNextTopic, getPrevTopic, starsFor, fracAns, topicProgress, fmtMathHTML })", ctx);
vm.runInContext("buildIndex()", ctx);
const idx = vm.runInContext("({ CUR_TOPICS, TOPIC_BY_ID, GRADE_TOPICS })", ctx);

/* ---------- מטא־נתונים ---------- */
ok(api.GRADES_META.length === 9, "GRADES_META צריך להכיל 9 כיתות, נמצא " + api.GRADES_META.length);
const gradeNums = api.GRADES_META.map(function (g) { return g.grade; });
[3,4,5,6,7,8,9,10,11].forEach(function (g) {
  ok(gradeNums.indexOf(g) !== -1, "חסרה כיתה " + g + " ב־GRADES_META");
});

/* ---------- תוכן ---------- */
ok(api.CURRICULUM.length > 0, "CURRICULUM ריק");
const ids = Object.create(null);
let totalTopics = 0;
let totalFormulas = 0;
let totalSections = 0;
let totalExamples = 0;
let totalGens = 0;
let totalFigures = 0;

function checkFigure(fig, tag) {
  totalFigures++;
  ok(fig && typeof fig === "object", tag + "איור לא תקין");
  if (!fig || typeof fig !== "object") return;
  ok(typeof fig.svg === "string" && /^<svg\b/.test(fig.svg) && /<\/svg>\s*$/.test(fig.svg), tag + "איור חסר תגי SVG תקינים");
  ok(/viewBox="0 0 [0-9]+ [0-9]+"/.test(String(fig.svg)), tag + "לאיור חסר viewBox");
  ok(!/undefined|NaN/.test(String(fig.svg)), tag + "איור מכיל undefined או NaN");
  ok(typeof fig.caption === "string" && fig.caption.length > 3, tag + "לאיור חסרה כיתוב");
  ok(typeof fig.alt === "string" && fig.alt.length > 5, tag + "לאיור חסר תיאור נגישות");
}

api.CURRICULUM.forEach(function (group) {
  ok(api.GRADE_META_MAP[group.grade], "קבוצת תוכן עם כיתה לא מוכרת: " + group.grade);
  ok(Array.isArray(group.topics) && group.topics.length > 0, "כיתה " + group.grade + " ללא נושאים");
  group.topics.forEach(function (t) {
    totalTopics++;
    const tag = "[" + group.grade + "/" + (t.id || "?") + "] ";
    ok(typeof t.id === "string" && t.id.length > 2, tag + "חסר id");
    ok(!ids[t.id], tag + "id כפול: " + t.id);
    ids[t.id] = true;
    ok(typeof t.title === "string" && t.title.length > 1, tag + "חסר title");
    ok(typeof t.desc === "string" && t.desc.length > 10, tag + "חסר desc");
    ok(typeof t.icon === "string" && t.icon.length > 0, tag + "חסר icon");
    ok(Array.isArray(t.tags) && t.tags.length >= 1, tag + "חסרים tags");
    ok(Number(t.minutes) > 0, tag + "minutes לא תקין");
    ok(typeof t.level === "string" && t.level.length > 1, tag + "חסר level");
    ok(Array.isArray(t.sections) && t.sections.length >= 1, tag + "חסרים sections");
    ok(Array.isArray(t.examples) && t.examples.length >= 1, tag + "חסרים examples");
    ok(Array.isArray(t.formulas) && t.formulas.length >= 1, tag + "חסרות formulas");
    ok(Array.isArray(t.gens) && t.gens.length >= 1, tag + "חסרים gens");
    (t.sections || []).forEach(function (s, i) {
      totalSections++;
      ok(s && typeof s.title === "string" && typeof s.body === "string" && s.body.length > 5, tag + "section " + i + " לא תקינה");
      ok(!/undefined/.test(String(s.body)), tag + "section " + i + " מכילה undefined");
      if (s && s.figure) {
        const figs = Array.isArray(s.figure) ? s.figure : [s.figure];
        figs.forEach(function (fig, j) { checkFigure(fig, tag + "section " + i + " figure " + j + " "); });
      }
    });
    (t.examples || []).forEach(function (ex, i) {
      totalExamples++;
      ok(ex && typeof ex.q === "string" && ex.a != null && ex.steps, tag + "example " + i + " חסר q/a/steps");
      ok(Array.isArray(ex.steps) && ex.steps.length >= 1, tag + "example " + i + " steps לא מערך");
    });
    (t.formulas || []).forEach(function (f, i) {
      totalFormulas++;
      ok(f && typeof f.label === "string" && typeof f.expr === "string" && f.expr.length > 0, tag + "formula " + i + " לא תקינה");
    });
    (t.gens || []).forEach(function (name) {
      totalGens++;
      ok(!!api.GEN[name], tag + "מחולל לא קיים: " + name);
    });
  });
});

ok(totalTopics >= 30, "צריך לפחות 30 נושאים עבור הישג 'מגלה ארצות' (10/30), יש " + totalTopics);
ok(totalTopics >= 25, "צריך לפחות 25 נושאים עבור הישג 'בונה ידע', יש " + totalTopics);
ok(Object.keys(idx.GRADE_TOPICS).length === 9, "אינדקס הכיתות לא מכיל 9 כיתות");
ok(idx.CUR_TOPICS.length === totalTopics, "אורך CUR_TOPICS שונה ממספר הנושאים");
Object.keys(idx.TOPIC_BY_ID).forEach(function (id) { ok(ids[id], "TOPIC_BY_ID מכיל id לא קיים: " + id); });

/* ---------- ניווט בין נושאים ---------- */
idx.CUR_TOPICS.forEach(function (t) {
  ok(t.gradeMeta && t.gradeMeta.grade === t.grade, "[" + t.id + "] gradeMeta לא הוגדר");
  ok(typeof t.num === "number" && t.num >= 1, "[" + t.id + "] num לא תקין");
  const prev = api.getPrevTopic(t);
  const next = api.getNextTopic(t);
  if (prev) ok(prev.grade === t.grade, "[" + t.id + "] prev מכיתה אחרת");
  if (next) ok(next.grade === t.grade, "[" + t.id + "] next מכיתה אחרת");
});

/* ---------- מחוללים ---------- */
const genNames = Object.keys(api.GEN);
ok(genNames.length >= 40, "צריך לפחות 40 מחוללים, יש " + genNames.length);
let sampleCount = 0;

genNames.forEach(function (name) {
  const g = api.GEN[name];
  ok(g && typeof g.make === "function", "מחולל " + name + " ללא make");
  ok(typeof g.label === "string" && g.label.length > 1, "מחולל " + name + " ללא label");
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    let q = null;
    try { q = g.make(); } catch (e) {
      ok(false, "מחולל " + name + " זרק שגיאה: " + e.message);
      break;
    }
    sampleCount++;
    if (!q || typeof q.q !== "string" || q.q.length < 2 || q.a == null) {
      ok(false, "מחולל " + name + " החזיר שאלה לא תקינה (דגימה " + i + ")");
      break;
    }
    ok(String(q.q).indexOf("undefined") === -1, "מחולל " + name + " שם undefined בשאלה");
    const ans = String(q.a);
    ok(ans.length > 0, "מחולל " + name + " החזיר תשובה ריקה");
    ok(ans.indexOf("undefined") === -1 && ans.indexOf("NaN") === -1, "מחולל " + name + " החזיר תשובה פגומה: " + ans);
    if (q.choices) {
      ok(Array.isArray(q.choices), "מחולל " + name + " choices לא מערך");
      ok(q.choices.length >= 2, "מחולל " + name + " פחות מ־2 אפשרויות");
      const uniq = new Set(q.choices.map(String));
      ok(uniq.size === q.choices.length, "מחולל " + name + " אפשרויות כפולות");
      ok(q.choices.map(String).indexOf(ans) !== -1, "מחולל " + name + " התשובה לא נמצאת באפשרויות");
      q.choices.forEach(function (c) {
        ok(String(c).indexOf("undefined") === -1, "מחולל " + name + " אפשרות undefined");
      });
      /* סימני השוואה בתשובה ובאפשרויות חייבים להיות מבודדים ב־LTR כמו בשאלה */
      function hasCmpSign(s) { return /&lt;|&gt;|[<>]/.test(String(s).replace(/<[^>]*>/g, "")); }
      if (hasCmpSign(ans)) {
        ok(/dir=["']ltr["']/.test(ans), "מחולל " + name + " תשובת השוואה ללא dir=ltr: " + ans);
      }
      q.choices.forEach(function (c) {
        if (hasCmpSign(c)) {
          ok(/dir=["']ltr["']/.test(String(c)), "מחולל " + name + " אפשרות השוואה ללא dir=ltr: " + c);
        }
      });
    }
    seen.add(q.q + (q.choices ? "|" + q.choices.map(String).slice().sort().join(",") : ""));
  }
  ok(seen.size >= 2, "מחולל " + name + " לא מגוון (אותו מבנה שאלה תמיד)");
});

/* ---------- תיקוני תבניות רגולריים ---------- */
const proportionGen = api.GEN["proportion"];
for (let i = 0; i < 100; i++) {
  const q = proportionGen.make();
  const parts = String(q.signature).split("|");
  const leftNum = Number(parts[1]), leftDen = Number(parts[2]), rightDen = Number(parts[3]);
  ok(leftNum !== leftDen, "פרופורציה טריוויאלית שבה המונה והמכנה שווים נוצרה");
  ok(q.q.indexOf(leftNum + "/" + leftDen + " = ?/" + rightDen) !== -1, "תבנית השאלה אינה מציגה מונה ומכנה בסדר הנכון");
  ok(Number(q.a) === leftNum * rightDen / leftDen, "פרופורציה עם הנעלם במונה מחזירה תשובה שגויה");
  ok(q.explain.indexOf(leftDen + "x" + " = " + leftNum + " × " + rightDen) !== -1, "הסבר הפרופורציה אינו תואם את מיקום הנעלם");
}

const probabilityGen = api.GEN["probability-simple"];
for (let i = 0; i < 300; i++) {
  const q = probabilityGen.make();
  if (q.signature && q.signature.indexOf("probability-simple|") === 0) {
    const counts = q.signature.split("|");
    const r = Number(counts[1]), b = Number(counts[2]);
    if (r === 1) ok(q.q.indexOf("כדור אדום אחד") !== -1, "הסתברות לא מתאימה יחיד לכדור אדום");
    if (b === 1) ok(q.q.indexOf("כדור כחול אחד") !== -1, "הסתברות לא מתאימה יחיד לכדור כחול");
  }
}

for (let i = 0; i < 100; i++) {
  const q = api.GEN["perimeter-area"].make();
  if (q.q.indexOf("מה היקפו") !== -1) {
    ok(q.q.indexOf("סמ״מ") === -1, "יחידת היקף מלבן מכילה סמ״מ");
    ok(q.q.indexOf("ס״מ") !== -1, "יחידת היקף מלבן אינה מציגה ס״מ");
  }
}

/* ---------- הישגים ---------- */
function blankState() {
  return {
    xp: 0, streak: 0, visited: [], topics: {}, tests: {},
    stats: { challenges: 0, training: 0, correct: 0, perfects: 0, noHintPerfects: 0 }
  };
}
ok(api.ACHIEVEMENTS.length >= 20, "צריך לפחות 20 הישגים");
api.ACHIEVEMENTS.forEach(function (a) {
  ok(a.id && a.icon && a.title && a.desc, "הישג חסר שדות: " + (a.id || "?"));
  let res;
  try { res = a.test(blankState()); } catch (e) { ok(false, "הישג " + a.id + " test זרק שגיאה: " + e.message); }
  ok(res === false, "הישג " + a.id + " נפתח כבר במצב ריק");
  let pr;
  try { pr = a.progress(blankState()); } catch (e) { ok(false, "הישג " + a.id + " progress זרק שגיאה: " + e.message); }
  ok(Array.isArray(pr) && pr.length === 2 && isFinite(pr[0]) && isFinite(pr[1]) && pr[1] > 0, "הישג " + a.id + " progress לא תקין");
  ok(pr[0] <= pr[1], "הישג " + a.id + " התקדמות גדולה מהמקסימום (" + pr[0] + "/" + pr[1] + ")");
});

/* ---------- עזרי תצוגה ---------- */
ok(api.starsFor(95) === 3 && api.starsFor(80) === 2 && api.starsFor(60) === 1 && api.starsFor(10) === 0, "starsFor לא תקין");
ok(api.fracAns(2, 4) === "1/2", "fracAns(2,4) צריך להיות 1/2, נמצא " + api.fracAns(2, 4));
ok(api.topicProgress({ best: 72 }) === 72 && api.topicProgress(null) === 0, "topicProgress לא תקין");

/* ---------- תצוגה מתמטית עשירה ---------- */
const mh = function (s) { return api.fmtMathHTML(s); };
const frac34 = mh("3/4");
ok(frac34.indexOf('class="frac') !== -1 && frac34.indexOf(">3<") !== -1 && frac34.indexOf(">4<") !== -1, "שבר 3/4 לא הומר לשבר מוערם: " + frac34);
ok(mh("(x²−9)/(x−3)").indexOf("<sup>2</sup>") !== -1 && mh("(x²−9)/(x−3)").indexOf(">x<sup>2</sup>−9<") !== -1, "שבר אלגברי לא הומר כראוי");
ok((mh("1/(1−1/2)").match(/class="frac/g) || []).length === 2, "שבר מקונן לא הומר כראוי");
ok(mh("√3/2").indexOf("math-sqrt") !== -1 && mh("√3/2").indexOf("frac") !== -1, "√3/2 לא הוצג כשורש בתוך שבר");
const rootEx = mh("√(x² + 1)");
ok(rootEx.indexOf("math-sqrt") !== -1 && rootEx.indexOf("math-sqrt-body") !== -1 && rootEx.indexOf("x<sup>2</sup> + 1") !== -1, "שורש עם מעל הקו לא הומר כראוי: " + rootEx);
ok(mh("x^2 + y^(n+1)") === "x<sup>2</sup> + y<sup>n+1</sup>", "חזקות ^ לא הומרו כראוי");
ok(mh("a⁻ⁿ = 1/aⁿ").indexOf("a<sup>−n</sup>") !== -1, "חזקות יוניקוד לא הומרו כראוי");
ok(mh("log_b(x)") === "log<sub>b</sub>(x)", "מדד תחתון לא הומר כראוי");
ok(mh("מונה / מכנה") === "מונה / מכנה" && mh("למקסם/למזער") === "למקסם/למזער", "טקסט עברי עם / הומר בטעות לשבר");
ok(mh("<b>3/4</b> &lt; 1") === '<b>' + mh("3/4") + "</b> &lt; 1", "תגיות HTML או ישויות דו־כיווניות נפגעו");
ok(mh("?/8").indexOf(">?<") !== -1 && mh("?/8").indexOf(">8<") !== -1, "שבר עם נעלם ? לא הומר כראוי");

/* ---------- סיכום ---------- */
console.log("");
console.log("נושאים: " + totalTopics + " · מחוללים: " + genNames.length + " · דגימות שאלות: " + sampleCount);
console.log("סעיפי שיעור: " + totalSections + " · דוגמאות: " + totalExamples + " · נוסחאות: " + totalFormulas + " · שימושי מחוללים: " + totalGens + " · איורים: " + totalFigures);
console.log("בדיקות: " + checks + " · כשלים: " + failures);
if (failures) {
  console.error("\nיש לתקן את הכשלים שלמעלה.");
  process.exit(1);
}
console.log("✓ כל הבדיקות עברו.");
