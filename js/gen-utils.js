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

/* ============================================================
   תצוגה מתמטית עשירה — שברים, שורשים, חזקות ומדדים
   פועלת בשלב התצוגה בלבד, על טקסט שבתוך תגיות HTML.
   ============================================================ */

const MATH_SUP_MAP = {
  "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9",
  "⁺": "+", "⁻": "−", "⁼": "=", "⁽": "(", "⁾": ")",
  "ⁿ": "n", "ⁱ": "i", "ᵐ": "m", "ˣ": "x", "ʸ": "y", "ᵏ": "k", "ˡ": "l", "ʰ": "h", "ʲ": "j",
  "ᵃ": "a", "ᵇ": "b", "ᶜ": "c", "ᵈ": "d", "ᵉ": "e", "ᶠ": "f", "ᵍ": "g", "ᵒ": "o", "ᵖ": "p",
  "ʳ": "r", "ˢ": "s", "ᵗ": "t", "ᵘ": "u", "ᵛ": "v", "ʷ": "w", "ᶻ": "z",
  "ᴬ": "A", "ᴮ": "B", "ᴰ": "D", "ᴱ": "E", "ᴳ": "G", "ᴴ": "H", "ᴵ": "I", "ᴶ": "J", "ᴷ": "K",
  "ᴸ": "L", "ᴹ": "M", "ᴺ": "N", "ᴼ": "O", "ᴾ": "P", "ᴿ": "R", "ᵀ": "T", "ᵁ": "U", "ⱽ": "V", "ᵂ": "W",
  "ᵝ": "β", "ᶿ": "θ", "ᵞ": "γ", "ᵟ": "δ", "ᵠ": "φ", "ᵡ": "χ"
};
const MATH_SUB_MAP = {
  "₀": "0", "₁": "1", "₂": "2", "₃": "3", "₄": "4", "₅": "5", "₆": "6", "₇": "7", "₈": "8", "₉": "9",
  "₊": "+", "₋": "−", "₌": "=", "₍": "(", "₎": ")",
  "ₐ": "a", "ₑ": "e", "ₒ": "o", "ₓ": "x", "ₕ": "h", "ₖ": "k", "ₗ": "l", "ₘ": "m", "ₙ": "n",
  "ₚ": "p", "ₛ": "s", "ₜ": "t", "ᵢ": "i", "ᵣ": "r", "ᵤ": "u", "ᵥ": "v", "ⱼ": "j",
  "ᵦ": "β", "ᵧ": "γ", "ᵨ": "ρ", "ᵩ": "φ", "ᵪ": "χ"
};
const MATH_FUNCS = ["arcsin", "arccos", "arctan", "sin", "cos", "tan", "cot", "sec", "csc", "log", "ln", "lim", "max", "min", "exp", "sqrt"];
const MATH_GREEK = "αβγδεζηθικλμνξοπρστυφχψωΓΔΘΛΞΠΣΦΨΩϕϑ∞";

function mathIsSupChar(ch) { return !!MATH_SUP_MAP[ch]; }
function mathIsSubChar(ch) { return !!MATH_SUB_MAP[ch]; }
function mathMapRun(run, map) {
  let out = "";
  for (let i = 0; i < run.length; i++) out += map[run[i]] || run[i];
  return out;
}
function mathIsGreek(ch) { return ch && MATH_GREEK.indexOf(ch) !== -1; }
function mathIsLetter(ch) { return !!ch && (/[A-Za-z]/.test(ch) || mathIsGreek(ch)); }
function mathIsEntityAt(s, i) {
  return /^&(?:#\d+|#x[0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]+);/.exec(s.slice(i));
}

function mathBalancedEnd(s, i, open, close) {
  if (s[i] !== open) return -1;
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === open) depth++;
    else if (s[j] === close) {
      depth--;
      if (depth === 0) return j + 1;
    }
  }
  return -1;
}

