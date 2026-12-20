"use strict";

/* ============================================================
   מנוע השאלות — כלים משותפים
   ============================================================ */

const GEN = {};

function def(name, label, fn) {
  GEN[name] = { label: label, make: fn };
}

/* ---------- אקראיות ---------- */
function ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function pick(arr) { return arr[ri(0, arr.length - 1)]; }
function nz(a, b) { let v = 0; while (v === 0) v = ri(a, b); return v; }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function chance(p) { return Math.random() < p; }

/* ---------- מספרים ---------- */
function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { const t = b; b = a % b; a = t; }
  return a || 1;
}
function lcm(a, b) { return Math.abs(a * b) / gcd(a, b); }
function isInt(n) { return Number.isInteger(n); }
function primeFactors(n) {
  const out = [];
  let x = n;
  for (let p = 2; p * p <= x; p++) {
    while (x % p === 0) { out.push(p); x /= p; }
  }
  if (x > 1) out.push(x);
  return out;
}
function divisors(n) {
  const out = [];
  for (let i = 1; i <= Math.sqrt(n); i++) {
    if (n % i === 0) { out.push(i); if (i !== n / i) out.push(n / i); }
  }
  return out.sort(function (a, b) { return a - b; });
}
function isPrimeNum(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}
function simplifyFrac(n, d) {
  if (d === 0) return [n, d];
  const s = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return [(s * n) / g, (s * d) / g];
}
function fracAns(n, d) {
  const s = simplifyFrac(n, d);
  return s[1] === 1 ? String(s[0]) : s[0] + "/" + s[1];
}
function decimalOf(n, d) { return n / d; }

/* ---------- תצוגה ---------- */
function disp(x) {
  const s = typeof x === "number" ? (Number.isInteger(x) ? String(x) : String(Number(x.toFixed(6)))) : String(x);
  return s.replace(/-/g, "−");
}
function group(n) {
  const neg = n < 0;
  const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (neg ? "−" : "") + s;
}
function f(n, d) {
  if (d === 1) return String(n);
  if (d < 0) { n = -n; d = -d; }
  return '<span class="frac" dir="ltr"><span class="num">' + disp(n) + '</span><span class="den">' + disp(d) + "</span></span>";
}
function fparen(n, d) {
  if (n < 0) return "(" + f(n, d) + ")";
  return f(n, d);
}
function m(n) {
  return '<span class="mono">' + disp(n) + "</span>";
}
function sq(n) { return n + "²"; }
function sqx(n) { return n + "x²"; }
function cube(n) { return n + "³"; }
function sqrt(n) { return "√" + n; }
function times() { return " × "; }
function deg(n) { return n + "°"; }
function shekel(n) { return "₪" + n; }
function pctStr(n) { return n + "%"; }

function moneyFmt(n, withSign) {
  const s = (Math.round(n * 100) / 100).toFixed(2);
  return (withSign === false ? "" : "₪") + s;
}

function calcFmt(n) {
  if (!isFinite(n)) return String(n);
  const r = Math.round(n * 1000) / 1000;
  return disp(r);
}

/* מספר עשרוני נקי, ללא אפסים מיותרים */
function dec(n, places) {
  const p = typeof places === "number" ? places : 6;
  return String(Number(Number(n).toFixed(p)));
}

function decDisp(n, places) {
  return disp(dec(n, places));
}

function randSign() { return chance(0.5) ? 1 : -1; }

function expr(str) { return '<span class="expr" dir="ltr">' + str + "</span>"; }

/* ---------- כתיב מתמטי מעוצב: ^ → חזקה עילית ---------- */
function fmtMathText(text) {
  const s = String(text == null ? "" : text);
  let out = "", i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch !== "^") { out += ch; i++; continue; }
    let j = i + 1;
    if (j >= s.length) { out += ch; i++; continue; }
    if (s[j] === "(" || s[j] === "{") {
      const open = s[j], close = open === "(" ? ")" : "}";
      let depth = 0, k = j;
      for (; k < s.length; k++) {
        if (s[k] === open) depth++;
        else if (s[k] === close) { depth--; if (depth === 0) break; }
      }
      if (k < s.length) {
        out += "<sup>" + fmtMathText(s.slice(j + 1, k)) + "</sup>";
        i = k + 1;
        continue;
      }
    }
    const m = /^(?:[−-]?\d+|[−-]?[A-Za-z?])/.exec(s.slice(j));
    if (m) {
      out += "<sup>" + m[0] + "</sup>";
      i = j + m[0].length;
      continue;
    }
    out += ch; i++;
  }
  return out;
}

