"use strict";

/* ============================================================
   חשבון בקליק — תוכן כיתה י׳
   ============================================================ */

CURRICULUM.push({
  grade: 10,
  topics: [

    {
      id: "g10-exponents-logs",
      title: "חזקות ולוגריתמים",
      icon: "🔢",
      tagline: "שתי פעולות הופכיות",
      desc: "נשלוט בחוקי החזקות, נבין שלוגריתם הוא הפעולה ההפוכה של חזקה, ונחשב לוגים בכל בסיס.",
      tags: ["חזקות", "לוגריתם", "בסיס", "הופכי"],
      minutes: 17,
      level: "בינוני",
      gens: ["logs", "exponent-rules"],
      sections: [
        _s("לוגריתם = שאלת החזקה",
          "<p>לוגריתם <span class='expr' dir='ltr'>log_b(x)</span> שואל: \"באיזו חזקה של b מקבלים x?\" לכן <span class='expr' dir='ltr'>log_b(bᵏ) = k</span> ו־<span class='expr' dir='ltr'>b<sup>log_b x</sup> = x</span>.</p>",
          "<span class='expr' dir='ltr'>log₂(8) = 3</span>, כי <span class='expr' dir='ltr'>2³ = 8</span>."),
        _s("חוקי הלוגריתמים",
          "<p>לוגריתם הופך כפל לחיבור וחילוק לחיסור: <span class='expr' dir='ltr'>log(xy) = log x + log y</span>; <span class='expr' dir='ltr'>log(x/y) = log x − log y</span>; <span class='expr' dir='ltr'>log(xⁿ) = n log x</span>.</p>",
          "log(100·10) = log100 + log10 = 2 + 1 = 3.")
      ],
      examples: [
        _ex("חשבו <span class='expr' dir='ltr'>log₃(81)</span>.",
          "4",
          ["מחפשים חזקה של 3: 3⁴ = 81.", "לכן 4."]),
        _ex("חשבו <span class='expr' dir='ltr'>log₁₀(1000)</span>.",
          "3",
          ["10³ = 1000.", "לכן 3."])
      ],
      formulas: [
        _f("לוג", "log_b(x) = y ⟺ bʸ = x"),
        _f("כפל", "log(xy) = log x + log y"),
        _f("חזקה", "log(xⁿ) = n log x")
      ],
      tips: [
        "לוג של 1 בכל בסיס הוא 0.",
        "לוג של הבסיס עצמו הוא 1.",
        "חוקי הלוגריתמים תקפים רק לאותו בסיס."
      ]
    },

    {
      id: "g10-exponential",
      title: "פונקציה מעריכית",
      icon: "🚀",
      tagline: "גדילה שמאיצה",
      desc: "נלמד על גדילה ודעיכה מעריכית, ריבית דריבית, ופתרון משוואות מעריכיות פשוטות.",
      tags: ["מעריכית", "גדילה", "דעיכה", "ריבית"],
      minutes: 17,
      level: "בינוני",
      gens: ["exponential-growth", "logs", "exponent-rules"],
      sections: [
        _s("גדילה ודעיכה",
          "<p>בפונקציה מעריכית <span class='expr' dir='ltr'>f(x) = a · bˣ</span>, אם <span class='expr' dir='ltr'>b &gt; 1</span> יש גדילה, ואם <span class='expr' dir='ltr'>0 &lt; b &lt; 1</span> יש דעיכה. בכל צעד הגודל מוכפל באותו גורם, ולכן הגדילה מאיצה.</p>",
          "1,000 ש״ח ב־10% לשנה: אחרי 3 שנים 1,000·1.1³ ≈ 1,331 ש״ח."),
        _s("ריבית דריבית",
          "<p>סכום אחרי n שנים: <span class='expr' dir='ltr'>A = P · (1 + r)ⁿ</span>. ה\"דריבית\" היא ריבית על הריבית — ולכן הזמן משנה דרמטית את התוצאה.</p>",
          "ככל ש־n גדול, העלייה נראית כמו פיצוץ.")
      ],
      examples: [
        _ex("סכום 1,000 ש״ח ב־20% לשנה. מה הסכום אחרי שנתיים?",
          "1,440 ש״ח",
          ["A = 1000 · 1.2².", "1.2² = 1.44.", "1,440."]),
        _ex("ככל שהמעריך גדל, מה קורה ל־<span class='expr' dir='ltr'>2ˣ</span>?",
          "גדל מהר מאוד",
          ["2, 4, 8, 16, 32…", "בכל צעד מוכפל ב־2.", "גדילה מעריכית."])
      ],
      formulas: [
        _f("פונקציה מעריכית", "f(x) = a · bˣ"),
        _f("ריבית", "A = P(1+r)ⁿ"),
        _f("דעיכה", "0 < b < 1 → הדעיכה מתמתנת")
      ],
      tips: [
        "גדילה מעריכית מנצחת כל גדילה לינארית בטווח ארוך.",
        "שיעור ריבית באחוזים הופך לגורם כפל (למשל 20% → 1.2).",
        "אותו בסיס מאפשר להשוות מעריכים."
      ]
    },

    {
      id: "g10-unit-circle",
      title: "מעגל היחידה",
      icon: "🌐",
      tagline: "טריגונומטריה בכל זווית",
      desc: "נכיר את מעגל היחידה, נחשב sin ו־cos לכל זווית, נבין סימנים לפי הרביעים ונעבוד גם עם רדיאנים.",
      tags: ["מעגל היחידה", "sin", "cos", "רדיאן", "רביעים"],
      minutes: 18,
      level: "מתקדם",
      gens: ["unit-circle", "trig-special"],
      sections: [
        _s("קואורדינטות על המעגל",
          "<p>במעגל יחידה שרדיוסו 1 ומרכזו בראשית, נקודה בזווית θ נמצאת ב־<span class='expr' dir='ltr'>(cos θ, sin θ)</span>. לכן cos הוא ה־x ו־sin הוא ה־y, ותמיד <span class='expr' dir='ltr'>−1 ≤ sin, cos ≤ 1</span>.</p>",
          "ב־90°: (0,1) → sin=1, cos=0.",
          _fig(`<svg class="geo-svg" viewBox="0 0 340 280" xmlns="http://www.w3.org/2000/svg">
            <circle class="geo-ring" cx="170" cy="150" r="100"/>
            <line class="geo-axis" x1="50" y1="150" x2="305" y2="150"/>
            <path class="geo-axis-arrow" d="M 315 150 L 303 145 L 303 155 Z"/>
            <line class="geo-axis" x1="170" y1="265" x2="170" y2="30"/>
            <path class="geo-axis-arrow" d="M 170 20 L 165 32 L 175 32 Z"/>
            <line class="geo-aux" x1="220" y1="63.4" x2="220" y2="150"/>
            <line class="geo-aux" x1="220" y1="63.4" x2="170" y2="63.4"/>
            <line class="geo-line" x1="170" y1="150" x2="220" y2="63.4"/>
            <path class="geo-angle" d="M 206 150 A 36 36 0 0 0 188 118.8"/>
            <circle class="geo-point" cx="170" cy="150" r="4"/>
            <circle class="geo-point-2" cx="220" cy="63.4" r="4"/>
            <text class="geo-label-brand" x="196" y="136" text-anchor="start" font-style="italic">θ</text>
            <text class="geo-label" x="195" y="168" text-anchor="middle">cos θ</text>
            <text class="geo-label" x="208" y="110" text-anchor="end">sin θ</text>
            <text class="geo-label-2" x="228" y="55" text-anchor="start">P(cos θ, sin θ)</text>
            <text class="geo-label-muted" x="270" y="168" text-anchor="middle">1</text>
            <text class="geo-label-muted" x="184" y="54" text-anchor="start">1</text>
            <text class="geo-label" x="158" y="166" text-anchor="end">O</text>
          </svg>`, "במעגל היחידה הנקודה היא <span class='expr' dir='ltr'>(cos θ, sin θ)</span>. כאן <span class='expr' dir='ltr'>θ = 60°</span>, <span class='expr' dir='ltr'>cos θ = 1/2</span>, <span class='expr' dir='ltr'>sin θ = √3/2</span>.", "מעגל היחידה עם נקודה בזווית 60 מעלות והשלכות cos ו-sin על הצירים")),
        _s("סימנים ורדיאנים",
          "<p>סימן ה־sin וה־cos תלוי ברביע: ברביע הראשון שניהם חיוביים, בשני sin חיובי, בשלישי שניהם שליליים, ברביעי cos חיובי. זווית ברדיאנים: <span class='expr' dir='ltr'>π rad = 180°</span>.</p>",
          "150° ברביע השני: sin=1/2, cos=−√3/2.",
          _fig(`<svg class="geo-svg" viewBox="0 0 340 290" xmlns="http://www.w3.org/2000/svg">
            <circle class="geo-ring" cx="170" cy="150" r="100"/>
            <line class="geo-axis" x1="50" y1="150" x2="305" y2="150"/>
            <path class="geo-axis-arrow" d="M 315 150 L 303 145 L 303 155 Z"/>
            <line class="geo-axis" x1="170" y1="265" x2="170" y2="25"/>
            <path class="geo-axis-arrow" d="M 170 15 L 165 27 L 175 27 Z"/>
            <line class="geo-aux" x1="83.4" y1="100" x2="83.4" y2="150"/>
            <line class="geo-aux" x1="83.4" y1="100" x2="170" y2="100"/>
            <line class="geo-line" x1="170" y1="150" x2="83.4" y2="100"/>
            <path class="geo-angle" d="M 230 150 A 60 60 0 1 0 118 120"/>
            <circle class="geo-point" cx="170" cy="150" r="4"/>
            <circle class="geo-point-2" cx="83.4" cy="100" r="4"/>
            <text class="geo-label-warm" x="146" y="122" text-anchor="middle">150°</text>
            <text class="geo-label-2" x="58" y="80" text-anchor="start">(−√3/2, 1/2)</text>
            <text class="geo-label" x="158" y="166" text-anchor="end">O</text>
          </svg>`, "<span class='expr' dir='ltr'>150° = 5π/6</span> נמצאת ברביע השני: <span class='expr' dir='ltr'>cos</span> שלילי, <span class='expr' dir='ltr'>sin</span> חיובי, והנקודה היא <span class='expr' dir='ltr'>(−√3/2, 1/2)</span>.", "מעגל היחידה עם זווית 150 מעלות בנקודה השלישית ברביע השני"))
      ],
      examples: [
        _ex("מהו <span class='expr' dir='ltr'>sin 90°</span>?",
          "1",
          ["בזווית 90° הנקודה (0,1).", "ה־y הוא sin.", "לכן 1."]),
        _ex("מהו <span class='expr' dir='ltr'>cos 180°</span>?",
          "−1",
          ["בזווית 180° הנקודה (−1,0).", "ה־x הוא cos.", "−1."])
      ],
      formulas: [
        _f("נקודה", "(cos θ, sin θ)"),
        _f("זהות", "sin²θ + cos²θ = 1"),
        _f("רדיאנים", "π = 180°")
      ],
      tips: [
        "cos הוא הקואורדינטה האופקית; sin האנכית.",
        "סימנים לפי רביעים: \"הראשון הכול חיובי\".",
        "רדיאנים נפוצים: π/6=30°, π/4=45°, π/3=60°."
      ]
    },

    {
      id: "g10-analytic-geometry",
      title: "גאומטריה אנליטית",
      icon: "📍",
      tagline: "צורות במישור הקואורדינטות",
      desc: "נחשב מרחק בין נקודות, נקודת אמצע ושיפוע ישר, ונמצא משוואת ישר במישור.",
      tags: ["קואורדינטות", "מרחק", "אמצע", "שיפוע", "ישר"],
      minutes: 17,
      level: "בינוני",
      gens: ["analytic-geometry", "linear-function"],
      sections: [
        _s("מרחק ונקודת אמצע",
          "<p>המרחק בין שתי נקודות הוא <span class='expr' dir='ltr'>d = √((x₂−x₁)² + (y₂−y₁)²)</span>. נקודת האמצע היא ממוצע הקואורדינטות: <span class='expr' dir='ltr'>((x₁+x₂)/2, (y₁+y₂)/2)</span>.</p>",
          "מ־(1,2) ל־(4,6): מרחק 5, אמצע (2.5,4).",
          _fig(`<svg class="geo-svg" viewBox="0 0 320 310" xmlns="http://www.w3.org/2000/svg">
            <path class="geo-grid" d="M 86 18 L 86 270 M 122 18 L 122 270 M 158 18 L 158 270 M 194 18 L 194 270 M 230 18 L 230 270 M 50 234 L 230 234 M 50 198 L 230 198 M 50 162 L 230 162 M 50 126 L 230 126 M 50 90 L 230 90 M 50 54 L 230 54 M 50 18 L 230 18"/>
            <line class="geo-axis" x1="40" y1="270" x2="282" y2="270"/>
            <path class="geo-axis-arrow" d="M 292 270 L 280 265 L 280 275 Z"/>
            <line class="geo-axis" x1="50" y1="285" x2="50" y2="12"/>
            <path class="geo-axis-arrow" d="M 50 4 L 45 16 L 55 16 Z"/>
            <line class="geo-aux" x1="86" y1="198" x2="194" y2="198"/>
            <line class="geo-aux" x1="194" y1="198" x2="194" y2="54"/>
            <line class="geo-line-2" x1="86" y1="198" x2="194" y2="54"/>
            <circle class="geo-point" cx="86" cy="198" r="4"/>
            <circle class="geo-point" cx="194" cy="54" r="4"/>
            <circle class="geo-point-2" cx="140" cy="126" r="4.5"/>
            <text class="geo-label" x="72" y="218" text-anchor="start">A(1, 2)</text>
            <text class="geo-label" x="204" y="46" text-anchor="start">B(4, 6)</text>
            <text class="geo-label-2" x="150" y="116" text-anchor="start">M(2.5, 4)</text>
            <text class="geo-label-muted" x="140" y="216" text-anchor="middle">Δx = 3</text>
            <text class="geo-label-muted" x="206" y="146" text-anchor="start">Δy = 4</text>
            <text class="geo-label-2" x="166" y="154" text-anchor="middle">d = 5</text>
            <text class="geo-label-muted" x="298" y="287" text-anchor="middle">x</text>
            <text class="geo-label-muted" x="64" y="18" text-anchor="start">y</text>
          </svg>`, "מ־<span class='expr' dir='ltr'>A(1, 2)</span> ל־<span class='expr' dir='ltr'>B(4, 6)</span>: <span class='expr' dir='ltr'>Δx = 3</span>, <span class='expr' dir='ltr'>Δy = 4</span>, מרחק <span class='expr' dir='ltr'>d = 5</span>, ונקודת אמצע <span class='expr' dir='ltr'>M(2.5, 4)</span>.", "מישור קואורדינטות עם נקודות A(1,2) ו-B(4,6), משולש הפרשים, מרחק 5 ונקודת אמצע")),
        _s("ישרים במישור",
          "<p>שיפוע ישר הוא <span class='expr' dir='ltr'>m = (y₂−y₁)/(x₂−x₁)</span>. ישרים מקבילים — שיפועים שווים; מאונכים — מכפלת השיפועים <span class='expr' dir='ltr'>−1</span>.</p>",
          "y = 2x+1 ו־y = 2x−3 מקבילים.")
      ],
      examples: [
        _ex("מה המרחק בין (0,0) ל־(6,8)?",
          "10",
          ["d = √(6² + 8²).", "√(36+64) = √100.", "10."]),
        _ex("מהי נקודת האמצע של (2,4) ו־(6,10)?",
          "(4, 7)",
          ["x: (2+6)/2 = 4.", "y: (4+10)/2 = 7.", "(4,7)."])
      ],
      formulas: [
        _f("מרחק", "d = √((Δx)² + (Δy)²)"),
        _f("אמצע", "M = ((x₁+x₂)/2, (y₁+y₂)/2)"),
        _f("שיפוע", "m = Δy/Δx")
      ],
      tips: [
        "נוסחת המרחק היא פיתגורס במישור הקואורדינטות.",
        "מקבילים — אותו שיפוע; מאונכים — שיפועים הופכיים־נגדיים.",
        "בדקו את הסימנים של ההפרשים לפני שמעלים בריבוע."
      ]
    },

    {
      id: "g10-sequences",
      title: "סדרות מתקדמות",
      icon: "➕",
      tagline: "מחשבים קדימה",
      desc: "נעמיק בסדרות חשבוניות והנדסיות: איבר כללי, סכומים, ואינסוף איברים בסדרה הנדסית מתכנסת.",
      tags: ["סדרה", "סכום", "איבר כללי", "התכנסות"],
      minutes: 17,
      level: "מתקדם",
      gens: ["sequence-arithmetic", "sequence-geometric"],
      sections: [
        _s("סכום סדרה חשבונית",
          "<p>סכום n האיברים הראשונים: <span class='expr' dir='ltr'>Sₙ = n/2 · (a₁ + aₙ)</span> או <span class='expr' dir='ltr'>Sₙ = n/2 · (2a₁ + (n−1)d)</span>. הרעיון: מזווגים איברים מהקצוות שסכומם קבוע.</p>",
          "1+2+…+100 = 100·101/2 = 5,050."),
        _s("סכום סדרה הנדסית",
          "<p>סכום סופי: <span class='expr' dir='ltr'>Sₙ = a₁(qⁿ−1)/(q−1)</span>. אם <span class='expr' dir='ltr'>|q|&lt;1</span>, סכום אינסופי מתכנס ל־<span class='expr' dir='ltr'>S∞ = a₁/(1−q)</span>.</p>",
          "1 + 1/2 + 1/4 + … = 1/(1−1/2) = 2.")
      ],
      examples: [
        _ex("מהו סכום 1 עד 20?",
          "210",
          ["S = n(a₁+aₙ)/2.", "20·(1+20)/2.", "210."]),
        _ex("סדרה הנדסית a₁=1, q=1/2. מהו הסכום האינסופי?",
          "2",
          ["<span class='expr' dir='ltr'>|q| &lt; 1</span> → <span class='expr' dir='ltr'>S∞ = a₁/(1−q)</span>.", "<span class='expr' dir='ltr'>1/(1−1/2)</span>.", "<span class='expr' dir='ltr'>= 2</span>."])
      ],
      formulas: [
        _f("סכום חשבונית", "Sₙ = n(a₁+aₙ)/2"),
        _f("סכום הנדסית", "Sₙ = a₁(qⁿ−1)/(q−1)"),
        _f("סכום אינסופי", "S∞ = a₁/(1−q),  |q|<1")
      ],
      tips: [
        "בסכום חשבוני — n איברים, לא עד n הבדלי הפרשים.",
        "בסכום הנדסי מתכנס, q חייב להיות קטן מ־1 בערכו המוחלט.",
        "האיבר הכללי מאפשר לבנות את הסכום ישירות."
      ]
    },

    {
      id: "g10-combinatorics",
      title: "קומבינטוריקה והסתברות",
      icon: "🎰",
      tagline: "סופרים אפשרויות",
      desc: "נלמד לספור סידורים ובחירות: עצרת, תמורות וצירופים, ונשתמש בהם בהסתברות.",
      tags: ["קומבינטוריקה", "עצרת", "צירוף", "תמורה", "הסתברות"],
      minutes: 18,
      level: "מתקדם",
      gens: ["combinatorics", "probability-simple", "stats"],
      sections: [
        _s("עקרון הכפל",
          "<p>אם פעולה אחת יכולה להתבצע ב־m דרכים ופעולה שנייה ב־n דרכים, אזי שתיהן יחד ב־<span class='expr' dir='ltr'>m·n</span> דרכים. מכאן נובעת העצרת: <span class='expr' dir='ltr'>n! = n·(n−1)·…·1</span>.</p>",
          "3 חולצות ו־4 מכנסיים: 12 צירופים."),
        _s("תמורות וצירופים",
          "<p>אם הסדר חשוב — <b>תמורה</b>: <span class='expr' dir='ltr'>P(n,k) = n!/(n−k)!</span>. אם הסדר לא חשוב — <b>צירוף</b>: <span class='expr' dir='ltr'>C(n,k) = n!/(k!(n−k)!)</span>.</p>",
          "P(5,2)=20; C(5,2)=10.")
      ],
      examples: [
        _ex("חשבו <span class='expr' dir='ltr'>5!</span>.",
          "120",
          ["5·4·3·2·1.", "= 120."]),
        _ex("בכמה דרכים לבחור 2 מתוך 6 ללא חשיבות לסדר?",
          "15",
          ["C(6,2) = 6·5/2.", "= 15."])
      ],
      formulas: [
        _f("עצרת", "n! = n(n−1)…1,  0! = 1"),
        _f("תמורה", "P(n,k) = n!/(n−k)!"),
        _f("צירוף", "C(n,k) = n!/(k!(n−k)!)")
      ],
      tips: [
        "\"סדר חשוב\" → תמורה; \"סדר לא חשוב\" → צירוף.",
        "בצירוף, מספר האפשרויות קטן מבתמורה באותו n,k.",
        "בהסתברות: הרצויים ÷ כלל האפשרויות."
      ]
    },

    {
      id: "g10-calculus",
      title: "חדו״א — גבולות ונגזרת",
      icon: "📉",
      tagline: "השינוי כרגע",
      desc: "נכיר את מושג הגבול, את הנגזרת כשיעור שינוי, ואת כלל החזקה לגזירה.",
      tags: ["חדו״א", "גבול", "נגזרת", "כלל החזקה"],
      minutes: 18,
      level: "מתקדם",
      gens: ["limits", "derivative-basic"],
      sections: [
        _s("גבול — מה קורה כשמתקרבים",
          "<p>גבול מתאר למה מתקרבת פונקציה כש־x מתקרב לערך מסוים. לפעמים צריך לפשט קודם: <span class='expr' dir='ltr'>lim(x→a) (x²−a²)/(x−a) = lim (x+a) = 2a</span>.</p>",
          "<span class='expr' dir='ltr'>lim(x→3) (x²−9)/(x−3) = 6</span>."),
        _s("נגזרת — שיעור השינוי",
          "<p>הנגזרת <span class='expr' dir='ltr'>f'(x)</span> היא שיפוע המשיק לגרף בנקודה, ומתארת כמה מהר משתנה הפונקציה. כלל החזקה: <span class='expr' dir='ltr'>(xⁿ)' = n·xⁿ⁻¹</span>.</p>",
          "<span class='expr' dir='ltr'>(x³)' = 3x²</span>; <span class='expr' dir='ltr'>(5x²)' = 10x</span>.")
      ],
      examples: [
        _ex("חשבו את <span class='expr' dir='ltr'>lim(x→2) (x² − 4)/(x − 2)</span>.",
          "4",
          ["פירוק: (x−2)(x+2)/(x−2) = x+2.", "הצבה: 2+2.", "= 4."]),
        _ex("מהי הנגזרת של <span class='expr' dir='ltr'>f(x) = 4x³</span>?",
          "12x²",
          ["כלל החזקה: 3·4x².", "= 12x²."])
      ],
      formulas: [
        _f("כלל החזקה", "(xⁿ)' = n·xⁿ⁻¹"),
        _f("סכום", "(f+g)' = f' + g'"),
        _f("מקדם", "(a·f)' = a·f'")
      ],
      tips: [
        "גבול לא תמיד אפשר להציב — לפעמים 0/0 ואז מפשטים.",
        "הנגזרת של קבוע היא 0.",
        "נגזרת שלילית → הפונקציה יורדת."
      ]
    }

  ]
});
