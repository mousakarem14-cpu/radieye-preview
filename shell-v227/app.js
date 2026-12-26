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
  "Learn": "تعلّم",
  "Angle": "الزاوية",
  "Tap three points on the body: the angle is measured at the second one. A technician's tool, not a decoration.": "اضغط ثلاث نقاط على الجسم: تُقاس الزاوية عند الثانية. أداة فني، لا زينة.",
  "No angle yet.": "لا زاوية بعد.",
  "Point": "نقطة",
  "Questions": "الأسئلة",
  "Anatomy and medical imaging, in one body": "التشريح والتصوير الطبي في جسد واحد",
  "Open the model, pose it, cut it, and read the same organ in X-ray, CT, MRI and ultrasound.": "افتح المجسم، وضعّه في أوضاعه، اقطعه، واقرأ العضو نفسه بالأشعة والمقطعية والرنين والموجات فوق الصوتية.",
  "Enter": "دخول",
  "Sign in": "تسجيل الدخول",
  "Guest access: progress stays on this device. Accounts are a placeholder in this build.": "دخول كزائر: يبقى تقدمك على هذا الجهاز. الحسابات مكان مؤقت في هذه النسخة.",
  "Choose a section": "اختر قسمًا",
  "Home": "الرئيسية",
  "Four ways in": "أربعة مداخل",
  "The workspace": "مساحة العمل",
  "Positions": "الوضعيات",
  "Motion": "الحركة",
  "Injury": "الإصابة",
  "Stop": "إيقاف",
  "Start": "ابدأ",
  "Place a marker": "ضع علامة",
  "Clear": "إزالة",
  "Marker placed": "وُضعت العلامة",
  "Nothing under that point": "لا شيء تحت هذه النقطة",
  "Tap the body to place the marker": "اضغط على الجسم لوضع العلامة",
  "markers placed": "علامات موضوعة",
  "Low": "منخفضة",
  "High": "عالية",
  "Credits": "الحقوق",
  "Account": "الحساب",
  "Accounts": "الحسابات",
  "Accounts are not decided yet. This build offers a guest entry only; the account icon in the top bar is a placeholder.": "لم تُحسم الحسابات بعد. هذه النسخة تقدم دخول الزائر فقط؛ أيقونة الحساب في الشريط العلوي مكان مؤقت.",
  "Accounts are not decided yet. This build offers a guest entry only.": "لم تُحسم الحسابات بعد. هذه النسخة تقدم دخول الزائر فقط.",
  "A movement along a path, so the body is not a statue. Muscle deformation needs the app's rig, which is not in this build; what moves here is the body in space.": "حركة على مسار حتى لا يكون الجسد تمثالًا. تشوه العضلات يحتاج منظومة التطبيق، وهي غير موجودة هنا؛ ما يتحرك هنا هو الجسد في الفراغ.",
  "The model turns to the projection and the panel keeps its criteria beside it. The model approximates the position; our exact positioning rig is not in this build.": "يدور المجسم إلى الوضعية وتبقى معاييرها في اللوحة. المجسم يقارب الوضعية؛ منظومة الوضعيات الدقيقة غير موجودة في هذه النسخة.",
  "Arm the marker, then tap the body. This places a marker on the surface; a real fracture in the mesh needs geometry we do not have yet.": "جهّز العلامة ثم اضغط على الجسم. هذا يضع علامة على السطح؛ الكسر الحقيقي في الشبكة يحتاج هندسة لا نملكها بعد.",
  "The four named animations are the app's own and are shown here as unavailable, not faked.": "الحركات الأربع المسمّاة من التطبيق نفسه، وتظهر هنا غير متاحة، لا مُقلَّدة.",
  "Pick an organ; its explanations, imaging and cases open from it.": "اختر عضوًا؛ تنفتح منه شروحه وتصويره وحالاته.",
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
  "reviewed and approved, with its licence and its Arabic summary.": "مراجَعة ومعتمدة، مع ترخيصها وملخصها العربي.",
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
  "Next up": "التالي",
  "Keep going": "واصل",
  "The organs you have not opened yet, in atlas order.": "الأعضاء التي لم تفتحها بعد، بترتيب الأطلس.",
  "Every organ has been opened once.": "تم فتح كل عضو مرة واحدة.",
  "Recently explored": "آخر ما فتحته",
  "Questions answered": "أسئلة أُجيب عنها",
  "Open the full atlas": "افتح الأطلس كاملًا",
  "On this device": "على هذا الجهاز",
  "modalities": "طرق التصوير",
  "Quick check": "تحقق سريع",
  "case": "حالة",
  "article": "مقالة",
};

const T = (s) => (LANG === "ar" ? (EXTRA_AR[s] || RD.ar[s] || s) : s);

/* the organ sheet names the body region the organ sits in; the app's own region
   map only covers the two spine case groups, so the body regions are here */
const BODY_REGION_AR = {
  "Head": "الرأس", "Neck": "العنق", "Thorax": "الصدر", "Abdomen": "البطن",
  "Pelvis": "الحوض", "Upper limb": "الطرف العلوي", "Lower limb": "الطرف السفلي",
};
const bodyRegion = (r) => (LANG === "ar" ? (BODY_REGION_AR[r] || r) : r);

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
let QUALITY = readLS("rd227_quality", "high");
const WS_KEY = "rd228_ws";
let wsState = readLS(WS_KEY, { pose: "stand", layers: { Skin: false, Skeleton: false, Organs: false, Muscles: true, Vessels: false }, opacity: 1, cut: null, gender: "male", markers: [] });
const saveWs = () => writeLS(WS_KEY, wsState);

/* The product is the tool set: the model, anatomy, imaging and cases carry the navigation.
   Reading and lessons are a separate, quieter way in (menu + one row at the foot of Anatomy). */
const SECTIONS = [
  { key: "home", en: "Home", ar: "الرئيسية", sub: "Four ways in", icon: "cube" },
  { key: "anatomy", en: "Anatomy", ar: "التشريح", sub: "The workspace", icon: "map" },
  { key: "imaging", en: "Imaging", ar: "التصوير", sub: "Ladders & positions", icon: "scan" },
  { key: "cases", en: "Cases", ar: "الحالات", sub: "Clinical", icon: "cases" },
  { key: "learn", en: "Learn", ar: "تعلّم", sub: "Articles & questions", icon: "book" },
  { key: "tools", en: "Tools", ar: "الأدوات", sub: "Quiz, DICOM", icon: "tool" },
];
const SIDE = [
  { key: "progress", en: "Progress", ar: "تقدمي", sub: "This device" },
];
/* proposed by main, not yet named by Karem: Anatomy, Imaging, Cases, Learn.
   Icons drawn from the function, as he asked. */
const HOME_SECTIONS = [
  { key: "anatomy", icon: "i-anatomy", en: "Anatomy", ar: "التشريح" },
  { key: "imaging", icon: "i-imaging", en: "Imaging", ar: "التصوير" },
  { key: "cases", icon: "i-cases", en: "Cases", ar: "الحالات" },
  { key: "learn", icon: "i-learn", en: "Learn", ar: "تعلّم" },
];

