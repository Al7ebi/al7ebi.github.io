"use strict";
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين غير متاح */ } },
};

/* ===== الإعدادات ===== */
const FONTS = [["صغير", .82], ["متوسط", 1], ["كبير", 1.22], ["كبير جداً", 1.45]];
const settings = {
  content: "both", theme: "light", font: 1, showDate: true,
  notify: false, time: "08:00", sound: true, tone: "calm",
  ...store.get("ah.settings", {}),
};
function set(key, value) {
  settings[key] = value;
  store.set("ah.settings", settings);
  if (key === "content") { kind = defaultKind(); render(); }
  if (key === "time" || key === "notify") skipIfPast();
  applySettings();
}

/* ===== اليوم والاختيار الثابت ===== */
const pad = n => String(n).padStart(2, "0");
const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayNumber = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const defaultKind = () => settings.content === "both" ? (dayNumber() % 2 ? "hadith" : "ayah") : settings.content;

function hash(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
  return (h ^ h >>> 16) >>> 0;
}
/* رقم عنصر اليوم: ثابت طوال اليوم، ولا يتغير إلا بزر «جديد» */
async function pick(kind, fresh = false) {
  const today = dayKey(), count = await Content.count(kind);
  let saved = store.get("ah.day", {});
  if (saved.date !== today) saved = { date: today };
  if (fresh) {
    const now = saved[kind] ?? hash(today + kind) % count;
    saved[kind] = (now + 1 + Math.floor(Math.random() * (count - 1))) % count;
    store.set("ah.day", saved);
  }
  return saved[kind] ?? hash(today + kind) % count;
}

/* ===== شاشة اليوم ===== */
let kind = defaultKind(), item = null, open = false, ticket = 0, shownDay = dayKey();

async function render(fresh = false) {
  const mine = ++ticket;
  $("card").classList.add("loading");
  drawKind();
  try {
    const got = await Content.get(kind, await pick(kind, fresh));
    if (mine !== ticket) return;
    item = got;
  } catch {
    if (mine !== ticket) return;
    item = null;
  }
  open = false;
  drawItem();
  $("card").classList.remove("loading");
  document.querySelector("#view-today .scroll").scrollTop = 0;
}

function drawKind() {
  press($("kind"), kind);
  $("kind").hidden = settings.content !== "both";
  $("new-label").textContent = kind === "ayah" ? "آية جديدة" : "حديث جديد";
}

function drawItem() {
  const has = !!item, isHadith = item?.kind === "hadith";
  const text = !has ? "تعذّر تحميل المحتوى. تأكد من الاتصال بالإنترنت." : open ? item.full : item.text;
  const n = text.replace(/[^\u0621-\u064A\u0671 ]/g, "").replace(/[\u0640\u064B-\u065F]/g, "").length;
  $("text").textContent = text;
  $("text").classList.toggle("full", open);
  $("text").style.setProperty("--base", (!has ? 24 : n < 35 ? 42 : n < 75 ? 36 : n < 130 ? 30 : n < 260 ? 26 : 23) + "px");
  $("retry").hidden = has;
  $("source").textContent = item?.source ?? "";
  $("more").hidden = !isHadith;
  $("more").textContent = open ? "إخفاء السند" : "عرض النص كاملاً مع السند";
  drawLead();
  fit();
}
/* نصغّر النص قليلاً ليظهر كاملاً بلا تمرير، إلا إذا اختار المستخدم خطاً كبيراً */
function fit() {
  const t = $("text"), box = document.querySelector("#view-today .scroll");
  if (open || !item || settings.font > 1 || !box.clientHeight) return;
  let size = parseFloat(t.style.getPropertyValue("--base"));
  while (size > 24 && box.scrollHeight > box.clientHeight) t.style.setProperty("--base", --size + "px");
}
function drawLead() {
  const lead = !item || open ? "" : item.kind === "hadith" ? "قال النبي ﷺ" : settings.showDate ? "" : "آية اليوم";
  $("lead").textContent = lead;
  $("lead").hidden = !lead;
}

function drawDate() {
  const d = new Date(), H = "ar-SA-u-ca-islamic-umalqura-nu-arab";
  const part = t => new Intl.DateTimeFormat(H, { day: "numeric", month: "long", year: "numeric" }).formatToParts(d).find(p => p.type === t)?.value ?? "";
  $("d-day").textContent = part("day");
  $("d-hijri").textContent = `${part("month")} ${part("year")}`;
  $("d-greg").textContent = new Intl.DateTimeFormat("ar-EG-u-ca-gregory-nu-arab", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(d);
}

const shareText = it => it.kind === "ayah"
  ? `﴿${it.text}﴾\n${it.source}`
  : `قال النبي ﷺ: «${it.text}»\n${it.source}`;

async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const t = Object.assign(document.createElement("textarea"), { value: text });
    t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
    const ok = document.execCommand("copy"); t.remove();
    if (!ok) return toast("تعذّر النسخ");
  }
  toast("تم النسخ");
}
async function share() {
  if (!item) return;
  const text = shareText(item);
  if (navigator.share) {
    try { return await navigator.share({ text }); }
    catch (e) { if (e.name === "AbortError") return; }
  }
  copy(text);
}

