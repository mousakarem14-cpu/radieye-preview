/* RadiEye v226 — our sections inside the v225 shell.
   Content comes from data.js, which is baked from the app's own data.json, feed.json,
   ladders.json and ar-dicts.js. The Arabic layer is ours (330 interface strings from
   js/ar-dicts.js plus the organ names in data.json), not the kit's demo copy. */

import { createAtlas } from "./atlas.js";

const RD = window.RD;
const LS = { reviewed: "rd226_reviewed", quiz: "rd226_quiz", theme: "rd226_theme", lang: "rd226_lang" };

/* ---------------- small helpers ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = (v) => `<span class="num">${esc(v)}</span>`;
const ratio = (a, b) => `<span class="num">${esc(a)} / ${esc(b)}</span>`;
const readLS = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
const writeLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* our own short labels for the dock and nav, where the app's dictionary string is too long */
const EXTRA_AR = {
  "Anatomy": "التشريح",
  "3D atlas": "المجسّم",
  "3D model": "المجسّم",
  "Layers, poses, cut": "طبقات وأوضاع وقطع",
  "Learn": "تعلّم",
  "Modality ladders": "سلالم التصوير",
  "Spot the error": "اكتشف الخطأ",
  "Every examination, not one": "كل الفحوص، لا فحص واحد",
  "Organs": "الأعضاء",
  "50 organs across 9 systems. Each point opens one organ.": "٥٠ عضوًا في ٩ أجهزة. كل نقطة تفتح عضوًا.",
  "Open organ": "افتح العضو",
  "Read": "اقرأ",
  "Compare": "قارن",
  "Answer": "أجب",
  "Loading": "جارٍ التحميل",
  "Layers & load": "الطبقات والتحميل",
  "Phone safety": "سلامة الهاتف",
  "Our sections, our order": "أقسامنا، بترتيبنا",
  "About this build": "عن هذه النسخة",
  "Privacy & local data": "الخصوصية والبيانات المحلية",
  "What is in, what is not": "ما دخل وما لم يدخل",
  "What we refused from the kit": "ما رفضناه من الحزمة",
  "Search organs, cases, articles, positions": "ابحث في الأعضاء والحالات والمقالات والوضعيات",
  "Nothing matches that.": "لا شيء يطابق ذلك.",
  "Reviewed": "تمت مراجعته",
  "Mastery": "الإتقان",
  "Quiz accuracy": "دقة الاختبار",
  "No questions answered yet.": "لا أسئلة مُجابة بعد.",
  "Open an organ to start": "افتح عضوًا للبدء",
  "This prototype keeps its state on this device only.": "هذه النسخة تحفظ حالتها على هذا الجهاز فقط.",
  "Positioning": "وضعيات التصوير",
  "Criteria": "المعايير",
  "Collimation": "التحديد",
  "Exposure": "التعريض",
  "Question": "سؤال",
  "Teaching note": "ملاحظة تعليمية",
  "What the image shows": "ما تُظهره الصورة",
  "Affected root": "الجذر المصاب",
  "Dermatome": "منطقة الجلد",
  "Myotome": "منطقة العضلات",
  "Reflex": "المنعكس",
  "Expected findings at": "النتائج المتوقعة عند",
  "What the source reports": "ما يذكره المصدر",
  "Correlation point": "نقطة الترابط",
  "Attribution": "الإسناد",
  "Licence": "الترخيص",
  "Pending clinical review": "بانتظار المراجعة السريرية",
  "References": "المراجع",
  "Ranges": "المدى",
  "Common conditions": "الحالات الشائعة",
  "When to see a doctor": "متى تراجع الطبيب",
  "Example exercises (check with a clinician first)": "تمارين مقترحة (راجع طبيبًا أولًا)",
  "All": "الكل",
  "Prototype scope": "نطاق هذه النسخة",
  "Delete all local data": "حذف كل البيانات المحلية",
  "Local data deleted.": "تم حذف البيانات المحلية.",
  "Close": "إغلاق",
  "Model": "المجسّم",
  "Standing": "واقف",
  "Supine": "مستلقٍ",
  "Prone": "منبطح",
  "Right side": "الجانب الأيمن",
  "Left side": "الجانب الأيسر",
  "Modality ladders": "سلالم التصوير",
  "Same patient": "المريض نفسه",
  "Open": "افتح",
  "articles": "مقالًا",
  "organs": "عضوًا",
  "cases": "حالة",
  "positions": "وضعية",
  "topics": "موضوعًا",
  "joints": "مفصلًا",
  "ladders": "سلمًا",
  "Loading the 3D engine…": "جارٍ تحميل محرك الثري دي…",
  "The 3D model could not be loaded. A still image stands in for it.": "تعذر تحميل المجسم ثلاثي الأبعاد.",
  "Body": "الجسم",
  "The model": "المجسّم",
  "Model": "المجسّم",
  "Menu": "القائمة",
  "Other tools": "أدوات أخرى",
  "Quick review": "مراجعة سريعة",
  "questions drawn from the organs, the projections and the error cases. Nothing leaves this device.": "أسئلة من الأعضاء والوضعيات وحالات الخطأ. لا شيء يخرج من هذا الجهاز.",
  "Answers are checked and explained as you go. Your score is kept on this device.": "تُصحح الإجابات وتُشرح أثناء المراجعة. نتيجتك تبقى على هذا الجهاز.",
  "Organs, cases, articles and positions in one field.": "الأعضاء والحالات والمقالات والوضعيات في حقل واحد.",
  "Open a local study, window it and measure on it.": "افتح دراسة محلية وعدّل نافذتها وقس عليها.",
  "Calibrated mm ruler, inside the DICOM viewer.": "مسطرة معايرة بالمليمتر داخل عارض DICOM.",
  "The DICOM viewer is the app's own page, linked here unchanged. It is not rebuilt inside this shell yet.": "عارض DICOM صفحة التطبيق نفسها، مربوط هنا دون تغيير. لم يُبنَ داخل هذه القشرة بعد.",
  "What is stored, and deleting it": "ما يُخزَّن، وحذفه",
  "What is in, what is not, what we refused": "ما دخل وما لم يدخل وما رفضناه",
  "Reading sits off to the side of the tool screens, by design.": "القراءة خارج شاشات الأدوات، وهذا مقصود.",
  "The tool screens carry the navigation: the model, anatomy, imaging, cases and tools. Reading is a smaller way in, from the menu and one row under Anatomy.": "شاشات الأدوات تحمل التنقل: المجسم والتشريح والتصوير والحالات والأدوات. القراءة مدخل أصغر، من القائمة وسطر واحد تحت التشريح.",
  "Control panel": "لوحة التحكم",
  "Free movement": "حركة حرة",
  "Dissection": "التشريح",
  "Skin opacity": "شفافية الجلد",
  "Clear cut": "إزالة القطع",
  "Section cut through the model, front to back.": "قطع في المجسم من الأمام إلى الخلف.",
  "Open the 3D model": "افتح المجسم ثلاثي الأبعاد",
  "on": "ظاهر",
  "min": "دقيقة",
  "reviewed": "مراجعة",
  "correct": "صحيحة",
  "By system": "حسب الجهاز",
  "Clinical pearl": "لؤلؤة سريرية",
  "Level": "المستوى",
  "Type": "النوع",
  "Reading a case": "قراءة الحالة",
  "Six films with a fault. Pick what went wrong.": "ستة أفلام بها خطأ. اختر ما وقع.",
  "Type to search.": "اكتب للبحث.",
  "Correct!": "صحيح!",
  "Incorrect": "غير صحيح.",
  "Cannot show": "لا يُظهر",
  "Wrongly expected": "يُتوقع خطأً",
  "No question for this organ yet.": "لا سؤال لهذا العضو بعد.",
  "image, level, affected root, and what the examination should show.": "الصورة والمستوى والجذر المصاب وما يجب أن يظهره الفحص.",
  "Open a case for the image, the published findings, the textbook expectation for its level, and the teaching point. Every image carries its licence and its attribution.": "افتح الحالة لترى الصورة والنتائج المنشورة والتوقع المرجعي لمستواها والنقطة التعليمية. كل صورة تحمل ترخيصها وإسنادها.",
  "every one approved by the owner, with its licence and its Arabic summary.": "كلها معتمدة من المالكة، مع ترخيصها وملخصها العربي.",
  "core concepts with a reference link each.": "مفاهيم أساسية مع رابط مرجعي لكل منها.",
  "ranges and body regions.": "المدى ومناطق الجسم.",
  "criteria, collimation, exposure and a question for each.": "المعايير والتحديد والتعريض وسؤال لكل وضعية.",
  "the same patient through X-ray, CT and MRI, and what each step can and cannot show.": "المريض نفسه عبر الأشعة والمقطعية والرنين، وما يُظهره كل خطوة وما لا يُظهره.",
  "Licences and authors are printed under every image.": "التراخيص والمؤلفون مطبوعون تحت كل صورة.",
  "Progress, quiz answers and your language and theme stay on this device. No account is required to revise.": "التقدم وإجابات الاختبار واللغة والسمة تبقى على هذا الجهاز. لا حاجة إلى حساب.",
  "Deleting local data removes stored progress and preferences immediately.": "حذف البيانات المحلية يزيل التقدم والتفضيلات المحفوظة فورًا.",
  "An organ counts as explored once you have opened its page. Answering a question about it does not count yet.": "يُعد العضو مستكشفًا بعد فتح صفحته. الإجابة عن سؤال عنه لا تُحسب بعد.",
  "Geometry: BodyParts3D (DBCLS), CC BY 4.0, adapted with MakeHuman (CC0). Rendering and text: RadiEye, © Dr. Zahraa Jamal.": "المجسم: BodyParts3D (DBCLS) بترخيص CC BY 4.0، معدّل بـ MakeHuman (CC0). العرض والنص: RadiEye، © د. زهراء جمال.",
  "Estimated X-ray from 3D view direction — rotate carefully to inspect beam overlap.": "أشعة تقديرية من اتجاه العرض ثلاثي الأبعاد — أدر بعناية لفحص تداخل الشعاع.",
  "Tap a layer to show or hide it and read what it does.": "اضغط طبقة لإظهارها أو إخفائها وقراءة وظيفتها.",
  "The kit's WebGLLifecycleManager caps pixel ratio at 1.5 on a coarse pointer, pauses the render loop when the tab is hidden, and disposes geometry and materials when you leave this screen.": "مدير دورة حياة WebGL من الحزمة يحدّ كثافة البكسل عند 1.5 على شاشة لمس، ويوقف العرض عند إخفاء التبويب، ويحرر الموارد عند مغادرة الشاشة.",
  "Anatomy, 3D atlas, Imaging, Cases, Learn, Progress — the app's own structure. The kit's five destinations are gone, and so is its strip of six chest projections.": "التشريح، المجسم، التصوير، الحالات، تعلّم، تقدمي — بنية التطبيق نفسه. أقسام الحزمة الخمسة ذهبت، ومعها شريط الوضعيات الست للصدر.",
  "sw.js — it precaches the site root and serves the shell cache-first, so a second one would take over the live site's updates. Not shipped here.": "ملف sw.js — يخزّن جذر الموقع مسبقًا ويخدم القشرة من الكاش أولًا، فنسخة ثانية ستستولي على تحديثات الموقع الحقيقي. غير مشمول هنا.",
  "The six-projection chip strip — one examination frozen on the home screen. Replaced by the Imaging section, which covers every examination.": "شريط الوضعيات الست — فحص واحد مجمّد على الشاشة الرئيسية. استُبدل بقسم التصوير الذي يغطي كل الفحوص.",
  "Its Arabic demo copy — header translated, body left in English. Replaced by our own layer from js/ar-dicts.js.": "نسخته العربية التجريبية — الترويسة مترجمة والجسم إنجليزي. استُبدلت بطبقتنا من js/ar-dicts.js.",
  "Tokens: teal accent, surfaces, borders, radii, 66px dock, 56px header, 44px touch target.": "الرموز: لون مميز فيروزي، الأسطح، الحدود، الأنصاف، شريط 66 بكسل، ترويسة 56 بكسل، هدف لمس 44 بكسل.",
  "Card and layout system, light and dark, RTL through logical properties.": "نظام الكروت والتخطيط، الفاتح والداكن، واتجاه RTL عبر الخصائص المنطقية.",
  "WebGLLifecycleManager for the 3D screen — the kit's one piece that answers the phone freeze.": "مدير دورة حياة WebGL لشاشة الثري دي — القطعة الوحيدة في الحزمة التي تعالج تجمّد الهاتف.",
  "The pose rig with joint sliders, the section plane and the dissection tools.": "منظومة الأوضاع بمزالج المفاصل، ومستوى القطع، وأدوات التشريح.",
  "The DICOM viewer (it is its own page in the app) and the spotter exam.": "عارض DICOM (صفحة مستقلة في التطبيق) واختبار التعرف.",
  "Arabic for the positioning and ladder text — those strings are English-only in the app today.": "العربية لنصوص الوضعيات والسلالم — هذه النصوص إنجليزية فقط في التطبيق اليوم.",
  "Prototype for review. Nothing here touches the live site.": "نسخة للمراجعة. لا شيء هنا يمس الموقع الحقيقي.",
  "What we took": "ما أخذناه",
  "What did not come across yet": "ما لم ينتقل بعد",
};