const ICONS = {
  map: '<path d="M9 3 3 6v15l6-3 6 3 6-3V3l-6 3-6-3Z"/><path d="M9 3v15M15 6v15"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7l-9-5Z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
  scan: '<path d="M3 12h18M7 6v12M17 6v12"/>',
  cases: '<path d="M4 5h16v14H4z"/><path d="M8 9h8M8 13h5"/>',
  book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-3a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h4z"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  tool: '<path d="M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9Z"/><path d="M14 6l4-4 3 3-4 4"/>',
  "t-layers": '<path d="M12 3 3 7.5 12 12l9-4.5L12 3Z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5 12 21l9-4.5"/>',
  "t-body": '<circle cx="12" cy="4.6" r="2"/><path d="M12 6.6v7"/><path d="M8 9.2 12 8l4 1.2"/><path d="M12 13.6 9.4 20M12 13.6 14.6 20"/>',
  "t-pos": '<circle cx="8.5" cy="5" r="1.8"/><path d="M8.5 6.8v6.4"/><path d="M5.5 9.4 8.5 8.4l3 1"/><path d="M8.5 13.2 6.5 19M8.5 13.2 10.5 19"/><path d="M14.5 6h6M14.5 9h6M14.5 12h6"/>',
  "t-motion": '<path d="M4.5 12a7.5 7.5 0 1 1 2.8 5.8"/><path d="M4.5 12V7M4.5 12h5"/>',
  "t-injury": '<path d="M12 21s5.6-5.1 5.6-9.6a5.6 5.6 0 1 0-11.2 0C6.4 15.9 12 21 12 21Z"/><circle cx="12" cy="11.2" r="1.9"/>',
  "t-angle": '<path d="M4 19h16"/><path d="M4 19 16 7"/><path d="M11 19a7 7 0 0 0-2-5"/>',
  "t-organs": '<circle cx="12" cy="4.2" r="2"/><path d="M12 6.2v6.6"/><path d="M8.4 9 12 7.9 15.6 9"/><path d="M12 12.8 9.6 20M12 12.8 14.4 20"/><path d="M12 8.9c1.5 0 2.4 1 2.4 2.2 0 1.3-1 2-2.4 2s-2.4-.7-2.4-2c0-1.2.9-2.2 2.4-2.2Z" fill="currentColor" opacity=".45" stroke="none"/>',
  "i-anatomy": '<circle cx="12" cy="4.2" r="2"/><path d="M12 6.2v1.6"/><path d="M8.6 8.6c1-.4 2.1-.6 3.4-.6s2.4.2 3.4.6l-.7 4.3c-.1.7 0 1.3.2 2H9.1c.2-.7.3-1.3.2-2L8.6 8.6Z"/><path d="M8.7 9.4 6.6 14l-.3 2.6"/><path d="M15.3 9.4 17.4 14l.3 2.6"/><path d="M9.9 14.9 9.5 21M14.1 14.9l.4 6.1"/>',
  "i-imaging": '<rect x="4.3" y="2.9" width="15.4" height="18.2" rx="2.2"/><path d="M12 5.2v13.4"/><path d="M9.4 6.4c.9-.3 1.9-.4 2.6-.4s1.7.1 2.6.4"/><path d="M11.3 8.2c-1.7.2-3.1.9-4.2 2.1"/><path d="M11.3 10.8c-1.8.3-3.3 1.1-4.4 2.3"/><path d="M11.3 13.4c-1.7.4-3 1.2-4 2.3"/><path d="M12.7 8.2c1.7.2 3.1.9 4.2 2.1"/><path d="M12.7 10.8c1.8.3 3.3 1.1 4.4 2.3"/><path d="M12.7 13.4c1.7.4 3 1.2 4 2.3"/><path d="M7.5 17.6c1.4-.8 2.9-1.1 4.5-1.1s3.1.3 4.5 1.1"/>',
  "i-cases": '<path d="M7.6 5.4h8.8a1.9 1.9 0 0 1 1.9 1.9v11.3a1.9 1.9 0 0 1-1.9 1.9H7.6a1.9 1.9 0 0 1-1.9-1.9V7.3a1.9 1.9 0 0 1 1.9-1.9Z"/><rect x="9.1" y="2.9" width="5.8" height="3.9" rx="1.3" fill="currentColor" opacity=".3" stroke="none"/><rect x="9.1" y="2.9" width="5.8" height="3.9" rx="1.3"/><path d="M8.6 10.8h6.8M8.6 13.8h6.8M8.6 16.8h4.2"/>',
  angle: '<path d="M4 20h16"/><path d="M4 20 18 6"/><path d="M11 20a7 7 0 0 0-2-5"/>',
  "i-search": '<circle cx="11" cy="11" r="6.4"/><path d="M15.7 15.7 21 21"/>',
  "i-monitor": '<rect x="3" y="4.2" width="18" height="12.6" rx="2"/><path d="M8.5 20.5h7M12 16.8v3.7"/>',
  "i-learn": '<path d="M12 6.3C10.1 4.8 7.3 4.3 4.1 4.8v13.3c3.2-.5 6 0 7.9 1.5 1.9-1.5 4.7-2 7.9-1.5V4.8c-3.2-.5-6 0-7.9 1.5Z"/><path d="M12 6.3v13.3"/><path d="M6.6 8.4c1.2-.1 2.4.1 3.4.6M6.6 11.4c1.2-.1 2.4.1 3.4.6M6.6 14.4c1.2-.1 2.4.1 3.4.6" opacity=".5"/><path d="M17.4 8.4c-1.2-.1-2.4.1-3.4.6M17.4 11.4c-1.2-.1-2.4.1-3.4.6" opacity=".5"/>',
};
const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ""}</svg>`;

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

function renderTopdrop() {
  const nav = $("#td-nav");
  if (!nav) return;
  const items = [...SECTIONS, ...SIDE];
  nav.innerHTML = items.map((x) => `<button type="button" data-td="${x.key}" class="${currentRoute === x.key ? "active" : ""}">${esc(LANG === "ar" ? x.ar : x.en)}</button>`).join("");
  $$("[data-td]").forEach((b) => b.addEventListener("click", () => {
    closeTopdrop();
    location.hash = "#/" + b.dataset.td;
  }));
  $("#td-lang-en").setAttribute("aria-pressed", String(LANG === "en"));
  $("#td-lang-ar").setAttribute("aria-pressed", String(LANG === "ar"));
  $("#td-theme").textContent = THEME === "dark" ? "☀" : "☾";
  $("#td-quality").textContent = (LANG === "ar" ? "الجودة: " : "Quality: ") + (QUALITY === "low" ? T("Low") : T("High"));
}

function openTopdrop() { const d = $("#topdrop"); d.hidden = false; renderTopdrop(); }
function closeTopdrop() { const d = $("#topdrop"); if (d) d.hidden = true; }

function renderNav() {
  const dnav = $("#desktop-nav");
  dnav.innerHTML = SECTIONS.map((s) => {
    const label = LANG === "ar" ? s.ar : s.en;
    const sub = LANG === "ar" ? s.en : s.ar;
    return `<button type="button" data-nav="${s.key}" class="${currentRoute === s.key ? "active" : ""}">${esc(label)}<small>${esc(sub)}</small></button>`;
  }).join("");
  $$("#desktop-nav [data-nav]").forEach((b) => b.addEventListener("click", () => go(b.dataset.nav)));

  const dock = $("#mobile-dock");
  dock.style.display = "none";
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
  const r = m ? m[1] : "welcome";
  return r === "model" ? "anatomy" : r;
}

const ALL_ROUTES = ["welcome", "home", ...SECTIONS.map((s) => s.key), ...SIDE.map((s) => s.key)];

function render() {
  const route = routeFromHash();
  if (!ALL_ROUTES.includes(route)) { location.hash = "#/welcome"; return; }
  if (atlas && route !== currentRoute) { atlas.dispose(); atlas = null; }
  document.getElementById("main").classList.toggle("flush", ["welcome", "home", "anatomy"].includes(route));
  currentRoute = route;
  renderNav();
  const root = $("#screen-root");
  root.innerHTML = {
    welcome: welcomeScreen, home: homeScreen, anatomy: workspaceScreen, imaging: imagingScreen,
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
  const ladders = RD.ladders.map((l, i) => {
    const mods = [...new Set(l.steps.map((x) => x.mod))];
    return `<details class="ladder">
    <summary>
      <span class="ladder-idx">${num(String(i + 1).padStart(2, "0"))}</span>
      <span class="ladder-main">
        <b>${esc(l.path)}</b>
        <span class="ladder-meta">${mods.map((m) => `<span class="mod-chip">${esc(m)}</span>`).join("")}${l.same ? `<span class="pill-same">${esc(T("Same patient"))}</span>` : ""}</span>
      </span>
      <span class="ladder-chev" aria-hidden="true"></span>
    </summary>
    <div class="ladder-body">
      <p class="credit-meta">${esc(l.lic)} · ${esc(l.credit)}</p>
      <div class="step-grid">
        ${l.steps.map((x) => `<article class="step-card">
          <span class="mod-tag">${esc(x.mod)}</span>
          ${x.file ? `<figure class="figure"><img src="../${esc(x.file)}" alt="${esc(x.mod)}" loading="lazy" decoding="async"></figure>` : ""}
          <dl class="kv">
            <dt>${esc(T("What the image shows"))}</dt><dd>${esc(x.shows)}</dd>
            <dt>${esc(T("Cannot show"))}</dt><dd>${esc(x.cannot)}</dd>
            <dt>${esc(T("Wrongly expected"))}</dt><dd>${esc(x.wrong)}</dd>
          </dl>
          ${x.caveat ? `<p class="small">${esc(x.caveat)}</p>` : ""}
          <p class="attribution">${esc(x.author)} · ${esc(x.lic)}${x.src ? ` · <a href="${esc(x.src)}" target="_blank" rel="noopener">source</a>` : ""}</p>
        </article>`).join("")}
      </div>
    </div>
  </details>`;
  }).join("");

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
      <header class="sec-head">
        <span class="eyebrow">${esc(T("Imaging"))}</span>
        <h2 class="sec-title">${esc(T("Modality ladders"))}</h2>
        <p class="sec-lead">${esc(T("Every examination, not one"))}: ${esc(T("the same patient through X-ray, CT and MRI, and what each step can and cannot show."))}</p>
        <div class="sec-stats"><span><b>${num(RD.ladders.length)}</b> ${esc(T("ladders"))}</span><span><b>${num(RD.positions.length)}</b> ${esc(T("positions"))}</span></div>
      </header>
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
const CASE_AR = {
  "case-1": "انزلاق غضروفي مجاور للخط المتوسط في L4-L5",
  "case-2": "انفتاق غضروفي مركزي في L3-L4 مع ضيق شديد في القناة",
  "case-3": "انفتاق غضروفي بارز على اليمين في L5-S1 تم ارتشافه",
  "case-4": "انفتاق غضروفي داخل الجافية في L4-L5 (علامة منقار الصقر)",
  "case-5": "انفتاق غضروفي داخل الجافية في C5-C6 على اليمين مسببًا متلازمة براون سيكار",
};
const REGION_AR = { all: "الكل", lumbar: "قطني", cervical: "عنقي" };
const caseTitle = (c) => (LANG === "ar" && CASE_AR[c.id] ? CASE_AR[c.id] : c.title);
const regionName = (r) => (LANG === "ar" ? (REGION_AR[r] || r) : r);

function casesScreen() {
  const regions = ["all", ...new Set(RD.cases.map((c) => c.region))];
  const chips = regions.map((r) => `<button type="button" class="chip${caseRegion === r ? " active" : ""}" data-region="${esc(r)}">${esc(r === "all" ? T("All") : regionName(r))}</button>`).join("");
  const list = RD.cases.filter((c) => caseRegion === "all" || c.region === caseRegion);
  const cards = list.map((c) => `<button type="button" class="list-row case-row" data-case="${esc(c.id)}">
    <img class="thumb" src="../${esc(c.img)}" alt="" loading="lazy" decoding="async">
    <span class="row-main"><b>${esc(caseTitle(c))}</b>${LANG === "ar" ? `<span class="case-latin">${esc(c.title)}</span>` : ""}<span class="case-meta"><span class="case-chip">${esc(c.level)}</span></span></span>
    <span class="ladder-chev" aria-hidden="true"></span></button>`).join("");
  return `<div class="grid">
    <section class="card">
      <header class="sec-head">
        <span class="eyebrow">${esc(T("Clinical Cases"))}</span>
        <h2 class="sec-title">${esc(T("Cases"))}</h2>
        <p class="sec-lead">${esc(T("image, level, affected root, and what the examination should show."))}</p>
        <div class="sec-stats"><span><b>${num(RD.cases.length)}</b> ${esc(T("cases"))}</span></div>
      </header>
      <div class="chip-row">${chips}</div>
      <div class="list">${cards}</div>
    </section>
    <aside class="card">
      <span class="eyebrow">${esc(T("Clinical Cases"))}</span>
      <h2>${esc(T("Reading a case"))}</h2>
      <p class="muted">${esc(T("Open a case for the image, the published findings, the textbook expectation for its level, and the teaching point. Every image carries its licence and its attribution."))}</p>
      <ol class="case-index">${RD.cases.map((c, i) => `<li><button type="button" class="case-index-row" data-case="${esc(c.id)}">
        <span class="case-idx">${num(String(i + 1).padStart(2, "0"))}</span>
        <span class="case-index-main"><b>${esc(caseTitle(c))}</b><small>${esc(c.level)} · ${esc(regionName(c.region))}</small></span></button></li>`).join("")}</ol>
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
    .map((a) => `<button type="button" class="list-row article-row" data-article="${esc(a.id)}">
      <span class="row-main"><b>${esc(a.title)}</b><span class="article-meta"><span class="case-chip">${esc(a.topic)}</span><span class="meta">${num(a.min)} ${esc(T("min"))} · ${esc(a.date)}</span></span></span>
      <span class="ladder-chev" aria-hidden="true"></span></button>`).join("");

  const topicsHtml = Object.entries(RD.topics).map(([k, t]) => `<details class="ladder plain-ladder">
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

  const regions = Object.entries(RD.regions).map(([k, r]) => `<details class="ladder plain-ladder">
    <summary>${esc(r.name)}</summary>
    <dl>
      <dt>${esc(T("Common conditions"))}</dt><dd>${esc(r.conditions.join(", "))}</dd>
      <dt>${esc(T("Example exercises (check with a clinician first)"))}</dt><dd>${esc(r.ideas.join(", "))}</dd>
      <dt>${esc(T("When to see a doctor"))}</dt><dd>${esc(r.seek)}</dd>
    </dl>
  </details>`).join("");

  return `<div class="grid wide">
    <section class="card">
      <header class="sec-head">
        <span class="eyebrow">${esc(T("Learning Lab"))}</span>
        <h2 class="sec-title">${esc(T("Articles"))}</h2>
        <p class="sec-lead">${esc(T("reviewed and approved, with its licence and its Arabic summary."))}</p>
        <div class="sec-stats"><span><b>${num(RD.articles.length)}</b> ${esc(T("articles"))}</span><span><b>${num(topics.length)}</b> ${esc(T("Topics"))}</span></div>
      </header>
      <div class="chip-row">${chips}</div>
      <div class="list">${list}</div>
    </section>
    <section class="card">
      <span class="eyebrow">${esc(T("Questions"))}</span>
      <h2>${esc(T("Quick review"))}</h2>
      <p class="muted">${esc(T("questions drawn from the organs, the projections and the error cases. Nothing leaves this device."))}</p>
      <div id="quiz-box">${quizBody()}</div>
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
  const pending = RD.organs.filter((o) => !reviewed.has(o.id));
  const nextUp = (pending.length ? pending : [...reviewed].slice(-3).reverse().map(organById).filter(Boolean)).slice(0, 3);
  const nextRows = nextUp.map((o) => `<button type="button" class="list-row" data-organ="${esc(o.id)}">
      <span class="row-main"><b>${esc(organName(o))}</b><small>${esc(sysName(o.sys))}</small></span>
      <span class="row-chev" aria-hidden="true">›</span></button>`).join("");

  const sysRows = Object.entries(bySys).map(([s, v]) => `<div class="progress-wrap">
    <div class="progress-label"><span>${esc(sysName(s))}</span><span>${ratio(v.done, v.total)}</span></div>
    <div class="progress-track"><div class="progress-fill" style="width:${Math.round((v.done / v.total) * 100)}%"></div></div>
  </div>`).join("");

  return `<div class="grid">
    <section class="card">
      <header class="sec-head">
        <span class="eyebrow">${esc(T("My progress"))}</span>
        <h2 class="sec-title">${esc(T("Progress"))}</h2>
        <p class="sec-lead">${esc(T("An organ counts as explored once you have opened its page. Answering a question about it does not count yet."))}</p>
        <div class="sec-stats"><span><b>${ratio(done, total)}</b> ${esc(T("Reviewed"))}</span><span><b>${num(quiz.answered)}</b> ${esc(T("Questions answered"))}</span></div>
      </header>
      <div class="progress-wrap">
        <div class="progress-label"><span>${esc(T("Reviewed"))}</span><span><span class="num">${num(pct)}%</span></span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </div>
      <div class="progress-wrap">
        <div class="progress-label"><span>${esc(T("Quiz accuracy"))}</span><span>${ratio(quiz.correct, quiz.answered)} ${esc(T("correct"))} · <span class="num">${num(acc)}%</span></span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${acc}%"></div></div>
      </div>
      <h3>${esc(T("By system"))}</h3>
      <div class="sys-grid">${sysRows}</div>
    </section>
    <div class="col-stack">
    <section class="card">
      <span class="eyebrow">${esc(T("Next up"))}</span>
      <h2>${pending.length ? esc(T("Keep going")) : esc(T("Recently explored"))}</h2>
      <p class="muted">${pending.length ? esc(T("The organs you have not opened yet, in atlas order.")) : esc(T("Every organ has been opened once."))}</p>
      <div class="list">${nextRows}</div>
      <div class="list"><a class="list-row" href="#/anatomy">
        <span class="row-main"><b>${esc(T("Open the full atlas"))}</b><small>${num(RD.organs.length)} ${esc(T("organs"))}</small></span>
        <span class="row-chev" aria-hidden="true">›</span></a></div>
    </section>
    <section class="card">
      <span class="eyebrow">${esc(T("On this device"))}</span>
      <h2>${esc(T("Privacy & local data"))}</h2>
      <div class="privacy-copy">
        <p>${esc(T("Progress, quiz answers and your language and theme stay on this device. No account is required to revise."))}</p>
        <p>${esc(T("Deleting local data removes stored progress and preferences immediately."))}</p>
      </div>
      <div class="row-actions">
        <button type="button" class="btn-danger-outline" id="delete-data">${esc(T("Delete all local data"))}</button>
      </div>
      <div class="status-note" id="delete-status" aria-live="polite"></div>
    </section>
    </div>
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
  const scoreLine = quiz.answered
    ? `<p class="quiz-score">${esc(T("Quiz accuracy"))}: <b><span class="num">${num(Math.round((quiz.correct / quiz.answered) * 100))}%</span></b> · ${ratio(quiz.correct, quiz.answered)} ${esc(T("correct"))}</p>`
    : "";
  return `<div class="tools-page">
    <section class="card quiz-card">
      <header class="sec-head">
        <span class="eyebrow">${esc(T("Quick review (10 Qs)"))}</span>
        <h2 class="sec-title">${esc(T("Quick review"))}</h2>
        <p class="sec-lead">${esc(T("questions drawn from the organs, the projections and the error cases. Nothing leaves this device."))}</p>
      </header>
      <div class="src-chips">
        <span class="src-chip"><b>${num(RD.organs.length)}</b>${esc(T("Anatomy"))}</span>
        <span class="src-chip"><b>${num(RD.positions.length + RD.errCases.length)}</b>${esc(T("Imaging"))}</span>
        <span class="src-chip"><b>${num(RD.articles.length)}</b>${esc(T("Learn"))}</span>
      </div>
      <div id="quiz-box" class="quiz-box">${quizBody()}</div>
      ${scoreLine}
    </section>
    <div class="tool-tiles">
      <button type="button" class="tool-tile" id="tool-search">
        <span class="tool-ic">${icon("i-search")}</span>
        <b>${esc(T("Search"))}</b>
        <small>${esc(T("Organs, cases, articles and positions in one field."))}</small>
      </button>
      <a class="tool-tile" href="../dicom-viewer.html">
        <span class="tool-ic">${icon("i-monitor")}</span>
        <b>${esc(T("DICOM Viewer (local)"))}</b>
        <small>${esc(T("Open a local study, window it and measure on it."))}</small>
      </a>
      <a class="tool-tile" href="../dicom-viewer.html#measure">
        <span class="tool-ic">${icon("angle")}</span>
        <b>${esc(T("Measurements"))}</b>
        <small>${esc(T("Calibrated mm ruler, inside the DICOM viewer."))}</small>
      </a>
    </div>
    <p class="credit-meta">${esc(T("The DICOM viewer is the app's own page, linked here unchanged. It is not rebuilt inside this shell yet."))}</p>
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

/* ---------------- start screen ---------------- */
let welcome3d = null, home3d = null, wsTool = null;

function welcomeScreen() {
  return `<div class="welcome">
    <div class="welcome-stage"><canvas id="welcome-canvas"></canvas></div>
    <div class="welcome-copy">
      <span class="welcome-mark"><span class="brand-dot"></span> RadiEye</span>
      <h1>${esc(T("Anatomy and medical imaging, in one body"))}</h1>
      <p class="muted">${esc(T("Open the model, pose it, cut it, and read the same organ in X-ray, CT, MRI and ultrasound."))}</p>
      <div class="welcome-actions">
        <button type="button" class="btn" id="enter-platform">${esc(T("Enter"))}</button>
        <button type="button" class="btn ghost" id="sign-in">${esc(T("Sign in"))}</button>
      </div>
      <p class="meta">${esc(T("Guest access: progress stays on this device. Accounts are a placeholder in this build."))}</p>
    </div>
  </div>`;
}

function wireWelcome() {
  const canvas = $("#welcome-canvas");
  if (canvas) {
    try {
      welcome3d = createAtlas({ canvas, studio: true, background: true, dramatic: true, onStatus: () => {} });
      welcome3d.start();
      welcome3d.setAutoRotate(true);
    } catch (e) {}
  }
  const enter = $("#enter-platform");
  if (enter) enter.addEventListener("click", () => { location.hash = "#/home"; });
  const sign = $("#sign-in");
  if (sign) sign.addEventListener("click", () => openSheet(T("Sign in"), T("Accounts"),
    `<p class="small">${esc(T("Accounts are not decided yet. This build offers a guest entry only; the account icon in the top bar is a placeholder."))}</p>`, false));
}

/* ---------------- home ---------------- */
function homeScreen() {
  const items = HOME_SECTIONS.map((x, i) => `<button type="button" class="orb-item orb-${i}" data-sec="${x.key}">
      ${icon(x.icon)}<span>${esc(LANG === "ar" ? x.ar : x.en)}</span></button>`).join("");
  return `<div class="home">
    <div class="home-stage"><canvas id="home-canvas"></canvas></div>
    <div class="orb">
      ${items}
      <div class="orb-centre"><span class="brand-dot"></span><b>RadiEye</b><small>${esc(T("Choose a section"))}</small></div>
    </div>
  </div>`;
}

function wireHome() {
  const canvas = $("#home-canvas");
  if (canvas) {
    try {
      home3d = createAtlas({ canvas, studio: true, background: true, dramatic: true, onStatus: () => {} });
      home3d.start();
      home3d.setAutoRotate(false);
    } catch (e) {}
  }
  $$("[data-sec]").forEach((b) => b.addEventListener("click", () => { location.hash = "#/" + b.dataset.sec; }));
}

/* ---------------- anatomy workspace ---------------- */
function workspaceScreen() {
  return `<div class="ws">
    <div class="ws-stage"><canvas id="ws-canvas"></canvas></div>
    <span class="ws-hint">${esc(T("Drag to rotate · pinch or scroll to zoom"))}</span>
    <div class="ws-toolbar" role="toolbar" aria-label="${esc(T("Tools"))}">
      <button type="button" class="ws-tool" data-tool="layers" title="${esc(T("Layers"))}" aria-label="${esc(T("Layers"))}">${icon("t-layers")}<span>${esc(T("Layers"))}</span></button>
      <button type="button" class="ws-tool" data-tool="body" title="${esc(T("Body"))}" aria-label="${esc(T("Body"))}">${icon("t-body")}<span>${esc(T("Body"))}</span></button>
      <button type="button" class="ws-tool" data-tool="positions" title="${esc(T("Positions"))}" aria-label="${esc(T("Positions"))}">${icon("t-pos")}<span>${esc(T("Positions"))}</span></button>
      <button type="button" class="ws-tool" data-tool="motion" title="${esc(T("Motion"))}" aria-label="${esc(T("Motion"))}">${icon("t-motion")}<span>${esc(T("Motion"))}</span></button>
      <button type="button" class="ws-tool" data-tool="injury" title="${esc(T("Injury"))}" aria-label="${esc(T("Injury"))}">${icon("t-injury")}<span>${esc(T("Injury"))}</span></button>
      <button type="button" class="ws-tool" data-tool="angle" title="${esc(T("Angle"))}" aria-label="${esc(T("Angle"))}">${icon("t-angle")}<span>${esc(T("Angle"))}</span></button>
      <button type="button" class="ws-tool" data-tool="organs" title="${esc(T("Organs"))}" aria-label="${esc(T("Organs"))}">${icon("t-organs")}<span>${esc(T("Organs"))}</span></button>
    </div>
    <aside class="ws-panel" id="ws-panel" hidden></aside>
    <p class="ws-status" id="ws-status"></p>
  </div>`;
}

function panelBody(tool) {
  if (tool === "layers") {
    const layers = ["Skin", "Skeleton", "Organs", "Muscles", "Vessels"];
    return `${layers.map((l) => `<div class="layer-row"><span class="layer-name">${esc(T(l) || l)}</span>
        <input type="checkbox" data-layer="${l}" ${wsState.layers[l] ? "checked" : ""} aria-label="${esc(l)}"></div>`).join("")}
      <label class="small" style="display:block;margin-top:10px">${esc(T("Skin opacity"))}
        <input type="range" id="ws-opacity" min="10" max="100" value="100" style="width:100%;accent-color:var(--accent)"></label>
      <h3>${esc(T("Dissection"))}</h3>
      <input type="range" id="ws-cut" min="0" max="100" value="0" style="width:100%;accent-color:var(--accent)" aria-label="${esc(T("Section cut"))}">
      <button type="button" class="chip" id="ws-cut-clear" style="margin-top:8px">${esc(T("Clear cut"))}</button>`;
  }
  if (tool === "body") {
    return `<h3>${esc(T("Poses"))}</h3>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip active" data-pose="stand">${esc(T("Standing"))}</button>
        <button type="button" class="chip" data-pose="supine">${esc(T("Supine"))}</button>
        <button type="button" class="chip" data-pose="prone">${esc(T("Prone"))}</button>
        <button type="button" class="chip" data-pose="rlat">${esc(T("Right side"))}</button>
        <button type="button" class="chip" data-pose="llat">${esc(T("Left side"))}</button>
      </div>
      <h3>${esc(T("Free movement"))}</h3>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip" id="ws-auto">${esc(T("Auto-rotate"))}</button>
        <button type="button" class="chip" id="ws-reset">${esc(T("Reset view"))}</button>
        <button type="button" class="chip" id="ws-zin">${esc(T("Zoom in"))}</button>
        <button type="button" class="chip" id="ws-zout">${esc(T("Zoom out"))}</button>
      </div>
      <h3>${esc(T("Body"))}</h3>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip active" data-gender="male">${esc(T("Male"))}</button>
        <button type="button" class="chip" data-gender="female">${esc(T("Female"))}</button>
      </div>`;
  }
  if (tool === "positions") {
    return `<p class="small" style="margin-top:0">${esc(T("The model turns to the projection and the panel keeps its criteria beside it. The model approximates the position; our exact positioning rig is not in this build."))}</p>
      <div class="list">${RD.positions.map((p) => `<button type="button" class="list-row" data-pos="${p.id}">
        <span class="row-main"><b>${esc(p.title)}</b><small>${esc(p.sum)}</small></span>
        <span class="row-chev" aria-hidden="true">›</span></button>`).join("")}</div>
      <div id="pos-detail"></div>`;
  }
  if (tool === "motion") {
    return `<p class="small" style="margin-top:0">${esc(T("A movement along a path, so the body is not a statue. Muscle deformation needs the app's rig, which is not in this build; what moves here is the body in space."))}</p>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip" id="ws-motion">${esc(T("Start"))}</button>
      </div>
      <h3>${esc(T("Animations"))}</h3>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip" disabled>${esc(T("Walk"))}</button>
        <button type="button" class="chip" disabled>${esc(T("Raise arms"))}</button>
        <button type="button" class="chip" disabled>${esc(T("Breathe"))}</button>
        <button type="button" class="chip" disabled>${esc(T("Heartbeat"))}</button>
      </div>
      <p class="credit-meta">${esc(T("The four named animations are the app's own and are shown here as unavailable, not faked."))}</p>`;
  }
  if (tool === "injury") {
    return `<p class="small" style="margin-top:0">${esc(T("Arm the marker, then tap the body. This places a marker on the surface; a real fracture in the mesh needs geometry we do not have yet."))}</p>
      <div class="toolbar" style="margin-top:0">
        <button type="button" class="chip" id="ws-mark">${esc(T("Place a marker"))}</button>
        <button type="button" class="chip" id="ws-mark-clear">${esc(T("Clear"))}</button>
      </div>
      <p class="small" id="ws-mark-count"></p>`;
  }
  if (tool === "angle") {
    return `<p class="small" style="margin-top:0">${esc(T("Tap three points on the body: the angle is measured at the second one. A technician's tool, not a decoration."))}</p>
      <p class="small" id="angle-out">${esc(T("No angle yet."))}</p>
      <button type="button" class="chip" id="angle-clear">${esc(T("Clear"))}</button>`;
  }
  if (tool === "organs") {
    return `<p class="small" style="margin-top:0">${esc(T("Pick an organ; its explanations, imaging and cases open from it."))}</p>
      <input class="search" id="organ-q" type="search" placeholder="${esc(T("Type an organ name…"))}" autocomplete="off">
      <div class="list" id="organ-list">${organRows()}</div>`;
  }
  return "";
}

function wireWorkspace() {
  const canvas = $("#ws-canvas");
  const panel = $("#ws-panel");
  if (canvas) {
    try {
      atlas = createAtlas({ canvas, studio: true, dramatic: true, onStatus: (m) => { const el = $("#ws-status"); if (el) el.textContent = m; } });
      atlas.start();
      Object.entries(wsState.layers || {}).forEach(([k, v]) => atlas.setLayer(k, v));
      if (wsState.pose) atlas.setPose(wsState.pose);
      if (wsState.gender) atlas.setGender(wsState.gender);
      atlas.setOpacity(wsState.opacity ?? 1);
      if (wsState.cut != null) atlas.setCut(wsState.cut);
      (wsState.markers || []).forEach((m) => atlas.addMarkerAt(m[0], m[1], m[2]));
    } catch (e) { const st = $("#ws-status"); if (st) st.textContent = T("The 3D model could not be loaded."); }
  }
  const open = (tool) => {
    if (wsTool === tool) { wsTool = null; panel.hidden = true; }
    else {
      wsTool = tool;
      panel.hidden = false;
      const label = { layers: "Layers", body: "Body", positions: "Positions", motion: "Motion", injury: "Injury", angle: "Angle", organs: "Organs" }[tool];
      panel.innerHTML = `<div class="ws-head"><b>${esc(T(label))}</b>
        <button type="button" class="sheet-close" id="ws-close" aria-label="${esc(T("Close"))}">✕</button></div>` + panelBody(tool);
      $("#ws-close").addEventListener("click", () => { panel.hidden = true; wsTool = null; $$(".ws-tool").forEach((x) => x.classList.remove("active")); });
      wirePanel(tool);
    }
    $$(".ws-tool").forEach((x) => x.classList.toggle("active", x.dataset.tool === wsTool));
  };
  $$(".ws-tool").forEach((b) => b.addEventListener("click", () => open(b.dataset.tool)));
}

function wirePanel(tool) {
  const A = atlas;
  if (!A) return;
  if (tool === "layers") {
    $$("[data-layer]").forEach((cb) => cb.addEventListener("change", () => {
      A.setLayer(cb.dataset.layer, cb.checked);
      wsState.layers[cb.dataset.layer] = cb.checked; saveWs();
    }));
    const op = $("#ws-opacity"); if (op) op.addEventListener("input", () => { A.setOpacity(Number(op.value) / 100); wsState.opacity = Number(op.value) / 100; saveWs(); });
    const cut = $("#ws-cut"); if (cut) cut.addEventListener("input", () => { const v = Number(cut.value); A.setCut(v === 0 ? null : v); wsState.cut = v === 0 ? null : v; saveWs(); });
    const cc = $("#ws-cut-clear"); if (cc) cc.addEventListener("click", () => { if (cut) cut.value = 0; A.setCut(null); wsState.cut = null; saveWs(); });
  }
  if (tool === "body") {
    $$("[data-pose]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-pose]").forEach((x) => x.classList.toggle("active", x === b));
      A.setPose(b.dataset.pose); wsState.pose = b.dataset.pose; saveWs();
    }));
    $$("[data-gender]").forEach((b) => b.addEventListener("click", () => {
      $$("[data-gender]").forEach((x) => x.classList.toggle("active", x === b));
      A.setGender(b.dataset.gender); wsState.gender = b.dataset.gender; saveWs();
    }));
    const auto = $("#ws-auto"); if (auto) auto.addEventListener("click", () => { const on = auto.classList.toggle("active"); A.setAutoRotate(on); });
    const r = $("#ws-reset"); if (r) r.addEventListener("click", () => A.resetView());
    const zi = $("#ws-zin"); if (zi) zi.addEventListener("click", () => A.zoom(0.85));
    const zo = $("#ws-zout"); if (zo) zo.addEventListener("click", () => A.zoom(1.18));
  }
  if (tool === "positions") {
    $$("[data-pos]").forEach((b) => b.addEventListener("click", () => {
      const p = RD.positions.find((x) => x.id === b.dataset.pos);
      const map = { pa: "front", ap: "front", lat: "side", obl: "oblique", axial: "supine", lumbarap: "front", latlumbar: "side", abdoerect: "front", kneeap: "front", kneelat: "side", shoulderap: "front", wristpa: "front", apankle: "front", elbowap: "front", clavap: "oblique" };
      A.setPosition(map[p.id] || "front");
      const d = $("#pos-detail");
      if (d) d.innerHTML = `<div class="step"><h4>${esc(p.title)}</h4>
        <dl><dt>${esc(T("Criteria"))}</dt><dd>${esc(p.crit)}</dd>
        <dt>${esc(T("Collimation"))}</dt><dd>${esc(p.coll)}</dd>
        <dt>${esc(T("Exposure"))}</dt><dd>${esc(p.exp)}</dd></dl>
        <p class="credit-meta">${esc(T("For educational use only. Check protocols with your institution."))}</p></div>`;
    }));
  }
  if (tool === "motion") {
    let on = false;
    const m = $("#ws-motion");
    if (m) m.addEventListener("click", () => { on = !on; m.classList.toggle("active", on); m.textContent = on ? T("Stop") : T("Start"); A.setMotion(on); });
  }
  if (tool === "injury") {
    const canvas = $("#ws-canvas");
    let armed = false;
    const btn = $("#ws-mark");
    if (btn) btn.addEventListener("click", () => {
      armed = !armed;
      btn.classList.toggle("active", armed);
      canvas.style.cursor = armed ? "crosshair" : "";
      const st = $("#ws-status"); if (st) st.textContent = armed ? T("Tap the body to place the marker") : "";
    });
    if (canvas) canvas.addEventListener("click", (ev) => {
      if (!armed) return;
      const hit = A.markInjury(ev.clientX, ev.clientY);
      const st = $("#ws-status");
      if (hit) {
        wsState.markers.push([hit.x, hit.y, hit.z]); saveWs();
        const n = (canvas.dataset.marks ? Number(canvas.dataset.marks) : 0) + 1;
        canvas.dataset.marks = String(n);
        const c = $("#ws-mark-count"); if (c) c.textContent = `${n} ${T("markers placed")}`;
        if (st) st.textContent = T("Marker placed");
      } else if (st) st.textContent = T("Nothing under that point");
    });
    const cl = $("#ws-mark-clear"); if (cl) cl.addEventListener("click", () => {
      A.clearMarkers(); canvas.dataset.marks = "0"; wsState.markers = []; saveWs();
      const c = $("#ws-mark-count"); if (c) c.textContent = `0 ${T("markers placed")}`;
    });
  }
  if (tool === "angle") {
    const canvas = $("#ws-canvas");
    if (canvas) canvas.addEventListener("click", (ev) => {
      if (wsTool !== "angle") return;
      const r = A.tapPoint(ev.clientX, ev.clientY);
      const out = $("#angle-out");
      if (!r) { if (out) out.textContent = T("Nothing under that point"); return; }
      if (out) out.textContent = r.angle != null ? `${r.angle.toFixed(1)}°` : `${T("Point")} ${r.count} / 3`;
    });
    const c = $("#angle-clear");
    if (c) c.addEventListener("click", () => { A.clearMarkers(); const out = $("#angle-out"); if (out) out.textContent = T("No angle yet."); });
  }
  if (tool === "organs") {
    const q = $("#organ-q");
    if (q) q.addEventListener("input", () => { organFilter = q.value; $("#organ-list").innerHTML = organRows(); bindOrganRows(); });
    bindOrganRows();
  }
}

