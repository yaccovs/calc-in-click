"use strict";

/* ============================================================
   חשבון בקליק — מנוע השאלות
   כל מחולל רשום ב־GEN ומחזיר שאלה אחת: q / a / choices? / explain / hint
   ============================================================ */

/* ---------- עזרים מקומיים ---------- */
function em(s) { return '<span class="expr" dir="ltr">' + fmtMathText(s) + '</span>'; }
/* כמו em, אבל מבטיח שסימני השוואה (&lt; / &gt;) יוצגו כ-LTR כמו בשאלה */
function emSign(s) {
  return '<span class="expr" dir="ltr">' + fmtMathText(String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")) + "</span>";
}

function numChoices(v, spread, count) {
  spread = spread || 4; count = count || 3;
  const out = [];
  for (let k = 1; out.length < count && k < 40; k++) {
    const cand = v + (chance(0.5) ? k : -k) * spread;
    if (cand !== v && out.indexOf(cand) === -1) out.push(cand);
  }
  return out;
}
function numChoicesStr(v, spread, count) {
  return numChoices(v, spread, count).map(function (x) { return String(x); });
}
function uniqueList(arr) {
  const out = [];
  for (const x of arr) if (out.indexOf(x) === -1) out.push(x);
  return out;
}
function placeName(p) {
  return ["אחדות", "עשרות", "מאות", "אלפים", "עשרות אלפים", "מאות אלפים", "מיליונים"][p] || "מקום";
}
function pythTriple() {
  return pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17], [7, 24, 25], [9, 12, 15], [12, 16, 20], [20, 21, 29], [10, 24, 26]]);
}
function signPlain(n) { return (n < 0 ? "-" : "") + Math.abs(n); }
function polyX2(b, c) {
  let s = "x²";
  if (b !== 0) s += b > 0 ? " + " + (b === 1 ? "" : b) + "x" : " − " + (b === -1 ? "" : Math.abs(b)) + "x";
  if (c !== 0) s += c > 0 ? " + " + c : " − " + Math.abs(c);
  return s;
}
function quad(A, B, C) {
  let s = A + "x²";
  if (B !== 0) s += B > 0 ? " + " + B + "x" : " − " + Math.abs(B) + "x";
  if (C !== 0) s += C > 0 ? " + " + C : " − " + Math.abs(C);
  return s;
}
function factorPlain(p, q) {
  function one(k) {
    if (k === 0) return "x";
    return "(x " + (k > 0 ? "+ " + k : "− " + Math.abs(k)) + ")";
  }
  return one(p) + one(q);
}
function comStr(re, im) {
  if (im === 0) return String(re);
  const iAbs = (Math.abs(im) === 1 ? "" : String(Math.abs(im))) + "i";
  if (re === 0) return (im < 0 ? "−" : "") + iAbs;
  return String(re) + (im > 0 ? " + " + iAbs : " − " + iAbs);
}
function fracChoices(cn, cd) {
  const correct = fracAns(cn, cd);
  const raw = [[cd, cn], [cn + 1, cd], [cn, cd + 1], [cn + 2, cd], [cn, cd + 2], [cn + 1, cd + 1]];
  const out = [];
  for (const p of raw) {
    const s = fracAns(p[0], p[1]);
    if (s !== correct && out.indexOf(s) === -1) out.push(s);
  }
  return out;
}

/* ============================================================
   מספרים וחשבון
   ============================================================ */

def("basic-arith", "חשבון", function () {
  const a = ri(3, 40), b = ri(3, 30);
  if (chance(0.5)) return N(em(a + " + " + b + " = ?"), a + b, "מחברים את שני המספרים.", "אפשר להיעזר בציר המספרים.");
  return N(em((a + b) + " − " + a + " = ?"), b, "חיסור הוא הפעולה ההפוכה לחיבור.", "מה צריך להוסיף ל־" + a + " כדי לקבל " + (a + b) + "?");
});

def("add-sub-1000", "חיבור וחיסור עד 1,000", function () {
  if (chance(0.5)) {
    const a = ri(50, 900), b = ri(30, 99);
    return N(em(a + " + " + b + " = ?"), a + b, "מחברים עשרות לעשרות ואחדות לאחדות.", "פרקו את " + b + ": " + Math.floor(b / 10) * 10 + " + " + (b % 10) + ".");
  }
  const big = ri(200, 999), small = ri(30, 190);
  return N(em(big + " − " + small + " = ?"), big - small, "מחסרים לפי ערך מקום.", "אפשר להיעזר בעיגול המספר.");
});

def("place-value", "ערך מקום", function () {
  const len = ri(3, 6);
  const ds = [];
  for (let i = 0; i < len; i++) ds.push(ri(0, 9));
  ds[0] = ri(1, 9);
  const p = ri(0, len - 1);
  let n = 0;
  for (let i = 0; i < len; i++) n += ds[len - 1 - i] * Math.pow(10, i);
  const d = ds[len - 1 - p];
  if (chance(0.5) || d === 0) {
    return N("במספר <b>" + group(n) + "</b>, מהי הספרה במיקום ה" + placeName(p) + "?", d, "סופרים מקומות מהספרה הימנית: אחדות, עשרות, מאות…", "המקום מבוקש נמצא " + p + " צעדים מהספרה הימנית.");
  }
  const val = d * Math.pow(10, p);
  return N("במספר <b>" + group(n) + "</b>, מהו הערך של הספרה במיקום ה" + placeName(p) + "?", val, "ערך הספרה = הספרה × " + group(Math.pow(10, p)) + " = " + group(val) + ".", "הספרה היא " + d + ".");
});

def("compare-numbers", "השוואת מספרים", function () {
  let a = ri(10, 9999), b = ri(10, 9999);
  while (b === a) b = ri(10, 9999);
  const LT = emSign("<"), GT = emSign(">");
  const cmp = a > b ? GT : LT;
  return Cset("השוו בין המספרים:<br>" + em(group(a) + "  ?  " + group(b)), cmp,
    [LT, GT, emSign("="), "אי אפשר לדעת"],
    "משווים ספרה־ספרה מהשמאל. " + (a > b ? "המספר השמאלי גדול." : "המספר הימני גדול."),
    "מספר עם יותר ספרות גדול יותר.");
});

def("rounding", "עיגול מספרים", function () {
  const unit = pick([10, 100, 1000]);
  let n = ri(unit, 9999);
  if (n % unit === 0) n += ri(1, unit - 1);
  const ans = Math.round(n / unit) * unit;
  const names = { 10: "עשרות", 100: "מאות", 1000: "אלפים" };
  return N("עגלו את <b>" + group(n) + "</b> ל־" + names[unit] + " הקרובים ביותר.", ans,
    "בודקים את הספרה שמשמאל למקום שאליו מעגלים. " + (n % unit >= unit / 2 ? "היא 5 ומעלה — מעגלים למעלה." : "היא קטנה מ־5 — מעגלים למטה."),
    "חפשו את הכפולה הקרובה ביותר של " + group(unit) + ".");
});

def("mul-table", "לוח הכפל", function () {
  const a = ri(2, 10), b = ri(2, 10), p = a * b;
  if (chance(0.55)) return N(em(a + " × " + b + " = ?"), p, "כפל הוא חיבור חוזר: " + a + " פעמים " + b + ".", "חשבו " + b + " × " + a + " — אותה תוצאה.");
  return N(em(a + " × ? = " + p), b, "הגורם החסר: " + p + " ÷ " + a + " = " + b + ".", "היעזרו בלוח הכפל של " + a + ".");
});

def("division-basic", "חילוק", function () {
  const b = ri(2, 10), q = ri(2, 10), a = b * q;
  if (chance(0.5)) return N(em(a + " ÷ " + b + " = ?"), q, "חילוק הוא הפעולה ההפוכה לכפל: " + b + " × " + q + " = " + a + ".", "כמה פעמים " + b + " נכנס ל־" + a + "?");
  return N("מחלקים <b>" + a + "</b> פריטים שווה בשווה בין <b>" + b + "</b> ילדים. כמה יקבל כל ילד?", q, "כל ילד יקבל " + q + ", כי " + b + " × " + q + " = " + a + ".", "חלקו את " + a + " ל־" + b + " קבוצות שוות.");
});

def("fraction-intro", "שברים ראשונים", function () {
  const d = ri(2, 12), n = ri(1, d - 1);
  function bar(k) {
    let s = '<span class="frac-bar" style="grid-template-columns:repeat(' + d + ',1fr)">';
    for (let i = 0; i < d; i++) s += '<span class="' + (i < k ? "on" : "") + '"></span>';
    return s + "</span>";
  }
  if (chance(0.65)) {
    return N("לפניכם פס המחולק ל־" + d + " חלקים שווים. <span class=\"frac-visual\">" + bar(n) + "</span> איזה שבר מתאר את החלק הצבוע?", fracAns(n, d),
      "המונה הוא מספר החלקים הצבועים (" + n + "), המכנה הוא מספר החלקים הכולל (" + d + ").",
      "כתבו שבר: " + n + "/" + d + ".");
  }
  return N("לפניכם פס המחולק ל־" + d + " חלקים שווים. <span class=\"frac-visual\">" + bar(n) + "</span> איזה שבר מתאר את החלק <b>שלא</b> צבוע?", fracAns(d - n, d),
    "החלק הלא־צבוע: " + d + " − " + n + " = " + (d - n) + " מתוך " + d + ".",
    "המכנה נשאר " + d + "; המונה הוא מספר החלקים הלבנים.");
});

