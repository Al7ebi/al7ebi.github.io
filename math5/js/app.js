// الشاشات الرئيسية — Home, mode picker, setup, content, preview, appearance

import { t, I18N, setLang, fmt } from './i18n.js';
import { Sound } from './audio.js';
import { CHAPTERS, ALL_LESSONS, selectQuestions, swapQuestion, availableCount } from './questions.js';
import { GRADE } from './grade.js';
import { S, $, $$, esc, show, goBack, screenHTML, openModal, modalHTML, closeModal, saveSettings, teamName, fitStage, toast } from './ui.js';
import { startRound, savedRound, resumeRound, timeOf } from './game.js';
import { openPaper } from './paper.js';

const MODES = [
  { id: 'board', icon: 'board', name: 'modeBoard', tag: 'modeBoardTag', desc: 'modeBoardDesc', badge: 'original' },
  { id: 'all', icon: 'all', name: 'modeAll', tag: 'modeAllTag', desc: 'modeAllDesc', badge: 'isNew' },
  { id: 'duel', icon: 'duel', name: 'modeDuel', tag: 'modeDuelTag', desc: 'modeDuelDesc', badge: 'isNew' },
  { id: 'bridge', icon: 'bridge', name: 'modeBridge', tag: 'modeBridgeTag', desc: 'modeBridgeDesc', badge: 'isNew' },
  { id: 'direct', icon: 'direct', name: 'modeDirect', tag: 'modeDirectTag', desc: 'modeDirectDesc', badge: 'isNew' },
];

const ICONS = {
  board: '<svg viewBox="0 0 48 48"><rect x="6" y="6" width="15" height="15" rx="3"/><rect x="27" y="6" width="15" height="15" rx="3"/><rect x="6" y="27" width="15" height="15" rx="3"/><rect x="27" y="27" width="15" height="15" rx="3"/><path d="M13.5 10v7M10 13.5h7M30 34.5h9M31.5 30.5l6 6M37.5 30.5l-6 6M10 34.5h7"/></svg>',
  all: '<svg viewBox="0 0 48 48"><path d="M24 4 43 18l-7 22H12L5 18z"/><path d="M24 4v20M5 18l19 6 19-6M12 40l12-16 12 16"/><circle cx="24" cy="24" r="4"/></svg>',
  duel: '<svg viewBox="0 0 48 48"><path d="M24 6v34M14 40h20M8 14h32M8 14 3 28h10zM40 14l-5 14h10z"/><circle cx="24" cy="8" r="2.5"/></svg>',
  bridge: '<svg viewBox="0 0 48 48"><path d="M3 34h42M6 34V22M42 34V22M6 22c6 0 12-10 18-10s12 10 18 10M12 34V19M18 34V14M24 34V12M30 34V14M36 34V19"/></svg>',
  direct: '<svg viewBox="0 0 48 48"><path d="M8 7h32v25H23l-9 9v-9H8z"/><path d="m16 19 6 6 11-12"/></svg>',
};

/* ===================== الشريط العلوي ===================== */
export function renderTopbar() {
  const bar = $('#topbar');
  const inner = S.screen !== renderHome;
  bar.innerHTML = `
    <div class="tb-group">
      ${inner ? `<button class="tb-btn" id="tbHome">⌂ ${t('home')}</button><button class="tb-btn" id="tbBack">${I18N.lang === 'ar' ? '→' : '←'} ${t('back')}</button>` : ''}
    </div>
    <div class="tb-group">
      <button class="tb-btn" id="tbLang" title="Language">🌐 ${t('lang')}</button>
      <button class="tb-btn icon ${Sound.muted ? 'off' : ''}" id="tbSound" title="${t('mute')}">${Sound.muted ? '🔇' : '♪'}</button>
      <button class="tb-btn" id="tbLook" title="${t('appearance')}">🎨 ${t('appearance')}</button>
      ${document.documentElement.requestFullscreen ? `<button class="tb-btn icon" id="tbFull" title="${t('fullscreen')}">⛶</button>` : ''}
    </div>`;
  // مغادرة جولة جارية تتطلب تأكيدًا حتى لا تضيع النتائج بنقرة خاطئة — confirm before leaving a live round
  const guard = (go) => {
    if (S.layer) return;
    const live = S.round && S.screen && S.screen.name === 'renderGame';
    if (!live) { go(); return; }
    openModal(() => {
      modalHTML(`<div class="confirm-box"><h3>${t('confirmLeave')}</h3><div class="confirm-act"><button class="btn-danger" id="cfYes">${t('leaveRound')}</button><button class="btn-ghost" data-close>${t('stay')}</button></div></div>`, 'w-sm');
      $('#cfYes').addEventListener('click', () => { closeModal(); S.round?.stop?.(); S.round = null; go(); });
    });
  };
  $('#tbHome')?.addEventListener('click', () => guard(() => { S.history = []; S.round?.stop?.(); show(renderHome, { push: false }); }));
  $('#tbBack')?.addEventListener('click', () => guard(() => { S.round?.stop?.(); goBack(); }));
  $('#tbLang').addEventListener('click', () => {
    setLang(I18N.lang === 'ar' ? 'en' : 'ar');
    rerenderAll();
  });
  $('#tbSound').addEventListener('click', () => { Sound.muted = !Sound.muted; Sound.save(); renderTopbar(); });
  $('#tbLook').addEventListener('click', () => openModal(renderAppearance));
  $('#tbFull')?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  });
}