/* ---------------- sheets ---------------- */
const BEHIND_SHEET = ["#main", ".app-header", "#mobile-dock", ".topdrop"];
function setBehind(inert) {
  BEHIND_SHEET.forEach((sel) => { const el = $(sel); if (el) el.inert = inert; });
  document.documentElement.classList.toggle("sheet-open", inert);
}
function openSheet(eyebrow, title, body, wide) {
  setBehind(true);
  $("#sheet-eyebrow").textContent = eyebrow || "";
  $("#sheet-title").textContent = title || "";
  $("#sheet-body").innerHTML = body || "";
  $("#sheet-panel").classList.toggle("lg", !!wide);
  $("#sheet").classList.add("open");
  $("#sheet-close").focus();
}
function closeSheet() {
  $("#sheet").classList.remove("open");
  setBehind(false);
}
document.addEventListener("keydown", (e) => {
  if (!$("#sheet").classList.contains("open")) return;
  if (e.key === "Escape") { e.preventDefault(); closeSheet(); return; }
  if (e.key !== "Tab") return;
  const f = $$('#sheet-panel a[href], #sheet-panel button:not([disabled]), #sheet-panel input, #sheet-panel [tabindex]:not([tabindex="-1"])')
    .filter((el) => el.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
});

function organSheet(id) {
  const o = organById(id);
  if (!o) return;
  reviewed.add(id);
  writeLS(LS.reviewed, [...reviewed]);

  const orgCases = RD.cases.filter((c) => c.organ === o.id || (c.region && o.reg && c.region === o.reg));
  const orgArticles = RD.articles.filter((a) => (a.organs || []).includes(o.id));
  const mods = RD.mods;

  /* Latin name under the Arabic one: the Arabic line is what the eye lands on,
     the clinical term stays readable but deliberately quieter. */
  const latin = LANG === "ar" && o.en ? `<p class="os-latin" dir="ltr">${esc(o.en)}</p>` : "";
  const meta = `<div class="os-meta">
      <span><b>${num(orgArticles.length)}</b> ${esc(T(orgArticles.length === 1 ? "article" : "articles"))}</span>
      <span><b>${num(mods.length)}</b> ${esc(T("modalities"))}</span>
      <span><b>${num(orgCases.length)}</b> ${esc(T(orgCases.length === 1 ? "case" : "cases"))}</span>
    </div>`;

  const read = `<p class="os-lead" dir="ltr">${esc(o.sum)}</p>
    ${o.cn ? `<div class="os-pearl"><span class="os-pearl-label">${esc(T("Clinical pearl"))}</span><p dir="ltr">${esc(o.cn)}</p></div>` : ""}
    <div class="os-quick">
      <span class="eyebrow">${esc(T("Quick check"))}</span>
      ${[o.q, o.q2].filter(Boolean).map((qq, qi) => `<div class="os-q" data-q="${qi}">
        <p class="quiz-q" dir="ltr">${esc(qq.text)}</p>
        <div class="opts" data-quiz="${qi}">${qq.opts.map((op, i) => `<button type="button" class="opt" data-opt="${i}" dir="ltr">${esc(op)}</button>`).join("")}</div>
        <p class="feedback" data-qfb="${qi}"></p>
      </div>`).join("")}
    </div>
    <p class="attribution">${esc(T("RadiEye editorial, pending clinical review."))}</p>`;

  const imaging = `<div class="mod-list">${mods.map(([k, label]) => `<div class="mod-row">
      <span class="mod-badge" aria-hidden="true">${esc(k === "mr" ? "MR" : k.toUpperCase())}</span>
      <div class="mod-body"><b>${esc(label)}</b><p dir="ltr">${esc(o[k])}</p></div>
    </div>`).join("")}</div>
    <div class="list" style="margin-top:12px"><a class="list-row" href="#/imaging" data-close="1">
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

  const tabs = [["Read", null], ["Imaging", null], ["Cases", orgCases.length], ["Learn", orgArticles.length]];
  const body = `<div class="os-head">
      <span class="eyebrow">${esc(sysName(o.sys))}${o.reg ? ` · ${esc(bodyRegion(o.reg))}` : ""}</span>
      <h2 class="os-title">${esc(organName(o))}</h2>
      ${latin}
      ${meta}
    </div>
    <div class="tabs os-tabs" role="tablist">
      ${tabs.map(([t, n], i) => `<button type="button" class="tab" role="tab" aria-selected="${i === 0}" data-otab="${i}">${esc(T(t))}${n == null ? "" : `<span class="tab-count num">${esc(n)}</span>`}</button>`).join("")}
    </div>
    <div id="otab-0" class="os-pane">${read}</div>
    <div id="otab-1" class="os-pane" hidden>${imaging}</div>
    <div id="otab-2" class="os-pane" hidden>${cases}</div>
    <div id="otab-3" class="os-pane" hidden>${learn}</div>`;
  openSheet("", "", body, true);

  $$("[data-otab]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-otab]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
    [0, 1, 2, 3].forEach((i) => { const el = $("#otab-" + i); if (el) el.hidden = String(i) !== b.dataset.otab; });
  }));
  $$("[data-close]").forEach((a) => a.addEventListener("click", () => closeSheet()));
  $$("[data-ocase]").forEach((b) => b.addEventListener("click", () => caseSheet(b.dataset.ocase)));
  $$("[data-oarticle]").forEach((b) => b.addEventListener("click", () => articleSheet(b.dataset.oarticle)));

  const qs = [o.q, o.q2].filter(Boolean);
  $$("[data-quiz]").forEach((box) => {
    const qi = Number(box.dataset.quiz);
    const qq = qs[qi];
    if (!qq) return;
    const fb = $(`[data-qfb="${qi}"]`);
    box.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
      const i = Number(b.dataset.opt);
      const right = i === qq.ans;
      quiz.answered++;
      if (right) quiz.correct++;
      writeLS(LS.quiz, quiz);
      box.querySelectorAll(".opt").forEach((x, j) => { x.dataset.state = j === qq.ans ? "right" : (x === b ? "wrong" : ""); });
      if (fb) { fb.setAttribute("dir", "ltr"); fb.textContent = (right ? T("Correct!") : T("Incorrect")) + " " + qq.exp; }
    }));
  });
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
  const latin = LANG === "ar" && a.topic ? `<p class="os-latin" dir="ltr">${esc(a.topic)}</p>` : "";
  const meta = `<div class="os-meta">
      <span><b>${num(a.min)}</b> ${esc(T("min"))}</span>
      <span>${esc(a.date)}</span>
      ${a.review === "pending" ? `<span class="badge warn">${esc(T("Pending clinical review"))}</span>` : ""}
    </div>`;
  const refs = (a.refs || []).length ? `<div class="art-refs">
      <span class="eyebrow">${esc(T("References"))}</span>
      <ol class="refs">${a.refs.map((r) => `<li>${esc(typeof r === "string" ? r : (r.label || r.url || ""))}</li>`).join("")}</ol>
    </div>` : "";
  const body = `<div class="os-head">
      <span class="eyebrow">${esc(LANG === "ar" && a.topicAr ? a.topicAr : a.topic)}</span>
      <h2 class="os-title">${esc(a.title)}</h2>
      ${latin}
      ${meta}
    </div>
    <p class="os-lead" dir="ltr">${esc(a.sumEn)}</p>
    ${a.sumAr ? `<div class="ar-summary" dir="rtl" lang="ar">${esc(a.sumAr)}</div>` : ""}
    <div class="article-body">${(a.body || []).map((b) => {
      if (b.p) return `<p>${esc(b.p)}</p>`;
      if (b.h) return `<h3>${esc(b.h)}</h3>`;
      if (b.ul) return `<ul>${b.ul.map((li) => `<li>${esc(li)}</li>`).join("")}</ul>`;
      return "";
    }).join("")}</div>
    ${refs}
    <p class="attribution">${esc(T("Licence"))}: ${esc(a.lic)} · ${esc(a.src)}</p>`;
  openSheet("", "", body, true);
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
  if (route === "welcome") wireWelcome();
  if (route === "home") wireHome();
  if (route === "anatomy") wireWorkspace();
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
    wireTools();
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
    bindOrganRows();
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
  $("#btn-menu").addEventListener("click", () => { const d = $("#topdrop"); if (d.hidden) openTopdrop(); else closeTopdrop(); });
  $("#td-lang-en").addEventListener("click", () => { LANG = "en"; writeLS(LS.lang, LANG); applyLang(); render(); renderTopdrop(); });
  $("#td-lang-ar").addEventListener("click", () => { LANG = "ar"; writeLS(LS.lang, LANG); applyLang(); render(); renderTopdrop(); });
  $("#td-theme").addEventListener("click", () => { THEME = THEME === "dark" ? "light" : "dark"; writeLS(LS.theme, THEME); applyTheme(); renderTopdrop(); });
  $("#td-quality").addEventListener("click", () => {
    QUALITY = QUALITY === "low" ? "high" : "low";
    writeLS("rd227_quality", QUALITY);
    if (atlas) atlas.setQuality(QUALITY);
    renderTopdrop();
  });
  $("#td-credits").addEventListener("click", () => { closeTopdrop(); aboutSheet(); });
  $("#td-account").addEventListener("click", () => { closeTopdrop(); openSheet(T("Account"), T("Accounts"),
    `<p class="small">${esc(T("Accounts are not decided yet. This build offers a guest entry only."))}</p>`, false); });
  $("#sheet-close").addEventListener("click", closeSheet);
  $("#sheet").addEventListener("click", (e) => { if (e.target === $("#sheet")) closeSheet(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeSheet(); });
  window.addEventListener("hashchange", render);
}

boot();