def("measure-convert", "המרת יחידות", function () {
  const units = [["מטר", "סנטימטר", 100], ["מטר", "מילימטר", 1000], ["קילומטר", "מטר", 1000], ["קילוגרם", "גרם", 1000], ["ליטר", "מיליליטר", 1000], ["שעה", "דקה", 60], ["דקה", "שנייה", 60]];
  const u = pick(units);
  const v = u[2] >= 1000 ? ri(1, 9) : ri(2, 20);
  if (chance(0.5)) return N(v + " " + u[0] + " = ? " + u[1], v * u[2], "כל " + u[0] + " שווה " + u[2] + " " + u[1] + ", לכן מכפילים ב־" + u[2] + ".", "חשבו " + v + " × " + u[2] + ".");
  return N((v * u[2]) + " " + u[1] + " = ? " + u[0], v, "כל " + u[2] + " " + u[1] + " שווים " + u[0] + " אחד, לכן מחלקים ב־" + u[2] + ".", "חשבו " + (v * u[2]) + " ÷ " + u[2] + ".");
});

def("money-change", "כסף וחישובים", function () {
  if (chance(0.5)) {
    const price = ri(5, 95);
    const paid = Math.ceil(price / 10) * 10 + pick([0, 10, 20, 30, 50, 100]);
    return N("קניתם מוצר ב־" + shekel(price) + " ושילמתם " + shekel(paid) + ". כמה עודף תקבלו?", paid - price,
      "עודף = שולם − מחיר = " + paid + " − " + price + " = " + (paid - price) + ".",
      "חשבו " + shekel(paid) + " − " + shekel(price) + ".");
  }
  const a = ri(3, 20), b = ri(3, 20);
  return N("קניתם " + a + " מחברות ב־" + shekel(b) + " כל אחת. כמה שילמתם בסך הכל?", a * b, "מכפילים מספר פריטים במחיר: " + a + " × " + b + " = " + (a * b) + ".", "חשבו " + a + " × " + b + ".");
});

def("perimeter-area", "היקף ושטח", function () {
  const a = ri(3, 20), b = ri(3, 20);
  if (chance(0.5)) return N("מלבן שאורכו " + a + " ס״מ ורוחבו " + b + " ס״מ. מה שטחו (בסמ״ר)?", a * b, "שטח מלבן = אורך × רוחב = " + a + " × " + b + " = " + (a * b) + ".", "הכפילו את שתי המידות.");
  return N("מלבן שאורכו " + a + " ס״מ ורוחבו " + b + " ס״מ. מה היקפו (בס״מ)?", 2 * (a + b), "היקף מלבן = 2 × (אורך + רוחב) = 2 × (" + a + " + " + b + ") = " + (2 * (a + b)) + " ס״מ.", "סכמו את ארבע הצלעות.");
});

def("volume", "נפח", function () {
  const a = ri(2, 10), b = ri(2, 10), c = ri(2, 10);
  if (chance(0.6)) return N("תיבה שאורכה " + a + " ס״מ, רוחבה " + b + " ס״מ וגובהה " + c + " ס״מ. מה נפחה (בסמ״ק)?", a * b * c,
    "נפח תיבה = אורך × רוחב × גובה = " + a + "×" + b + "×" + c + " = " + (a * b * c) + ".",
    "הכפילו את שלוש המידות.");
  return N("ליטר אחד שווה לכמה סמ״ק (מיליליטר)?", 1000, "1 ליטר = 1,000 סמ״ק = 1,000 מ״ל.", "קילו = 1,000.");
});

def("triangle-area", "שטח משולש", function () {
  const b = ri(4, 20), h = ri(2, 12);
  const area = b * h / 2;
  return N("משולש שבסיסו " + b + " ס״מ וגובהו " + h + " ס״מ. מה שטחו (בסמ״ר)?", area,
    "שטח משולש = בסיס × גובה ÷ 2 = " + b + " × " + h + " ÷ 2 = " + area + ".",
    "חצי ממכפלת הבסיס בגובה.");
});

def("geometry-angles", "זוויות", function () {
  const t = ri(1, 3);
  const x = ri(15, 75);
  if (t === 1) return N("זווית אחת בתוך זווית ישרה היא " + x + "°. מהי הזווית המשלימה?", 90 - x, "משלימות ל־90°: 90 − " + x + " = " + (90 - x) + ".", "זוויות משלימות מסתכמות ל־90°.");
  if (t === 2) return N("זווית על קו ישר היא " + x + "°. מהי הזווית הצמודה לה?", 180 - x, "זוויות צמודות על קו ישר מסתכמות ל־180°: 180 − " + x + " = " + (180 - x) + ".", "קו ישר = 180°.");
  const a = ri(20, 70);
  return N("שתי זוויות קודקודיות. אחת מהן " + a + "°. מהי הזווית שמולה?", a, "זוויות קודקודיות שוות זו לזו.", "אל מול — אותו גודל.");
});

def("angles-triangle", "זוויות במשולש", function () {
  let a = ri(20, 120), b = ri(20, 120), c = 180 - a - b;
  while (c <= 10 || c >= 170) { a = ri(20, 120); b = ri(20, 120); c = 180 - a - b; }
  return N("במשולש שתי זוויות הן " + a + "° ו־" + b + "°. מהי הזווית השלישית?", c, "סכום הזוויות במשולש 180°: 180 − " + a + " − " + b + " = " + c + ".", "סכמו שתי זוויות והורידו מ־180.");
});

def("multi-digit-mul", "כפל רב־ספרתי", function () {
  const a = ri(12, 99), b = ri(11, 29);
  const tens = Math.floor(b / 10) * 10, ones = b % 10;
  return N(em(a + " × " + b + " = ?"), a * b,
    "פרקו את " + b + " ל־" + tens + " ול־" + ones + ": " + a + "×" + tens + " + " + a + "×" + ones + " = " + (a * b) + ".",
    "חוק הפילוג: " + a + " × " + b + " = " + a + " × " + tens + " + " + a + " × " + ones + ".");
});

def("long-division", "חילוק ארוך עם שארית", function () {
  const d = ri(3, 9), q = ri(12, 99), r = ri(0, d - 1), a = d * q + r;
  if (chance(0.5)) return N(em(a + " ÷ " + d + " = ?   (מהי המנה השלמה)"), q, "המנה " + q + " ושארית " + r + ": " + d + " × " + q + " = " + (d * q) + ", ואז " + a + " − " + (d * q) + " = " + r + ".", "השארית קטנה מ־" + d + ".");
  return N(em(a + " ÷ " + d + " = ?   (מהי השארית)"), r, "המנה השלמה " + q + " (כי " + d + " × " + q + " = " + (d * q) + "). השארית: " + a + " − " + (d * q) + " = " + r + ".", "מה נשאר אחרי שחיסרתם " + q + " פעמים " + d + "?");
});

def("factors-multiples", "גורמים וכפולות", function () {
  let a = ri(4, 30), b = ri(4, 30);
  while (b === a) b = ri(4, 30);
  if (chance(0.5)) return N("מהו הגורם המשותף הגדול ביותר (גמ״ג) של " + a + " ו־" + b + "?", gcd(a, b), "מפרקים לגורמים ראשוניים ומוצאים את המשותף.", "אילו מספרים מחלקים את שניהם?");
  return N("מהו הכפולה המשותפת הקטנה ביותר (כמ״ק) של " + a + " ו־" + b + "?", lcm(a, b), "כמ״ק = (" + a + " × " + b + ") ÷ גמ״ג = (" + (a * b) + ") ÷ " + gcd(a, b) + " = " + lcm(a, b) + ".", "רשמו כפולות של כל מספר עד שתמצאו משותפת.");
});

def("primes", "מספרים ראשוניים", function () {
  const pool = [];
  for (let n = 10; n <= 60; n++) pool.push(n);
  const primes = pool.filter(isPrimeNum);
  const comps = pool.filter(function (n) { return !isPrimeNum(n); });
  const correct = pick(primes);
  let opts = uniqueList([correct, pick(comps), pick(comps), pick(comps)]);
  for (const p of primes) { if (opts.length >= 4) break; opts = uniqueList(opts.concat([p])); }
  return Cset("איזה מבין המספרים הבאים הוא ראשוני?", correct, opts.slice(0, 4), correct + " מתחלק רק ב־1 ובעצמו.", "נסו לחלק כל מספר ב־2, 3, 5, 7…");
});

def("fractions-equiv", "שברים שקולים", function () {
  let a = ri(1, 5), b = ri(a + 1, 9);
  while (gcd(a, b) !== 1) { a = ri(1, 5); b = ri(a + 1, 9); }
  const k = ri(2, 6);
  if (chance(0.6)) return N("השלימו כך שהשברים יהיו שקולים:<br>" + em(f(a, b) + " = " + f("?", b * k)), a * k,
    "מכפילים מונה ומכנה באותו מספר: " + a + " × " + k + " = " + (a * k) + ".",
    "במכנה: " + b + " × " + k + " = " + (b * k) + ".");
  return N("צמצמו את השבר:<br>" + f(a * k, b * k), fracAns(a, b), "מחלקים מונה ומכנה בגורם המשותף " + k + ".", "חפשו מספר שמחלק את " + (a * k) + " ואת " + (b * k) + ".");
});

