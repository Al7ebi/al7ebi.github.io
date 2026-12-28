/* قسم القرآن: القراءة بالصفحات، حفظ الموضع، علامات الإتمام، وفهرس السور والأجزاء */
"use strict";
/* لا تغيّر المفتاح "ah.quran": فيه موضع القراءة والعلامات المحفوظة عند الناس من قبل */
const Quran = (() => {
  const PAGES = PAGE_STARTS.length;
  const mem = { place: 1, placeTop: 0, page: 1, top: 0, done: [], tab: "surah", ...store.get("ah.quran", {}) };
  const done = new Set(mem.done);
  /* place: موضع القراءة، يتحرك بالسهمين فقط. page: الصفحة المعروضة، وقد تكون من الفهرس */
  let ayat = null, surahAt = null, drawn = "", chosen = 0, arming = 0;

  function save() { mem.done = [...done]; store.set("ah.quran", mem); }

  async function load() {
    if (ayat) return;
    const data = await Content.quran();
    await document.fonts?.load("30px Hafs", "بسم").catch(() => {});
    ayat = data;
    surahAt = [];
    ayat.forEach(([s, a], i) => { if (a === 1) surahAt[s - 1] = i; });
  }

  const last = (starts, i, total) => (starts[i + 1] ?? total) - 1;
  function pageOf(index) {
    let lo = 0, hi = PAGES - 1;
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; PAGE_STARTS[mid] <= index ? lo = mid : hi = mid - 1; }
    return lo + 1;
  }
  const juzOf = index => JUZ_STARTS.findLastIndex ? JUZ_STARTS.findLastIndex(s => s <= index) + 1 : JUZ_STARTS.filter(s => s <= index).length;

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ===== رسم الصفحة =====
     الحجم الصغير والمتوسط: أسطر مصحف المدينة نفسها بعرض الشاشة.
     الكبير والكبير جداً: توزيع متوازن للكلمات، لأن سطر المصحف لا يتسع لها على الجوال. */
  const width = () => $("q-page").clientWidth - 2 * PAD, PAD = 10;
  const key = () => [mem.page, width(), settings.font].join();
  const pen = document.createElement("canvas").getContext("2d");

  /* تقسيم الكلمات إلى أسطر متقاربة الطول (أقل مجموع لمربعات الفراغ) */
  function balance(words, size, max) {
    pen.font = `${size}px Hafs`;
    const space = pen.measureText(" ").width, w = words.map(x => pen.measureText(x.text + x.num).width);
    const best = [0], cut = [0];
    for (let end = 1; end <= words.length; end++) {
      best[end] = Infinity;
      for (let from = end - 1, len = -space; from >= 0; from--) {
        len += w[from] + space;
        if (len > max * 1.08 && from < end - 1) break;
        const slack = Math.max(0, max - len) / max, cost = best[from] + (end === words.length ? 0 : slack ** 2);
        if (cost < best[end]) { best[end] = cost; cut[end] = from; }
      }
    }
    const lines = [];
    for (let end = words.length; end > 0; end = cut[end]) lines.unshift(words.slice(cut[end], end));
    return lines;
  }

  /* سطر واحد: كلمات كل آية في عنصر، ورقمها بعدها */
  function lineEl(words) {
    const line = el("div", "line"), fit = el("span", "fit");
    for (let n = 0; n < words.length;) {
      const i = words[n].i, run = [];
      let num = "";
      while (n < words.length && words[n].i === i) { run.push(words[n].text); num = words[n].num; n++; }
      const span = el("span", "", run.join(" "));
      span.dataset.i = i;
      if (fit.childNodes.length) fit.append(" ");
      fit.append(span);
      if (num) fit.append(el("span", "num", num));
    }
    line.append(fit);
    return line;
  }

  function drawPage(target) {
    const from = PAGE_STARTS[mem.page - 1], to = last(PAGE_STARTS, mem.page - 1, ayat.length);
    const box = $("q-page"), print = settings.font < 2, max = width();
    let size = print ? 40 : 27 * FONTS[settings.font][1];

    /* كلمات الصفحة مقسمة حسب السور */
    const parts = [];
    for (let i = from; i <= to; i++) {
      const [s, a, text] = ayat[i];
      if (i === from || a === 1) parts.push({ s, i, opens: a === 1, words: [] });
      const list = text.split(" ");
      list.forEach((t, n) => parts.at(-1).words.push({ i, text: t, num: n === list.length - 1 ? "\u00A0" + arabic(a) : "" }));
    }

    const nodes = [], counts = PAGE_LINES[mem.page - 1];
    let row = 0;
    for (const p of parts) {
      if (p.opens) {
        const head = el("h2", "surah", "سورة " + SURAHS[p.s - 1]);
        head.dataset.s = p.s; head.dataset.i = p.i; nodes.push(head);
        if (p.s !== 1 && p.s !== 9) { const b = el("div", "line center"); b.append(el("span", "fit", ayat[0][2])); nodes.push(b); }
      }
      let lines;
      if (print) { lines = []; for (let n = 0; n < p.words.length;) { const c = counts[row++]; lines.push(p.words.slice(n, n + c)); n += c; } }
      else lines = balance(p.words, size, max);
      lines.forEach((l, n) => {
        const e = lineEl(l);
        if (mem.page < 3 || (n === lines.length - 1 && !print)) e.classList.add("center");
        nodes.push(e);
      });
    }
    box.style.fontSize = size + "px";
    box.replaceChildren(...nodes);
    fitLines(box, print, size, max);
    drawn = key();

    $("q-info").textContent = `الجزء ${arabic(juzOf(from))}`;
    drawMarks();
    const scroll = $("q-scroll"), goal = target > from && (box.querySelector(`.surah[data-i="${target}"]`) || box.querySelector(`[data-i="${target}"]`));
    scroll.scrollTop = goal ? goal.getBoundingClientRect().top - scroll.getBoundingClientRect().top + scroll.scrollTop - 12 : mem.top;
    chosen = target > from ? ayat[target][0] : 0;
    drawTitle();
  }

  /* ضبط كل سطر ليملأ العرض تماماً: حجم خط واحد للصفحة، ثم توسيع المسافات أو ضغط طفيف */
  function fitLines(box, print, size, max) {
    const fits = [...box.querySelectorAll(".fit")];
    let w = fits.map(f => f.getBoundingClientRect().width);
    if (print) {
      const body = w.filter((_, n) => !fits[n].parentNode.classList.contains("center")).sort((a, b) => a - b);
      const ref = body.length ? body[Math.floor((body.length - 1) * .75)] : Math.max(...w) * 1.12;
      const next = Math.min(size * max / ref, size * max / Math.max(...w) * 1.1);
      w = w.map(x => x * next / size); size = next;
      box.style.fontSize = size + "px";
      const rows = box.children.length, room = $("q-scroll").clientHeight - 40;
      box.style.setProperty("--row", Math.min(2.15, Math.max(1.72, room / rows / size)) + "em");
    } else box.style.setProperty("--row", "1.95em");
    fits.forEach((f, n) => {
      const gaps = f.textContent.trim().split(/[ \u00A0]/).length - 1, spare = max - w[n];
      if (spare < 0) f.style.transform = `scaleX(${max / w[n]})`;
      else if (f.parentNode.classList.contains("center")) return;
      else if (gaps && (!print || spare / max < .3)) f.style.wordSpacing = spare / gaps + "px";
      else f.parentNode.classList.add("center");
    });
  }
  /* العنوان يتبع السورة الظاهرة أعلى الشاشة، أو التي اختارها القارئ من الفهرس */
  function drawTitle() {
    const line = $("q-scroll").getBoundingClientRect().top + 90;
    let s = ayat[PAGE_STARTS[mem.page - 1]][0];
    for (const h of $("q-page").querySelectorAll(".surah")) {
      const top = h.getBoundingClientRect().top;
      if (top <= line || (+h.dataset.s === chosen && top < line + $("q-scroll").clientHeight - 130)) s = +h.dataset.s;
    }
    $("q-surah").textContent = "سورة " + SURAHS[s - 1];
  }

  function drawMarks() {
    const read = done.has(mem.page), away = mem.page !== mem.place;
    $("q-mark").setAttribute("aria-pressed", read);
    $("q-mark").setAttribute("aria-label", `صفحة ${arabic(mem.page)}، ${read ? "مقروءة" : "غير مقروءة"}`);
    $("q-num").textContent = `${arabic(mem.page)} من ${arabic(PAGES)}`;
    $("q-prev").disabled = mem.page === 1;
    $("q-next-label").textContent = mem.page === PAGES ? "إتمام" : "التالية";
    $("q-back").hidden = !away;
    $("q-back").textContent = `ارجع إلى موضعك: صفحة ${arabic(mem.place)}`;
  }

  function open(page, target, top = 0) {
    mem.page = page; mem.top = top; save();
    $("q-index").hidden = true; $("q-reader").hidden = false;
    drawPage(target);
  }
  function move(page) { mem.place = page; mem.placeTop = 0; open(page); }
  function backToPlace() { open(mem.place, undefined, mem.placeTop); }

  function next() {
    done.add(mem.page);
    if (mem.page < PAGES) return move(mem.page + 1);
    mem.place = PAGES; keep(); save(); drawMarks();
    toast(done.size === PAGES ? "تمت الختمة، تقبّل الله منك" : `أتممت الصفحة الأخيرة، وبقي ${arabic(PAGES - done.size)} صفحة`);
  }
  function prev() { if (mem.page > 1) move(mem.page - 1); }
  function toggle() {
    done.has(mem.page) ? done.delete(mem.page) : done.add(mem.page);
    save(); drawMarks();
  }

  /* ===== الفهرس ===== */
  function progress(from, to) {
    const a = pageOf(from), b = pageOf(to);
    let n = 0;
    for (let p = a; p <= b; p++) if (done.has(p)) n++;
    return { page: a, total: b - a + 1, n, full: n === b - a + 1 };
  }

  function drawIndex() {
    press($("q-tabs"), mem.tab);
    const at = PAGE_STARTS[mem.place - 1];
    $("q-place").textContent = `سورة ${SURAHS[ayat[at][0] - 1]} • صفحة ${arabic(mem.place)}`;
    $("q-count").textContent = `قرأت ${arabic(done.size)} من ${arabic(PAGES)} صفحة`;
    $("q-bar").style.width = done.size / PAGES * 100 + "%";
    disarm();
    $("q-reset").hidden = !done.size;

    const starts = mem.tab === "surah" ? surahAt : JUZ_STARTS, here = PAGE_STARTS[mem.place - 1];
    $("q-list").replaceChildren(...starts.map((from, i) => {
      const to = last(starts, i, ayat.length), p = progress(from, to), [s, a] = ayat[from];
      const row = el("button", "item"), text = el("span", "item-text"), side = el("span", "item-side");
      row.type = "button"; row.dataset.at = from;
      if (from <= here && here <= to) row.classList.add("here");
      text.append(
        el("strong", "", mem.tab === "surah" ? SURAHS[i] : `الجزء ${arabic(i + 1)}`),
        el("small", "", mem.tab === "surah"
          ? `${MADANI.includes(i + 1) ? "مدنية" : "مكية"} • آياتها ${arabic(to - from + 1)} • صفحة ${arabic(p.page)}`
          : `من سورة ${SURAHS[s - 1]}، الآية ${arabic(a)} • صفحة ${arabic(p.page)}`));
      if (p.full) { side.className += " full"; side.textContent = "✓"; side.setAttribute("aria-label", "تمت القراءة"); side.setAttribute("role", "img"); }
      else if (p.n) side.textContent = `${arabic(p.n)} من ${arabic(p.total)}`;
      row.append(el("span", "item-n", arabic(i + 1)), text, side);
      return row;
    }));
  }

  function showIndex(on) {
    if (on) keep();
    $("q-index").hidden = !on; $("q-reader").hidden = on;
    if (on) { drawIndex(); $("q-index-scroll").scrollTop = 0; }
    else $("q-scroll").scrollTop = mem.top;
  }

  /* بدء ختمة جديدة يحتاج ضغطتين حتى لا تُمسح العلامات بالخطأ */
  function disarm() { clearTimeout(arming); arming = 0; $("q-reset").textContent = "ختمة جديدة"; }
  function reset() {
    if (!arming) { $("q-reset").textContent = "اضغط مرة أخرى لمسح كل العلامات"; arming = setTimeout(disarm, 4000); return; }
    done.clear(); mem.place = mem.page = 1; mem.top = mem.placeTop = 0; save(); drawPage(); drawIndex(); $("q-index-scroll").scrollTop = 0;
    toast("بدأت ختمة جديدة");
  }

  async function enter() {
    $("q-error").hidden = true;
    try { await load(); } catch { $("q-error").hidden = false; return; }
    if (drawn !== key()) drawPage(); else $("q-scroll").scrollTop = mem.top;
  }

  addEventListener("resize", () => { if (ayat && !$("view-quran").hidden && !$("q-reader").hidden && drawn !== key()) drawPage(); });

  $("q-next").onclick = next;
  $("q-prev").onclick = prev;
  $("q-mark").onclick = toggle;
  $("q-back").onclick = backToPlace;
  $("q-open-index").onclick = () => ayat && showIndex(true);
  $("q-close-index").onclick = () => showIndex(false);
  $("q-continue").onclick = () => mem.page === mem.place ? showIndex(false) : backToPlace();
  $("q-reset").onclick = reset;
  $("q-retry").onclick = enter;
  $("q-tabs").onclick = e => { const v = e.target.dataset.v; if (v) { mem.tab = v; save(); drawIndex(); } };
  $("q-list").onclick = e => { const b = e.target.closest(".item"); if (b) { const i = +b.dataset.at; open(pageOf(i), i); } };

  /* حفظ موضع التمرير داخل الصفحة نفسها */
  let t = 0;
  const keep = () => { if (!$("view-quran").hidden && !$("q-reader").hidden && drawn) { mem.top = Math.round($("q-scroll").scrollTop); if (mem.page === mem.place) mem.placeTop = mem.top; save(); } };
  $("q-scroll").addEventListener("scroll", () => { if (ayat) drawTitle(); clearTimeout(t); t = setTimeout(keep, 200); }, { passive: true });
  addEventListener("pagehide", keep);
  document.addEventListener("visibilitychange", () => document.hidden && keep());
  document.addEventListener("keydown", e => {
    if ($("view-quran").hidden || $("q-reader").hidden || !ayat || e.repeat) return;
    if (e.key === "ArrowLeft") next(); else if (e.key === "ArrowRight") prev();
  });

  return { enter, leave: () => { clearTimeout(t); keep(); } };
})();