const T = (s) => (LANG === "ar" ? (EXTRA_AR[s] || RD.ar[s] || s) : s);

/* ---------------- state ---------------- */
let LANG = readLS(LS.lang, "en");
let THEME = readLS(LS.theme, "light");
let reviewed = new Set(readLS(LS.reviewed, []));
let quiz = readLS(LS.quiz, { answered: 0, correct: 0, byOrgan: {} });
let atlas = null;
let currentRoute = "anatomy";
let organFilter = "";
let sysFilter = "all";
let articleTopic = "all";
let caseRegion = "all";

/* The product is the tool set: the model, anatomy, imaging and cases carry the navigation.
   Reading and lessons are a separate, quieter way in (menu + one row at the foot of Anatomy). */
const SECTIONS = [
  { key: "atlas", en: "Model", ar: "المجسّم", sub: "Anatomy, poses, layers", icon: "cube", primary: true },
  { key: "learn", en: "Learn", ar: "تعلّم", sub: "Articles & topics", icon: "book" },
  { key: "tools", en: "Tools", ar: "الأدوات", sub: "Quiz, DICOM, search", icon: "tool" },
];
/* reached from inside the model workspace, not from the dock */
const SIDE = [
  { key: "imaging", en: "All imaging", ar: "كل التصوير", sub: "Ladders, positions, error cases" },
  { key: "cases", en: "All cases", ar: "كل الحالات", sub: "Clinical cases" },
  { key: "progress", en: "Progress", ar: "تقدمي", sub: "This device" },
];

const ICONS = {
  map: '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3Z"/><path d="M9 3v15M15 6v15"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
  scan: '<path d="M3 12h18M7 6v12M17 6v12"/>',
  cases: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tool: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9Z"/><path d="M14 6l4-4 3 3-4 4"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">${ICONS[k] || ""}</svg>`;

const SYS_AR = {
  Nervous: "العصبي", Endocrine: "الصمّاوي", Respiratory: "التنفسي", Cardiovascular: "القلبي الوعائي",
  Digestive: "الهضمي", Lymphatic: "اللمفاوي", Urinary: "البولي", Skeletal: "الهيكلي", Muscular: "العضلي",
};
const sysName = (s) => (LANG === "ar" ? (SYS_AR[s] || s) : s);

const SYS_COLOR = {
  Nervous: "#7c6bd6", Endocrine: "#c9822a", Respiratory: "#2f8fb3", Cardiovascular: "#c0433f",
  Digestive: "#a9762a", Lymphatic: "#6f9b46", Urinary: "#a0518f", Skeletal: "#8d9aa5", Muscular: "#c96f63",
};

/* ---------------- i18n + chrome ---------------- */
function applyLang() {
  document.documentElement.lang = LANG;
  document.documentElement.dir = LANG === "ar" ? "rtl" : "ltr";
  $("#lang-en").setAttribute("aria-pressed", String(LANG === "en"));
  $("#lang-ar").setAttribute("aria-pressed", String(LANG === "ar"));
  $("#theme-toggle").textContent = THEME === "dark" ? T("Light") : T("Dark");
  $("#theme-toggle").setAttribute("aria-pressed", String(THEME === "dark"));
  renderNav();
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", THEME);
  $("#theme-toggle").textContent = THEME === "dark" ? T("Light") : T("Dark");
  $("#theme-toggle").setAttribute("aria-pressed", String(THEME === "dark"));
}

function renderNav() {
  const dnav = $("#desktop-nav");
  dnav.innerHTML = SECTIONS.map((s) => {
    const label = LANG === "ar" ? s.ar : s.en;
    const sub = LANG === "ar" ? s.en : s.ar;
    return `<button type="button" data-nav="${s.key}" class="${currentRoute === s.key ? "active" : ""}">${esc(label)}<small>${esc(sub)}</small></button>`;
  }).join("");
  $$("#desktop-nav [data-nav]").forEach((b) => b.addEventListener("click", () => go(b.dataset.nav)));

  const dock = $("#mobile-dock");
  dock.innerHTML = SECTIONS.map((s) => {
    const label = LANG === "ar" ? s.ar : s.en;
    return `<button type="button" data-nav="${s.key}" class="${currentRoute === s.key ? "active" : ""}" aria-current="${currentRoute === s.key ? "page" : "false"}">${icon(s.icon)}<span>${esc(label)}</span></button>`;
  }).join("");
  $$("#mobile-dock [data-nav]").forEach((b) => b.addEventListener("click", () => go(b.dataset.nav)));
}

/* ---------------- routing ---------------- */
function go(route) {
  if (location.hash !== `#/${route}`) { location.hash = `#/${route}`; return; }
  render();
}