def("fractions-compare", "השוואת שברים", function () {
  let a = ri(1, 7), b = ri(2, 12), c = ri(1, 7), d = ri(2, 12), guard = 0;
  while (a * d === c * b && guard < 60) { a = ri(1, 7); b = ri(2, 12); c = ri(1, 7); d = ri(2, 12); guard++; }
  if (a * d === c * b) c = 1;
  const LT = emSign("<"), GT = emSign(">");
  const cmp = a * d > c * b ? GT : LT;
  return Cset("השוו בין השברים:<br>" + em(f(a, b) + " ? " + f(c, d)), cmp,
    [LT, GT, emSign("="), "אי אפשר להשוות"],
    "במכנה משותף " + (b * d) + ": " + (a * d) + "/" + (b * d) + " מול " + (c * b) + "/" + (d * b) + ".",
    "הכפילו בהצלבה: " + a + "×" + d + " מול " + c + "×" + b + ".");
});

def("decimals-place", "ערך מקום עשרוני", function () {
  const whole = ri(1, 9), t = ri(1, 9), h = ri(0, 9);
  const num = Number((whole + t / 10 + h / 100).toFixed(2));
  if (chance(0.5)) return N("במספר " + decDisp(num, 2) + ", מהו ערך הספרה במקום העשיריות?", t / 10, "הספרה בעשיריות היא " + t + ", וערכה " + t + " × 0.1 = " + decDisp(t / 10, 1) + ".", "עשיריות = חלקי 10.");
  return N("במספר " + decDisp(num, 2) + ", מהו ערך הספרה במקום המאיות?", h / 100, "הספרה במאיות היא " + h + ", וערכה " + h + " × 0.01 = " + decDisp(h / 100, 2) + ".", "מאיות = חלקי 100.");
});

def("order-ops", "סדר פעולות", function () {
  const t = ri(1, 6), a = ri(2, 12), b = ri(2, 9), c = ri(2, 9), d = ri(1, 9);
  let q, ans, ex;
  switch (t) {
    case 1:
      q = a + " + " + b + " × " + c; ans = a + b * c;
      ex = "כפל לפני חיבור: " + b + " × " + c + " = " + (b * c) + ", ואז " + a + " + " + (b * c) + " = " + ans + ".";
      break;
    case 2:
      q = a + " × " + b + " − " + c; ans = a * b - c;
      ex = "כפל לפני חיסור: " + a + " × " + b + " = " + (a * b) + ", ואז " + (a * b) + " − " + c + " = " + ans + ".";
      break;
    case 3:
      q = "(" + a + " + " + b + ") × " + c; ans = (a + b) * c;
      ex = "קודם סוגריים: " + a + " + " + b + " = " + (a + b) + ", ואז ×" + c + " = " + ans + ".";
      break;
    case 4:
      q = a + " + " + b + " × (" + (c + d) + " − " + d + ")"; ans = a + b * c;
      ex = "קודם סוגריים: " + (c + d) + " − " + d + " = " + c + ", ואז " + b + " × " + c + " = " + (b * c) + ", ואז +" + a + " = " + ans + ".";
      break;
    case 5:
      q = a + " × " + b + " + " + c + " × " + d; ans = a * b + c * d;
      ex = "שתי מכפלות ואז חיבור: " + (a * b) + " + " + (c * d) + " = " + ans + ".";
      break;
    default:
      q = "100 − " + a + " × " + b; ans = 100 - a * b;
      ex = "כפל לפני חיסור: " + a + " × " + b + " = " + (a * b) + ", ואז 100 − " + (a * b) + " = " + ans + ".";
  }
  return N(em(q + " = ?"), ans, ex, "סדר הפעולות: סוגריים → חזקות → כפל/חילוק → חיבור/חיסור.");
});

def("frac-add-sub", "חיבור וחיסור שברים", function () {
  let d1 = ri(2, 10), d2 = ri(2, 10);
  while (d2 === d1) d2 = ri(2, 10);
  let n1 = ri(1, d1 - 1), n2 = ri(1, d2 - 1);
  if (chance(0.5)) {
    const num = n1 * d2 + n2 * d1, den = d1 * d2;
    return N(em(f(n1, d1) + " + " + f(n2, d2) + " = ?"), fracAns(num, den),
      "מכנה משותף " + lcm(d1, d2) + ", מרחיבים ומחברים מונים.",
      "המכנה המשותף הקטן ביותר של " + d1 + " ו־" + d2 + " הוא " + lcm(d1, d2) + ".");
  }
  if (n1 * d2 < n2 * d1) { const tn = n1; n1 = n2; n2 = tn; const td = d1; d1 = d2; d2 = td; }
  const num = n1 * d2 - n2 * d1, den = d1 * d2;
  return N(em(f(n1, d1) + " − " + f(n2, d2) + " = ?"), fracAns(num, den),
    "מכנה משותף " + lcm(d1, d2) + ", מחסרים מונים.",
    "המכנה המשותף של " + d1 + " ו־" + d2 + " הוא " + lcm(d1, d2) + ".");
});

def("frac-mul-div", "כפל וחילוק שברים", function () {
  const a = ri(1, 8), b = ri(2, 9), c = ri(1, 8), d = ri(2, 9);
  if (chance(0.5)) {
    return N(em(f(a, b) + " × " + f(c, d) + " = ?"), fracAns(a * c, b * d),
      "כופלים מונה במונה ומכנה במכנה: " + (a * c) + "/" + (b * d) + ", ואז מצמצמים.",
      "כפל שברים — ישר זה מול זה.");
  }
  return N(em(f(a, b) + " ÷ " + f(c, d) + " = ?"), fracAns(a * d, b * c),
    "חילוק בשבר = כפל בהופכי: " + a + "/" + b + " × " + d + "/" + c + " = " + (a * d) + "/" + (b * c) + ".",
    "הפכו את השבר השני והחליפו לכפל.");
});

def("dec-add-sub", "חיבור וחיסור עשרוניים", function () {
  const a = ri(10, 990) / 100, b = ri(10, 990) / 100;
  if (chance(0.5)) return N(em(decDisp(a, 2) + " + " + decDisp(b, 2) + " = ?"), dec(a + b, 2), "מיישרים לפי הנקודה ומחברים.", "במאיות: " + (a * 100) + " + " + (b * 100) + " = " + ((a + b) * 100) + ".");
  const hi = Math.max(a, b), lo = Math.min(a, b);
  return N(em(decDisp(hi, 2) + " − " + decDisp(lo, 2) + " = ?"), dec(hi - lo, 2), "מיישרים לפי הנקודה ומחסרים.", "במאיות: " + (hi * 100) + " − " + (lo * 100) + " = " + ((hi - lo) * 100) + ".");
});

def("dec-mul-div", "כפל וחילוק עשרוניים", function () {
  const a = ri(5, 99) / 10, b = ri(2, 9);
  if (chance(0.5)) return N(em(decDisp(a, 1) + " × " + b + " = ?"), dec(a * b, 1), "כופלים בלי נקודה, ואז מחזירים ספרה אחת אחרי הנקודה.", "חשבו " + (a * 10) + " × " + b + " = " + ((a * b) * 10) + ", ואז חלקו ב־10.");
  const res = ri(1, 20) / 10, divisor = ri(2, 9), dividend = res * divisor;
  return N(em(decDisp(dividend, 1) + " ÷ " + divisor + " = ?"), dec(res, 1), "בדיקה: " + divisor + " × " + dec(res, 1) + " = " + dec(dividend, 1) + ".", "כמה פעמים " + divisor + " נכנס ל־" + dec(dividend, 1) + "?");
});

def("percent-of", "אחוזים", function () {
  const p = pick([5, 10, 20, 25, 50, 75, 80]);
  const base = ri(4, 40) * 5;
  if (chance(0.6)) {
    const part = base * p / 100;
    return N("כמה הם " + p + "% מתוך " + base + "?", dec(part, 3), "אחוז הוא חלקי 100: " + p + "/100 × " + base + " = " + dec(part, 3) + ".", "1% מתוך " + base + " הוא " + (base / 100) + "; הכפילו ב־" + p + ".");
  }
  const part = Math.round(base * p / 100 * 100) / 100;
  return N(p + "% ממספר מסוים הם " + part + ". מהו המספר?", base, "המספר השלם = " + part + " ÷ " + p + " × 100 = " + base + ".", "מחלקים ב־" + p + " וכופלים ב־100.");
});

def("percent-change", "אחוזים — שינוי", function () {
  const price = ri(4, 40) * 5, p = pick([10, 20, 25, 50]);
  const delta = price * p / 100;
  if (chance(0.5)) return N("מוצר שמחירו " + shekel(price) + " התייקר ב־" + p + "%. מה מחירו החדש?", price + delta, "התוספת " + delta + ": " + price + " + " + delta + " = " + (price + delta) + ".", "חשבו " + price + " × " + p + "/100.");
  return N("מוצר שמחירו " + shekel(price) + " ירד ב־" + p + "%. בכמה ירד המחיר בשקלים?", delta, "הירידה " + p + "% מ־" + price + " = " + delta + ".", "חשבו " + p + "/100 × " + price + ".");
});

