"use strict";

/* ============================================================
   חשבון בקליק — תוכן כיתה ט׳
   ============================================================ */

CURRICULUM.push({
  grade: 9,
  topics: [

    {
      id: "g9-quadratics",
      title: "משוואות ריבועיות",
      icon: "🅧",
      tagline: "פותרים כל משוואה מדרגה שנייה",
      desc: "נפתור משוואות ריבועיות על־ידי פירוק לגורמים, נכיר את נוסחת השורשים ואת תפקיד ההבחנה.",
      tags: ["ריבועית", "פירוק", "נוסחת שורשים", "הבחנה"],
      minutes: 18,
      level: "בינוני",
      gens: ["quadratic-solve", "quadratic-discriminant", "factor-trinomial"],
      sections: [
        _s("פתרון על־ידי פירוק",
          "<p>אם אפשר לפרק את המשוואה לגורמים — הפתרון קל: מכפלה שווה 0 רק אם אחד הגורמים 0. לכן כל גורם נותן פתרון אחד.</p>",
          "<span class='expr' dir='ltr'>x² − 5x + 6 = 0</span> → <span class='expr' dir='ltr'>(x−2)(x−3) = 0</span> → <span class='expr' dir='ltr'>x = 2</span> או <span class='expr' dir='ltr'>x = 3</span>"),
        _s("נוסחת השורשים והבחנה",
          "<p>כשאין פירוק נוח, משתמשים ב־<span class='expr' dir='ltr'>x = (−b ± √(b²−4ac)) / 2a</span>. הביטוי <span class='expr' dir='ltr'>Δ = b²−4ac</span> קובע כמה פתרונות ממשיים יש: <span class='expr' dir='ltr'>Δ &gt; 0</span> שניים, <span class='expr' dir='ltr'>Δ = 0</span> אחד, <span class='expr' dir='ltr'>Δ &lt; 0</span> אין.</p>",
          "<span class='expr' dir='ltr'>x²−2x−3=0</span>: <span class='expr' dir='ltr'>Δ = 4+12 = 16 &gt; 0</span> → שני פתרונות: <span class='expr' dir='ltr'>x = 3, −1</span>.")
      ],
      examples: [
        _ex("פתרו <span class='expr' dir='ltr'>x² − 7x + 12 = 0</span>.",
          "x = 3 או x = 4",
          ["מחפשים שני מספרים: מכפלה 12, סכום 7.", "אלה 3 ו־4.", "(x−3)(x−4)=0 → x=3,4."]),
        _ex("מהו Δ של <span class='expr' dir='ltr'>2x² + 3x − 5 = 0</span>?",
          "49",
          ["Δ = b² − 4ac.", "3² − 4·2·(−5) = 9 + 40.", "Δ = 49."])
      ],
      formulas: [
        _f("נוסחת השורשים", "x = (−b ± √(b²−4ac)) / 2a"),
        _f("הבחנה", "Δ = b² − 4ac"),
        _f("מכפלה אפס", "A·B = 0 ⟺ A=0 או B=0")
      ],
      tips: [
        "אם מזהים פירוק נוח — עדיף על נוסחה.",
        "<span class='expr' dir='ltr'>Δ &gt; 0</span> → שני פתרונות; <span class='expr' dir='ltr'>Δ = 0</span> → פתרון כפול; <span class='expr' dir='ltr'>Δ &lt; 0</span> → אין ממשיים.",
        "תמיד כתבו את המשוואה בצורה ax²+bx+c=0 לפני החישוב."
      ]
    },

    {
      id: "g9-parabola",
      title: "פרבולה",
      icon: "🌉",
      tagline: "הגרף שמספר על הפתרונות",
      desc: "נכיר את גרף הפונקציה הריבועית, את הקודקוד, ציר הסימטריה ונקודות החיתוך עם הצירים.",
      tags: ["פרבולה", "קודקוד", "ציר סימטריה", "גרף"],
      minutes: 17,
      level: "בינוני",
      gens: ["parabola-vertex", "quadratic-solve"],
      sections: [
        _s("גרף הפונקציה הריבועית",
          "<p>הגרף של <span class='expr' dir='ltr'>y = ax² + bx + c</span> הוא פרבולה. אם <span class='expr' dir='ltr'>a &gt; 0</span> היא פונה מעלה (קודקוד מינימום), ואם <span class='expr' dir='ltr'>a &lt; 0</span> כלפי מטה (קודקוד מקסימום).</p>",
          "<span class='expr' dir='ltr'>y = x²</span> — פרבולה עם קודקוד בראשית."),
        _s("הקודקוד וציר הסימטריה",
          "<p>קואורדינטת ה־x של הקודקוד היא <span class='expr' dir='ltr'>x = −b / 2a</span>, והוא יושב על ציר הסימטריה של הפרבולה. מציבים כדי למצוא את ה־y של הקודקוד.</p>",
          "<span class='expr' dir='ltr'>y = x² − 4x</span>: x_k = 4/2 = 2, y_k = 4 − 8 = −4 → קודקוד (2, −4).",
          _fig(`<svg class="geo-svg" viewBox="0 0 340 290" xmlns="http://www.w3.org/2000/svg">
            <line class="geo-axis" x1="112" y1="110" x2="305" y2="110"/>
            <path class="geo-axis-arrow" d="M 315 110 L 303 105 L 303 115 Z"/>
            <line class="geo-axis" x1="150" y1="275" x2="150" y2="20"/>
            <path class="geo-axis-arrow" d="M 150 10 L 145 22 L 155 22 Z"/>
            <line class="geo-aux" x1="210" y1="20" x2="210" y2="245"/>
            <path class="geo-curve" d="M 138.0 57.2 L 141.0 71.3 L 144.0 84.8 L 147.0 97.7 L 150.0 110.0 L 153.0 121.7 L 156.0 132.8 L 159.0 143.3 L 162.0 153.2 L 165.0 162.5 L 168.0 171.2 L 171.0 179.3 L 174.0 186.8 L 177.0 193.7 L 180.0 200.0 L 183.0 205.7 L 186.0 210.8 L 189.0 215.3 L 192.0 219.2 L 195.0 222.5 L 198.0 225.2 L 201.0 227.3 L 204.0 228.8 L 207.0 229.7 L 210.0 230.0 L 213.0 229.7 L 216.0 228.8 L 219.0 227.3 L 222.0 225.2 L 225.0 222.5 L 228.0 219.2 L 231.0 215.3 L 234.0 210.8 L 237.0 205.7 L 240.0 200.0 L 243.0 193.7 L 246.0 186.8 L 249.0 179.3 L 252.0 171.2 L 255.0 162.5 L 258.0 153.2 L 261.0 143.3 L 264.0 132.8 L 267.0 121.7 L 270.0 110.0 L 273.0 97.7 L 276.0 84.8 L 279.0 71.3 L 282.0 57.2"/>
            <circle class="geo-point" cx="150" cy="110" r="4"/>
            <circle class="geo-point" cx="270" cy="110" r="4"/>
            <circle class="geo-point-2" cx="210" cy="230" r="4.5"/>
            <text class="geo-label-2" x="120" y="42" text-anchor="start">y = x² − 4x</text>
            <text class="geo-label-muted" x="218" y="35" text-anchor="start">x = 2</text>
            <text class="geo-label-muted" x="140" y="235" text-anchor="end">−4</text>
            <text class="geo-label-muted" x="270" y="128" text-anchor="middle">4</text>
            <text class="geo-label-muted" x="222" y="249" text-anchor="start">(2, −4)</text>
            <text class="geo-label-muted" x="318" y="126" text-anchor="middle">x</text>
            <text class="geo-label-muted" x="164" y="25" text-anchor="start">y</text>
          </svg>`, "הגרף של <span class='expr' dir='ltr'>y = x² − 4x</span>: קודקוד <span class='expr' dir='ltr'>(2, −4)</span>, חיתוכים עם ציר x ב־0 וב־4, וציר סימטריה <span class='expr' dir='ltr'>x = 2</span>.", "גרף פרבולה y=x²-4x עם קודקוד, חיתוכי צירים וציר סימטריה"))
      ],
      examples: [
        _ex("מהי קואורדינטת ה־x של קודקוד <span class='expr' dir='ltr'>y = x² − 6x</span>?",
          "3",
          ["x = −b/2a = 6/2.", "= 3."]),
        _ex("היכן פרבולת <span class='expr' dir='ltr'>y = x² − 9</span> חותכת את ציר ה־x?",
          "x = 3 ו־x = −3",
          ["y=0 → x² − 9 = 0.", "x² = 9.", "x = ±3."])
      ],
      formulas: [
        _f("פרבולה", "y = ax² + bx + c"),
        _f("קודקוד", "x = −b / 2a"),
        _f("חיתוך עם x", "פותרים ax²+bx+c = 0")
      ],
      tips: [
        "<span class='expr' dir='ltr'>a &gt; 0</span> — \"מחייכת\"; <span class='expr' dir='ltr'>a &lt; 0</span> — \"עצובה\".",
        "ציר הסימטריה עובר דרך הקודקוד ומחלק את הפרבולה לשני חצאים זהים.",
        "נקודות החיתוך עם ציר x הן בדיוק פתרונות המשוואה."
      ]
    },

    {
      id: "g9-algebraic-fractions",
      title: "שברים אלגבריים",
      icon: "➗",
      tagline: "צמצום עם משתנים",
      desc: "נפשט שברים אלגבריים על־ידי פירוק לגורמים וצמצום גורמים משותפים, ונבין מתי הביטוי מוגדר.",
      tags: ["שברים אלגבריים", "צמצום", "תחום הגדרה", "פירוק"],
      minutes: 17,
      level: "בינוני",
      gens: ["rational-simplify", "factor-common", "factor-trinomial"],
      sections: [
        _s("צמצום שברים אלגבריים",
          "<p>כמו בשברים מספריים, גם בשברים אלגבריים מצמצמים גורמים משותפים — אך רק אחרי שמפרקים למונה ולמכנה לגורמים. אסור לצמצם איברים שאינם גורמים שלמים!</p>",
          "<span class='expr' dir='ltr'>(x²−9)/(x−3) = (x−3)(x+3)/(x−3) = x+3</span>"),
        _s("תחום הגדרה",
          "<p>המכנה אסור שיהיה אפס — אחרת הביטוי לא מוגדר. לכן אחרי הפירוק מסתכלים באילו ערכי x המכנה מתאפס ומציינים אותם כערכים אסורים.</p>",
          "ב־(x+3)/(x−3): x≠3.")
      ],
      examples: [
        _ex("צמצמו <span class='expr' dir='ltr'>(x² − 16)/(x − 4)</span>.",
          "x + 4",
          ["פירוק: x² − 16 = (x−4)(x+4).", "מצמצמים (x−4).", "x + 4."]),
        _ex("פרקו את המונה של <span class='expr' dir='ltr'>(x² + 5x)/(x)</span>.",
          "x(x + 5)",
          ["גורם משותף x.", "x²/x = x, 5x/x = 5.", "x(x+5)."])
      ],
      formulas: [
        _f("צמצום", "מפרקים לגורמים ומבטלים גורם משותף"),
        _f("תחום הגדרה", "מכנה ≠ 0")
      ],
      tips: [
        "אין לצמצם לפני פירוק לגורמים.",
        "גורם = כפל שלם; לא איבר בסכום.",
        "רשמו תמיד את ערכי ה־x האסורים."
      ]
    },

    {
      id: "g9-circle",
      title: "מעגל",
      icon: "⭕",
      tagline: "הצורה המושלמת",
      desc: "נלמד את הנוסחאות להיקף ולשטח מעגל, נכיר רדיוס, קוטר, זוויות מרכזיות ומשיקים.",
      tags: ["מעגל", "רדיוס", "קוטר", "היקף", "שטח"],
      minutes: 16,
      level: "בינוני",
      gens: ["circle-geometry"],
      sections: [
        _s("רדיוס, קוטר והיקף",
          "<p>הקוטר הוא ציר העובר במרכז וקצוותיו על המעגל: קוטר = <span class='expr' dir='ltr'>2r</span>. היקף מעגל הוא <span class='expr' dir='ltr'>C = 2πr</span>, ושטחו <span class='expr' dir='ltr'>S = πr²</span>.</p>",
          "רדיוס 5: היקף 10π, שטח 25π.",
          _fig(`<svg class="geo-svg" viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">
            <circle class="geo-ring" cx="180" cy="135" r="90"/>
            <line class="geo-line-2" x1="90" y1="135" x2="270" y2="135"/>
            <line class="geo-line" x1="180" y1="135" x2="243.6" y2="71.4"/>
            <circle class="geo-point" cx="180" cy="135" r="4"/>
            <circle class="geo-point" cx="90" cy="135" r="3.5"/>
            <circle class="geo-point" cx="270" cy="135" r="3.5"/>
            <circle class="geo-point-2" cx="243.6" cy="71.4" r="3.5"/>
            <text class="geo-label" x="166" y="128" text-anchor="end">O</text>
            <text class="geo-label-2" x="180" y="160" text-anchor="middle">d = 2r</text>
            <text class="geo-label-brand" x="222" y="94" text-anchor="start">r</text>
          </svg>`, "במעגל: הקוטר עובר במרכז ואורכו <span class='expr' dir='ltr'>d = 2r</span>; ההיקף <span class='expr' dir='ltr'>C = 2πr</span> והשטח <span class='expr' dir='ltr'>S = πr²</span>.", "מעגל עם מרכז, קוטר אופקי ורדיוס אלכסוני")),
        _s("זוויות במעגל",
          "<p>מעגל שלם הוא <span class='expr' dir='ltr'>360°</span>. זווית מרכזית נמדדת ביחס לקשת שעליה היא נשענת, ואורך הקשת פרופורציוני לזווית.</p>",
          "קשת של 90° היא רבע מההיקף.",
          _fig(`<svg class="geo-svg" viewBox="0 0 360 260" xmlns="http://www.w3.org/2000/svg">
            <circle class="geo-ring" cx="180" cy="140" r="90"/>
            <path class="geo-sector" d="M 180 140 L 270 140 A 90 90 0 0 0 180 50 Z"/>
            <path class="geo-right" d="M 180 140 L 198 140 L 198 122 L 180 122"/>
            <text class="geo-label-warm" x="216" y="110" text-anchor="start">90°</text>
            <text class="geo-label" x="170" y="154" text-anchor="end">O</text>
          </svg>`, "זווית מרכזית של <span class='expr' dir='ltr'>90°</span> חותכת קשת שהיא רבע מהמעגל.", "מעגל עם גזרה בת 90 מעלות"))
      ],
      examples: [
        _ex("מהו היקף מעגל שרדיוסו 7?",
          "14π",
          ["C = 2πr.", "2π × 7.", "14π."]),
        _ex("מהו שטח מעגל שרדיוסו 6?",
          "36π",
          ["S = πr².", "π × 6².", "36π."])
      ],
      formulas: [
        _f("היקף מעגל", "C = 2πr"),
        _f("שטח מעגל", "S = πr²"),
        _f("מעגל שלם", "360°")
      ],
      tips: [
        "קוטר = 2 × רדיוס — לא להתבלבל.",
        "משאירים π בתוצאה כשלא מבקשים קירוב.",
        "יחידות שטח רבועות, יחידות היקף רגילות."
      ]
    },

    {
      id: "g9-trig",
      title: "טריגונומטריה",
      icon: "📐",
      tagline: "יחסים במשולש ישר־זווית",
      desc: "נכיר sin, cos, tan, נחשב אותם במשולש ישר־זווית ונלמד את הערכים של הזוויות המיוחדות 30°, 45°, 60°.",
      tags: ["טריגונומטריה", "sin", "cos", "tan", "זוויות מיוחדות"],
      minutes: 18,
      level: "בינוני",
      gens: ["trig-ratios", "trig-special"],
      sections: [
        _s("שלושת היחסים",
          "<p>במשולש ישר־זווית, ביחס לזווית θ: <span class='expr' dir='ltr'>sin θ = ממול/יתר</span>, <span class='expr' dir='ltr'>cos θ = סמוך/יתר</span>, <span class='expr' dir='ltr'>tan θ = ממול/סמוך</span>. היתר תמיד המכנה ל־sin ול־cos.</p>",
          "שלשה 3-4-5: sin θ = 3/5, cos θ = 4/5, tan θ = 3/4.",
          _fig(`<svg class="geo-svg" viewBox="0 0 320 240" xmlns="http://www.w3.org/2000/svg">
            <polygon class="geo-shape" points="100,200 260,200 100,80"/>
            <path class="geo-right" d="M 100 200 L 116 200 L 116 184 L 100 184"/>
            <path class="geo-angle" d="M 226 200 A 34 34 0 0 1 232.8 179.6"/>
            <text class="geo-label-brand" x="202" y="184" text-anchor="middle" font-style="italic">θ</text>
            <text class="geo-label" x="84" y="146" text-anchor="middle">3</text>
            <text class="geo-label" x="180" y="222" text-anchor="middle">4</text>
            <text class="geo-label" x="165" y="148" text-anchor="middle">5</text>
          </svg>`, "במשולש ישר־זווית עם ניצבים 3 ו־4 ויתר 5, ביחס לזווית θ: <span class='expr' dir='ltr'>sin θ = 3/5</span>, <span class='expr' dir='ltr'>cos θ = 4/5</span>, <span class='expr' dir='ltr'>tan θ = 3/4</span>.", "משולש ישר-זווית עם ניצבים 3 ו-4, יתר 5 וזווית θ מסומנת")),
        _s("זוויות מיוחדות",
          "<p>יש ערכים שכדאי לדעת בעל פה: <span class='expr' dir='ltr'>sin 30° = 1/2</span>, <span class='expr' dir='ltr'>sin 45° = √2/2</span>, <span class='expr' dir='ltr'>sin 60° = √3/2</span>, ו־<span class='expr' dir='ltr'>tan 45° = 1</span>.</p>",
          "cos 30° = √3/2; cos 60° = 1/2.")
      ],
      examples: [
        _ex("במשולש ישר־זווית, הנצב שמול θ הוא 6 והיתר 10. מהו sin θ?",
          "3/5",
          ["sin θ = ממול / יתר.", "6/10.", "מצטמצם ל־3/5."]),
        _ex("מהו tan 45°?",
          "1",
          ["בזווית 45°, ממול = סמוך.", "לכן היחס 1."])
      ],
      formulas: [
        _f("יחסים", "sin θ = opp/hyp · cos θ = adj/hyp · tan θ = opp/adj"),
        _f("זהות בסיסית", "sin²θ + cos²θ = 1"),
        _f("ערכים מיוחדים", "sin30=1/2, sin45=√2/2, sin60=√3/2")
      ],
      tips: [
        "סדר את הצלעות מול הזווית לפני שמחשבים.",
        "tan = sin/cos — קשר שמועיל לזכור.",
        "בזוויות מיוחדות הערכים חוזרים בסדר קבוע."
      ]
    },

    {
      id: "g9-sequences",
      title: "סדרות",
      icon: "🔢",
      tagline: "מספרים בשורה עם חוק",
      desc: "נכיר סדרות חשבוניות והנדסיות, את ההפרש והמנה, ונלמד לחשב איבר כללי וסכום איברים.",
      tags: ["סדרה", "חשבונית", "הנדסית", "סכום"],
      minutes: 16,
      level: "בינוני",
      gens: ["sequence-arithmetic", "sequence-geometric"],
      sections: [
        _s("סדרה חשבונית",
          "<p>בסדרה חשבונית עוברים בין איברים על־ידי <b>הוספת הפרש</b> קבוע d. האיבר הכללי: <span class='expr' dir='ltr'>aₙ = a₁ + (n−1)d</span>.</p>",
          "2, 5, 8, 11… (d=3): a₅ = 2 + 4·3 = 14."),
        _s("סדרה הנדסית",
          "<p>בסדרה הנדסית עוברים בין איברים על־ידי <b>כפל במנה</b> קבועה q. האיבר הכללי: <span class='expr' dir='ltr'>aₙ = a₁ · qⁿ⁻¹</span>.</p>",
          "3, 6, 12, 24… (q=2): a₅ = 3·2⁴ = 48.")
      ],
      examples: [
        _ex("בסדרה חשבונית a₁=4, d=3. מהו a₆?",
          "19",
          ["a₆ = 4 + (6−1)·3.", "4 + 15.", "19."]),
        _ex("בסדרה הנדסית a₁=2, q=3. מהו a₄?",
          "54",
          ["a₄ = 2 · 3³.", "2 · 27.", "54."])
      ],
      formulas: [
        _f("חשבונית", "aₙ = a₁ + (n−1)d"),
        _f("הנדסית", "aₙ = a₁ · qⁿ⁻¹"),
        _f("סכום חשבונית", "Sₙ = n(a₁ + aₙ)/2")
      ],
      tips: [
        "לסדרה חשבונית — הפרש; להנדסית — מנה.",
        "שימו לב ש־n מתחיל מ־1.",
        "מ־סכום אפשר לשחזר את ההפרש או המנה."
      ]
    },

    {
      id: "g9-functions",
      title: "פונקציות מתקדמות",
      icon: "📈",
      tagline: "כל x מקבל y",
      desc: "נעמיק במושג הפונקציה, בתחום ההגדרה, בהצבה ובקריאה של גרפים.",
      tags: ["פונקציה", "תחום הגדרה", "גרף", "הצבה"],
      minutes: 15,
      level: "בינוני",
      gens: ["function-value", "linear-function"],
      sections: [
        _s("מהי פונקציה?",
          "<p>פונקציה היא כלל שמתאים לכל x ערך y יחיד. כותבים <span class='expr' dir='ltr'>y = f(x)</span>. כדי לחשב ערך — מציבים את x בכללים של הביטוי.</p>",
          "<span class='expr' dir='ltr'>f(x) = x² − 3x</span>: f(4) = 16 − 12 = 4."),
        _s("תחום הגדרה וגרף",
          "<p><b>תחום הגדרה</b> הוא קבוצת ה־x שעבורם הפונקציה מוגדרת. בגרף, כל x מתאים לנקודה אחת — בדיקת קו אנכי מאשרת שזו פונקציה.</p>",
          "ב־1/(x−2) תחום ההגדרה הוא x≠2.")
      ],
      examples: [
        _ex("נתונה <span class='expr' dir='ltr'>f(x) = x² − 2x</span>. חשבו f(5).",
          "15",
          ["5² − 2·5.", "25 − 10.", "15."]),
        _ex("מהו תחום ההגדרה של <span class='expr' dir='ltr'>f(x) = 1/(x−4)</span>?",
          "כל x חוץ מ־4",
          ["המכנה אסור שיהיה 0.", "x − 4 ≠ 0.", "x ≠ 4."])
      ],
      formulas: [
        _f("פונקציה", "y = f(x) — לכל x ערך אחד"),
        _f("הצבה", "מחליפים x בביטוי ומחשבים"),
        _f("תחום הגדרה", "כל ה־x שעבורם הביטוי מוגדר")
      ],
      tips: [
        "f(3) פירושו \"הצב 3 במקום x\".",
        "בדיקת קו אנכי בגרף — אם חותך ביותר מנקודה אחת, זה לא פונקציה.",
        "תחום הגדרה נקבע מהמגבלות: אפס במכנה, שורש שלילי."
      ]
    }

  ]
});