function routeFromHash() {
  const m = (location.hash || "").match(/^#\/([a-z]+)/);
  const r = m ? m[1] : "atlas";
  return r === "model" ? "atlas" : r;
}

const ALL_ROUTES = [...SECTIONS.map((s) => s.key), ...SIDE.map((s) => s.key)];

function render() {
  const route = routeFromHash();
  if (!ALL_ROUTES.includes(route)) { location.hash = "#/atlas"; return; }
  if (atlas && route !== "atlas") { atlas.dispose(); atlas = null; }
  currentRoute = route;
  renderNav();
  const root = $("#screen-root");
  root.innerHTML = {
    atlas: atlasScreen, imaging: imagingScreen,
    cases: casesScreen, tools: toolsScreen, learn: learnScreen, progress: progressScreen,
  }[route]();
  wireScreen(route);
  window.scrollTo(0, 0);
  runDiag();
}

/* ---------------- anatomy ---------------- */
function organById(id) { return RD.organs.find((o) => o.id === id); }
function organName(o) { return LANG === "ar" && o.ar ? o.ar : o.en; }

function mapSvg() {
  const organs = RD.organs.map((o) => {
    const color = SYS_COLOR[o.sys] || "#8d9aa5";
    const dim = sysFilter !== "all" && o.sys !== sysFilter;
    const shapes = o.svg.map((s) => {
      const attrs = s.attrs || "";
      return `<${s.tag} ${attrs} fill="${color}" fill-opacity="${dim ? 0.12 : 0.72}" class="organ${dim ? " dim" : ""}" data-organ="${o.id}" role="button" tabindex="0" aria-label="${esc(organName(o))}"></${s.tag}>`;
    }).join("");
    return `<g>${shapes}</g>`;
  }).join("");
  return `<svg id="body-map" viewBox="0 0 200 480" role="group" aria-label="${esc(T("Body map"))}" class="${sysFilter !== "all" ? "has-focus" : ""}">
    <ellipse class="sil" cx="100" cy="42" rx="26" ry="31"></ellipse>
    <path class="sil" d="M84 70H116V94C134 98 146 102 150 110C150 130 138 168 136 200C134 226 140 246 144 262L104 276H96L56 262C60 246 66 226 64 200C62 168 50 130 50 110C54 102 66 98 84 94Z"></path>
    <path class="limb" d="M62 112L46 200M46 200L36 290M36 290L32 332M138 112L154 200M154 200L164 290M164 290L168 332M80 262L78 348M78 348L80 440M120 262L122 348M122 348L120 440"></path>
    ${organs}
  </svg>`;
}

function organRows() {
  const q = organFilter.trim().toLowerCase();
  const list = RD.organs.filter((o) => {
    if (sysFilter !== "all" && o.sys !== sysFilter) return false;
    if (!q) return true;
    return (o.en + " " + (o.ar || "") + " " + o.sys + " " + o.sum).toLowerCase().includes(q);
  });
  if (!list.length) return `<p class="small">${esc(T("Nothing matches that."))}</p>`;
  return list.map((o) => `<button type="button" class="list-row" data-organ="${o.id}">
    <span class="row-main"><b>${esc(organName(o))}</b><small>${esc(sysName(o.sys))}${o.ar && LANG !== "ar" ? " · " + esc(o.ar) : ""}${reviewed.has(o.id) ? " · ✓" : ""}</small></span>
    <span class="row-chev" aria-hidden="true">›</span>
  </button>`).join("");
}

/* ---------------- atlas ---------------- */
let modelTab = "model";

function atlasScreen() {
  const layers = ["Skin", "Skeleton", "Organs", "Muscles", "Vessels"];
  const modelMeta = (label) => RD.models.find((m) => m.label === label && m.file.startsWith("male"));
  const rows = layers.map((l) => {
    const m = modelMeta(l);
    const size = m ? `${Math.round(m.bytes / 1024)} KB` : "";
    const on = l === "Skin" || l === "Skeleton";
    return `<div class="layer-row">
      <span class="layer-name">${esc(T(l) || l)}<small>${esc(size)}</small></span>
      <input type="checkbox" data-layer="${l}" ${on ? "checked" : ""} aria-label="${esc(l)}">
    </div>`;
  }).join("");

  const tab = (k, label) => `<button type="button" class="tab" role="tab" aria-selected="${modelTab === k}" data-mtab="${k}">${esc(T(label))}</button>`;

  return `<div class="grid">
    <section class="card">
      <span class="eyebrow">${esc(T("Anatomy space"))}</span>
      <h2>${esc(T("The model"))}</h2>
      <div class="tabs" role="tablist">${tab("model", "Model")}${tab("map", "Body map")}${tab("organs", "Organs")}</div>

      <div id="panel-model" ${modelTab === "model" ? "" : "hidden"}>
        <p class="muted">${esc(T("Drag to rotate · pinch or scroll to zoom"))}</p>
        <div class="stage" id="atlas-stage"><canvas id="atlas-canvas"></canvas><span class="stage-hint">${esc(T("Drag to rotate · pinch or scroll to zoom"))}</span></div>
        <div class="toolbar"><span class="label">${esc(T("Free movement"))}</span>
          <button type="button" class="chip" id="at-auto" aria-pressed="false">${esc(T("Auto-rotate"))}</button>
          <button type="button" class="chip" id="at-reset">${esc(T("Reset view"))}</button>
          <button type="button" class="chip" id="at-zin">${esc(T("Zoom in"))}</button>
          <button type="button" class="chip" id="at-zout">${esc(T("Zoom out"))}</button>
        </div>
        <p class="loading-line" id="atlas-status"></p>
      </div>

      <div id="panel-map" ${modelTab === "map" ? "" : "hidden"}>
        <p class="muted">${esc(T("50 organs across 9 systems. Each point opens one organ."))}</p>
        <div class="chip-row" role="group" aria-label="${esc(T("System"))}">${sysChips()}</div>
        <div class="map-wrap">${mapSvg()}<span class="map-hint">${esc(T("Each point opens one organ"))}</span></div>
        <div class="legend">${sysLegend()}</div>
      </div>

      <div id="panel-organs" ${modelTab === "organs" ? "" : "hidden"}>
        <p class="muted">${esc(T("Pick an organ by name if you do not know where it is on the body."))}</p>
        <input class="search" id="organ-q" type="search" placeholder="${esc(T("Type an organ name…"))}" value="${esc(organFilter)}" autocomplete="off" aria-label="${esc(T("Search organs and notes"))}">
        <div class="list scroll-y" id="organ-list">${organRows()}</div>
      </div>

      <div class="list" style="margin-top:16px">
        <a class="list-row" href="#/imaging"><span class="row-main"><b>${esc(T("All imaging"))}</b><small>${num(RD.ladders.length)} ${esc(T("ladders"))} · ${num(RD.positions.length)} ${esc(T("positions"))}</small></span><span class="row-chev" aria-hidden="true">›</span></a>
        <a class="list-row" href="#/cases"><span class="row-main"><b>${esc(T("All cases"))}</b><small>${num(RD.cases.length)} ${esc(T("cases"))}</small></span><span class="row-chev" aria-hidden="true">›</span></a>
      </div>
      <p class="credit-meta">${esc(T("Geometry: BodyParts3D (DBCLS), CC BY 4.0, adapted with MakeHuman (CC0). Rendering and text: RadiEye, © Dr. Zahraa Jamal."))}</p>
    </section>

    <aside class="card">
      <h2>${esc(T("Control panel"))}</h2>
      <h3>${esc(T("Poses"))}</h3>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip active" data-pose="stand">${esc(T("Standing"))}</button>
        <button type="button" class="chip" data-pose="supine">${esc(T("Supine"))}</button>
        <button type="button" class="chip" data-pose="prone">${esc(T("Prone"))}</button>
        <button type="button" class="chip" data-pose="rlat">${esc(T("Right side"))}</button>
        <button type="button" class="chip" data-pose="llat">${esc(T("Left side"))}</button>
      </div>
      <div class="toolbar"><span class="label">${esc(T("Imaging"))}</span>
        <button type="button" class="chip active" data-look="model">${esc(T("Model"))}</button>
        <button type="button" class="chip" data-look="xray">X-ray</button>
        <button type="button" class="chip" data-look="ct">CT</button>
        <button type="button" class="chip" data-look="mri">MRI</button>
        <button type="button" class="chip" data-look="us">US</button>
      </div>
      <div class="toolbar"><span class="label">${esc(T("Body"))}</span>
        <button type="button" class="chip active" data-gender="male">${esc(T("Male"))}</button>
        <button type="button" class="chip" data-gender="female">${esc(T("Female"))}</button>
      </div>
      <h3>${esc(T("Layers"))}</h3>
      ${rows}
      <label class="small" style="display:block;margin-top:10px">${esc(T("Skin opacity"))}
        <input type="range" id="at-opacity" min="10" max="100" value="100" style="width:100%;accent-color:var(--accent)">
      </label>
      <h3>${esc(T("Dissection"))}</h3>
      <p class="small" style="margin-top:0">${esc(T("Section cut through the model, front to back."))}</p>
      <input type="range" id="at-cut" min="0" max="100" value="0" style="width:100%;accent-color:var(--accent)" aria-label="${esc(T("Section cut"))}">
      <div class="toolbar"><button type="button" class="chip" id="at-cut-clear">${esc(T("Clear cut"))}</button></div>
      <div class="callout"><b>${esc(T("Phone safety"))}</b><br>${esc(T("The kit's WebGLLifecycleManager caps pixel ratio at 1.5 on a coarse pointer, pauses the render loop when the tab is hidden, and disposes geometry and materials when you leave this screen."))}</div>
    </aside>
  </div>`;
}

function sysChips() {
  const counts = {};
  RD.organs.forEach((o) => { counts[o.sys] = (counts[o.sys] || 0) + 1; });
  const systems = Object.keys(counts).sort();
  return [`<button type="button" class="chip${sysFilter === "all" ? " active" : ""}" data-sys="all">${esc(T("All"))}<span class="count">${num(RD.organs.length)}</span></button>`]
    .concat(systems.map((s) => `<button type="button" class="chip${sysFilter === s ? " active" : ""}" data-sys="${esc(s)}">${esc(sysName(s))}<span class="count">${num(counts[s])}</span></button>`))
    .join("");
}

function sysLegend() {
  const systems = [...new Set(RD.organs.map((o) => o.sys))].sort();
  return systems.map((s) => `<span><i style="background:${SYS_COLOR[s] || "#8d9aa5"}"></i>${esc(sysName(s))}</span>`).join("");
}

function wireAtlas() {
  const canvas = $("#atlas-canvas");
  const stage = $("#atlas-stage");
  if (!canvas || !stage) return;
  try {
    atlas = createAtlas({
      canvas,
      onStatus: (m) => { const el = $("#atlas-status"); if (el) el.textContent = m; },
    });
    atlas.start();
    $$("[data-layer]").forEach((cb) => cb.addEventListener("change", () => atlas.setLayer(cb.dataset.layer, cb.checked)));
    $$("[data-pose]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-pose]").forEach((x) => x.classList.toggle("active", x === b));
      atlas.setPose(b.dataset.pose);
    }));
    $$("[data-look]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-look]").forEach((x) => x.classList.toggle("active", x === b));
      atlas.setLook(b.dataset.look);
    }));
    $$("[data-gender]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-gender]").forEach((x) => x.classList.toggle("active", x === b));
      atlas.setGender(b.dataset.gender);
    }));
    const auto = $("#at-auto");
    if (auto) auto.addEventListener("click", () => {
      const on = auto.getAttribute("aria-pressed") !== "true";
      auto.setAttribute("aria-pressed", String(on));
      auto.classList.toggle("active", on);
      atlas.setAutoRotate(on);
    });
    if ($("#at-reset")) $("#at-reset").addEventListener("click", () => atlas.resetView());
    if ($("#at-zin")) $("#at-zin").addEventListener("click", () => atlas.zoom(0.85));
    if ($("#at-zout")) $("#at-zout").addEventListener("click", () => atlas.zoom(1.18));
    const op = $("#at-opacity");
    if (op) op.addEventListener("input", () => atlas.setOpacity(Number(op.value) / 100));
    const cut = $("#at-cut");
    if (cut) cut.addEventListener("input", () => atlas.setCut(Number(cut.value) === 0 ? null : Number(cut.value)));
    if ($("#at-cut-clear")) $("#at-cut-clear").addEventListener("click", () => { if (cut) cut.value = 0; atlas.setCut(null); });
  } catch (e) {
    stage.innerHTML = `<p class="stage-msg">${esc(T("The 3D model could not be loaded. A still image stands in for it."))}</p>`;
  }
}