def("ratio-simplify", "יחס", function () {
  const a = ri(1, 6), b = ri(1, 6), k = ri(2, 9), total = k * (a + b);
  return N("מחלקים " + total + " פריטים ביחס " + a + ":" + b + ". כמה פריטים יקבל הראשון?", k * a,
    "סך החלקים: " + a + " + " + b + " = " + (a + b) + ". חלק אחד: " + total + " ÷ " + (a + b) + " = " + k + ". הראשון: " + a + " × " + k + " = " + (k * a) + ".",
    "קודם מצאו ערכו של חלק אחד.");
});

def("proportion", "פרופורציה", function () {
  let leftNum = ri(2, 9), leftDen = ri(2, 9), rightDen = ri(2, 9), x = leftNum * rightDen / leftDen, guard = 0;
  while ((leftNum === leftDen || !isInt(x)) && guard < 60) {
    leftNum = ri(2, 9);
    leftDen = ri(2, 9);
    rightDen = ri(2, 9);
    x = leftNum * rightDen / leftDen;
    guard++;
  }
  if (leftNum === leftDen || !isInt(x)) { leftNum = 2; leftDen = 3; rightDen = 6; x = 4; }
  const q = N("פתרו את הפרופורציה:<br>" + em(leftNum + "/" + leftDen + " = ?/" + rightDen), x,
    "בכפל בהצלבה: " + leftDen + "x" + " = " + leftNum + " × " + rightDen + " → x = " + (leftNum * rightDen) + " ÷ " + leftDen + " = " + x + ".",
    "הכפילו בהצלבה ואז חלקו.");
  q.signature = "proportion|" + leftNum + "|" + leftDen + "|" + rightDen;
  return q;
});

def("scale", "קנה מידה", function () {
  const map = pick([100, 200, 500, 1000]), cm = ri(2, 9);
  if (chance(0.5)) return N("בשרטוט בקנה מידה 1:" + map + ", אורך " + cm + " ס״מ מתאים במציאות לכמה מטרים?", cm * map / 100, "במציאות: " + cm + " × " + map + " = " + (cm * map) + " ס״מ = " + (cm * map / 100) + " מטר.", "100 ס״מ = 1 מטר.");
  const real = pick([1, 2, 3, 4, 5]);
  return N("בשרטוט בקנה מידה 1:" + map + ", אורך אמיתי של " + real + " מטרים יוצג בכמה ס״מ?", real * 100 / map, "במציאות " + real + " מטר = " + (real * 100) + " ס״מ; בשרטוט ÷ " + map + " = " + (real * 100 / map) + " ס״מ.", "המירו למטרים→ס״מ ואז חלקו בקנה המידה.");
});

def("integers-add-sub", "פעולות עם מספרים שליליים", function () {
  const a = nz(-15, 15), b = nz(-15, 15);
  if (chance(0.5)) return N(em(signPlain(a) + " + " + signPlain(b) + " = ?"), a + b, "סימנים שונים — מחסרים ערכים מוחלטים ולוקחים את סימן הגדול.", "דמיינו ציר מספרים.");
  return N(em(signPlain(a) + " − (" + signPlain(b) + ") = ?"), a - b, "חיסור שלילי = חיבור: " + a + " − (" + b + ") = " + a + " + " + Math.abs(b) + " = " + (a - b) + ".", "הפכו את החיסור לחיבור ההפוך.");
});

def("integers-mul-div", "כפל וחילוק שלמים", function () {
  if (chance(0.55)) {
    const a = nz(-12, 12), b = nz(-12, 12);
    return N(em(signPlain(a) + " × " + signPlain(b) + " = ?"), a * b, "סימנים שונים → תוצאה שלילית; סימנים זהים → חיובית.", "בדקו את סימני הגורמים.");
  }
  const q = nz(-9, 9), b = nz(-12, 12), a = q * b;
  return N(em(signPlain(a) + " ÷ " + signPlain(b) + " = ?"), q, "סימנים שונים → שלילי; זהים → חיובי.", "כמה פעמים " + b + " נכנס ל־" + a + "?");
});

def("integers-abs", "ערך מוחלט", function () {
  const a = nz(-15, 15);
  if (chance(0.5)) return N("מהו הערך המוחלט " + em("|" + signPlain(a) + "|") + "?", Math.abs(a), "ערך מוחלט הוא המרחק מ־0 — תמיד אי־שלילי.", "התעלמו מהסימן.");
  const b = nz(-15, 15);
  return N("מהו הערך המוחלט הגדול יותר מבין " + em("|" + signPlain(a) + "|") + " ו־" + em("|" + signPlain(b) + "|") + "?", Math.max(Math.abs(a), Math.abs(b)), "משווים לפי המרחק מ־0.", "חשבו כל ערך מוחלט בנפרד.");
});

def("powers", "חזקות", function () {
  const a = ri(2, 9), n = ri(2, 4);
  if (chance(0.6)) return N(em(a + "^" + n + " = ?"), Math.pow(a, n), "חזקה היא כפל חוזר של " + a + " בעצמו " + n + " פעמים.", "חשבו " + a + " × " + a + (n > 2 ? " × " + a : "") + (n > 3 ? " × " + a : "") + ".");
  return N(em(a + "^? = " + Math.pow(a, n)), n, "מחפשים את המעריך של " + a + " שנותן " + Math.pow(a, n) + ".", "נסו לכפול את " + a + " בעצמו שוב ושוב.");
});

def("roots", "שורשים", function () {
  const r = ri(3, 15);
  return N("חשבו " + em("√" + (r * r)), r, "השורש של " + (r * r) + " הוא " + r + ", כי " + r + "² = " + (r * r) + ".", "איזה מספר כפול עצמו נותן " + (r * r) + "?");
});

def("scientific-notation", "כתיב מדעי", function () {
  const c = ri(1, 9), e = ri(2, 6);
  if (chance(0.6)) return N("מהו המספר השלם השווה ל־" + em(c + " × 10^" + e) + "?", c * Math.pow(10, e), "מזיזים את הנקודה העשרונית " + e + " מקומות ימינה.", "הוסיפו " + e + " אפסים ל־" + c + ".");
  const base = pick([c, ri(1, 9)]);
  return N("בכתיבת " + em(group(base * Math.pow(10, e))) + " בכתיב מדעי — מהי החזקה של 10?", e, "בכתיב מדעי ספרה אחת לפני הנקודה ואז חזקה של 10: הזיזו את הנקודה " + e + " מקומות.", "בספרה " + base + " הכפילו ב־10 " + e + " פעמים.");
});

def("rational-convert", "מספרים רציונליים", function () {
  const d = pick([2, 4, 5, 8, 10, 20, 25, 50, 100]), n = ri(1, d - 1), val = n / d;
  if (chance(0.6)) return N("המירו את השבר " + f(n, d) + " למספר עשרוני.", dec(val, 4), "מחלקים מונה במכנה: " + n + " ÷ " + d + " = " + dec(val, 4) + ".", "חשבו " + n + " חלקי " + d + ".");
  return N("המירו את המספר העשרוני " + decDisp(val, 4) + " לשבר מצומצם (בצורה a/b).", fracAns(n, d), "המספר " + dec(val, 4) + " שווה ל־" + n + "/" + d + ", ואז מצמצמים.", "0.1 = 1/10; כתבו לפי המכנה.");
});

def("exponent-rules", "חוקי חזקות", function () {
  const t = ri(1, 4), m = ri(2, 7), n = ri(1, 6);
  switch (t) {
    case 1:
      return N("כתבו כחזקה אחת: " + em("x^" + m + " · x^" + n + " = x^?"), m + n, "כפל חזקות עם אותו בסיס — מחברים מעריכים.", em("aᵐ·aⁿ = aᵐ⁺ⁿ") + ".");
    case 2: {
      let big = Math.max(m, n), small = Math.min(m, n);
      if (big === small) small = 1;
      if (big - small === 0) big = small + 1;
      return N("כתבו כחזקה אחת: " + em("x^" + big + " / x^" + small + " = x^?"), big - small, "חילוק חזקות עם אותו בסיס — מחסרים מעריכים.", em("aᵐ/aⁿ = aᵐ⁻ⁿ") + ".");
    }
    case 3:
      return N("כתבו כחזקה אחת: " + em("(x^" + m + ")^" + n + " = x^?"), m * n, "חזקה של חזקה — כופלים מעריכים.", em("(aᵐ)ⁿ = aᵐⁿ") + ".");
    default:
      return N("מהו הערך של " + em("x^0") + " (כאשר " + em("x ≠ 0") + ")?", 1, "כל מספר שאינו אפס בחזקת 0 שווה 1.", "חזקת אפס תמיד 1.");
  }
});

/* ============================================================
   אלגברה
   ============================================================ */

def("expr-eval", "הצבת ערכים בביטוי", function () {
  const a = ri(2, 9), b = nz(-12, 12), x = nz(-6, 6);
  return N("חשבו את ערך הביטוי " + em(linExpr(a, b)) + " עבור " + em("x = " + signPlain(x)) + ".", a * x + b,
    "מציבים: " + a + "×(" + x + ")" + (b >= 0 ? " + " + b : " − " + Math.abs(b)) + " = " + (a * x + b) + ".",
    "החליפו את x במספר הנתון.");
});

