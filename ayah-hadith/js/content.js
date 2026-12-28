/* مصادر المحتوى: الشبكة أولاً (مع تخزين مؤقت في sw.js)، ثم النسخة المحلية في مجلد data */
"use strict";
const SURAHS = ["الفاتحة", "البقرة", "آل عمران", "النساء", "المائدة", "الأنعام", "الأعراف", "الأنفال", "التوبة", "يونس", "هود", "يوسف", "الرعد", "ابراهيم", "الحجر", "النحل", "الإسراء", "الكهف", "مريم", "طه", "الأنبياء", "الحج", "المؤمنون", "النور", "الفرقان", "الشعراء", "النمل", "القصص", "العنكبوت", "الروم", "لقمان", "السجدة", "الأحزاب", "سبإ", "فاطر", "يس", "الصافات", "ص", "الزمر", "غافر", "فصلت", "الشورى", "الزخرف", "الدخان", "الجاثية", "الأحقاف", "محمد", "الفتح", "الحجرات", "ق", "الذاريات", "الطور", "النجم", "القمر", "الرحمن", "الواقعة", "الحديد", "المجادلة", "الحشر", "الممتحنة", "الصف", "الجمعة", "المنافقون", "التغابن", "الطلاق", "التحريم", "الملك", "القلم", "الحاقة", "المعارج", "نوح", "الجن", "المزمل", "المدثر", "القيامة", "الانسان", "المرسلات", "النبإ", "النازعات", "عبس", "التكوير", "الإنفطار", "المطففين", "الإنشقاق", "البروج", "الطارق", "الأعلى", "الغاشية", "الفجر", "البلد", "الشمس", "الليل", "الضحى", "الشرح", "التين", "العلق", "القدر", "البينة", "الزلزلة", "العاديات", "القارعة", "التكاثر", "العصر", "الهمزة", "الفيل", "قريش", "الماعون", "الكوثر", "الكافرون", "النصر", "المسد", "الإخلاص", "الفلق", "الناس"];

const Content = (() => {
  const AYAH_COUNT = 6236;
  const QURAN_API = n => [`https://api.alquran.cloud/v1/ayah/${n}/quran-uthmani`];
  const HADITH_API = n => {
    const base = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-bukhari/${n}`;
    return [`${base}.min.json`, `${base}.json`];
  };
  const files = {};

  function local(name) {
    files[name] ??= fetch(`data/${name}.json`)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(e => { delete files[name]; throw e; });
    return files[name];
  }

  async function remote(urls, ms = 3000) {
    if (navigator.onLine === false) return null;
    for (const url of urls) {
      const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
      try {
        const r = await fetch(url, { signal: ctl.signal });
        if (r.ok) return await r.json();
      } catch { /* نجرّب الرابط التالي ثم النسخة المحلية */ }
      finally { clearTimeout(timer); }
    }
    return null;
  }

  const bare = s => s.replace(/[^\u0621-\u063A\u0641-\u064A\u0671]/g, "");

  /* المصدر يضيف البسملة في أول آية من كل سورة، وهي ليست جزءاً من الآية إلا في الفاتحة */
  function cleanAyah(text, surah, ayah) {
    text = text.replace(/\uFEFF/g, "").trim();
    if (ayah === 1 && surah !== 1 && surah !== 9) {
      const w = text.split(/\s+/);
      if (w.length > 4 && bare(w[0]) === "بسم") text = w.slice(4).join(" ");
    }
    return text;
  }

  /* النص المحلي بترميز خط مجمع الملك فهد، ونحوّله للترميز القياسي ليظهر صحيحاً في أي خط وعند النسخ */
  const STANDARD = { "\u0657": "\u08F0", "\u065E": "\u08F1", "\u0656": "\u08F2", "\u0652": "\u06DF" };
  const standard = t => t.replace(/[\u0652\u0656\u0657\u065E]/g, c => STANDARD[c]).replace(/\u00A0/g, " ");

  /* فصل متن الحديث عن السند: النص بين علامتي التنصيص */
  function splitHadith(raw) {
    const full = raw.replace(/[\u200E\u200F]/g, "").replace(/\s+/g, " ").replace(/ \./g, ".").trim();
    const i = full.indexOf('"');
    if (i < 0) return { full };
    const j = full.indexOf('"', i + 1);
    return { full, matn: full.slice(i + 1, j < 0 ? undefined : j).trim() };
  }

  async function ayah(n) {
    const data = (await remote(QURAN_API(n)))?.data;
    let s, a, text;
    if (data?.text && data.surah?.number) {
      s = data.surah.number; a = data.numberInSurah; text = cleanAyah(data.text, s, a);
    } else {
      [s, a, text] = (await local("quran"))[n - 1];
      text = standard(text);
    }
    return { kind: "ayah", text, source: `سورة ${SURAHS[s - 1]} • الآية ${arabic(a)}` };
  }

  async function hadith(index) {
    const list = await local("hadith");
    const [number, matn, full] = list[index % list.length];
    const raw = (await remote(HADITH_API(number)))?.hadiths?.[0]?.text;
    const live = raw ? splitHadith(raw) : {};
    return { kind: "hadith", text: live.matn || matn, full: live.full || full, source: `صحيح البخاري • حديث رقم ${arabic(number)}` };
  }

  return {
    quran: () => local("quran"),
    get: (kind, i) => kind === "ayah" ? ayah(i + 1) : hadith(i),
    count: async kind => kind === "ayah" ? AYAH_COUNT : (await local("hadith")).length,
  };
})();

function arabic(n) { return String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]); }