/* ---------------- imaging ---------------- */
function imagingScreen() {
  const ladders = RD.ladders.map((l) => `<details class="ladder">
    <summary>${esc(l.path)} ${l.same ? `<span class="badge">${esc(T("Same patient"))}</span>` : ""}</summary>
    <p class="credit-meta">${esc(l.lic)} · ${esc(l.credit)}</p>
    ${l.steps.map((s) => `<div class="step">
      <h4>${esc(s.mod)}</h4>
      ${s.file ? `<figure class="figure"><img src="../${esc(s.file)}" alt="${esc(s.mod)}" loading="lazy" decoding="async"></figure>` : ""}
      <dl>
        <dt>${esc(T("What the image shows"))}</dt><dd>${esc(s.shows)}</dd>
        <dt>${esc(T("Cannot show"))}</dt><dd>${esc(s.cannot)}</dd>
        <dt>${esc(T("Wrongly expected"))}</dt><dd>${esc(s.wrong)}</dd>
      </dl>
      ${s.caveat ? `<p class="small">${esc(s.caveat)}</p>` : ""}
      <p class="attribution">${esc(s.author)} · ${esc(s.lic)}${s.src ? ` · <a href="${esc(s.src)}" target="_blank" rel="noopener">source</a>` : ""}</p>
    </div>`).join("")}
  </details>`).join("");

  const positions = RD.positions.map((p) => `<button type="button" class="list-row" data-position="${p.id}">
    <span class="row-main"><b>${esc(p.title)}</b><small>${esc(p.sum)}</small></span>
    <span class="row-chev" aria-hidden="true">›</span></button>`).join("");

  const errs = RD.errCases.map((c, i) => `<div class="step">
    <h4>${esc(c.proj)}</h4>
    <p class="small">${esc(c.scenario)}</p>
    <div class="opts" data-err="${i}">
      ${c.opts.map((o, j) => `<button type="button" class="opt" data-opt="${j}">${esc(o)}</button>`).join("")}
    </div>
    <p class="feedback" data-fb="${i}"></p>
  </div>`).join("");

  return `<div class="grid wide">
    <section class="card">
      <span class="eyebrow">${esc(T("Imaging"))}</span>
      <h2>${esc(T("Modality ladders"))}</h2>
      <p class="muted">${esc(T("Every examination, not one"))}: ${num(RD.ladders.length)} ${esc(T("ladders"))} — ${esc(T("the same patient through X-ray, CT and MRI, and what each step can and cannot show."))}</p>
      ${ladders}
      <p class="credit-meta">${esc(T("Licences and authors are printed under every image."))}</p>
    </section>
    <section class="card">
      <h2>${esc(T("Positioning"))}</h2>
      <p class="muted">${num(RD.positions.length)} ${esc(T("positions"))} — ${esc(T("criteria, collimation, exposure and a question for each."))}</p>
      <div class="list">${positions}</div>
    </section>
    <section class="card">
      <h2>${esc(T("Spot the error"))}</h2>
      <p class="muted">${esc(T("Six films with a fault. Pick what went wrong."))}</p>
      ${errs}
    </section>
  </div>`;
}