def("combine-like", "כינוס איברים דומים", function () {
  const a = ri(2, 9), c = ri(2, 9), b = nz(-12, 12), d = nz(-12, 12);
  const A = a + c, B = b + d;
  return N("כַּנסו את האיברים הדומים:<br>" + em("(" + linExpr(a, b) + ") + (" + linExpr(c, d) + ")"), linExpr(A, B),
    "מחברים את מקדמי ה־x בנפרד ואת המספרים בנפרד: " + a + "+" + c + " = " + A + ", ו־" + b + "+" + d + " = " + B + ".",
    "איברים דומים: x עם x, מספר עם מספר.");
});

def("expand-brackets", "פתיחת סוגריים", function () {
  const p = nz(-7, 7), q = nz(-7, 7);
  const b = p + q, c = p * q;
  return N("פתחו את הסוגריים:<br>" + em("(x " + (p > 0 ? "+ " + p : "− " + Math.abs(p)) + ")(x " + (q > 0 ? "+ " + q : "− " + Math.abs(q)) + ")"), polyX2(b, c),
    "חוק הפילוג: " + em("x·x + (" + p + "+" + q + ")x + " + p + "·" + q + " = " + polyX2(b, c)) + ".",
    "כל איבר בסוגריים הראשונים מוכפל בכל איבר בשניים.");
});

def("linear-equation", "משוואה לינארית", function () {
  const a = ri(2, 9), x = nz(-9, 9), b = nz(-15, 15);
  if (chance(0.35)) {
    const c = a * (x + b);
    return N("פתרו:<br>" + em(a + "(x " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + ") = " + c), x,
      "מחלקים ב־" + a + ": x " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + " = " + (c / a) + ", ואז x = " + x + ".",
      "קודם סלקו את המקדם.");
  }
  const c = a * x + b;
  return N("פתרו:<br>" + em(a + "x " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + " = " + c), x,
    "מבודדים: " + a + "x = " + (a * x) + ", ואז x = " + (a * x) + " ÷ " + a + " = " + x + ".",
    "בצעו פעולה הפוכה בשני האגפים.");
});

def("inequality", "אי־שוויונות", function () {
  const a = ri(2, 6), t = nz(-8, 8), b = nz(-10, 10);
  const dir = chance(0.5) ? "<" : ">";
  const d = a * t + b;
  const correct = emSign(dir === "<" ? "x < " + t : "x > " + t);
  const wrong1 = emSign(dir === "<" ? "x > " + t : "x < " + t);
  const wrong2 = emSign(dir === "<" ? "x ≤ " + t : "x ≥ " + t);
  const q = "פתרו את האי־שוויון:<br>" + emSign(a + "x " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + " " + dir + " " + d);
  return Cset(q, correct, [correct, wrong1, emSign("x = " + t), wrong2],
    "מבודדים כמו במשוואה. מחלקים במספר חיובי — כיוון האי־שוויון נשמר.",
    "חלקו את שני האגפים ב־" + a + ".");
});

def("system-equations", "מערכת משוואות", function () {
  const x = ri(1, 8), y = ri(1, 8), s = x + y, d = x - y;
  const q = "פתרו את מערכת המשוואות:<br>" + em("x + y = " + s) + "<br>" + em("x − y = " + d) + "<br>מהו הערך של x?";
  return N(q, x, "מחברים את שתי המשוואות: 2x = " + (s + d) + ", לכן x = " + x + ".", "חברו את המשוואות כדי לבטל את y.");
});

def("linear-function", "פונקציה קווית", function () {
  const m = nz(-5, 5), b = nz(-8, 8), x = nz(-6, 6);
  if (chance(0.5)) {
    return N("נתונה הפונקציה " + em("f(x) = " + linExpr(m, b)) + ". חשבו את " + em("f(" + signPlain(x) + ")") + ".", m * x + b,
      "מציבים x = " + x + ": " + m + "×" + x + (b >= 0 ? " + " + b : " − " + Math.abs(b)) + " = " + (m * x + b) + ".",
      "הציבו את x בביטוי.");
  }
  const x1 = nz(-5, 5), dx = ri(1, 5), x2 = x1 + dx, y1 = m * x1 + b, y2 = m * x2 + b;
  return N("הישר עובר בנקודות " + em("(" + x1 + ", " + y1 + ")") + " ו־" + em("(" + x2 + ", " + y2 + ")") + ". מהו השיפוע?", m,
    "שיפוע = (" + y2 + " − " + y1 + ") ÷ (" + x2 + " − " + x1 + ") = " + m + ".",
    "m = (y₂−y₁)/(x₂−x₁).");
});

def("function-value", "ערך של פונקציה", function () {
  const a = nz(-6, 6), b = nz(-10, 10), x = nz(-5, 5);
  if (chance(0.5)) {
    return N("נתונה " + em("f(x) = x^2 " + (a > 0 ? "+ " + a : "− " + Math.abs(a)) + "x " + (b > 0 ? "+ " + b : "− " + Math.abs(b))) + ". חשבו את " + em("f(" + x + ")") + ".", x * x + a * x + b,
      "מציבים: (" + x + ")² " + (a > 0 ? "+ " : "− ") + Math.abs(a) + "×(" + x + ") " + (b > 0 ? "+ " : "− ") + Math.abs(b) + " = " + (x * x + a * x + b) + ".",
      "חשבו את הריבוע, אחר כך את האיבר הלינארי.");
  }
  return N("נתונה " + em("f(x) = " + linExpr(a, b)) + ". חשבו את " + em("f(" + x + ")") + ".", a * x + b, "מציבים x = " + x + " בביטוי.", "החליפו את x במספר.");
});

def("factor-common", "הוצאת גורם משותף", function () {
  const k = ri(2, 6), r = ri(2, 5), s = ri(2, 8);
  const A = k * r, B = k * s;
  const q = "פרקו לגורמים על ידי הוצאת גורם משותף:<br>" + em(A + "x^2 + " + B + "x");
  const correct = k + "x(" + r + "x + " + s + ")";
  const wrongs = uniqueList([correct,
    k + "(" + r + "x + " + s + ")",
    k + "x(" + (r + 1) + "x + " + s + ")",
    k + "x(" + r + "x + " + (s + 1) + ")"]);
  return Cset(q, correct, wrongs,
    "הגורם המשותף " + k + "x. " + A + "x² ÷ " + k + "x = " + r + "x, ו־" + B + "x ÷ " + k + "x = " + s + ".",
    "חפשו את המספר והחזקה המשותפים לשני האיברים.");
});

def("factor-trinomial", "פירוק טרינום", function () {
  let p = nz(-7, 7), q = nz(-7, 7);
  while (p === q) q = nz(-7, 7);
  const b = p + q, c = p * q;
  const correct = factorPlain(p, q);
  let opts = uniqueList([correct, factorPlain(-p, -q), factorPlain(p, -q), factorPlain(-p, q)]);
  for (let k = -7; k <= 7 && opts.length < 4; k++) {
    if (k === 0) continue;
    for (let j = -7; j <= 7; j++) {
      if (j === 0) continue;
      opts = uniqueList(opts.concat([factorPlain(k, j)]));
      if (opts.length >= 4) break;
    }
  }
  return Cset("פרקו לגורמים:<br>" + em(polyX2(b, c)), correct, opts.slice(0, 4),
    "שני מספרים שמכפלתם " + c + " וסכומם " + b + ": " + p + " ו־" + q + ".",
    "המכפלה קובעת את הסימנים.");
});

def("identities", "זהויות", function () {
  if (chance(0.5)) {
    const a = ri(10, 60), b = ri(2, 9), A = a + b, B = a - b;
    return N("חשבו בעזרת זהות הפרש ריבועים:<br>" + em(A + "^2 − " + B + "^2"), A * A - B * B,
      "a² − b² = (a+b)(a−b) = " + A + " × " + B + " = " + (A * B) + ".",
      "זהות: a² − b² = (a+b)(a−b).");
  }
  const k = ri(2, 7);
  return N("פתחו בעזרת זהות:<br>" + em("(x + " + k + ")^2"), polyX2(2 * k, k * k),
    "(a+b)² = a² + 2ab + b² = x² + " + (2 * k) + "x + " + (k * k) + ".",
    "זהות הריבוע: a² + 2ab + b².");
});

def("quadratic-solve", "משוואות ריבועיות", function () {
  let p = nz(-8, 8), q = nz(-8, 8);
  while (p === q) q = nz(-8, 8);
  const b = -(p + q), c = p * q;
  return N("פתרו:<br>" + em(polyX2(b, c) + " = 0") + "<br>מהו הפתרון הגדול?", Math.max(p, q),
    "מפרקים: " + factorPlain(p, q) + " = 0, ולכן x = " + p + " או x = " + q + ".",
    "שני מספרים שסכומם " + (-b) + " ומכפלתם " + c + ".");
});

def("quadratic-discriminant", "הבחנה", function () {
  const a = ri(1, 3), b = nz(-8, 8), c = nz(-6, 6);
  const D = b * b - 4 * a * c;
  const eq = em(a + "x^2 " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + "x " + (c > 0 ? "+ " + c : "− " + Math.abs(c)) + " = 0");
  if (chance(0.5)) return N("חשבו את הבחנה (דיסקרימיננטה) של<br>" + eq, D, "Δ = b² − 4ac = " + (b * b) + " − " + (4 * a * c) + " = " + D + ".", "הבחנה: b² − 4ac.");
  const desc = D > 0 ? "שני פתרונות ממשיים" : D === 0 ? "פתרון ממשי אחד" : "אין פתרון ממשי";
  return Cset("נתונה המשוואה " + eq + ". כמה פתרונות ממשיים יש?", desc,
    ["שני פתרונות ממשיים", "פתרון ממשי אחד", "אין פתרון ממשי", "אינסוף פתרונות"],
    em("Δ = " + D) + ". " + emSign("Δ > 0") + " → שניים, " + emSign("Δ = 0") + " → אחד, " + emSign("Δ < 0") + " → אין.",
    "חשבו את " + em("b² − 4ac") + ".");
});