export function rerenderAll() {
  document.title = `${t('brand')} — ${I18N.lang === 'ar' ? `${GRADE.subjectAr} ${GRADE.ar}` : `${GRADE.en} ${GRADE.subjectEn}`}`;
  S.screen?.();
  S.modal?.();
  S.layer?.();
  renderTopbar();
  $('#footer').textContent = `© ${new Date().getFullYear()} ${t('brand')} — ${t('footer')}`;
}

/* ===================== شاشة البداية ===================== */
export function renderHome() {
  const L = I18N.lang;
  const sv = savedRound();
  screenHTML(`
    <section class="home">
      <div class="home-glyphs" aria-hidden="true">
        <span style="--x:7%;--y:16%;--d:0s">∑</span><span style="--x:88%;--y:12%;--d:1.2s">π</span>
        <span style="--x:4%;--y:58%;--d:2s">±</span><span style="--x:92%;--y:52%;--d:.6s">∫</span>
        <span style="--x:13%;--y:84%;--d:1.6s">∞</span><span style="--x:83%;--y:86%;--d:2.4s">√</span>
        <span style="--x:27%;--y:9%;--d:3s">÷</span><span style="--x:70%;--y:93%;--d:.9s">×</span>
      </div>
      <div class="badge-pill">${t('badge')}</div>
      <h1 class="home-title">${t('homeTitle')}</h1>
      <p class="home-sub">${t('homeSub')}</p>
      <div class="home-card">
        <div class="hc-text">
          <span class="chip ok">${L === 'ar' ? 'شرح مع كل سؤال' : 'Every question explained'}</span>
          <strong>${t('chapterSourceTitle')}</strong>
          <small>${t('lessonsCount', fmt(ALL_LESSONS.length))}</small>
        </div>
        <div class="hc-chapters">${CHAPTERS.map((c) => `<span>${c[L]}</span>`).join('')}</div>
      </div>
      <div class="home-actions">
        <button class="btn-primary big" id="startBtn"><span>◈</span> ${t('start')}</button>
        ${sv ? `<button class="btn-gold" id="resumeBtn">↻ ${t('resumeRound', fmt(sv.done), fmt(sv.total))}</button>` : ''}
        <button class="btn-ghost" id="paperBtn">🖨 ${t('paper')}</button>
      </div>
      <div class="home-foot"><span>MATH GENIUS • ${fmt(new Date().getFullYear(), 'en', { useGrouping: false })}</span><span>π ∑ √ ∞</span></div>
    </section>`);
  $('#startBtn').addEventListener('click', () => { Sound.play('click'); openModal(renderModePicker); });
  $('#resumeBtn')?.addEventListener('click', () => { Sound.play('click'); resumeRound(); });
  $('#paperBtn').addEventListener('click', () => openPaper());
  renderTopbar();
}