/* ---------------- cases ---------------- */
function casesScreen() {
  const regions = ["all", ...new Set(RD.cases.map((c) => c.region))];
  const chips = regions.map((r) => `<button type="button" class="chip${caseRegion === r ? " active" : ""}" data-region="${esc(r)}">${esc(r === "all" ? T("All") : r)}</button>`).join("");
  const list = RD.cases.filter((c) => caseRegion === "all" || c.region === caseRegion);
  const cards = list.map((c) => `<button type="button" class="list-row" data-case="${esc(c.id)}">
    <img class="thumb" src="../${esc(c.img)}" alt="" loading="lazy" decoding="async">
    <span class="row-main"><b>${esc(c.title)}</b><small>${esc(c.level)} · ${esc(c.type)}</small></span>
    <span class="row-chev" aria-hidden="true">›</span></button>`).join("");
  return `<div class="grid">
    <section class="card">
      <span class="eyebrow">${esc(T("Clinical Cases"))}</span>
      <h2>${esc(T("Cases"))}</h2>
      <p class="muted">${num(RD.cases.length)} ${esc(T("cases"))} — ${esc(T("image, level, affected root, and what the examination should show."))}</p>
      <div class="chip-row">${chips}</div>
      <div class="list">${cards}</div>
    </section>
    <aside class="card">
      <h2>${esc(T("Reading a case"))}</h2>
      <p class="muted">${esc(T("Open a case for the image, the published findings, the textbook expectation for its level, and the teaching point. Every image carries its licence and its attribution."))}</p>
      <div class="callout">${esc(T("For educational use only. Check protocols with your institution."))}</div>
    </aside>
  </div>`;
}

/* ---------------- learn ---------------- */
function learnScreen() {
  const topics = [...new Set(RD.articles.map((a) => a.topic))].sort();
  const counts = {};
  RD.articles.forEach((a) => { counts[a.topic] = (counts[a.topic] || 0) + 1; });
  const chips = [`<button type="button" class="chip${articleTopic === "all" ? " active" : ""}" data-topic="all">${esc(T("All"))}<span class="count">${num(RD.articles.length)}</span></button>`]
    .concat(topics.map((t) => `<button type="button" class="chip${articleTopic === t ? " active" : ""}" data-topic="${esc(t)}">${esc(t)}<span class="count">${num(counts[t])}</span></button>`)).join("");
  const list = RD.articles.filter((a) => articleTopic === "all" || a.topic === articleTopic)
    .map((a) => `<button type="button" class="list-row" data-article="${esc(a.id)}">
      <span class="row-main"><b>${esc(a.title)}</b><small>${esc(a.topic)} · ${num(a.min)} ${esc(T("min"))} · ${esc(a.date)}</small></span>
      <span class="row-chev" aria-hidden="true">›</span></button>`).join("");

  const topicsHtml = Object.entries(RD.topics).map(([k, t]) => `<details class="ladder">
    <summary>${esc(t.name)}</summary>
    <p class="small">${esc(t.summary)}</p>
    <p class="small">${esc(t.notes)}</p>
    ${(t.links || []).map((l) => `<p class="attribution"><a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}</a></p>`).join("")}
  </details>`).join("");

  const phys = Object.entries(RD.phys).map(([k, j]) => `<div class="step">
    <h4>${esc(j.name)}</h4>
    <p class="small">${esc(j.info)}</p>
    <dl>${(j.ranges || []).map(([n, r]) => `<dt>${esc(n)}</dt><dd>${num(r[0])}–${num(r[1])}°</dd>`).join("")}</dl>
  </div>`).join("");

  const regions = Object.entries(RD.regions).map(([k, r]) => `<details class="ladder">
    <summary>${esc(r.name)}</summary>
    <dl>
      <dt>${esc(T("Common conditions"))}</dt><dd>${esc(r.conditions.join(", "))}</dd>
      <dt>${esc(T("Example exercises (check with a clinician first)"))}</dt><dd>${esc(r.ideas.join(", "))}</dd>
      <dt>${esc(T("When to see a doctor"))}</dt><dd>${esc(r.seek)}</dd>
    </dl>
  </details>`).join("");

  return `<div class="grid wide">
    <section class="card">
      <span class="eyebrow">${esc(T("Learning Lab"))}</span>
      <h2>${esc(T("Articles"))}</h2>
      <p class="muted">${num(RD.articles.length)} ${esc(T("articles"))} — ${esc(T("every one approved by the owner, with its licence and its Arabic summary."))}</p>
      <div class="chip-row">${chips}</div>
      <div class="list">${list}</div>
    </section>
    <section class="card">
      <h2>${esc(T("Topics"))}</h2>
      <p class="muted">${num(Object.keys(RD.topics).length)} ${esc(T("topics"))} — ${esc(T("core concepts with a reference link each."))}</p>
      ${topicsHtml}
    </section>
    <section class="card">
      <h2>${esc(T("Physiology"))}</h2>
      <p class="muted">${num(Object.keys(RD.phys).length)} ${esc(T("joints"))} — ${esc(T("ranges and body regions."))}</p>
      ${phys}
      <h3>${esc(T("Body regions"))}</h3>
      ${regions}
    </section>
  </div>`;
}

/* ---------------- progress ---------------- */
function progressScreen() {
  const total = RD.organs.length;
  const done = reviewed.size;
  const pct = Math.round((done / total) * 100);
  const acc = quiz.answered ? Math.round((quiz.correct / quiz.answered) * 100) : 0;
  const bySys = {};
  RD.organs.forEach((o) => {
    bySys[o.sys] = bySys[o.sys] || { total: 0, done: 0 };
    bySys[o.sys].total++;
    if (reviewed.has(o.id)) bySys[o.sys].done++;
  });
  const sysRows = Object.entries(bySys).map(([s, v]) => `<div class="progress-wrap">
    <div class="progress-label"><span>${esc(sysName(s))}</span><span>${ratio(v.done, v.total)}</span></div>
    <div class="progress-track"><div class="progress-fill" style="width:${Math.round((v.done / v.total) * 100)}%"></div></div>
  </div>`).join("");

  return `<div class="grid">
    <section class="card">
      <span class="eyebrow">${esc(T("My progress"))}</span>
      <h2>${esc(T("Progress"))}</h2>
      <p class="muted">${esc(T("An organ counts as explored once you have opened its page. Answering a question about it does not count yet."))}</p>
      <div class="progress-wrap">
        <div class="progress-label"><span>${esc(T("Reviewed"))}</span><span>${ratio(done, total)} ${esc(T("reviewed"))} · <span class="num">${num(pct)}%</span></span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="progress-wrap">
        <div class="progress-label"><span>${esc(T("Quiz accuracy"))}</span><span>${ratio(quiz.correct, quiz.answered)} ${esc(T("correct"))} · <span class="num">${num(acc)}%</span></span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${acc}%"></div></div>
      </div>
      <h3>${esc(T("By system"))}</h3>
      ${sysRows}
    </section>
    <aside class="card">
      <h2>${esc(T("Privacy & local data"))}</h2>
      <div class="privacy-copy">
        <p>${esc(T("Progress, quiz answers and your language and theme stay on this device. No account is required to revise."))}</p>
        <p>${esc(T("Deleting local data removes stored progress and preferences immediately."))}</p>
      </div>
      <div class="row-actions">
        <button type="button" class="btn-danger-outline" id="delete-data">${esc(T("Delete all local data"))}</button>
      </div>
      <div class="status-note" id="delete-status" aria-live="polite"></div>
      <p class="credit-meta">${esc(T("This prototype keeps its state on this device only."))}</p>
    </aside>
  </div>`;
}

/* ---------------- tools ---------------- */
let quizRun = null;

function questionPool() {
  const pool = [];
  RD.organs.forEach((o) => {
    if (o.q && o.q.opts) pool.push({ q: o.q, tag: organName(o), kind: "organ", id: o.id });
    if (o.q2 && o.q2.opts) pool.push({ q: o.q2, tag: organName(o), kind: "organ", id: o.id });
  });
  RD.positions.forEach((p) => { if (p.q && p.q.opts) pool.push({ q: p.q, tag: p.title, kind: "position", id: p.id }); });
  RD.errCases.forEach((c, i) => pool.push({ q: { text: c.scenario, opts: c.opts, ans: c.ans, exp: c.why }, tag: c.proj, kind: "error", id: i }));
  return pool;
}