def("parabola-vertex", "פרבולה", function () {
  let b = ri(-5, 5) * 2;
  if (b === 0) b = 2;
  const c = nz(-10, 10), vx = -b / 2;
  return N("נתונה הפרבולה " + em("y = x^2 " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + "x " + (c > 0 ? "+ " + c : "− " + Math.abs(c))) + ". מהי קואורדינטת ה־x של הקודקוד?", vx,
    "x הקודקוד = −b / 2a = −(" + b + ") / 2 = " + vx + ".",
    "בפרבולה y = ax² + bx + c מתקיים x = −b/2a.");
});

def("rational-simplify", "שברים אלגבריים", function () {
  const a = ri(2, 9);
  const q = "צמצמו:<br>" + em("(x^2 − " + (a * a) + ") / (x − " + a + ")");
  const correct = "x + " + a;
  return Cset(q, correct, uniqueList([correct, "x − " + a, "x^2 + " + a, "1"]),
    "המונה הוא הפרש ריבועים: x² − " + (a * a) + " = (x − " + a + ")(x + " + a + "). מצמצמים את (x − " + a + ").",
    "a² − b² = (a−b)(a+b).");
});

/* ============================================================
   סדרות, לוגים, קומבינטוריקה
   ============================================================ */

def("sequence-arithmetic", "סדרה חשבונית", function () {
  const a1 = nz(-6, 12), d = ri(2, 8), n = ri(6, 15);
  if (chance(0.6)) {
    const an = a1 + (n - 1) * d;
    return N("בסדרה חשבונית האיבר הראשון " + a1 + " וההפרש " + d + ". מהו האיבר ה־" + n + "?", an, "aₙ = a₁ + (n−1)d = " + a1 + " + " + (n - 1) + "×" + d + " = " + an + ".", "מוסיפים את ההפרש " + (n - 1) + " פעמים.");
  }
  const sum = n * (2 * a1 + (n - 1) * d) / 2;
  return N("בסדרה חשבונית האיבר הראשון " + a1 + " וההפרש " + d + ". מהו סכום " + n + " האיברים הראשונים?", sum,
    "Sₙ = n/2 × (2a₁ + (n−1)d) = " + n + "/2 × " + (2 * a1 + (n - 1) * d) + " = " + sum + ".",
    "סכום סדרה חשבונית: n/2 × (a₁ + aₙ).");
});

def("sequence-geometric", "סדרה הנדסית", function () {
  const a1 = ri(1, 5), q = ri(2, 4), n = ri(4, 6);
  const an = a1 * Math.pow(q, n - 1);
  return N("בסדרה הנדסית האיבר הראשון " + a1 + " והמנה " + q + ". מהו האיבר ה־" + n + "?", an, em("aₙ = a₁ × q^(n−1) = " + a1 + " × " + q + "^" + (n - 1) + " = " + an) + ".", "כופלים במנה " + (n - 1) + " פעמים.");
});

def("logs", "לוגריתמים", function () {
  const b = pick([2, 3, 5, 10]), k = ri(2, 4);
  const sub = { 2: "₂", 3: "₃", 5: "₅", 10: "₁₀" }[b];
  if (chance(0.7)) {
    const val = Math.pow(b, k);
    return N("חשבו: " + em("log" + sub + "(" + val + ")"), k, "לוגריתם = באיזו חזקה של " + b + " מקבלים " + val + "? " + em(b + "^" + k + " = " + val) + ".", "זה ההופכי של חזקה.");
  }
  return N("חשבו: " + em("log" + sub + "(1)"), 0, "כל בסיס בחזקת 0 שווה 1.", em("b⁰ = 1") + ".");
});

def("exponential-growth", "גדילה ודעיכה", function () {
  const p0 = ri(2, 20) * 100, rate = pick([10, 20, 25]), years = 2;
  const f = p0 * Math.pow(1 + rate / 100, years);
  return N("סכום התחלתי " + shekel(p0) + " גדל ב־" + rate + "% בכל שנה. מה הסכום אחרי שנתיים?", dec(f, 2),
    "ריבית דריבית: מכפילים ב־1+" + rate + "/100 כל שנה. אחרי שנתיים: " + dec(f, 2) + ".",
    "אחרי שנה מכפילים ב־" + (1 + rate / 100) + ", ואז שוב.");
});

def("combinatorics", "קומבינטוריקה", function () {
  const t = ri(1, 3);
  if (t === 1) {
    const n = ri(4, 7);
    let f = 1;
    for (let i = 2; i <= n; i++) f *= i;
    return N("חשבו " + em(n + "!") + " (עצרת).", f, n + "! = מכפלת כל המספרים מ־1 עד " + n + " = " + f + ".", "עצרת = מכפלה עולה מ־1.");
  }
  if (t === 2) {
    const n = ri(5, 9), k = 2, c = n * (n - 1) / 2;
    return N("בכמה דרכים אפשר לבחור " + k + " אנשים מתוך " + n + " (ללא חשיבות לסדר)?", c, "C(" + n + "," + k + ") = " + n + "×" + (n - 1) + " ÷ 2 = " + c + ".", "נוסחת הצירופים: n! / (k!(n−k)!).");
  }
  const n = ri(4, 6), k = 2, p = n * (n - 1);
  return N("בכמה דרכים אפשר לבחור " + k + " אנשים מתוך " + n + " עם חשיבות לסדר?", p, "P(" + n + "," + k + ") = " + n + "×" + (n - 1) + " = " + p + ".", "לסדר יש חשיבות — אפשרות לכל מקום.");
});

def("probability-simple", "הסתברות", function () {
  if (chance(0.6)) {
    const r = ri(1, 9), b = ri(1, 9);
    const redText = r === 1 ? "כדור אדום אחד" : r + " כדורים אדומים";
    const blueText = b === 1 ? "כדור כחול אחד" : b + " כדורים כחולים";
    const q = N("בכד " + redText + " ו־" + blueText + ". מהי ההסתברות לשלוף כדור אדום?", fracAns(r, r + b), "הסתברות = רצויים (" + r + ") חלקי כלל המקרים (" + (r + b) + ").", "כתבו שבר: אדומים / סך הכול.");
    q.signature = "probability-simple|" + r + "|" + b;
    return q;
  }
  return N("מטילים קובייה הוגנת. מהי ההסתברות לקבל מספר זוגי?", "1/2", "שלושה מתוך שישה מספרים זוגיים: 3/6 = 1/2.", "אילו מספרים זוגיים יש על קובייה?");
});

def("stats", "סטטיסטיקה", function () {
  let nums = [];
  for (let i = 0; i < 5; i++) nums.push(ri(1, 20));
  const sorted = nums.slice().sort(function (a, b) { return a - b; });
  const t = ri(1, 3);
  if (t === 1) {
    let sum = nums.reduce(function (a, b) { return a + b; }, 0), guard = 0;
    while (sum % 5 !== 0 && guard < 40) {
      nums = [];
      for (let i = 0; i < 5; i++) nums.push(ri(1, 20));
      sum = nums.reduce(function (a, b) { return a + b; }, 0);
      guard++;
    }
    return N("מהו הממוצע של המספרים " + nums.join(", ") + "?", sum / 5, "ממוצע = סכום ÷ מספר האיברים = " + sum + " ÷ 5 = " + (sum / 5) + ".", "סכמו הכול וחלקו ב־5.");
  }
  if (t === 2) return N("מהו החציון של המספרים " + nums.join(", ") + "?", sorted[2], "מסדרים: " + sorted.join(", ") + ". החציון הוא האמצעי.", "מיינו קודם מהקטן לגדול.");
  return N("מהו הטווח של המספרים " + nums.join(", ") + "?", sorted[4] - sorted[0], "טווח = הגדול − הקטן = " + sorted[4] + " − " + sorted[0] + " = " + (sorted[4] - sorted[0]) + ".", "מצאו מקסימום ומינימום.");
});

/* ============================================================
   גאומטריה וטריגונומטריה
   ============================================================ */

def("pythagoras", "משפט פיתגורס", function () {
  const t = pythTriple(), ask = ri(1, 2);
  if (ask === 1) return N("במשולש ישר־זווית אורכי הניצבים " + t[0] + " ו־" + t[1] + ". מהו אורך היתר?", t[2], "a² + b² = c² → " + (t[0] * t[0] + t[1] * t[1]) + " → c = " + t[2] + ".", "סכמו ריבועי הניצבים והוציאו שורש.");
  const leg = pick([t[0], t[1]]), other = leg === t[0] ? t[1] : t[0];
  return N("במשולש ישר־זווית היתר " + t[2] + " ואחד הניצבים " + leg + ". מהו הניצב השני?", other, "a² = c² − b² = " + (t[2] * t[2]) + " − " + (leg * leg) + " = " + (other * other) + ", ולכן a = " + other + ".", "חיסרו ריבוע ניצב מריבוע היתר.");
});