/* ===================== اختيار النمط ===================== */
function renderModePicker() {
  const root = modalHTML(`
    <header class="m-head">
      <div><h2>${t('chooseMode')}</h2><p>${t('chooseModeSub')}</p></div>
      <button class="x-btn" data-close>×</button>
    </header>
    <div class="mode-grid">
      ${MODES.map((m) => `
        <button class="mode-card ${m.id === 'board' ? 'featured' : ''}" data-mode="${m.id}">
          <span class="mc-badge">${t(m.badge)}</span>
          <span class="mc-icon">${ICONS[m.icon]}</span>
          <span class="mc-body"><small>${t(m.tag)}</small><strong>${t(m.name)}</strong><em>${t(m.desc)}</em></span>
          <span class="mc-arrow">${I18N.lang === 'ar' ? '←' : '→'}</span>
        </button>`).join('')}
    </div>
    <footer class="m-foot"><span>${t('modeFoot')}</span><button class="btn-ghost sm" data-close>${t('back')}</button></footer>`, 'w-lg');
  $$('[data-mode]', root).forEach((b) => b.addEventListener('click', () => {
    S.settings.mode = b.dataset.mode;
    saveSettings();
    Sound.play('click');
    show(renderSetup);
  }));
}

/* ===================== شاشة الإعداد ===================== */
function effTeams() {
  const s = S.settings;
  return s.mode === 'bridge' || s.mode === 'direct' ? 1 : s.teams;
}

function effCount() {
  const s = S.settings;
  const cap = availableCount(s.lessons);
  if (!cap) return 0;
  const c = Math.max(1, Math.min(cap, Math.floor(Number(s.count) || cap)));
  // أدوار متساوية: مضاعف لعدد الفرق في اللوحة، ولعدد المواجهات الممكنة في مواجهة فريقين
  const base = s.mode === 'board' ? s.teams : s.mode === 'duel' ? (s.teams * (s.teams - 1)) / 2 : 1;
  return base > cap ? c : Math.max(base, Math.floor(c / base) * base);
}

function setupNote(count) {
  const s = S.settings;
  if (s.mode === 'direct') return t('directNote', fmt(count), t(s.directAudience === 'class' ? 'directClass' : 'directStudent'));
  const teams = effTeams();
  return t('balanceNote', fmt(count), fmt(teams), fmt(s.mode === 'board' ? count / teams : s.mode === 'duel' ? (count * 2) / teams : count));
}