function toolsScreen() {
  return `<div class="grid">
    <section class="card">
      <span class="eyebrow">${esc(T("Quick review (10 Qs)"))}</span>
      <h2>${esc(T("Quick review"))}</h2>
      <p class="muted">${num(10)} ${esc(T("questions drawn from the organs, the projections and the error cases. Nothing leaves this device."))}</p>
      <div id="quiz-box">${quizBody()}</div>
    </section>
    <aside class="card">
      <h2>${esc(T("Other tools"))}</h2>
      <div class="list">
        <button type="button" class="list-row" id="tool-search">
          <span class="row-main"><b>${esc(T("Search"))}</b><small>${esc(T("Organs, cases, articles and positions in one field."))}</small></span>
          <span class="row-chev" aria-hidden="true">›</span>
        </button>
        <a class="list-row" href="../dicom-viewer.html">
          <span class="row-main"><b>${esc(T("DICOM Viewer (local)"))}</b><small>${esc(T("Open a local study, window it and measure on it."))}</small></span>
          <span class="row-chev" aria-hidden="true">›</span>
        </a>
        <a class="list-row" href="../dicom-viewer.html#measure">
          <span class="row-main"><b>${esc(T("Measurements"))}</b><small>${esc(T("Calibrated mm ruler, inside the DICOM viewer."))}</small></span>
          <span class="row-chev" aria-hidden="true">›</span>
        </a>
      </div>
      <p class="credit-meta">${esc(T("The DICOM viewer is the app's own page, linked here unchanged. It is not rebuilt inside this shell yet."))}</p>
    </aside>
  </div>`;
}

function quizBody() {
  if (!quizRun) {
    return `<button type="button" class="btn" id="quiz-start">${esc(T("Start 10-question review"))}</button>
      <p class="small">${esc(T("Answers are checked and explained as you go. Your score is kept on this device."))}</p>`;
  }
  const { items, i, correct, answered } = quizRun;
  if (i >= items.length) {
    return `<h3>${esc(T("Session complete"))}</h3>
      <p class="muted">${num(correct)} / ${num(items.length)} ${esc(T("correct"))} · <span class="num">${num(Math.round((correct / items.length) * 100))}%</span></p>
      <div class="progress-track"><div class="progress-fill" style="width:${Math.round((correct / items.length) * 100)}%"></div></div>
      <div class="row-actions" style="margin-top:14px"><button type="button" class="btn" id="quiz-again">${esc(T("New 10 questions"))}</button></div>`;
  }
  const item = items[i];
  const q = item.q;
  return `<p class="small">${num(i + 1)} / ${num(items.length)} · ${esc(item.tag)}</p>
    <p class="quiz-q">${esc(q.text)}</p>
    <div class="opts" id="quiz-opts">${q.opts.map((o, j) => `<button type="button" class="opt" data-opt="${j}">${esc(o)}</button>`).join("")}</div>
    <p class="feedback" id="quiz-fb">${answered ? esc(q.exp) : ""}</p>
    <div class="row-actions" style="margin-top:12px">${answered ? `<button type="button" class="btn" id="quiz-next">${esc(T("Next Question →"))}</button>` : ""}</div>`;
}

function wireTools() {
  const start = $("#quiz-start");
  if (start) start.addEventListener("click", () => {
    const pool = questionPool();
    const picked = [];
    const copy = pool.slice();
    while (picked.length < 10 && copy.length) picked.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    quizRun = { items: picked, i: 0, correct: 0, answered: false };
    $("#quiz-box").innerHTML = quizBody();
    wireTools();
  });
  const again = $("#quiz-again");
  if (again) again.addEventListener("click", () => { quizRun = null; $("#quiz-box").innerHTML = quizBody(); wireTools(); });
  $$("#quiz-opts .opt").forEach((b) => b.addEventListener("click", () => {
    if (quizRun.answered) return;
    const q = quizRun.items[quizRun.i].q;
    const right = Number(b.dataset.opt) === q.ans;
    quizRun.answered = true;
    if (right) { quizRun.correct++; quiz.correct++; }
    quiz.answered++;
    writeLS(LS.quiz, quiz);
    $$("#quiz-opts .opt").forEach((x, j) => { x.dataset.state = j === q.ans ? "right" : (x === b ? "wrong" : ""); });
    $("#quiz-fb").textContent = (right ? T("Correct!") : T("Incorrect")) + " " + q.exp;
    $("#quiz-box").innerHTML = quizBody();
    wireTools();
  }));
  const next = $("#quiz-next");
  if (next) next.addEventListener("click", () => {
    quizRun.i++; quizRun.answered = false;
    $("#quiz-box").innerHTML = quizBody();
    wireTools();
  });
  const ts = $("#tool-search");
  if (ts) ts.addEventListener("click", searchSheet);
}

/* ---------------- sheets ---------------- */
function openSheet(eyebrow, title, body, wide) {
  $("#sheet-eyebrow").textContent = eyebrow || "";
  $("#sheet-title").textContent = title || "";
  $("#sheet-body").innerHTML = body || "";
  $("#sheet-panel").classList.toggle("lg", !!wide);
  $("#sheet").classList.add("open");
  $("#sheet-close").focus();
}
function closeSheet() { $("#sheet").classList.remove("open"); }

function organSheet(id) {
  const o = organById(id);
  if (!o) return;
  reviewed.add(id);
  writeLS(LS.reviewed, [...reviewed]);

  const orgCases = RD.cases.filter((c) => c.organ === o.id || (c.region && o.reg && c.region === o.reg));
  const orgArticles = RD.articles.filter((a) => (a.organs || []).includes(o.id));

  const tabs = ["Read", "Imaging", "Cases", "Learn"];
  const read = `<p class="small">${esc(o.sum)}</p>
    ${o.cn ? `<div class="callout"><b>${esc(T("Clinical pearl"))}</b><br>${esc(o.cn)}</div>` : ""}
    <p class="attribution">${esc(T("RadiEye editorial, pending clinical review."))}</p>`;
  const imaging = `<dl class="step">
      <dt>X-ray</dt><dd>${esc(o.xr)}</dd>
      <dt>CT</dt><dd>${esc(o.ct)}</dd>
      <dt>MRI</dt><dd>${esc(o.mr)}</dd>
      <dt>Ultrasound</dt><dd>${esc(o.us)}</dd>
    </dl>
    <div class="list" style="margin-top:10px"><a class="list-row" href="#/imaging" data-close="1">
      <span class="row-main"><b>${esc(T("All imaging"))}</b><small>${num(RD.ladders.length)} ${esc(T("ladders"))} · ${num(RD.positions.length)} ${esc(T("positions"))}</small></span>
      <span class="row-chev" aria-hidden="true">›</span></a></div>`;
  const cases = orgCases.length ? `<div class="list">${orgCases.map((c) => `<button type="button" class="list-row" data-ocase="${esc(c.id)}">
      <img class="thumb" src="../${esc(c.img)}" alt="" loading="lazy">
      <span class="row-main"><b>${esc(c.title)}</b><small>${esc(c.level)}</small></span>
      <span class="row-chev" aria-hidden="true">›</span></button>`).join("")}</div>`
    : `<p class="small">${esc(T("No case for this organ yet."))}</p>
       <div class="list"><a class="list-row" href="#/cases" data-close="1"><span class="row-main"><b>${esc(T("All cases"))}</b><small>${num(RD.cases.length)}</small></span><span class="row-chev" aria-hidden="true">›</span></a></div>`;
  const learn = orgArticles.length ? `<div class="list">${orgArticles.slice(0, 10).map((a) => `<button type="button" class="list-row" data-oarticle="${esc(a.id)}">
      <span class="row-main"><b>${esc(a.title)}</b><small>${esc(a.topic)} · ${num(a.min)} ${esc(T("min"))}</small></span>
      <span class="row-chev" aria-hidden="true">›</span></button>`).join("")}</div>`
    : `<p class="small">${esc(T("Nothing written about this organ yet."))}</p>
       <div class="list"><a class="list-row" href="#/learn" data-close="1"><span class="row-main"><b>${esc(T("Learn"))}</b><small>${num(RD.articles.length)} ${esc(T("articles"))}</small></span><span class="row-chev" aria-hidden="true">›</span></a></div>`;

  const q = o.q;
  const answerBlock = q ? `<p class="quiz-q">${esc(q.text)}</p>
    <div class="opts" data-quiz="organ">${q.opts.map((op, i) => `<button type="button" class="opt" data-opt="${i}">${esc(op)}</button>`).join("")}</div>
    <p class="feedback" id="q-fb"></p>` : "";

  const body = `<div class="tabs" role="tablist">
      ${tabs.map((t, i) => `<button type="button" class="tab" role="tab" aria-selected="${i === 0}" data-otab="${i}">${esc(T(t))}</button>`).join("")}
    </div>
    <div id="otab-0">${read}${answerBlock}</div>
    <div id="otab-1" hidden>${imaging}</div>
    <div id="otab-2" hidden>${cases}</div>
    <div id="otab-3" hidden>${learn}</div>`;
  openSheet(sysName(o.sys), organName(o), body, true);

  $$("[data-otab]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-otab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    [0, 1, 2, 3].forEach((i) => { const el = $("#otab-" + i); if (el) el.hidden = String(i) !== b.dataset.otab; });
  }));
  $$("[data-close]").forEach((a) => a.addEventListener("click", () => closeSheet()));
  $$("[data-ocase]").forEach((b) => b.addEventListener("click", () => caseSheet(b.dataset.ocase)));
  $$("[data-oarticle]").forEach((b) => b.addEventListener("click", () => articleSheet(b.dataset.oarticle)));
  if (q) {
    $$("[data-quiz] .opt").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.opt);
      const right = i === q.ans;
      quiz.answered++;
      if (right) quiz.correct++;
      writeLS(LS.quiz, quiz);
      $$("[data-quiz] .opt").forEach((x, j) => { x.dataset.state = j === q.ans ? "right" : (x === b ? "wrong" : ""); });
      $("#q-fb").textContent = (right ? T("Correct!") : T("Incorrect")) + " " + q.exp;
    }));
  }
}

