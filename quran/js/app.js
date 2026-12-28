/* الأدوات المشتركة والإعدادات والتنقل بين الشاشتين */
"use strict";
const SURAHS = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "ابراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبإ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الانسان", "المرسلات", "النبإ", "النازعات", "عبس", "التكوير", "الإنفطار", "المطففين", "الإنشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];
const $ = id => document.getElementById(id);
const arabic = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين غير متاح */ } },
};
const Content = {
  quran: () => fetch("data/quran.json").then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }),
};

/* أول مرة نأخذ المظهر وحجم الخط من «آية وحديث»، لأن القرآن كان قسماً فيه */
const FONTS = [["صغير", .82], ["متوسط", 1], ["كبير", 1.22], ["كبير جداً", 1.45]];
const { theme = "light", font = 1 } = store.get("ah.settings", {});
const settings = { theme, font, ...store.get("quran.settings", {}) };
function set(key, value) {
  settings[key] = value;
  store.set("quran.settings", settings);
  applySettings();
}

function press(group, value) {
  for (const b of group.children) b.setAttribute("aria-pressed", b.dataset.v === String(value));
}
function applySettings() {
  document.documentElement.dataset.mode = settings.theme;
  document.querySelector("meta[name=theme-color]").content = settings.theme === "dark" ? "#0F1E26" : "#FAF7F0";
  document.querySelectorAll("[data-set]").forEach(g => press(g, settings[g.dataset.set]));
  $("font-name").textContent = FONTS[settings.font][0];
  $("font-down").disabled = settings.font === 0;
  $("font-up").disabled = settings.font === FONTS.length - 1;
}

let toastTimer;
function toast(msg) {
  $("toast").textContent = msg; $("toast").classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("show"), 1800);
}

function go(view) {
  if (!$("view-quran").hidden) Quran.leave();
  for (const v of ["quran", "settings"]) $("view-" + v).hidden = v !== view;
  if (view === "quran") Quran.enter();
  document.querySelectorAll("nav button").forEach(b => b.dataset.view === view ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
}
document.querySelector("nav").onclick = e => { const b = e.target.closest("button"); if (b) go(b.dataset.view); };
document.querySelectorAll("[data-set]").forEach(g => g.onclick = e => { const v = e.target.dataset.v; if (v) set(g.dataset.set, v); });
$("font-down").onclick = () => set("font", Math.max(0, settings.font - 1));
$("font-up").onclick = () => set("font", Math.min(FONTS.length - 1, settings.font + 1));

function start() {
  applySettings(); go("quran");
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