function mathFunctionAt(s, i) {
  for (let k = 0; k < MATH_FUNCS.length; k++) {
    const fn = MATH_FUNCS[k];
    if (s.substr(i, fn.length) !== fn) continue;
    const before = s[i - 1], after = s[i + fn.length];
    if (before && /[A-Za-z]/.test(before)) continue;
    if (after && /[A-Za-z]/.test(after)) continue;
    return fn;
  }
  return null;
}

function mathStartsAtom(s, i) {
  const c = s[i];
  if (!c) return false;
  if (c === "(" || c === "√" || c === "∛" || c === "∜") return true;
  if (c === "?") return true;
  if (/[0-9]/.test(c)) return true;
  if (mathIsGreek(c)) return true;
  if (/[A-Za-z]/.test(c)) {
    if (i > 0 && /[A-Za-z]/.test(s[i - 1])) return false;
    if (mathFunctionAt(s, i)) return true;
    if (/[A-Za-z]/.test(s[i + 1] || "")) return false;
    return true;
  }
  return false;
}

/* קורא מעריך של ^ או _{...} ומחזיר את סוף הביטוי */
function mathExponentEnd(s, i) {
  if (s[i] === "{") return mathBalancedEnd(s, i, "{", "}");
  if (s[i] === "(") return mathBalancedEnd(s, i, "(", ")");
  let j = i;
  if (s[j] === "−" || s[j] === "-") j++;
  const m = /^(?:\d+|[A-Za-z?])/.exec(s.slice(j));
  if (m) return j + m[0].length;
  while (mathIsSupChar(s[j])) j++;
  return j > i ? j : -1;
}

function mathSubscriptEnd(s, i) {
  if (s[i] === "{") return mathBalancedEnd(s, i, "{", "}");
  const m = /^[A-Za-z0-9]+/.exec(s.slice(i));
  if (m) return i + m[0].length;
  if (mathIsGreek(s[i])) return i + 1;
  return -1;
}

function mathIsSubscriptContext(s, i) {
  if (i <= 0) return false;
  const prev = s[i - 1];
  if (prev === ")" || mathIsGreek(prev) || mathIsSupChar(prev) || mathIsSubChar(prev)) return true;
  if (!/[A-Za-z]/.test(prev)) return false;
  let start = i - 1;
  while (start > 0 && /[A-Za-z]/.test(s[start - 1])) start--;
  const word = s.slice(start, i);
  if (word.length === 1) return true;
  return MATH_FUNCS.indexOf(word) !== -1;
}

/* סוף אטום בודד: מספר, משתנה, פונקציה, סוגריים או שורש */
function mathAtomEnd(s, i) {
  if (!s[i]) return -1;
  let end = -1;
  if (s[i] === "(") {
    end = mathBalancedEnd(s, i, "(", ")");
  } else if (s[i] === "√" || s[i] === "∛" || s[i] === "∜") {
    let j = i + 1;
    if (s[j] === "(") {
      const g = mathBalancedEnd(s, j, "(", ")");
      if (g > 0) end = g;
    } else {
      const inner = mathAtomEnd(s, j);
      if (inner > j) end = inner;
    }
  } else if (s[i] === "?") {
    end = i + 1;
  } else if (/[0-9]/.test(s[i])) {
    const m = /^\d+(?:,\d+)*(?:\.\d+)?/.exec(s.slice(i));
    if (m) end = i + m[0].length;
  } else if ((s[i] === "Δ" || s[i] === "δ") && /[A-Za-z]/.test(s[i + 1] || "")) {
    end = i + 2;
  } else if (mathIsGreek(s[i])) {
    end = i + 1;
  } else {
    const fn = mathFunctionAt(s, i);
    if (fn) end = i + fn.length;
    else if (/[A-Za-z]/.test(s[i]) && !/[A-Za-z]/.test(s[i + 1] || "")) end = i + 1;
  }
  if (end <= i) return -1;
  /* סיומות: חזקות, מדדים, עצרת, גרש, סימני יוניקוד עיליים/תחתיים */
  for (;;) {
    const c = s[end];
    if (!c) break;
    if (mathIsSupChar(c) || mathIsSubChar(c)) {
      while (mathIsSupChar(s[end]) || mathIsSubChar(s[end])) end++;
      continue;
    }
    if (c === "'" || c === "′" || c === "!") { end++; continue; }
    if (c === "_") {
      const e = mathSubscriptEnd(s, end + 1);
      if (e > end + 1) { end = e; continue; }
    }
    if (c === "^") {
      const e = mathExponentEnd(s, end + 1);
      if (e > end + 1) { end = e; continue; }
    }
    break;
  }
  return end;
}