function caseSheet(id) {
  const c = RD.cases.find((x) => x.id === id);
  if (!c) return;
  const body = `<figure class="figure"><img src="../${esc(c.img)}" alt="${esc(c.title)}"></figure>
    <dl class="step">
      <dt>${esc(T("Level"))}</dt><dd>${esc(c.level)}</dd>
      <dt>${esc(T("Type"))}</dt><dd>${esc(c.type)}</dd>
      <dt>${esc(T("Affected root"))}</dt><dd>${esc(c.root || T("the source does not name one"))}</dd>
    </dl>
    ${c.expected ? `<h3>${esc(T("Expected findings at"))} ${esc(c.level)}</h3>
    <dl class="step">
      <dt>${esc(T("Dermatome"))}</dt><dd>${esc(c.expected.dermatome)}</dd>
      <dt>${esc(T("Myotome"))}</dt><dd>${esc(c.expected.myotome)}</dd>
      <dt>${esc(T("Reflex"))}</dt><dd>${esc(c.expected.reflex)}</dd>
    </dl>
    <p class="attribution">${esc(T("Source for the expected findings:"))} ${esc(c.expected.source)}</p>` : ""}
    ${c.published ? `<h3>${esc(T("What the source reports"))}</h3><p class="small">${esc(c.published)}</p>` : ""}
    ${c.imageShows ? `<h3>${esc(T("What the image shows"))}</h3><p class="small">${esc(c.imageShows)}</p>` : ""}
    ${c.teaching ? `<div class="callout"><b>${esc(T("Teaching note"))}</b><br>${esc(c.teaching)}</div>` : ""}
    ${c.correlation ? `<div class="callout"><b>${esc(T("Correlation point"))}</b><br>${esc(c.correlation)}</div>` : ""}
    <h3>${esc(T("Attribution"))}</h3>
    <p class="attribution">${esc(c.licence)}<br>${esc(c.attribution)}</p>`;
  openSheet(c.region, c.title, body, true);
}

function articleSheet(id) {
  const a = RD.articles.find((x) => x.id === id);
  if (!a) return;
  const body = `<p class="small">${esc(a.topic)} · ${num(a.min)} ${esc(T("min"))} · ${esc(a.date)} ${a.review === "pending" ? `<span class="badge warn">${esc(T("Pending clinical review"))}</span>` : ""}</p>
    <p class="small">${esc(a.sumEn)}</p>
    ${a.sumAr ? `<p class="small" dir="rtl" lang="ar">${esc(a.sumAr)}</p>` : ""}
    <div class="article-body">${(a.body || []).map((b) => {
      if (b.p) return `<p>${esc(b.p)}</p>`;
      if (b.h) return `<h3>${esc(b.h)}</h3>`;
      if (b.ul) return `<ul>${b.ul.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
      return "";
    }).join("")}</div>
    ${(a.refs || []).length ? `<h3>${esc(T("References"))}</h3><ul class="refs">${a.refs.map((r) => `<li>${esc(typeof r === "string" ? r : (r.label || r.url || ""))}</li>`).join("")}</ul>` : ""}
    <p class="attribution">${esc(T("Licence"))}: ${esc(a.lic)} · ${esc(a.src)}</p>`;
  openSheet(a.topic, a.title, body, true);
}

function positionSheet(id) {
  const p = RD.positions.find((x) => x.id === id);
  if (!p) return;
  const q = p.q;
  const body = `<p class="small">${esc(p.sum)}</p>
    <dl class="step">${(p.specs || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
    <h3>${esc(T("Criteria"))}</h3><p class="small">${esc(p.crit)}</p>
    <h3>${esc(T("Collimation"))}</h3><p class="small">${esc(p.coll)}</p>
    <h3>${esc(T("Exposure"))}</h3><p class="small">${esc(p.exp)}</p>
    ${q ? `<h3>${esc(T("Question"))}</h3><p class="quiz-q">${esc(q.text)}</p>
      <div class="opts" data-pq="1">${q.opts.map((o, i) => `<button type="button" class="opt" data-opt="${i}">${esc(o)}</button>`).join("")}</div>
      <p class="feedback" id="pq-fb"></p>` : ""}
    <p class="credit-meta">${esc(T("For educational use only. Check protocols with your institution."))}</p>`;
  openSheet(T("Positioning"), p.title, body, true);
  if (q) {
    $$("[data-pq] .opt").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.opt);
      $$("[data-pq] .opt").forEach((x, j) => { x.dataset.state = j === q.ans ? "right" : (x === b ? "wrong" : ""); });
      $("#pq-fb").textContent = q.exp;
    }));
  }
}

function searchSheet() {
  const body = `<input class="search" id="global-q" type="search" placeholder="${esc(T("Search organs, cases, articles, positions"))}" autocomplete="off">
    <div class="list scroll-y" id="global-res"><p class="small">${esc(T("Type to search."))}</p></div>`;
  openSheet(T("Search"), T("Search"), body, true);
  const input = $("#global-q");
  input.focus();
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    const out = $("#global-res");
    if (q.length < 2) { out.innerHTML = `<p class="small">${esc(T("Type to search."))}</p>`; return; }
    const hits = [];
    RD.organs.forEach((o) => { if ((o.en + " " + (o.ar || "") + " " + o.sum).toLowerCase().includes(q)) hits.push({ k: "organ", id: o.id, t: organName(o), s: sysName(o.sys) }); });
    RD.cases.forEach((c) => { if ((c.title + " " + c.level).toLowerCase().includes(q)) hits.push({ k: "case", id: c.id, t: c.title, s: c.level }); });
    RD.articles.forEach((a) => { if ((a.title + " " + a.sumEn).toLowerCase().includes(q)) hits.push({ k: "article", id: a.id, t: a.title, s: a.topic }); });
    RD.positions.forEach((p) => { if ((p.title + " " + p.sum).toLowerCase().includes(q)) hits.push({ k: "position", id: p.id, t: p.title, s: T("Positioning") }); });
    out.innerHTML = hits.length ? hits.slice(0, 40).map((h) => `<button type="button" class="list-row" data-hit="${h.k}" data-id="${esc(h.id)}">
      <span class="row-main"><b>${esc(h.t)}</b><small>${esc(h.s)}</small></span><span class="row-chev" aria-hidden="true">›</span></button>`).join("")
      : `<p class="small">${esc(T("Nothing matches that."))}</p>`;
    $$("[data-hit]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.hit, id = b.dataset.id;
      if (k === "organ") organSheet(id);
      if (k === "case") caseSheet(id);
      if (k === "article") articleSheet(id);
      if (k === "position") positionSheet(id);
    }));
  });
}

function menuSheet() {
  const rows = [
    ...SIDE.map((x) => ({ key: x.key, title: LANG === "ar" ? x.ar : x.en, sub: LANG === "ar" ? x.en : x.ar })),
    { key: "privacy", title: T("Privacy & local data"), sub: T("What is stored, and deleting it") },
    { key: "about", title: T("About this build"), sub: T("What is in, what is not, what we refused") },
  ];
  const body = `<div class="list">${rows.map((r) => `<button type="button" class="list-row" data-menu="${r.key}">
      <span class="row-main"><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></span>
      <span class="row-chev" aria-hidden="true">›</span></button>`).join("")}</div>
    <p class="credit-meta">${esc(T("Reading sits off to the side of the tool screens, by design."))}</p>`;
  openSheet(T("Menu"), T("RadiEye"), body, false);
  $$("[data-menu]").forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.menu;
    if (k === "about") return aboutSheet();
    if (k === "privacy") return privacySheet();
    closeSheet();
    location.hash = `#/${k}`;
  }));
}