export function renderSetup() {
  const s = S.settings;
  const L = I18N.lang;
  const teams = effTeams();
  const count = effCount();
  const cap = availableCount(s.lessons);
  s.count = count;
  const pill = (val, cur, label = fmt(val)) => `<button class="pill ${String(val) === String(cur) ? 'on' : ''}" data-v="${val}">${label}</button>`;

  screenHTML(`
    <section class="panel setup">
      <div class="eyebrow">${t('setupEyebrow')}</div>
      <h2 class="panel-title">${t('setupTitle')}</h2>
      <div class="setup-scroll">
        <div class="note">${setupNote(count)}</div>
        <div class="row">
          <div class="lbl"><b>${t('challengeStyle')} <span class="chip">${t('isNew')}</span></b><small>${t('challengeStyleSub')}</small></div>
          <select id="sMode" class="field">${MODES.map((m) => `<option value="${m.id}" ${m.id === s.mode ? 'selected' : ''}>${t(m.name)}</option>`).join('')}</select>
        </div>
        <div class="row">
          <div class="lbl"><b>${t('content')}</b><small>${t('contentSub')}</small></div>
          <div class="ctl"><span class="muted">${t('selectedLessons', fmt(s.lessons.length))} • ${t('availableQuestions', fmt(cap))}</span><button class="btn-ghost sm" id="sContent">${t('chooseContent')}</button></div>
        </div>
        <div class="grid2">
          ${s.mode === 'direct' ? `
          <div class="row direct-setting">
            <div class="lbl"><b>${t('directAudience')}</b><small>${t('directAudienceSub')}</small></div>
            <div class="pills" id="sDirectAudience">${pill('student', s.directAudience, t('directStudent'))}${pill('class', s.directAudience, t('directClass'))}</div>
          </div>` : ''}
          ${!['bridge', 'direct'].includes(s.mode) ? `
          <div class="row">
            <div class="lbl"><b>${t('teamsCount')}</b><small>${t('teamsCountSub')}</small></div>
            <div class="pills" id="sTeams">${[2, 3, 4, 5, 6, 7, 8].map((n) => pill(n, s.teams)).join('')}</div>
          </div>` : ''}
          ${s.mode !== 'direct' ? `
          <div class="row">
            <div class="lbl"><b>${t('judging')}</b><small>${t('judgingSub')}</small></div>
            <div class="pills" id="sJudge">${pill('choices', s.judging, t('choicesMode'))}${pill('manual', s.judging, t('manualMode'))}</div>
          </div>` : ''}
          <div class="row">
            <div class="lbl"><b>${t('timer')}</b><small>${t('timerSub')}</small></div>
            <div class="ctl col">
              <div class="stepper"><button data-step="-5">−</button><input id="sTimer" type="number" min="5" max="300" value="${s.timer}"><button data-step="5">+</button></div>
              <div class="pills sm" id="sTimerQ">${[15, 30, 45, 60].map((n) => pill(n, s.timer, fmt(n) + t('sec'))).join('')}</div>
              <label class="check tl"><input type="checkbox" id="sTimerL" ${s.timerLevels ? 'checked' : ''}> ${t('timerLevels')}</label>
              ${s.timerLevels ? `<small class="muted">${t('levels').map((x, i) => `${x} ${fmt(timeOf(i + 1))}`).join(' • ')}</small>` : ''}
            </div>
          </div>
          <div class="row">
            <div class="lbl"><b>${t('points')}</b><small>${t('pointsSub')}</small></div>
            <div class="pills" id="sPoints">${[5, 10, 15, 20, 25].map((n) => pill(n, s.points)).join('')}${pill('graded', s.points, t('graded'))}</div>
          </div>
          <div class="row">
            <div class="lbl"><b>${t('questionsCount')}</b><small>${t('questionsCountSub')}</small></div>
            <div class="ctl"><input id="sCount" class="field num" type="number" min="1" max="${cap}" value="${count}" ${cap ? '' : 'disabled'}><button class="btn-ghost sm" id="sMax" ${cap ? '' : 'disabled'}>${t('allAvailable')}</button></div>
          </div>
          ${!['bridge', 'direct'].includes(s.mode) ? `
          <div class="row">
            <div class="lbl"><b>${t('finish')}</b><small>${t('finishSub')}</small></div>
            <div class="ctl">
              <select id="sFinish" class="field"><option value="end" ${s.finish === 'end' ? 'selected' : ''}>${t('finishEnd')}</option><option value="target" ${s.finish === 'target' ? 'selected' : ''}>${t('finishTarget')}</option></select>
              ${s.finish === 'target' ? `<input id="sTarget" class="field num" type="number" min="10" step="10" value="${s.target}" title="${t('target')}">` : ''}
            </div>
          </div>` : ''}
        </div>
        <div class="row">
          <div class="lbl"><b>${t('sounds')}</b></div>
          <div class="ctl wrap">
            <label class="mini">${t('correct')}<select id="sSndC" class="field">${t('sndCorrect').map((n, i) => `<option value="${i}" ${i === Sound.correctId ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
            <button class="btn-ghost sm" id="sTestC">${t('test')}</button>
            <label class="mini">${t('wrong')}<select id="sSndW" class="field">${t('sndWrong').map((n, i) => `<option value="${i}" ${i === Sound.wrongId ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
            <button class="btn-ghost sm" id="sTestW">${t('test')}</button>
            <label class="mini">${t('volume')} <input id="sVol" type="range" min="0" max="100" value="${Sound.volume}"><span id="sVolV">${fmt(Sound.volume)}${I18N.lang==='ar'?'٪':'%'}</span></label>
          </div>
        </div>
        ${!['bridge', 'direct'].includes(s.mode) ? `
        <div class="row top">
          <div class="lbl"><b>${t('teamNames')}</b><small>${t('teamNamesSub')}</small></div>
          <div class="names">${Array.from({ length: teams }, (_, i) => `<input class="field team-in" data-i="${i}" style="--tc:var(--team${i})" value="${esc(teamName(i, L))}" maxlength="24">`).join('')}</div>
        </div>` : ''}
      </div>
      <div class="setup-cta"><button class="btn-primary" id="sPreview" ${cap ? '' : 'disabled'}>◈ ${t('preview', fmt(count))}</button></div>
    </section>`);

  const upd = (k, v, rerender = true) => { s[k] = v; saveSettings(); if (rerender) renderSetup(); };
  $('#sMode').addEventListener('change', (e) => upd('mode', e.target.value));
  $('#sContent').addEventListener('click', () => openModal(() => renderContent(renderSetup)));
  $$('#sTeams .pill').forEach((b) => b.addEventListener('click', () => upd('teams', Number(b.dataset.v))));
  $$('#sJudge .pill').forEach((b) => b.addEventListener('click', () => upd('judging', b.dataset.v)));
  $$('#sDirectAudience .pill').forEach((b) => b.addEventListener('click', () => upd('directAudience', b.dataset.v)));
  $$('#sTimerQ .pill').forEach((b) => b.addEventListener('click', () => upd('timer', Number(b.dataset.v))));
  $$('[data-step]').forEach((b) => b.addEventListener('click', () => upd('timer', Math.max(5, Math.min(300, s.timer + Number(b.dataset.step))))));
  $('#sTimerL').addEventListener('change', (e) => upd('timerLevels', e.target.checked));
  $('#sTimer').addEventListener('change', (e) => upd('timer', Math.max(5, Math.min(300, Number(e.target.value) || 30))));
  $$('#sPoints .pill').forEach((b) => b.addEventListener('click', () => upd('points', b.dataset.v === 'graded' ? 'graded' : Number(b.dataset.v))));
  $('#sCount').addEventListener('change', (e) => upd('count', cap ? Math.max(1, Math.min(cap, Math.floor(Number(e.target.value) || cap))) : 0));
  $('#sMax').addEventListener('click', () => upd('count', availableCount(s.lessons)));
  $('#sFinish')?.addEventListener('change', (e) => upd('finish', e.target.value));
  $('#sTarget')?.addEventListener('change', (e) => upd('target', Math.max(10, Number(e.target.value) || 100)));
  $('#sSndC').addEventListener('change', (e) => { Sound.correctId = Number(e.target.value); Sound.save(); Sound.play('correct'); });
  $('#sSndW').addEventListener('change', (e) => { Sound.wrongId = Number(e.target.value); Sound.save(); Sound.play('wrong'); });
  $('#sTestC').addEventListener('click', () => Sound.play('correct'));
  $('#sTestW').addEventListener('click', () => Sound.play('wrong'));
  $('#sVol').addEventListener('input', (e) => { Sound.volume = Number(e.target.value); Sound.save(); $('#sVolV').textContent = `${fmt(Sound.volume)}${I18N.lang==='ar'?'٪':'%'}`; });
  $$('.team-in').forEach((inp) => inp.addEventListener('input', () => {
    s.customNames[Number(inp.dataset.i)] = inp.value;
    saveSettings();
  }));
  $('#sPreview').addEventListener('click', () => {
    if (!s.lessons.length) { toast(t('noLessons')); return; }
    const qs = selectQuestions(s.lessons, effCount());
    if (!qs.length) { toast(t('noLessons')); return; }
    S.preview = { qs, idx: 0, show: false, excluded: new Set() };
    openModal(renderPreview);
  });
  renderTopbar();
}

/* ===================== اختيار الدروس ===================== */
export function lessonPickerHTML(selected) {
  const L = I18N.lang;
  return `<div class="chapters">${CHAPTERS.map((c, ci) => {
    const all = c.lessons.every((l) => selected.includes(l.id));
    return `<div class="chapter">
      <label class="ch-head"><input type="checkbox" data-ch="${c.id}" ${all ? 'checked' : ''}><span>${L === 'ar' ? 'الفصل' : 'Chapter'} ${fmt(ci + 1)}: ${c[L]}</span></label>
      ${c.lessons.map((l) => `<label class="ls"><input type="checkbox" data-ls="${l.id}" ${selected.includes(l.id) ? 'checked' : ''}><span>${l[L]}</span></label>`).join('')}
    </div>`;
  }).join('')}</div>`;
}

export function bindLessonPicker(root, selected, onChange) {
  $$('[data-ls]', root).forEach((cb) => cb.addEventListener('change', () => {
    const id = cb.dataset.ls;
    const i = selected.indexOf(id);
    if (cb.checked && i < 0) selected.push(id);
    if (!cb.checked && i >= 0) selected.splice(i, 1);
    onChange();
  }));
  $$('[data-ch]', root).forEach((cb) => cb.addEventListener('change', () => {
    const ch = CHAPTERS.find((c) => c.id === cb.dataset.ch);
    ch.lessons.forEach((l) => {
      const i = selected.indexOf(l.id);
      if (cb.checked && i < 0) selected.push(l.id);
      if (!cb.checked && i >= 0) selected.splice(i, 1);
    });
    onChange();
  }));
}

function renderContent(back) {
  const sel = S.settings.lessons;
  const root = modalHTML(`
    <header class="m-head">
      <div><h2>${t('contentTitle')}</h2><p>${t('contentHint')}</p></div>
      <button class="x-btn" data-close>×</button>
    </header>
    <div class="m-tools"><button class="btn-ghost sm" id="cAll">${t('selectAll')}</button>${t('term').map((x, i) => `<button class="btn-ghost sm" data-term="${i + 1}">${x}</button>`).join('')}<button class="btn-ghost sm" id="cNone">${t('clearAll')}</button><span class="muted">${t('selectedLessons', fmt(sel.length))} • ${t('availableQuestions', fmt(availableCount(sel)))}</span></div>
    <div class="m-body scroll">${lessonPickerHTML(sel)}</div>
    <footer class="m-foot"><span></span><button class="btn-primary sm" id="cDone">${t('done')}</button></footer>`, 'w-lg');
  const rer = () => { const y = $('.m-body', root).scrollTop; saveSettings(); renderContent(back); $('.m-body', $('#modal')).scrollTop = y; };
  $$('[data-term]', root).forEach((b) => b.addEventListener('click', () => { S.settings.lessons = ALL_LESSONS.filter((l) => l.chapter.term === Number(b.dataset.term)).map((l) => l.id); rer(); }));
  bindLessonPicker(root, sel, rer);
  $('#cAll').addEventListener('click', () => { S.settings.lessons = ALL_LESSONS.map((l) => l.id); rer(); });
  $('#cNone').addEventListener('click', () => { S.settings.lessons = []; rer(); });
  $('#cDone').addEventListener('click', () => { closeModal(); back(); });
}

/* ===================== معاينة الأسئلة ===================== */
export const sourceMetaHTML = (q) => `<div class="source-meta"><span>${t('levels')[q.diff - 1]}</span></div>`;
export const questionImageHTML = (q) => (q.fig ? `<div class="qfig">${q.fig}</div>` : '');
export function originalAnswerHTML(q, cls = 'pv-ex') {
  return `<div class="${cls}" dir="rtl" lang="ar"><div class="original-answer"><b>${t('originalAnswer')}:</b> <span>${q.answerText}</span></div><div class="original-solution"><b>${t('explain')}:</b> <span>${q.ex()}</span></div></div>`;
}

export function questionBodyHTML(q, { showAnswer = false, L = I18N.lang } = {}) {
  const letters = t('letters').slice(0, q.list.length);
  return `
    <div class="pv-meta"><span>${q.lesson.chapter[L]}</span><span>${q.lesson[L]}</span></div>
    ${sourceMetaHTML(q)}
    <div class="pv-q" dir="rtl" lang="ar" data-source-id="${esc(q.sourceId)}">${q.q(L)}</div>
    ${questionImageHTML(q)}
    ${q.isOpen ? `<p class="open-question-note">${t('openQuestionNote')}</p>` : `<div class="pv-choices">${q.list.map((v, i) => `<div class="pv-ch ${showAnswer && i === q.answer ? 'right' : ''}"><b>${letters[i] ?? ''}</b><span dir="rtl" lang="ar">${q.f(v, L)}</span></div>`).join('')}</div>`}
    ${showAnswer ? originalAnswerHTML(q) : ''}`;
}

function renderPreview() {
  const P = S.preview;
  const L = I18N.lang;
  const n = P.qs.length;
  const q = P.qs[P.idx];
  const isEx = P.excluded.has(P.idx);
  const active = n - P.excluded.size;
  const root = modalHTML(`
    <header class="m-head">
      <div><h2>${t('previewTitle')}</h2><p>${t('previewSub')}</p></div>
      <button class="x-btn" data-close>×</button>
    </header>
    <div class="m-tools">
      <label class="check"><input type="checkbox" id="pvShow" ${P.show ? 'checked' : ''}> ${t('showAnswers')}</label>
    </div>
    <div class="pv-nav">
      <button class="btn-ghost sm" id="pvPrev" ${P.idx === 0 ? 'disabled' : ''}>${t('prev')}</button>
      <select id="pvJump" class="field">${P.qs.map((_, i) => `<option value="${i}" ${i === P.idx ? 'selected' : ''}>${t('qOf', fmt(i + 1), fmt(n))}${P.excluded.has(i) ? ' ✕' : ''}</option>`).join('')}</select>
      <button class="btn-ghost sm" id="pvNext" ${P.idx === n - 1 ? 'disabled' : ''}>${t('next')}</button>
    </div>
    <div class="pv-card ${isEx ? 'excluded' : ''}">${questionBodyHTML(q, { showAnswer: P.show })}
      <button class="btn-danger sm" id="pvToggle">${isEx ? t('restore') : t('exclude')}</button>
    </div>
    <footer class="m-foot">
      <span class="muted">${setupNote(active)}</span>
      <div class="ctl"><button class="btn-ghost sm" data-close>${t('backToSetup')}</button>
      <button class="btn-gold" id="pvStart" ${active < 1 ? 'disabled' : ''}>${t('startRound', fmt(active))}</button></div>
    </footer>`, 'w-lg');
  const go = (i) => { P.idx = Math.max(0, Math.min(n - 1, i)); renderPreview(); };
  $('#pvShow').addEventListener('change', (e) => { P.show = e.target.checked; renderPreview(); });
  $('#pvPrev').addEventListener('click', () => go(P.idx - 1));
  $('#pvNext').addEventListener('click', () => go(P.idx + 1));
  $('#pvJump').addEventListener('change', (e) => go(Number(e.target.value)));
  $('#pvToggle').addEventListener('click', () => { P.qs[P.idx] = swapQuestion(q, P.qs); renderPreview(); toast(t('swapped')); });
  $('#pvStart').addEventListener('click', () => {
    const qs = P.qs.filter((_, i) => !P.excluded.has(i));
    qs.forEach((qq, i) => { qq.id = i + 1; });
    if (!availableCount(S.settings.lessons) || !qs.length) { toast(t('noLessons')); return; }
    closeModal();
    startRound(qs);
  });
  void root;
}

/* ===================== المظهر ===================== */
const THEMES = ['night', 'emerald', 'violet', 'sand'];
const FONTS = [
  { id: 'Cairo', label: 'Cairo — القاهرة' },
  { id: 'Tajawal', label: 'Tajawal — تجوّل' },
  { id: 'Almarai', label: 'Almarai — المراعي' },
  { id: 'IBM Plex Sans Arabic', label: 'IBM Plex Arabic' },
];

export function applyLook() {
  const theme = localStorage.getItem('abq.theme') || 'night';
  const font = localStorage.getItem('abq.font') || 'Cairo';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.setProperty('--font', `"${font}", system-ui, sans-serif`);
}

function renderAppearance() {
  const cur = localStorage.getItem('abq.theme') || 'night';
  const curF = localStorage.getItem('abq.font') || 'Cairo';
  const root = modalHTML(`
    <header class="m-head">
      <div><h2>${t('appTitle')}</h2><p>${t('appSub')}</p></div>
      <button class="x-btn" data-close>×</button>
    </header>
    <div class="m-body">
      <h3 class="sub-h">${t('theme')}</h3>
      <div class="theme-grid">${THEMES.map((th) => `<button class="theme-card ${th === cur ? 'on' : ''}" data-theme-pick="${th}"><span class="sw sw-${th}"><i></i><i></i><i></i></span>${t('themes')[th]}</button>`).join('')}</div>
      <h3 class="sub-h">${t('font')}</h3>
      <div class="font-grid">${FONTS.map((f) => `<button class="font-card ${f.id === curF ? 'on' : ''}" data-font="${f.id}" style="font-family:'${f.id}'"><b>١٢٣ أبجد</b><small>${f.label}</small></button>`).join('')}</div>
    </div>
    <footer class="m-foot"><span></span><button class="btn-primary sm" data-close>${t('done')}</button></footer>`);
  $$('[data-theme-pick]', root).forEach((b) => b.addEventListener('click', () => { localStorage.setItem('abq.theme', b.dataset.themePick); applyLook(); renderAppearance(); }));
  $$('[data-font]', root).forEach((b) => b.addEventListener('click', () => { localStorage.setItem('abq.font', b.dataset.font); applyLook(); renderAppearance(); }));
}

/* ===================== التشغيل ===================== */
export function boot() {
  setLang(I18N.lang);
  applyLook();
  fitStage();
  addEventListener('resize', fitStage);
  addEventListener('orientationchange', () => setTimeout(fitStage, 250));
  window.visualViewport?.addEventListener('resize', fitStage);
  S.screen = renderHome;
  rerenderAll();
}

export { renderHome as homeScreen };