/* ===== شاشة الإعدادات ===== */
function press(group, value) {
  for (const b of group.children) b.setAttribute("aria-pressed", b.dataset.v === String(value));
}
function applySettings() {
  const dark = settings.theme === "dark", root = document.documentElement;
  root.dataset.mode = settings.theme;
  root.style.setProperty("--scale", FONTS[settings.font][1]);
  document.querySelector("meta[name=theme-color]").content = dark ? "#0F1E26" : "#FAF7F0";
  document.querySelectorAll("[data-set]").forEach(g => press(g, settings[g.dataset.set]));
  for (const k of ["showDate", "notify", "sound"]) $(k).setAttribute("aria-checked", settings[k]);
  $("font-name").textContent = FONTS[settings.font][0];
  $("font-down").disabled = settings.font === 0;
  $("font-up").disabled = settings.font === FONTS.length - 1;
  $("date").hidden = !settings.showDate;
  $("time").value = settings.time;
  document.querySelector("[data-set=tone]").classList.toggle("dim", !settings.sound);
  drawKind();
  if (item) drawItem(); else drawLead();
}

/* ===== التذكير ===== */
const WHY = {
  denied: "الإشعارات محظورة لهذا الموقع. اسمح بها من إعدادات المتصفح ثم أعد المحاولة.",
  default: "لم يُمنح إذن الإشعارات بعد. اضغط الزر مرة أخرى واختر «سماح».",
  unsupported: "الإشعارات غير متاحة هنا. على الآيفون، ثبّت التطبيق على الشاشة الرئيسية وافتحه منها.",
};
function status(msg) { $("status").textContent = msg; $("status").hidden = !msg; }
const chime = () => settings.sound && Notify.play(settings.tone);

async function fire() {
  const k = defaultKind();
  let it;
  try { it = await Content.get(k, await pick(k)); } catch { return false; }
  const title = k === "ayah" ? "آية اليوم" : "حديث اليوم";
  chime();
  banner(title, it.text);
  return Notify.show(title, `${it.text}\n${it.source}`);
}
/* إذا اختير وقت مضى، يبدأ التذكير من الغد */
const due = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}` >= settings.time; };
function skipIfPast() { store.set("ah.fired", due() ? dayKey() : ""); }
function tick() {
  if (dayKey() !== shownDay) { shownDay = dayKey(); kind = defaultKind(); drawDate(); render(); }
  if (!settings.notify || !due() || store.get("ah.fired", "") === dayKey()) return;
  store.set("ah.fired", dayKey());
  fire();
}

let toastTimer, bannerTimer;
function toast(msg) {
  $("toast").textContent = msg; $("toast").classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => $("toast").classList.remove("show"), 1800);
}
function banner(title, text) {
  const b = $("banner");
  b.firstChild.textContent = title; b.lastChild.textContent = text; b.classList.add("show");
  clearTimeout(bannerTimer); bannerTimer = setTimeout(() => b.classList.remove("show"), 6000);
}

/* ===== الأحداث ===== */
function go(view) {
  if (!$("view-quran").hidden) Quran.leave();
  for (const v of ["today", "quran", "settings"]) $("view-" + v).hidden = v !== view;
  store.set("ah.view", view);
  if (view === "quran") Quran.enter();
  if (view === "today" && item) drawItem();
  document.querySelectorAll("nav button").forEach(b => b.dataset.view === view ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
}
document.querySelector("nav").onclick = e => { const b = e.target.closest("button"); if (b) go(b.dataset.view); };
$("kind").onclick = e => { const v = e.target.dataset.v; if (v && v !== kind) { kind = v; render(); } };
$("new").onclick = () => render(true);
$("retry").onclick = () => render();
$("copy").onclick = () => item && copy(shareText(item));
$("share").onclick = share;
$("more").onclick = () => { open = !open; drawItem(); };
document.querySelectorAll("[data-set]").forEach(g => g.onclick = e => {
  const v = e.target.dataset.v; if (!v) return;
  set(g.dataset.set, v);
  if (g.dataset.set === "tone") chime();
});
$("font-down").onclick = () => set("font", Math.max(0, settings.font - 1));
$("font-up").onclick = () => set("font", Math.min(FONTS.length - 1, settings.font + 1));
$("showDate").onclick = () => set("showDate", !settings.showDate);
$("sound").onclick = () => { set("sound", !settings.sound); chime(); };
$("time").onchange = e => e.target.value ? set("time", e.target.value) : applySettings();
$("notify").onclick = async () => {
  if (settings.notify) { set("notify", false); return status(""); }
  const p = await Notify.ask();
  if (p !== "granted") return status(WHY[p]);
  set("notify", true); status("تم تفعيل التذكير اليومي.");
};
$("test").onclick = async () => {
  Notify.unlock();
  const p = await Notify.ask(), ok = await fire();
  status(ok ? "أُرسل إشعار تجريبي إلى شاشتك." : WHY[p] ?? "تعذّر إظهار الإشعار على هذا الجهاز.");
};
addEventListener("resize", () => item && drawItem());
document.fonts?.load("400 30px Scheherazade", "آ").then(() => item && drawItem()).catch(() => {});
addEventListener("pointerdown", () => settings.notify && settings.sound && Notify.unlock());
document.addEventListener("visibilitychange", () => document.hidden || tick());

/* ===== البداية ===== */
if (settings.notify && !(Notify.supported() && Notification.permission === "granted")) settings.notify = false;
/* من كان يقرأ القرآن يعود إليه مباشرة عند فتح التطبيق */
function start() {
  applySettings(); drawDate(); render();
  go(store.get("ah.view", "") === "quran" ? "quran" : "today");
  tick(); setInterval(tick, 15000);
  navigator.storage?.persist?.().catch(() => {});
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
}