function privacySheet() {
  const body = `<div class="privacy-copy">
      <p>${esc(T("Progress, quiz answers and your language and theme stay on this device. No account is required to revise."))}</p>
      <p>${esc(T("Deleting local data removes stored progress and preferences immediately."))}</p>
    </div>
    <div class="row-actions"><button type="button" class="btn-danger-outline" id="delete-data-2">${esc(T("Delete all local data"))}</button></div>
    <div class="status-note" id="delete-status-2" aria-live="polite"></div>`;
  openSheet(T("Privacy & local data"), T("Privacy & local data"), body, false);
  const del = $("#delete-data-2");
  if (del) del.addEventListener("click", () => {
    localStorage.removeItem(LS.reviewed); localStorage.removeItem(LS.quiz);
    reviewed = new Set(); quiz = { answered: 0, correct: 0, byOrgan: {} };
    $("#delete-status-2").textContent = T("Local data deleted.");
  });
}

function aboutSheet() {
  const body = `<div class="privacy-copy">
      <p><b>${esc(T("Our sections, our order"))}</b><br>${esc(T("The tool screens carry the navigation: the model, anatomy, imaging, cases and tools. Reading is a smaller way in, from the menu and one row under Anatomy."))}</p>
    </div>
    <h3>${esc(T("What we refused from the kit"))}</h3>
    <ul class="small">
      <li>${esc(T("sw.js — it precaches the site root and serves the shell cache-first, so a second one would take over the live site's updates. Not shipped here."))}</li>
      <li>${esc(T("The six-projection chip strip — one examination frozen on the home screen. Replaced by the Imaging section, which covers every examination."))}</li>
      <li>${esc(T("Its Arabic demo copy — header translated, body left in English. Replaced by our own layer from js/ar-dicts.js."))}</li>
    </ul>
    <h3>${esc(T("What we took"))}</h3>
    <ul class="small">
      <li>${esc(T("Tokens: teal accent, surfaces, borders, radii, 66px dock, 56px header, 44px touch target."))}</li>
      <li>${esc(T("Card and layout system, light and dark, RTL through logical properties."))}</li>
      <li>${esc(T("WebGLLifecycleManager for the model screen — the kit's one piece that answers the phone freeze."))}</li>
    </ul>
    <h3>${esc(T("What did not come across yet"))}</h3>
    <ul class="small">
      <li>${esc(T("The joint-slider pose rig, the dissection tool set and the spotter exam."))}</li>
      <li>${esc(T("The DICOM viewer is linked to the app's own page, not rebuilt in the shell."))}</li>
      <li>${esc(T("Arabic for the positioning and ladder text — those strings are English-only in the app today."))}</li>
    </ul>
    <p class="credit-meta">${esc(T("Prototype for review. Nothing here touches the live site."))}</p>`;
  openSheet(T("About this build"), T("About this build"), body, true);
}

/* ---------------- wiring ---------------- */
function wireScreen(route) {
  if (route === "atlas") {
    wireAtlas();
    $$("[data-mtab]").forEach((b) => b.addEventListener("click", () => {
      modelTab = b.dataset.mtab;
      $$("[data-mtab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      ["model", "map", "organs"].forEach((k) => { const el = $("#panel-" + k); if (el) el.hidden = k !== modelTab; });
      if (modelTab === "model" && atlas) setTimeout(() => atlas.resize(), 30);
    }));
    $$("[data-sys]").forEach((b) => b.addEventListener("click", () => {
      sysFilter = b.dataset.sys;
      $("#screen-root").innerHTML = atlasScreen();
      wireScreen("atlas");
    }));
    const q = $("#organ-q");
    if (q) q.addEventListener("input", () => { organFilter = q.value; $("#organ-list").innerHTML = organRows(); bindOrganRows(); });
    bindOrganRows();
    $$("#body-map [data-organ]").forEach((el) => {
      el.addEventListener("click", () => organSheet(el.dataset.organ));
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); organSheet(el.dataset.organ); } });
    });
  }
  if (route === "imaging") {
    $$("[data-position]").forEach((b) => b.addEventListener("click", () => positionSheet(b.dataset.position)));
    $$("[data-err]").forEach((box) => {
      const idx = Number(box.dataset.err);
      const c = RD.errCases[idx];
      $$(".opt", box).forEach((b) => b.addEventListener("click", () => {
        const i = Number(b.dataset.opt);
        $$(".opt", box).forEach((x, j) => { x.dataset.state = j === c.ans ? "right" : (x === b ? "wrong" : ""); });
        $(`[data-fb="${idx}"]`).textContent = c.why;
      }));
    });
  }
  if (route === "cases") {
    $$("[data-region]").forEach((b) => b.addEventListener("click", () => { caseRegion = b.dataset.region; $("#screen-root").innerHTML = casesScreen(); wireScreen("cases"); }));
    $$("[data-case]").forEach((b) => b.addEventListener("click", () => caseSheet(b.dataset.case)));
  }
  if (route === "tools") wireTools();
  if (route === "learn") {
    $$("[data-topic]").forEach((b) => b.addEventListener("click", () => { articleTopic = b.dataset.topic; $("#screen-root").innerHTML = learnScreen(); wireScreen("learn"); }));
    $$("[data-article]").forEach((b) => b.addEventListener("click", () => articleSheet(b.dataset.article)));
  }
  if (route === "progress") {
    const del = $("#delete-data");
    if (del) del.addEventListener("click", () => {
      localStorage.removeItem(LS.reviewed); localStorage.removeItem(LS.quiz);
      reviewed = new Set(); quiz = { answered: 0, correct: 0, byOrgan: {} };
      $("#delete-status").textContent = T("Local data deleted.");
      $("#screen-root").innerHTML = progressScreen(); wireScreen("progress");
    });
  }
}

function bindOrganRows() {
  $$("[data-organ]").forEach((b) => {
    if (b.tagName === "BUTTON" && b.classList.contains("list-row")) b.addEventListener("click", () => organSheet(b.dataset.organ));
  });
}

/* ---------------- diagnostics (?diag=1) ---------------- */
function runDiag() {
  if (!new URLSearchParams(location.search).has("diag")) return;
  requestAnimationFrame(() => setTimeout(() => {
    const vw = window.innerWidth;
    const sw = document.documentElement.scrollWidth;
    const wide = [];
    $$("body *").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width > vw + 1 && r.height > 0) {
        const cs = getComputedStyle(el);
        if (cs.overflowX === "auto" || cs.overflowX === "scroll") return;
        wide.push(`${el.tagName.toLowerCase()}.${(el.className || "").toString().split(" ")[0]} w=${Math.round(r.width)}`);
      }
    });
    $("#diag").textContent = JSON.stringify({
      route: currentRoute, lang: LANG, theme: THEME,
      viewport: vw, innerHeight: window.innerHeight,
      scrollWidth: sw, overflow: sw > vw,
      wide: wide.slice(0, 8),
      cards: $$(".card").length,
      dockItems: $$("#mobile-dock button").length,
    }, null, 1);
  }, 250));
}

/* ---------------- boot ---------------- */
function boot() {
  const params = new URLSearchParams(location.search);
  if (params.get("lang") === "ar") LANG = "ar";
  if (params.get("lang") === "en") LANG = "en";
  if (params.get("theme") === "dark") THEME = "dark";
  if (params.get("theme") === "light") THEME = "light";
  if (["model", "map", "organs"].includes(params.get("tab"))) modelTab = params.get("tab");

  applyTheme();
  applyLang();
  render();
  const deepOrgan = params.get("organ");
  if (deepOrgan) setTimeout(() => organSheet(deepOrgan), 400);
  const deepCase = params.get("case");
  if (deepCase) setTimeout(() => caseSheet(deepCase), 400);

  $("#lang-en").addEventListener("click", () => { LANG = "en"; writeLS(LS.lang, LANG); applyLang(); render(); });
  $("#lang-ar").addEventListener("click", () => { LANG = "ar"; writeLS(LS.lang, LANG); applyLang(); render(); });
  $("#theme-toggle").addEventListener("click", () => {
    THEME = THEME === "dark" ? "light" : "dark";
    writeLS(LS.theme, THEME);
    applyTheme();
  });
  $("#btn-search").addEventListener("click", searchSheet);
  $("#btn-menu").addEventListener("click", menuSheet);
  $("#sheet-close").addEventListener("click", closeSheet);
  $("#sheet").addEventListener("click", (e) => { if (e.target === $("#sheet")) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  window.addEventListener("hashchange", render);
}

boot();