def("similarity", "דמיון", function () {
  const k = ri(2, 4), a = ri(3, 9), b = ri(4, 12);
  if (chance(0.5)) return N("שני משולשים דומים. יחס הדמיון 1:" + k + ". צלע במשולש הקטן היא " + a + " — מה אורכה במשולש הגדול?", a * k, "כופלים ביחס: " + a + " × " + k + " = " + (a * k) + ".", "הגדול " + k + " פעמים הקטן.");
  return N("במשולשים דומים, צלע " + (a * k) + " בגדול מתאימה לצלע " + a + " בקטן. צלע נוספת בקטן היא " + b + " — מה אורכה בגדול?", b * k, "יחס הדמיון = " + (a * k) + " ÷ " + a + " = " + k + ". לכן " + b + " × " + k + " = " + (b * k) + ".", "מצאו את יחס הדמיון משתי צלעות מתאימות.");
});

def("circle-geometry", "מעגל", function () {
  const r = ri(2, 10), t = ri(1, 3);
  if (t === 1) {
    const correct = (r * r) + "π";
    return Cset("מהו שטח מעגל שרדיוסו " + r + "?", correct, uniqueList([correct, (2 * r) + "π", (r * r + 1) + "π", (r * r - 1 > 1 ? (r * r - 1) + "π" : "2π")]), "שטח מעגל = πr² = π×" + r + "² = " + correct + ".", "נוסחה: πr².");
  }
  if (t === 2) {
    const correct = (2 * r) + "π";
    return Cset("מהו היקף מעגל שרדיוסו " + r + "?", correct, uniqueList([correct, (r * r) + "π", (2 * r + 1) + "π", (4 * r) + "π"]), "היקף = 2πr = 2π×" + r + " = " + correct + ".", "נוסחה: 2πr.");
  }
  return N("מהו סכום הזוויות המרכזיות סביב נקודה אחת במעגל (במעלות)?", 360, "מעגל שלם = 360°.", "סיבוב מלא.");
});

def("trig-ratios", "יחסים טריגונומטריים", function () {
  const t = pythTriple(), which = ri(1, 3);
  if (which === 1) return N("במשולש ישר־זווית הניצב שמול הזווית θ הוא " + t[0] + " והיתר " + t[2] + ". מהו sin θ?", fracAns(t[0], t[2]), "sin θ = ממול / יתר = " + t[0] + "/" + t[2] + ".", "סינוס = ממול חלקי יתר.");
  if (which === 2) return N("במשולש ישר־זווית הניצב הסמוך לזווית θ הוא " + t[0] + " והיתר " + t[2] + ". מהו cos θ?", fracAns(t[0], t[2]), "cos θ = סמוך / יתר = " + t[0] + "/" + t[2] + ".", "קוסינוס = סמוך חלקי יתר.");
  return N("במשולש ישר־זווית הניצב שמול הזווית θ הוא " + t[0] + " והסמוך " + t[1] + ". מהו tan θ?", fracAns(t[0], t[1]), "tan θ = ממול / סמוך = " + t[0] + "/" + t[1] + ".", "טנגנס = ממול חלקי סמוך.");
});

def("trig-special", "זוויות מיוחדות", function () {
  const table = {
    "sin 30": "1/2", "sin 45": "√2/2", "sin 60": "√3/2", "sin 0": "0", "sin 90": "1",
    "cos 30": "√3/2", "cos 45": "√2/2", "cos 60": "1/2", "cos 0": "1", "cos 90": "0",
    "tan 45": "1", "tan 0": "0"
  };
  const key = pick(Object.keys(table)), correct = table[key];
  const pool = ["0", "1/2", "√2/2", "√3/2", "1", "√3", "√3/3", "2"];
  const opts = uniqueList([correct].concat(shuffle(pool.filter(function (o) { return o !== correct; })).slice(0, 3)));
  return Cset("מהו " + em(key + "°") + "?", correct, opts, "ערך מיוחד שיש לזכור בעל פה.", "היעזרו בטבלת 30°, 45°, 60°.");
});

def("unit-circle", "מעגל היחידה", function () {
  const vals = {
    "0": ["1", "0"], "30": ["√3/2", "1/2"], "45": ["√2/2", "√2/2"], "60": ["1/2", "√3/2"],
    "90": ["0", "1"], "120": ["−1/2", "√3/2"], "135": ["−√2/2", "√2/2"], "150": ["−√3/2", "1/2"],
    "180": ["−1", "0"], "210": ["−√3/2", "−1/2"], "225": ["−√2/2", "−√2/2"], "240": ["−1/2", "−√3/2"],
    "270": ["0", "−1"], "300": ["1/2", "−√3/2"], "315": ["√2/2", "−√2/2"], "330": ["√3/2", "−1/2"]
  };
  const ang = pick(Object.keys(vals)), which = chance(0.5) ? 0 : 1, correct = vals[ang][which];
  const pool = ["0", "1/2", "−1/2", "√2/2", "−√2/2", "√3/2", "−√3/2", "1", "−1"];
  const opts = uniqueList([correct].concat(shuffle(pool.filter(function (o) { return o !== correct; })).slice(0, 3)));
  const fn = which === 0 ? "cos" : "sin";
  return Cset("מהו " + em(fn + " " + ang + "°") + "?", correct, opts, "במעגל היחידה: x = cos, y = sin.", "היכן הזווית " + ang + "° נמצאת במעגל?");
});

def("trig-identity", "זהות טריגונומטרית", function () {
  const t = pythTriple(), a = t[0], b = t[1], c = t[2];
  return N("במשולש ישר־זווית " + em("sin θ = " + f(a, c)) + " (θ חדה). מהו cos θ?", fracAns(b, c),
    "sin²θ + cos²θ = 1 → cos²θ = 1 − (" + a + "/" + c + ")² = (" + b + "/" + c + ")², ולכן cos θ = " + b + "/" + c + ".",
    "השתמשו בזהות sin² + cos² = 1.");
});

def("trig-equations", "משוואות טריגונומטריות", function () {
  const t = ri(1, 3);
  if (t === 1) return N("פתרו " + em("sin x = 1/2") + " עבור " + em("0° ≤ x ≤ 360°") + ". מהו הפתרון <b>הקטן</b>?", 30, em("sin 30° = 1/2") + "; הפתרון הנוסף " + em("150°") + ".", "סינוס חיובי ברביע הראשון והשני.");
  if (t === 2) return N("פתרו " + em("cos x = 1/2") + " עבור " + em("0° ≤ x ≤ 360°") + ". מהו הפתרון <b>הקטן</b>?", 60, em("cos 60° = 1/2") + "; פתרון נוסף " + em("300°") + ".", "קוסינוס חיובי ברביע הראשון והרביעי.");
  return N("פתרו " + em("tan x = 1") + " עבור " + em("0° ≤ x ≤ 360°") + ". מהו הפתרון <b>הקטן</b>?", 45, em("tan 45° = 1") + "; פתרון נוסף " + em("225°") + ".", "טנגנס חיובי ברביע הראשון והשלישי.");
});

def("analytic-geometry", "גאומטריה אנליטית", function () {
  const x1 = ri(-6, 6), y1 = ri(-6, 6), t = ri(1, 3);
  if (t === 1) {
    const dx = pick([3, 4, 6, 8, 5, 12]), dy = pick([4, 3, 8, 6, 12, 5]);
    const x2 = x1 + dx, y2 = y1 + dy, dist = Math.sqrt(dx * dx + dy * dy);
    return N("מה המרחק בין " + em("(" + x1 + ", " + y1 + ")") + " ל־" + em("(" + x2 + ", " + y2 + ")") + "?", isInt(dist) ? dist : dec(dist, 3), "d = √(Δx² + Δy²) = √(" + dx + "² + " + dy + "²) = √" + (dx * dx + dy * dy) + " = " + dec(dist, 3) + ".", "השתמשו בנוסחת המרחק.");
  }
  if (t === 2) {
    const x2 = x1 + 2 * ri(-4, 4), y2 = y1 + 2 * ri(-4, 4);
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const correct = em("(" + mx + ", " + my + ")");
    return Cset("מהי נקודת האמצע של הקטע שבין " + em("(" + x1 + ", " + y1 + ")") + " ל־" + em("(" + x2 + ", " + y2 + ")") + "?", correct,
      uniqueList([correct, em("(" + (mx + 1) + ", " + my + ")"), em("(" + mx + ", " + (my + 1) + ")"), em("(" + (mx - 1) + ", " + my + ")")]),
      "נקודת אמצע = ממוצע הקואורדינטות.", "x אמצע = (x₁+x₂)/2.");
  }
  const m = pick([-3, -2, -1, 1, 2, 3]), dx = ri(1, 5), x2 = x1 + dx, y2 = y1 + m * dx;
  return N("מהו שיפוע הישר העובר ב־" + em("(" + x1 + ", " + y1 + ")") + " ו־" + em("(" + x2 + ", " + y2 + ")") + "?", m, "m = (" + (y2 - y1) + ")/" + dx + " = " + m + ".", "שיפוע = הפרש y חלקי הפרש x.");
});

