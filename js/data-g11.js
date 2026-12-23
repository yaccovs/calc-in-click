"use strict";

/* ============================================================
   חשבון בקליק — תוכן כיתה י״א
   ============================================================ */

CURRICULUM.push({
  grade: 11,
  topics: [

    {
      id: "g11-derivatives",
      title: "נגזרות וחקירת פונקציה",
      icon: "🧭",
      tagline: "מוצאים עליות וירידות",
      desc: "נגזור פולינומים ומכפלות, נמצא נקודות קיצון, נקבע תחומי עלייה וירידה ונשרטט גרף.",
      tags: ["נגזרת", "קיצון", "עלייה", "ירידה", "חקירה"],
      minutes: 20,
      level: "מתקדם",
      gens: ["derivative-rules", "derivative-basic", "analysis-critical"],
      sections: [
        _s("נגזרת וסימנה",
          "<p>סימן הנגזרת קובע את התנהגות הפונקציה: <span class='expr' dir='ltr'>f'(x) &gt; 0</span> — עולה; <span class='expr' dir='ltr'>f'(x) &lt; 0</span> — יורדת; <span class='expr' dir='ltr'>f'(x) = 0</span> — נקודת קיצון אפשרית. סביב נקודה שבה הנגזרת משנה סימן מתקבל מינימום או מקסימום.</p>",
          "<span class='expr' dir='ltr'>f(x)=x²−4x</span>: f'(x)=2x−4, מתאפס ב־x=2 (מינימום)."),
        _s("כללי גזירה",
          "<p>בנוסף לכלל החזקה, יש <b>כלל המכפלה</b>: <span class='expr' dir='ltr'>(uv)' = u'v + uv'</span>, ו־<b>כלל השרשרת</b>: <span class='expr' dir='ltr'>(f(g(x)))' = f'(g)·g'</span>.</p>",
          "<span class='expr' dir='ltr'>(x²·eˣ)' = 2x·eˣ + x²·eˣ</span>")
      ],
      examples: [
        _ex("מצאו את נקודת הקיצון של <span class='expr' dir='ltr'>f(x)=x²−6x+5</span>.",
          "x = 3",
          ["f'(x) = 2x − 6.", "משווים ל־0: 2x = 6.", "x = 3 (מינימום)."]),
        _ex("גזרו <span class='expr' dir='ltr'>f(x) = (x²+1)(x+3)</span>.",
          "3x² + 6x + 1",
          ["כלל המכפלה: 2x(x+3) + (x²+1).", "= 2x²+6x+x²+1.", "= 3x²+6x+1."])
      ],
      formulas: [
        _f("כלל החזקה", "(xⁿ)' = n xⁿ⁻¹"),
        _f("כלל המכפלה", "(uv)' = u'v + uv'"),
        _f("כלל השרשרת", "(f(g))' = f'(g)·g'")
      ],
      tips: [
        "קיצון לא חייב להיות כשהנגזרת 0 — בדקו תמיד שינוי סימן.",
        "עלייה וירידה נקבעות אך ורק מסימן הנגזרת.",
        "חקירה מסודרת: תחום הגדרה → נגזרת → קיצון → גרף."
      ]
    },

    {
      id: "g11-optimization",
      title: "בעיות אופטימיזציה",
      icon: "🎯",
      tagline: "מקסימום ומינימום בחיים",
      desc: "נפתור בעיות מקסימום ומינימום: שטח מקסימלי בהיקף נתון, מכפלה מקסימלית, עלות מינימלית.",
      tags: ["אופטימיזציה", "מקסימום", "מינימום", "בעיות מילוליות"],
      minutes: 19,
      level: "מתקדם",
      gens: ["optimization", "analysis-critical"],
      sections: [
        _s("איך פותרים בעיית קיצון?",
          "<p>שלבים: <b>1)</b> מגדירים נעלם אחד; <b>2)</b> כותבים פונקציה למה שרוצים למקסם/למזער; <b>3)</b> גוזרים ומשווים ל־0; <b>4)</b> מאמתים שזה קיצון מתאים.</p>",
          "לסכום S קבוע, המכפלה המקסימלית היא כשהמספרים שווים: S/2 · S/2."),
        _s("דוגמת המלבן",
          "<p>בהיקף P קבוע, השטח <span class='expr' dir='ltr'>S = x·(P/2 − x)</span> מקסימלי כשהמלבן הוא <b>ריבוע</b> שצלעו <span class='expr' dir='ltr'>P/4</span>.</p>",
          "היקף 40: ריבוע צלע 10, שטח 100 — המקסימום.")
      ],
      examples: [
        _ex("סכום שני מספרים חיוביים הוא 20. מה המכפלה המקסימלית?",
          "100",
          ["מקסימום כשהם שווים.", "20 ÷ 2 = 10.", "10 × 10 = 100."]),
        _ex("היקף מלבן 24 מ׳. מה שטחו המקסימלי?",
          "36 מ״ר",
          ["ריבוע צלע 24 ÷ 4 = 6.", "6 × 6 = 36."])
      ],
      formulas: [
        _f("תנאי קיצון", "f'(x) = 0"),
        _f("מלבן P קבוע", "S_max = (P/4)²")
      ],
      tips: [
        "בדקו גם את קצוות הבעיה — הקיצון לא תמיד בפנים.",
        "מינימום = הנגזרת מתחלפת משלילית לחיובית (ולהיפך במקסימום).",
        "רשמו את הפונקציה לפני שגוזרים — סדר חוסך טעויות."
      ]
    },

    {
      id: "g11-integrals",
      title: "אינטגרלים ושטחים",
      icon: "∫",
      tagline: "מחברים אינסוף מלבנים",
      desc: "נלמד אינטגרל בלתי־מסוים, את הפונקציה הקדומה, ואת האינטגרל המסוים כחישוב שטח.",
      tags: ["אינטגרל", "קדומה", "שטח", "מסוים"],
      minutes: 20,
      level: "מתקדם",
      gens: ["integral-basic", "definite-integral", "limits"],
      sections: [
        _s("אינטגרל — הפעולה ההפוכה של נגזרת",
          "<p>פונקציה קדומה <span class='expr' dir='ltr'>F</span> מקיימת <span class='expr' dir='ltr'>F'(x) = f(x)</span>. האינטגרל הבלתי־מסוים של חזקה: <span class='expr' dir='ltr'>∫xⁿ dx = xⁿ⁺¹/(n+1) + C</span>.</p>",
          "<span class='expr' dir='ltr'>∫3x² dx = x³ + C</span>"),
        _s("אינטגרל מסוים = שטח",
          "<p>האינטגרל המסוים <span class='expr' dir='ltr'>∫[a→b] f(x) dx</span> שווה לשטח בין הגרף לציר ה־x, ומחושב כ־<span class='expr' dir='ltr'>F(b) − F(a)</span>.</p>",
          "<span class='expr' dir='ltr'>∫[0→2] 2x dx = [x²] = 4 − 0 = 4</span>.")
      ],
      examples: [
        _ex("חשבו <span class='expr' dir='ltr'>∫ 6x² dx</span>.",
          "2x³ + C",
          ["העלו מעריך: x³.", "חלקו במעריך החדש: 6/3 = 2.", "2x³ + C."]),
        _ex("חשבו <span class='expr' dir='ltr'>∫[0→3] 2x dx</span>.",
          "9",
          ["הקדומה: x².", "הצבה: 3² − 0².", "= 9."])
      ],
      formulas: [
        _f("חזקה", "∫xⁿ dx = xⁿ⁺¹/(n+1) + C"),
        _f("מסוים", "∫[a→b] f = F(b) − F(a)"),
        _f("קבוע", "∫k dx = kx + C")
      ],
      tips: [
        "לא לשכוח את הקבוע C באינטגרל בלתי־מסוים.",
        "בהצבה — ה־למעלה פחות הלמטה, באותו סדר.",
        "בדקו בגזירה: נגזרת הקדומה צריכה לחזור לפונקציה המקורית."
      ]
    },

    {
      id: "g11-vectors",
      title: "וקטורים",
      icon: "➡️",
      tagline: "כמות עם כיוון",
      desc: "נלמד וקטור במישור, אורכו, חיבור, מכפלה סקלרית ותכונותיו הגאומטריות.",
      tags: ["וקטור", "מכפלה סקלרית", "נורמה", "כיוון"],
      minutes: 18,
      level: "מתקדם",
      gens: ["vectors"],
      sections: [
        _s("וקטור ואורכו",
          "<p>וקטור <span class='expr' dir='ltr'>u = (x, y)</span> מתאר תזוזה — יש לו גודל וכיוון. אורכו (נורמה): <span class='expr' dir='ltr'>|u| = √(x²+y²)</span>. וקטורים שווים אם יש להם אותו גודל וכיוון.</p>",
          "אורך (3,4) הוא 5.",
          _fig(`<svg class="geo-svg" viewBox="0 0 320 290" xmlns="http://www.w3.org/2000/svg">
            <line class="geo-axis" x1="40" y1="240" x2="285" y2="240"/>
            <path class="geo-axis-arrow" d="M 295 240 L 283 235 L 283 245 Z"/>
            <line class="geo-axis" x1="60" y1="275" x2="60" y2="25"/>
            <path class="geo-axis-arrow" d="M 60 15 L 55 27 L 65 27 Z"/>
            <line class="geo-aux" x1="162" y1="104" x2="162" y2="240"/>
            <line class="geo-aux" x1="162" y1="104" x2="60" y2="104"/>
            <line class="geo-line" x1="60" y1="240" x2="162" y2="104"/>
            <path class="geo-arrow-brand" d="M 162 104 L 160 115 L 152 109 Z"/>
            <circle class="geo-point" cx="60" cy="240" r="3.5"/>
            <text class="geo-label" x="111" y="260" text-anchor="middle">3</text>
            <text class="geo-label" x="46" y="178" text-anchor="end">4</text>
            <text class="geo-label-brand" x="176" y="100" text-anchor="start">u = (3, 4)</text>
            <text class="geo-label-2" x="98" y="160" text-anchor="end">|u| = 5</text>
            <text class="geo-label" x="52" y="257" text-anchor="end">O</text>
          </svg>`, "הווקטור <span class='expr' dir='ltr'>u = (3, 4)</span>: הרכיבים 3 ו־4 והאורך <span class='expr' dir='ltr'>|u| = √(3² + 4²) = 5</span>.", "מישור קואורדינטות עם וקטור (3,4), הרכיבים שלו ואורכו 5")),
        _s("מכפלה סקלרית",
          "<p>מכפלה סקלרית: <span class='expr' dir='ltr'>u·v = x₁x₂ + y₁y₂</span>. אם <span class='expr' dir='ltr'>u·v = 0</span> הווקטורים <b>מאונכים</b>. בין היתר, <span class='expr' dir='ltr'>cos θ = (u·v)/(|u||v|)</span>.</p>",
          "(1,0)·(0,1) = 0 — מאונכים.",
          _fig(`<svg class="geo-svg" viewBox="0 0 340 290" xmlns="http://www.w3.org/2000/svg">
            <line class="geo-axis" x1="50" y1="150" x2="315" y2="150"/>
            <path class="geo-axis-arrow" d="M 325 150 L 313 145 L 313 155 Z"/>
            <line class="geo-axis" x1="170" y1="270" x2="170" y2="25"/>
            <path class="geo-axis-arrow" d="M 170 15 L 165 27 L 175 27 Z"/>
            <line class="geo-line" x1="170" y1="150" x2="240" y2="45"/>
            <path class="geo-arrow-brand" d="M 240 45 L 238 57 L 230 51 Z"/>
            <line class="geo-line-2" x1="170" y1="150" x2="275" y2="220"/>
            <path class="geo-arrow-brand" d="M 275 220 L 263 218 L 269 210 Z"/>
            <path class="geo-right" d="M 178.3 137.5 L 190.8 145.8 L 182.5 158.3"/>
            <circle class="geo-point" cx="170" cy="150" r="3.5"/>
            <text class="geo-label-brand" x="225" y="32" text-anchor="start">u = (2, 3)</text>
            <text class="geo-label-2" x="200" y="248" text-anchor="start">v = (3, −2)</text>
            <text class="geo-label" x="160" y="166" text-anchor="end">O</text>
          </svg>`, "<span class='expr' dir='ltr'>u·v = 2·3 + 3·(−2) = 0</span>, לכן הווקטורים <span class='expr' dir='ltr'>u = (2, 3)</span> ו־<span class='expr' dir='ltr'>v = (3, −2)</span> מאונכים.", "מישור קואורדינטות עם שני וקטורים מאונכים (2,3) ו-(3,-2"))
      ],
      examples: [
        _ex("חשבו את <span class='expr' dir='ltr'>u·v</span> עבור u=(2,3), v=(4,−1).",
          "5",
          ["u·v = 2·4 + 3·(−1).", "8 − 3.", "= 5."]),
        _ex("מהו אורך הווקטור (5,12)?",
          "13",
          ["√(5²+12²).", "√169.", "13."])
      ],
      formulas: [
        _f("נורמה", "|u| = √(x²+y²)"),
        _f("מכפלה סקלרית", "u·v = x₁x₂ + y₁y₂"),
        _f("מאונכים", "u·v = 0")
      ],
      tips: [
        "וקטור יכול להתחיל בכל נקודה — העיקר כיוון וגודל.",
        "מכפלה סקלרית נותנת מספר, לא וקטור.",
        "היעזרו בשלשות פיתגוראיות לחישוב אורך נוח."
      ]
    },

    {
      id: "g11-complex",
      title: "מספרים מרוכבים",
      icon: "𝑖",
      tagline: "מעבר למספרים הממשיים",
      desc: "נכיר את היחידה המדומה i, נחבר, נכפול, נמצא צמוד ומודולוס, ונבין את המשמעות הגאומטרית.",
      tags: ["מרוכבים", "i", "צמוד", "מודולוס"],
      minutes: 19,
      level: "מתקדם",
      gens: ["complex"],
      sections: [
        _s("היחידה המדומה",
          "<p>מספר מרוכב הוא מהצורה <span class='expr' dir='ltr'>z = a + bi</span>, כאשר <span class='expr' dir='ltr'>i² = −1</span>. a הוא החלק הממשי ו־b החלק המדומה. במישור, z היא נקודה (a,b).</p>",
          "<span class='expr' dir='ltr'>3 + 2i</span>",
          _fig(`<svg class="geo-svg" viewBox="0 0 340 280" xmlns="http://www.w3.org/2000/svg">
            <line class="geo-axis" x1="35" y1="150" x2="300" y2="150"/>
            <path class="geo-axis-arrow" d="M 310 150 L 298 145 L 298 155 Z"/>
            <line class="geo-axis" x1="70" y1="260" x2="70" y2="25"/>
            <path class="geo-axis-arrow" d="M 70 15 L 65 27 L 75 27 Z"/>
            <line class="geo-aux" x1="178" y1="78" x2="178" y2="222"/>
            <line class="geo-line" x1="70" y1="150" x2="178" y2="78"/>
            <circle class="geo-point" cx="70" cy="150" r="3.5"/>
            <circle class="geo-point-2" cx="178" cy="78" r="4"/>
            <circle class="geo-point-warm" cx="178" cy="222" r="4"/>
            <text class="geo-label-2" x="190" y="72" text-anchor="start">z = 3 + 2i</text>
            <text class="geo-label-warm" x="190" y="230" text-anchor="start">z̄ = 3 − 2i</text>
            <text class="geo-label-brand" x="116" y="102" text-anchor="middle">|z| = √13</text>
            <text class="geo-label-muted" x="106" y="168" text-anchor="middle">1</text>
            <text class="geo-label-muted" x="58" y="120" text-anchor="end">i</text>
            <text class="geo-label-muted" x="305" y="168" text-anchor="start">Re</text>
            <text class="geo-label-muted" x="82" y="28" text-anchor="start">Im</text>
          </svg>`, "במישור המרוכב <span class='expr' dir='ltr'>z = 3 + 2i</span> היא הנקודה <span class='expr' dir='ltr'>(3, 2)</span>, והצמוד <span class='expr' dir='ltr'>z̄ = 3 − 2i</span> הוא שיקופה מעל ציר הממשיים.", "מישור מרוכב עם הנקודה 3+2i והצמוד שלה 3-2i")),
      ],
      examples: [
        _ex("חשבו <span class='expr' dir='ltr'>(2 + 3i) + (4 − i)</span>.",
          "6 + 2i",
          ["מחברים ממשיים: 2+4=6.", "מדומים: 3−1=2.", "6 + 2i."]),
        _ex("חשבו <span class='expr' dir='ltr'>(1 + i)²</span>.",
          "2i",
          ["(1+i)² = 1 + 2i + i².", "i² = −1.", "1 + 2i − 1 = 2i."])
      ],
      formulas: [
        _f("מרוכב", "z = a + bi,  i² = −1"),
        _f("צמוד", "z̄ = a − bi"),
        _f("מודולוס", "|z| = √(a²+b²)")
      ],
      tips: [
        "i בחזקות חוזרות במחזור של 4.",
        "כפל בצמוד הוא דרך להיפטר מהמדומה במכנה.",
        "המרוכבים מרחיבים את ציר המספרים למישור."
      ]
    },

    {
      id: "g11-trig-advanced",
      title: "טריגונומטריה מתקדמת",
      icon: "🌀",
      tagline: "זהויות ומשוואות",
      desc: "נעמיק בזהויות טריגונומטריות, נפתור משוואות טריגונומטריות ונכיר את הקשרים בין הפונקציות.",
      tags: ["זהויות", "משוואות טריגו", "מעגל היחידה", "tan"],
      minutes: 19,
      level: "מתקדם",
      gens: ["trig-identity", "trig-equations", "trig-special"],
      sections: [
        _s("זהויות יסוד",
          "<p>הזהות המרכזית: <span class='expr' dir='ltr'>sin²x + cos²x = 1</span>. ממנה נובע <span class='expr' dir='ltr'>tan x = sin x / cos x</span>, ו־<span class='expr' dir='ltr'>1 + tan²x = 1/cos²x</span>.</p>",
          "אם sin x = 3/5, אז cos x = 4/5 (בזווית חדה)."),
        _s("פתרון משוואות טריגונומטריות",
          "<p>פותרים לפי הערך המוכר, ואז מוצאים את כל הזוויות בטווח. למשל <span class='expr' dir='ltr'>sin x = 1/2</span> נותן <span class='expr' dir='ltr'>x = 30°</span> ו־<span class='expr' dir='ltr'>x = 150°</span> ב־0–360°; <span class='expr' dir='ltr'>cos x = 1/2</span> נותן 60° ו־300°; <span class='expr' dir='ltr'>tan x = 1</span> נותן 45° ו־225°.</p>",
          "לא לשכוח את הפתרון השני בכל מחזור 360°.",
          _fig(`<svg class="geo-svg" viewBox="0 0 360 300" xmlns="http://www.w3.org/2000/svg">
            <circle class="geo-ring" cx="180" cy="160" r="105"/>
            <line class="geo-axis" x1="45" y1="160" x2="320" y2="160"/>
            <path class="geo-axis-arrow" d="M 330 160 L 318 155 L 318 165 Z"/>
            <line class="geo-axis" x1="180" y1="280" x2="180" y2="30"/>
            <path class="geo-axis-arrow" d="M 180 20 L 175 32 L 185 32 Z"/>
            <line class="geo-aux" x1="89.1" y1="107.5" x2="270.9" y2="107.5"/>
            <line class="geo-line" x1="180" y1="160" x2="270.9" y2="107.5"/>
            <line class="geo-line" x1="180" y1="160" x2="89.1" y2="107.5"/>
            <path class="geo-angle" d="M 235 160 A 55 55 0 0 0 227.6 132.5"/>
            <path class="geo-angle-2" d="M 235 160 A 55 55 0 1 0 132.4 132.5"/>
            <circle class="geo-point" cx="270.9" cy="107.5" r="4"/>
            <circle class="geo-point-2" cx="89.1" cy="107.5" r="4"/>
            <text class="geo-label-warm" x="242" y="148" text-anchor="start">30°</text>
            <text class="geo-label-2" x="118" y="146" text-anchor="middle">150°</text>
            <text class="geo-label-muted" x="280" y="100" text-anchor="start">y = 1/2</text>
            <text class="geo-label" x="168" y="176" text-anchor="end">O</text>
          </svg>`, "<span class='expr' dir='ltr'>sin x = 1/2</span>: הישר <span class='expr' dir='ltr'>y = 1/2</span> חותך את מעגל היחידה בשתי נקודות — הפתרונות <span class='expr' dir='ltr'>30°</span> ו־<span class='expr' dir='ltr'>150°</span>.", "מעגל היחידה עם הישר y=1/2 והזוויות 30 ו-150 מעלות"))
      ],
      examples: [
        _ex("אם <span class='expr' dir='ltr'>sin x = 5/13</span> (x חדה), מהו <span class='expr' dir='ltr'>cos x</span>?",
          "12/13",
          ["sin² + cos² = 1.", "cos² = 1 − 25/169 = 144/169.", "cos = 12/13."]),
        _ex("פתרו <span class='expr' dir='ltr'>sin x = 1/2</span> ב־0–360°. הפתרון הגדול?",
          "150°",
          ["הפתרון הראשון 30°.", "השני: 180° − 30°.", "= 150°."])
      ],
      formulas: [
        _f("זהות מרכזית", "sin²x + cos²x = 1"),
        _f("טנגנס", "tan x = sin x / cos x"),
        _f("זהות נוספת", "1 + tan²x = 1/cos²x")
      ],
      tips: [
        "לזהות את הרביע לפני שקובעים סימנים.",
        "למשוואה sin/cos יש בדרך כלל שני פתרונות במחזור.",
        "tan חוזר כל 180°, ולא 360°."
      ]
    }

  ]
});