/* רצף גורמים כגון 100·101, n(a+b) או sin x — לצורך זיהוי שבר */
function mathFactorsForward(s, i) {
  if (!mathStartsAtom(s, i)) return null;
  let pos = mathAtomEnd(s, i);
  if (pos <= i) return null;
  let lastWasFunc = !!mathFunctionAt(s, i);
  for (;;) {
    const at = pos;
    let k = pos;
    while (s[k] === " ") k++;
    const spaced = k > at;
    if (s[k] === "·" || s[k] === "×" || s[k] === "*" || s[k] === "⋅") {
      let m = k + 1;
      while (s[m] === " ") m++;
      if (!mathStartsAtom(s, m)) break;
      const next = mathAtomEnd(s, m);
      if (next <= m) break;
      lastWasFunc = !!mathFunctionAt(s, m);
      pos = next;
      continue;
    }
    if (spaced && lastWasFunc && mathStartsAtom(s, k)) {
      const next = mathAtomEnd(s, k);
      if (next > k) { lastWasFunc = !!mathFunctionAt(s, k); pos = next; continue; }
    }
    if (!spaced && mathStartsAtom(s, at)) {
      const next = mathAtomEnd(s, at);
      if (next > at) { lastWasFunc = !!mathFunctionAt(s, at); pos = next; continue; }
    }
    break;
  }
  return { start: i, end: pos, raw: s.slice(i, pos) };
}

function mathStripOuterParens(raw) {
  let s = raw;
  while (s.length > 1 && s[0] === "(" && mathBalancedEnd(s, 0, "(", ")") === s.length) {
    s = s.slice(1, -1);
  }
  return s;
}

/* ממיר a/b לשבר מוערם, כולל מונה/מכנה מורכבים */
function mathFractionAt(s, i) {
  if (i > 0) {
    const prev = s[i - 1];
    if (/[A-Za-z0-9]/.test(prev) || prev === ")" || prev === "_" || mathIsSupChar(prev) || mathIsSubChar(prev)) return null;
  }
  let start = i, sign = "";
  if (s[i] === "−" || s[i] === "-") {
    if (!mathStartsAtom(s, i + 1)) return null;
    sign = "−";
    start = i + 1;
  }
  if (!mathStartsAtom(s, start)) return null;
  const left = mathFactorsForward(s, start);
  if (!left) return null;
  let slash = left.end;
  while (s[slash] === " ") slash++;
  if (s[slash] !== "/") return null;
  if (s[slash + 1] === "/" || s[slash - 1] === ":" || s[slash + 1] === "/") return null;
  let dstart = slash + 1;
  while (s[dstart] === " ") dstart++;
  if (!mathStartsAtom(s, dstart)) return null;
  const right = mathFactorsForward(s, dstart);
  if (!right) return null;
  let leftRaw = left.raw, rightRaw = right.raw;
  if (!leftRaw || !rightRaw) return null;
  if (leftRaw.length > 140 || rightRaw.length > 140) return null;
  if (/[\u0590-\u05FF]/.test(leftRaw + rightRaw)) return null;
  let outerSign = sign;
  if (/^[−-]/.test(leftRaw)) {
    outerSign = "−";
    leftRaw = leftRaw.slice(1);
  }
  const numHTML = renderMathText(mathStripOuterParens(leftRaw));
  const denHTML = renderMathText(mathStripOuterParens(rightRaw));
  let html = '<span class="frac math-frac" dir="ltr"><span class="num">' + numHTML
    + '</span><span class="den">' + denHTML + "</span></span>";
  if (outerSign) html = outerSign + html;
  return { html: html, end: right.end };
}