def("vectors", "וקטורים", function () {
  if (chance(0.6)) {
    const a = ri(-5, 5), b = ri(-5, 5), c = ri(-5, 5), d = ri(-5, 5);
    const dot = a * c + b * d;
    return N("נתונים " + em("u = (" + a + ", " + b + ")") + " ו־" + em("v = (" + c + ", " + d + ")") + ". מהו המכפלה הסקלרית u·v?", dot,
      "u·v = " + a + "×" + c + " + " + b + "×" + d + " = " + (a * c) + " + " + (b * d) + " = " + dot + ".",
      "סכמו מכפלות הרכיבים בהתאמה.");
  }
  const t = pythTriple(), sign = pick([1, -1]), ux = t[0] * sign, uy = t[1];
  return N("מהו האורך (הנורמה) של " + em("(" + ux + ", " + uy + ")") + "?", t[2], "|u| = √(" + (ux * ux) + " + " + (uy * uy) + ") = " + t[2] + ".", "נורמה = שורש סכום ריבועי הרכיבים.");
});

def("complex", "מספרים מרוכבים", function () {
  const a = nz(-6, 6), b = nz(-6, 6), c = nz(-6, 6), d = nz(-6, 6);
  const t = ri(1, 4);
  if (t === 1) {
    const re = a + c, im = b + d, correct = comStr(re, im);
    return Cset("חשבו: " + em("(" + comStr(a, b) + ") + (" + comStr(c, d) + ")"), correct, uniqueList([correct, comStr(re + 1, im), comStr(re, im + 1), comStr(re - 1, im - 1)]), "מחברים חלקים ממשיים בנפרד ומדומים בנפרד.", "חיבור רכיב־רכיב.");
  }
  if (t === 2) {
    const re = a * c - b * d, im = a * d + b * c, correct = comStr(re, im);
    return Cset("חשבו: " + em("(" + comStr(a, b) + ")·(" + comStr(c, d) + ")"), correct, uniqueList([correct, comStr(a * c + b * d, a * d + b * c), comStr(re, im + 1), comStr(re + 1, im)]), "מפתחים ומשתמשים ב־i² = −1.", "כפל איבר באיבר; i² = −1.");
  }
  if (t === 3) {
    return N("מהו המודולוס של " + em(comStr(a, b)) + "?", dec(Math.sqrt(a * a + b * b), 3), "|z| = √(" + (a * a) + " + " + (b * b) + ") = " + dec(Math.sqrt(a * a + b * b), 3) + ".", "מודולוס = מרחק מראשית הצירים.");
  }
  const correct = comStr(a, -b);
  return Cset("מהו הצמוד המרוכב של " + em(comStr(a, b)) + "?", correct, uniqueList([correct, comStr(-a, b), comStr(-a, -b), comStr(b, a)]), "צמוד: מחליפים את סימן החלק המדומה.", "הצמוד של a+bi הוא a−bi.");
});

/* ============================================================
   חדו״א
   ============================================================ */

def("derivative-basic", "נגזרת בסיסית", function () {
  const a = ri(2, 9), n = ri(2, 5);
  if (chance(0.5)) {
    const correct = (a * n) + "x^" + (n - 1);
    return Cset("מהי הנגזרת של " + em("f(x) = " + a + "x^" + n) + "?", correct,
      uniqueList([correct, (a * n) + "x^" + n, a + "x^" + (n - 1), (a + n) + "x^" + (n - 1)]),
      "כלל החזקה: " + em("(" + a + "x^" + n + ")' = " + correct) + ".",
      "מכפילים במעריך ומורידים 1.");
  }
  const x0 = nz(-3, 3), deriv = a * n * Math.pow(x0, n - 1);
  return N("נתונה " + em("f(x) = " + a + "x^" + n) + ". מהו " + em("f'(" + x0 + ")") + "?", deriv,
    em("f'(x) = " + (a * n) + "x^" + (n - 1)) + ", ובהצבת " + em("x = " + x0) + " מקבלים " + deriv + ".",
    "גזרו ואז הציבו.");
});

def("derivative-rules", "כללי גזירה", function () {
  const t = ri(1, 3);
  if (t === 1) {
    const p = nz(-5, 5), q = nz(-5, 5);
    const correct = quad(3, 2 * q, p);
    return Cset("מהי הנגזרת של " + em("f(x) = (x^2 " + (p > 0 ? "+ " + p : "− " + Math.abs(p)) + ")·(x " + (q > 0 ? "+ " + q : "− " + Math.abs(q)) + ")") + "?", correct,
      uniqueList([correct, quad(2, 2 * q, p), quad(3, 2, p), quad(3, 2 * q, p + 1)]),
      "כלל המכפלה: (uv)' = u'v + uv', עם u = x²+" + p + ", v = x+" + q + ".",
      "גזרו כל גורם בנפרד.");
  }
  if (t === 2) {
    const a = ri(2, 5), b = nz(-9, 9), n = ri(2, 4);
    const inner = "(" + a + "x " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + ")";
    const correct = (n * a) + inner + "^" + (n - 1);
    return Cset("מהי הנגזרת של " + em("f(x) = " + inner + "^" + n) + "?", correct,
      uniqueList([correct, a + inner + "^" + (n - 1), (n * a) + inner + "^" + n, n + inner + "^" + (n - 1)]),
      "כלל השרשרת: " + em("f' = n·" + inner + "ⁿ⁻¹ · (" + inner + ")' = " + correct) + ".",
      "גזרו פנימית וחיצונית.");
  }
  const k = ri(2, 9), correct = k + "cos(" + k + "x)";
  return Cset("מהי הנגזרת של " + em("f(x) = sin(" + k + "x)") + "?", correct,
    uniqueList([correct, k + "sin(" + k + "x)", "cos(" + k + "x)", "−" + k + "cos(" + k + "x)"]),
    "כלל השרשרת: (sin u)' = cos u · u' → " + correct + ".",
    "הנגזרת של sin u היא cos u כפול u'.");
});

def("analysis-critical", "חקירת פונקציה", function () {
  const b = nz(-6, 6), c = nz(-10, 10), B = -2 * b;
  return N("נתונה " + em("f(x) = x^2 " + (B > 0 ? "+ " + B : "− " + Math.abs(B)) + "x " + (c > 0 ? "+ " + c : "− " + Math.abs(c))) + ". מהו ה־x של נקודת הקיצון?", b,
    "f'(x) = 2x " + (B > 0 ? "+ " + B : "− " + Math.abs(B)) + " = 0, ולכן x = " + b + ".",
    "גזרו והשוו ל־0.");
});

def("optimization", "אופטימיזציה", function () {
  if (chance(0.5)) {
    const S = ri(5, 20) * 2;
    return N("סכום שני מספרים חיוביים הוא " + S + ". מהי המכפלה המקסימלית האפשרית?", (S / 2) * (S / 2),
      "המכפלה מקסימלית כשהמספרים שווים: " + (S / 2) + " ו־" + (S / 2) + ", ומכפלתם " + ((S / 2) * (S / 2)) + ".",
      "המכפלה מקסימלית כשהמספרים שווים.");
  }
  const P = ri(8, 40) * 4;
  return N("היקף מלבן " + P + " מטר. מה השטח המקסימלי (במ״ר)?", (P / 4) * (P / 4),
    "השטח מקסימלי בריבוע: צלע " + (P / 4) + ", שטח " + ((P / 4) * (P / 4)) + ".",
    "ריבוע נותן שטח מקסימלי בהיקף נתון.");
});

def("integral-basic", "אינטגרל", function () {
  const n = ri(1, 3), k = ri(1, 4), a = k * (n + 1);
  const correct = k + "x^" + (n + 1) + " + C";
  return Cset("חשבו את האינטגרל: " + em("∫ " + a + "x^" + n + " dx"), correct,
    uniqueList([correct, a + "x^" + (n + 1) + " + C", k + "x^" + n + " + C", k + "x^" + (n + 1)]),
    em("∫xⁿ dx = xⁿ⁺¹/(n+1)") + ", לכן התוצאה " + em(correct) + ".",
    "העלו מעריך ב־1 וחלקו במעריך החדש.");
});

def("definite-integral", "אינטגרל מסוים", function () {
  const a = ri(1, 3) * 2, b = ri(2, 6);
  const ans = a * b * b / 2;
  return N("חשבו את האינטגרל המסוים " + em("∫[0→" + b + "] " + a + "x dx") + ".", ans,
    "הפונקציה הקדומה " + (a / 2) + "x². הצבה: " + (a / 2) + "×" + b + "² = " + ans + ".",
    "הקדומה של ax היא ax²/2.");
});

def("limits", "גבולות", function () {
  const a = ri(2, 9);
  if (chance(0.5)) return N("חשבו את הגבול: " + em("lim(x→" + a + ") (x^2 − " + (a * a) + ")/(x − " + a + ")"), 2 * a,
    "מפרקים ומצמצמים: (x−" + a + ")(x+" + a + ")/(x−" + a + ") = x + " + a + ". הצבה: " + (2 * a) + ".",
    "פרקו לגורמים וצמצמו.");
  const b = nz(-6, 6), c = nz(-8, 8), val = a * a + b * a + c;
  return N("חשבו את הגבול: " + em("lim(x→" + a + ") (x^2 " + (b > 0 ? "+ " + b : "− " + Math.abs(b)) + "x " + (c > 0 ? "+ " + c : "− " + Math.abs(c)) + ")"), val,
    "פולינום רציף — מציבים ישירות x = " + a + " ומקבלים " + val + ".",
    "פונקציה רציפה: הציבו ישירות.");
});