/* ממיר סימני ^ לחזקות עיליות רק בטקסט, בלי לגעת בתגיות HTML */
function fmtMathHTML(html) {
  const parts = String(html == null ? "" : html).split(/(<[^>]*>)/);
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 0) parts[i] = fmtMathText(parts[i]);
  }
  return parts.join("");
}

/* עטיפת אפשרות במתמטיקה ב-LTR, בלי לעטוף טקסט עברי */
function choiceMathHTML(s) {
  s = String(s);
  if (/dir=["']ltr["']/.test(s)) return fmtMathHTML(s);
  if (/[\u0590-\u05FF]/.test(s)) return s;
  return '<span class="expr" dir="ltr">' + fmtMathText(s) + "</span>";
}

/* ---------- בוני שאלות ---------- */
function N(q, a, explain, hint) {
  return { q: q, a: String(a), explain: explain || "", hint: hint || "" };
}

function C(q, correct, wrongs, explain, hint) {
  const right = choiceMathHTML(correct);
  const choices = mc(right, (wrongs || []).map(choiceMathHTML));
  return { q: q, a: right, choices: choices, explain: explain || "", hint: hint || "" };
}

/* בחירה מתוך רשימת אפשרויות מדויקת (ללא מילוי אוטומטי) */
function Cset(q, correct, options, explain, hint) {
  const right = choiceMathHTML(correct);
  const choices = shuffle((options || []).map(choiceMathHTML));
  return { q: q, a: right, choices: choices, explain: explain || "", hint: hint || "" };
}

function mc(correct, wrongs, n) {
  n = n || 4;
  correct = String(correct);
  const out = [correct];
  for (let i = 0; i < wrongs.length; i++) {
    const w = String(wrongs[i]);
    if (w !== correct && out.indexOf(w) === -1) out.push(w);
    if (out.length >= n) break;
  }
  if (out.length < n) {
    const num = Number(correct);
    if (isFinite(num) && correct.trim() !== "") {
      let k = 1;
      while (out.length < n && k < 40) {
        const cand = String(Number((num + k).toFixed(6)));
        if (out.indexOf(cand) === -1) out.push(cand);
        k++;
      }
    }
    const fillers = ["אף אחת מהאפשרויות", "אי אפשר לדעת", "כל התשובות נכונות", "תשובה אחרת"];
    for (let i = 0; i < fillers.length && out.length < n; i++) {
      if (out.indexOf(fillers[i]) === -1) out.push(fillers[i]);
    }
  }
  return shuffle(out.slice(0, n));
}

function twoUnique(min, max) {
  const a = ri(min, max);
  let b = ri(min, max);
  while (b === a) b = ri(min, max);
  return [a, b];
}

function signWord(n) { return n < 0 ? "שלילי" : "חיובי"; }

function equationStr(a, b, c, x) {
  x = x || "x";
  let s = a === 1 ? x : a === -1 ? "−" + x : a + x;
  if (b > 0) s += " + " + b;
  if (b < 0) s += " − " + Math.abs(b);
  s += " = " + c;
  return expr(s);
}

function linExpr(a, b, v) {
  v = v || "x";
  let s = "";
  if (a === 0) s = "";
  else if (a === 1) s = v;
  else if (a === -1) s = "−" + v;
  else s = (a < 0 ? "−" + Math.abs(a) : a) + v;
  if (b !== 0) {
    if (s === "") s = b < 0 ? "−" + Math.abs(b) : String(b);
    else s += b > 0 ? " + " + b : " − " + Math.abs(b);
  }
  return s || "0";
}

/* פקטור של ביטוי ריבועי: (x+p)(x+q) עם סימנים */
function factorPair(p, q) {
  function one(k) {
    if (k === 0) return "x";
    return "(" + (k > 0 ? "x + " + k : "x − " + Math.abs(k)) + ")";
  }
  return one(p) + one(q);
}
function factorPairPlain(p, q) {
  function one(k) {
    if (k === 0) return "x";
    return "(x " + (k > 0 ? "+ " + k : "− " + Math.abs(k)) + ")";
  }
  return one(p) + one(q);
}