/* ממיר טקסט (ללא תגיות) לתוכן מתמטי עשיר */
function renderMathText(text) {
  const s = String(text == null ? "" : text);
  let out = "", i = 0;
  while (i < s.length) {
    const ch = s[i];
    const ent = ch === "&" ? mathIsEntityAt(s, i) : null;
    if (ent) { out += ent[0]; i += ent[0].length; continue; }

    /* שבר a/b — נבדק לפני שורש כי √3/2 הוא (√3)/2 */
    if (ch === "√" || ch === "∛" || ch === "∜" || ch === "(" || ch === "?" || /[0-9]/.test(ch) || mathIsLetter(ch) || ch === "−" || ch === "-") {
      const frac = mathFractionAt(s, i);
      if (frac) { out += frac.html; i = frac.end; continue; }
    }

    if (mathIsSupChar(ch)) {
      let j = i;
      while (j < s.length && mathIsSupChar(s[j])) j++;
      out += "<sup>" + mathMapRun(s.slice(i, j), MATH_SUP_MAP) + "</sup>";
      i = j;
      continue;
    }
    if (mathIsSubChar(ch)) {
      let j = i;
      while (j < s.length && mathIsSubChar(s[j])) j++;
      out += "<sub>" + mathMapRun(s.slice(i, j), MATH_SUB_MAP) + "</sub>";
      i = j;
      continue;
    }

    if (ch === "√" || ch === "∛" || ch === "∜") {
      let j = i + 1;
      let inner = null;
      if (s[j] === "(") {
        const g = mathBalancedEnd(s, j, "(", ")");
        if (g > 0) { inner = s.slice(j + 1, g - 1); j = g; }
      } else {
        const e = mathAtomEnd(s, j);
        if (e > j) { inner = s.slice(j, e); j = e; }
      }
      if (inner != null) {
        out += '<span class="math-sqrt" dir="ltr"><span class="math-sqrt-sign">' + ch
          + '</span><span class="math-sqrt-body">' + renderMathText(inner) + "</span></span>";
        i = j;
        continue;
      }
    }

    if (ch === "^") {
      const e = mathExponentEnd(s, i + 1);
      if (e > i + 1) {
        let exp = s.slice(i + 1, e);
        if ((exp[0] === "{" && exp[exp.length - 1] === "}") || (exp[0] === "(" && exp[exp.length - 1] === ")")) {
          exp = exp.slice(1, -1);
        }
        out += "<sup>" + renderMathText(exp) + "</sup>";
        i = e;
        continue;
      }
    }

    if (ch === "_" && mathIsSubscriptContext(s, i)) {
      const e = mathSubscriptEnd(s, i + 1);
      if (e > i + 1) {
        let sub = s.slice(i + 1, e);
        if (sub[0] === "{" && sub[sub.length - 1] === "}") sub = sub.slice(1, -1);
        out += "<sub>" + renderMathText(sub) + "</sub>";
        i = e;
        continue;
      }
    }

    out += ch;
    i++;
  }
  return out;
}

/* ממיר טקסט/HTML לתצוגה מתמטית עשירה, בלי לגעת בתגיות HTML */
function fmtMathHTML(html) {
  const parts = String(html == null ? "" : html).split(/(<[^>]*>)/);
  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 0) parts[i] = renderMathText(parts[i]);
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
