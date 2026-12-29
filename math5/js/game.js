// منطق الجولة: لوحة اللعب، نافذة السؤال، التقرير — Round logic

import { t, I18N, fmt } from './i18n.js';
import { Sound } from './audio.js';
import { confetti } from './confetti.js';
import { selectQuestions, shuffle, availableCount, restoreQuestion, SAVE_VERSION } from './questions.js';
import { S, $, $$, esc, show, screenHTML, saveSettings, teamName, toast, openModal, modalHTML, closeModal } from './ui.js';
import { renderTopbar, renderSetup, homeScreen, sourceMetaHTML, questionImageHTML, originalAnswerHTML } from './app.js';

let R = null;   // الجولة الحالية
let QL = null;  // طبقة السؤال الحالية
let timerId = null;

const ptsOf = (q) => (S.settings.points === 'graded' ? q.diff * 10 : S.settings.points);
const directAudienceName = () => t(R.directAudience === 'class' ? 'directClass' : 'directStudent');
const effectiveJudging = () => (R.mode === 'direct' ? R.directJudging : S.settings.judging);
const tn = (i) => (R.mode === 'direct' ? directAudienceName() : R.mode === 'bridge' ? t('classTeam') : teamName(i, I18N.lang));

/** وقت السؤال: الأساس للسهل، ومرة ونصف للمتوسط، والضعف للمتقدم */
export const timeOf = (diff, s = S.settings) => (s.timerLevels ? Math.round(s.timer * (1 + (diff - 1) / 2)) : s.timer);

/* ===================== حفظ الجولة ===================== */
// تُحفظ بعد إغلاق كل سؤال. السؤال المفتوح لحظة الانقطاع يُعاد من جديد دون احتساب نقاطه مرتين
const RKEY = 'abq.round';
const KEEP = ['mode', 'teams', 'judging', 'timer', 'timerLevels', 'points', 'finish', 'target', 'customNames'];
export const clearRound = () => { try { localStorage.removeItem(RKEY); } catch { /* تخزين غير متاح */ } };
function saveRound() {
  const { qs, stop, ...rest } = R;
  try { localStorage.setItem(RKEY, JSON.stringify({ v: SAVE_VERSION, qs: qs.map((q) => q.sourceId), set: Object.fromEntries(KEEP.map((k) => [k, S.settings[k]])), R: rest })); } catch { /* نكمل دون حفظ */ }
}
export function savedRound() {
  try {
    const d = JSON.parse(localStorage.getItem(RKEY));
    if (!d || d.v !== SAVE_VERSION) return null;
    const done = d.R.mode === 'board' ? Object.keys(d.R.used).length : d.R.seq;
    return done || d.R.teams.some((x) => x.score) ? { d, done, total: d.qs.length } : null;
  } catch { return null; }
}
export function resumeRound() {
  const sv = savedRound();
  if (!sv) return;
  Object.assign(S.settings, sv.d.set);
  saveSettings();
  stopTimer();
  QL = null; S.layer = null;
  R = { ...sv.d.R, qs: sv.d.qs.map((x, i) => restoreQuestion(x, i + 1)), stop: stopTimer };
  S.round = R;
  show(renderGame);
}

/* ===================== بدء الجولة ===================== */
export function startRound(qs) {
  const s = S.settings;
  if (!availableCount(s.lessons) || !qs?.length) { toast(t('noLessons')); return false; }
  stopTimer();
  QL = null;
  S.layer = null;
  $('#layer').classList.remove('open');
  $('#layer').innerHTML = '';
  const mode = s.mode;
  const n = mode === 'bridge' || mode === 'direct' ? 1 : s.teams;
  R = {
    mode, qs,
    directAudience: s.directAudience === 'class' ? 'class' : 'student',
    directJudging: s.directJudging === 'choices' ? 'choices' : 'manual',
    teams: Array.from({ length: n }, () => ({ score: 0, st: { c: 0, w: 0, t: 0 }, life: { time: true, fifty: true }, chances: 0 })),
    turn: 0,
    used: {},      // للوحة الأرقام: رقم السؤال ← {team, res}
    seq: 0,        // للأنماط المتتابعة
    log: [],       // سجل النتائج لكل سؤال
    pairs: [],
    planks: 0,
    stop: stopTimer,
  };
  if (mode === 'duel') {
    const all = [];
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) all.push([i, j]);
    while (R.pairs.length < qs.length) R.pairs.push(...shuffle(all));
    R.pairs.length = qs.length;
  }
  S.round = R;
  show(renderGame);
  if (mode === 'direct') openQuestion(0);
}

/* ===================== لوحة اللعب ===================== */
function teamCard(i, { active = false, compact = false } = {}) {
  const tm = R.teams[i];
  return `
    <div class="team-card ${active ? 'active' : ''} ${compact ? 'compact' : ''}" style="--tc:var(--team${i})">
      ${active ? `<span class="turn-tag">${t('turnNow')}</span>` : ''}
      <span class="tc-num">${fmt(i + 1)}</span>
      <strong class="tc-name">${esc(tn(i))}</strong>
      <div class="tc-score"><b>${fmt(tm.score, 'en')}</b><small>${t('pts')}</small></div>
      <div class="tc-adj"><button data-adj="-5" data-t="${i}" title="−5">−</button><button data-adj="5" data-t="${i}" title="+5">+</button></div>
    </div>`;
}

function activeTeams() {
  if (R.mode === 'board') return [R.turn];
  if (R.mode === 'duel') return R.pairs[R.seq] || [];
  return R.teams.map((_, i) => i);
}

function columns() {
  const n = R.teams.length;
  const act = activeTeams();
  const compact = n > 4;
  const half = Math.ceil(n / 2);
  const idx = R.teams.map((_, i) => i);
  const col = (arr) => `<div class="team-col">${arr.map((i) => teamCard(i, { active: R.mode !== 'all' && act.includes(i), compact })).join('')}</div>`;
  return { start: col(idx.slice(0, half)), end: col(idx.slice(half)) };
}

function renderGame() {
  const L = I18N.lang;
  const s = S.settings;
  const total = R.qs.length;
  const done = R.mode === 'board' ? Object.keys(R.used).length : R.seq;
  const direct = R.mode === 'direct';
  const label = { board: t('roundMain'), all: t('roundAll'), duel: t('roundDuel'), bridge: t('roundBridge'), direct: `${t('roundDirect')} — ${directAudienceName()}` }[R.mode];
  const decision = s.finish === 'target' && !['bridge', 'direct'].includes(R.mode) ? `${t('finishTarget')} (${fmt(s.target)})` : t('finishEnd');

  let center = '';
  if (R.mode === 'board') {
    const cols = total <= 16 ? 4 : total <= 25 ? 5 : total <= 36 ? 6 : 8;
    center = `<div class="q-grid" style="--cols:${cols}">${R.qs.map((q, i) => {
      const u = R.used[i];
      return `<button class="q-tile ${u ? 'used ' + u.res : ''}" data-q="${i}" ${u ? 'disabled' : ''} style="${u && u.team >= 0 ? `--tc:var(--team${u.team})` : ''}" title="${t('qOf', fmt(i + 1), fmt(total))}">
        <span class="qt-n">${fmt(i + 1)}</span>
        <span class="qt-p">${u ? (u.res === 'c' ? '✓ ' + esc(tn(u.team)) : u.res === 't' ? '⏱' : '✗') : t('ptsFor', fmt(ptsOf(q)))}</span>
      </button>`;
    }).join('')}</div>`;
  } else {
    const q = R.qs[R.seq];
    const dots = `<div class="dots">${R.qs.map((_, i) => {
      const lg = R.log[i];
      const cls = i === R.seq ? 'cur' : lg ? (lg.any ? 'ok' : 'no') : '';
      return `<i class="${cls}"></i>`;
    }).join('')}</div>`;
    let mid = '';
    if (R.mode === 'duel' && q) {
      const [a, b] = R.pairs[R.seq];
      mid = `<div class="duel-vs"><span style="--tc:var(--team${a})">${esc(tn(a))}</span><em>${t('vs')}</em><span style="--tc:var(--team${b})">${esc(tn(b))}</span></div>`;
    }
    if (R.mode === 'bridge') {
      mid = `<div class="bridge">
        <div class="cliff a"></div>
        <div class="planks" style="--n:${total}">${R.qs.map((_, i) => `<i class="${i < R.planks ? 'on' : R.log[i] && !R.log[i].any ? 'gap' : ''}"></i>`).join('')}</div>
        <div class="cliff b"></div>
      </div><div class="bridge-txt">${t('bridgeProgress', fmt(R.planks), fmt(total))}</div>`;
    }
    if (direct) {
      const st = R.teams[0].st;
      mid = `<p class="direct-instructions">${t(R.directJudging === 'manual' ? 'directManualHint' : 'directChoicesHint')}</p>
        <div class="direct-session-summary"><span>${t('stCorrect')}: <b>${fmt(st.c)}</b></span><span>${t('stWrong')}: <b>${fmt(st.w)}</b></span><span>${t('noAnswer')}: <b>${fmt(st.t)}</b></span></div>`;
    }
    center = `<div class="seq">
      ${dots}
      ${mid}
      ${q ? `<div class="seq-card">
        <span class="seq-n">${t('qOf', fmt(R.seq + 1), fmt(total))}</span>
        <span class="seq-l">${q.lesson[L]} • ${t('ptsFor', fmt(ptsOf(q)))}</span>
        <button class="btn-primary big" id="openSeq">◈ ${t('openQuestion')}</button>
      </div>` : ''}
    </div>`;
  }

  const cols = direct ? { start: '', end: '' } : columns();
  screenHTML(`
    <section class="game mode-${R.mode}">
      <div class="round-pill" ${direct ? `data-direct-audience="${R.directAudience}"` : ''}><i></i>${label}<i></i></div>
      <div class="game-row ${direct ? 'singlemode-layout' : ''}">
        ${R.mode === 'bridge' ? '' : cols.start}
        <div class="board-panel">
          <div class="bp-head">
            <strong>${t('brand')}</strong>
            <span class="chip">${fmt(done)}/${fmt(total)}</span>
            <span class="muted">${t('decision')}: <b class="gold">${decision}</b> • ${t('remainingQ', fmt(total - done))}</span>
            <button class="btn-danger sm" id="endBtn">${t(direct ? 'endDirect' : 'endCompetition')}</button>
          </div>
          ${center}
        </div>
        ${R.mode === 'bridge' ? `<div class="team-col">${teamCard(0, { active: true })}</div>` : cols.end}
      </div>
      <div class="shortcuts">${R.qs.some((q) => !q.isOpen) ? `<span><kbd>F</kbd> ${t('scHelp')}</span><span><kbd>1-4</kbd> ${t('letters').join(' ')}</span>` : ''}<span><kbd>T</kbd> ${t('scTime')}</span><span><kbd>P</kbd> ${t('scPause')}</span><span><kbd>Esc</kbd> ${t('scClose')}</span></div>
    </section>`);

  $$('[data-q]').forEach((b) => b.addEventListener('click', () => openQuestion(Number(b.dataset.q))));
  $('#openSeq')?.addEventListener('click', () => openQuestion(R.seq));
  $$('[data-adj]').forEach((b) => b.addEventListener('click', () => {
    R.teams[Number(b.dataset.t)].score = Math.max(0, R.teams[Number(b.dataset.t)].score + Number(b.dataset.adj));
    Sound.play('click');
    renderGame();
  }));
  $('#endBtn').addEventListener('click', () => openModal(() => {
    modalHTML(`<div class="confirm-box"><h3>${t(direct ? 'confirmEndDirect' : 'confirmEnd')}</h3><div class="confirm-act"><button class="btn-primary" id="cfYes">${t(direct ? 'endDirect' : 'endCompetition')}</button><button class="btn-ghost" data-close>${t('back')}</button></div></div>`, 'w-sm');
    $('#cfYes').addEventListener('click', () => { closeModal(); finishRound(); });
  }));
  renderTopbar();
  saveRound();
}

/* ===================== نافذة السؤال ===================== */
function openQuestion(idx) {
  const q = R.qs[idx];
  if (!q || QL || (R.mode === 'board' && R.used[idx])) return;
  const single = ['board', 'bridge', 'direct'].includes(R.mode);
  QL = {
    idx, q, single,
    teams: R.mode === 'board' ? [R.turn] : ['bridge', 'direct'].includes(R.mode) ? [0] : R.mode === 'duel' ? R.pairs[idx] : R.teams.map((_, i) => i),
    remaining: timeOf(q.diff),
    max: timeOf(q.diff),
    paused: false,
    removed: new Set(),
    picked: null,
    revealed: false,
    answers: {},
    results: null,  // {teamIdx: 'c'|'w'|'t'}
    done: false,
    timeUp: false,
  };
  Sound.play('open');
  S.layer = renderLayer;
  renderLayer();
  startTimer();
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    if (!QL || QL.paused || QL.done || QL.revealed) return;
    QL.remaining -= 1;
    if (QL.remaining <= 5 && QL.remaining > 0) Sound.play('tick');
    if (QL.remaining <= 0) {
      QL.remaining = 0;
      QL.timeUp = true;
      Sound.play('timeup');
      stopTimer();
      // المفتوح لا يكشف ولا يسجل نتيجة تلقائيًا عند انتهاء الوقت.
      if (QL.single && !QL.q.isOpen && effectiveJudging() !== 'manual') settle(Object.fromEntries(QL.teams.map((ti) => [ti, 't'])));
      else renderLayer();
      return;
    }
    updateTimer();
  }, 1000);
}

function stopTimer() { clearInterval(timerId); timerId = null; }

function mmss(s) {
  const m = Math.floor(s / 60), r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function updateTimer() {
  const el = $('#qlTimer');
  if (!el) return;
  el.textContent = mmss(QL.remaining);
  el.parentElement.classList.toggle('warn', QL.remaining <= 5);
  const bar = $('#qlBar');
  if (bar) bar.style.setProperty('--p', Math.min(1, QL.remaining / QL.max));
}

/** تسجيل النتائج وإضافة النقاط */
function settle(results) {
  if (!QL || QL.done || (QL.q.isOpen && !QL.revealed)) return;
  if (R.mode === 'direct' && effectiveJudging() === 'manual' && !QL.revealed) return;
  QL.results = results;
  QL.done = true;
  QL.revealed = true;
  stopTimer();
  const pts = ptsOf(QL.q);
  let any = false;
  for (const [ti, res] of Object.entries(results)) {
    const tm = R.teams[ti];
    tm.st[res] += 1;
    tm.chances += 1;
    if (res === 'c') { tm.score += pts; any = true; }
  }
  if (any) Sound.play('correct');
  else if (!QL.timeUp) Sound.play('wrong');
  R.log[QL.idx] = { results, any };
  if (R.mode === 'bridge' && any) R.planks += 1;
  renderLayer();
}

function renderLayer() {
  if (!QL) return;
  const L = I18N.lang;
  const q = QL.q;
  const letters = t('letters').slice(0, q.list.length);
  const s = S.settings;
  const direct = R.mode === 'direct';
  const manual = q.isOpen || effectiveJudging() === 'manual';
  const lifeTeam = QL.single ? R.teams[QL.teams[0]] : null;
  const pts = ptsOf(q);

  const choiceCls = (i) => {
    const c = [];
    if (QL.removed.has(i)) c.push('removed');
    if (QL.revealed && i === q.answer) c.push('right');
    if (QL.revealed && QL.single && QL.picked === i && i !== q.answer) c.push('wrong');
    if (!QL.revealed && QL.picked === i) c.push('picked');
    return c.join(' ');
  };

  let feedback = '';
  if (QL.done) {
    const r = QL.results;
    if (QL.single) {
      const res = r[QL.teams[0]];
      if (direct) feedback = res === 'c' ? `<div class="fb ok">${t(R.directAudience === 'class' ? 'directCorrectClass' : 'directCorrectStudent')}</div>` : `<div class="fb no">${res === 't' ? t('noAnswer') : q.isOpen ? t('openWrongMsg') : t('wrongMsg')}</div>`;
      else if (R.mode === 'bridge') feedback = res === 'c' ? `<div class="fb ok">${t('bridgeOk')}</div>` : `<div class="fb no">${res === 't' ? t('timeUp') + ' ' : ''}${t('bridgeNo')}</div>`;
      else feedback = res === 'c' ? `<div class="fb ok">${t('correctMsg', fmt(pts), esc(tn(QL.teams[0])))}</div>` : `<div class="fb no">${res === 't' ? t('noAnswer') : q.isOpen ? t('openWrongMsg') : t('wrongMsg')}</div>`;
    } else {
      feedback = `<div class="fb-teams">${QL.teams.map((ti) => `<span class="${r[ti]}" style="--tc:var(--team${ti})">${r[ti] === 'c' ? '✓' : r[ti] === 't' ? '⏱' : '✗'} ${esc(tn(ti))}${r[ti] === 'c' ? ` +${fmt(pts)}` : ''}</span>`).join('')}</div>`;
    }
  } else if (QL.timeUp) feedback = `<div class="fb no">${t('timeUp')}</div>`;

  // صفوف إجابات الفرق للأنماط الجماعية
  let teamRows = '';
  if (!QL.single && (!manual || QL.revealed)) {
    teamRows = `<div class="ta-wrap"><div class="ta-title">${t('teamAnswers')}${!manual ? `<small>${t('teamChoiceShortcut')}</small>` : ''}</div><div class="ta-rows">${QL.teams.map((ti) => {
      const a = QL.answers[ti];
      const btns = manual
        ? `<button class="ta-b ${a === true ? 'on ok' : ''}" data-ta="${ti}" data-v="1" title="${t('markCorrect')}" ${QL.done ? 'disabled' : ''}>✓</button><button class="ta-b ${a === false ? 'on no' : ''}" data-ta="${ti}" data-v="0" title="${t('markWrong')}" ${QL.done ? 'disabled' : ''}>✗</button><button class="ta-b ${a === null ? 'on' : ''}" data-ta="${ti}" data-v="t" title="${t('noAnswer')}" ${QL.done ? 'disabled' : ''}>—</button>`
        : letters.map((lt, i) => `<button class="ta-b ${a === i ? 'on' : ''} ${QL.done && i === q.answer ? 'right' : ''}" data-ta="${ti}" data-v="${i}" ${QL.done ? 'disabled' : ''}>${lt}</button>`).join('');
      return `<div class="ta-row" style="--tc:var(--team${ti})"><span title="${esc(tn(ti))}">${esc(tn(ti))}</span><div>${btns}</div></div>`;
    }).join('')}</div></div>`;
  }

  // أزرار الإجراء السفلية
  let actions = '';
  if (QL.done) actions = `<button class="btn-primary" id="qlClose">${t(direct ? QL.idx + 1 < R.qs.length ? 'nextQuestion' : 'directShowReport' : 'continue')}</button>`;
  else if (QL.single && manual && !QL.revealed) actions = `<button class="btn-gold" id="qlReveal">${t('reveal')}</button><button class="btn-ghost" id="qlClose">${t('closeQ')}</button>`;
  else if (QL.single && manual && QL.revealed) actions = `<button class="btn-ok" id="qlYes">${t('markCorrect')}</button><button class="btn-danger" id="qlNo">${t('markWrong')}</button><button class="btn-ghost" id="qlUnanswered">${t('noAnswer')}</button>`;
  else if (!QL.single && manual && QL.revealed) actions = `<button class="btn-gold" id="qlRecord" ${QL.teams.every((ti) => QL.answers[ti] !== undefined) ? '' : 'disabled'}>${t('recordResults')}</button>`;
  else if (!QL.single && manual) actions = `<button class="btn-gold" id="qlRevealAll">${t('reveal')}</button><button class="btn-ghost" id="qlClose">${t('closeQ')}</button>`;
  else if (!QL.single) actions = `<button class="btn-gold" id="qlRevealAll">${t('revealAll')}</button><button class="btn-ghost" id="qlClose">${t('closeQ')}</button>`;
  else actions = `<button class="btn-ghost" id="qlClose">${t('closeQ')}</button>`;

  const lifeLine = lifeTeam
    ? `${t('lifelines', esc(tn(QL.teams[0])))} • +10: ${lifeTeam.life.time ? t('available') : t('used')}${q.isOpen ? '' : ` • ${t('scHelp')}: ${lifeTeam.life.fifty ? t('available') : t('used')}`} • ${t('oncePerRound')}`
    : `${t('teamAnswers')}: ${QL.teams.map((ti) => esc(tn(ti))).join(' • ')}`;

  const layer = $('#layer');
  layer.innerHTML = `
    <div class="ql-backdrop"></div>
    <div class="ql-card ${QL.done ? 'done' : ''} ${direct ? 'direct-question' : ''} ${QL.single ? '' : 'multi'} ${!QL.single && QL.teams.length > 4 ? 'many' : ''}" role="dialog">
      <div class="ql-head">
        <div class="ql-no"><span class="hex">${fmt(QL.idx + 1)}</span><span>${t('questionNo')}</span></div>
        ${direct ? `<span class="chip gold" data-direct-audience="${R.directAudience}">${directAudienceName()} • ${t(manual ? 'directManual' : 'directChoices')}</span>` : `<span class="chip gold">${t('ptsFor', fmt(pts))}</span>`}
        <div class="ql-timer ${QL.remaining <= 5 ? 'warn' : ''}"><small>${t('timeLeft')}</small><b id="qlTimer">${mmss(QL.remaining)}</b><i id="qlBar" style="--p:${Math.min(1, QL.remaining / QL.max)}"></i></div>
      </div>
      <div class="ql-life">${lifeLine}</div>
      ${direct && !QL.done ? `<p class="direct-instructions">${t(manual ? 'directManualHint' : 'directChoicesHint')}</p>` : ''}
      <div class="ql-tools">
        <button class="tool" id="qlPause" ${QL.done || QL.timeUp || QL.revealed ? 'disabled' : ''}>${QL.paused ? t('resume') : t('pause')}</button>
        <button class="tool" id="qlTime" ${QL.done || QL.timeUp || QL.revealed || (lifeTeam && !lifeTeam.life.time) ? 'disabled' : ''}>${t('addTime')}</button>
        ${QL.single && !q.isOpen ? `<button class="tool" id="qlFifty" ${QL.done || QL.revealed || QL.timeUp || !lifeTeam.life.fifty || QL.removed.size ? 'disabled' : ''}>${t('fifty')}</button>` : ''}
        <button class="tool sq" id="qlFontDown" title="A−">${L === 'ar' ? 'أ−' : 'A−'}</button><button class="tool sq" id="qlFontUp" title="A+">${L === 'ar' ? 'أ+' : 'A+'}</button>
      </div>
      ${sourceMetaHTML(q)}
      <div class="ql-q" dir="rtl" lang="ar" data-source-id="${esc(q.sourceId)}">${q.q(L)}</div>
      <div class="${q.fig ? 'qmid' : ''}">${questionImageHTML(q)}
      ${q.isOpen ? `<p class="open-question-note">${t('openQuestionNote')}</p>` : `<div class="ql-choices" style="--cf:${s.choiceFont}">${q.list.map((v, i) => `
        <button class="ql-ch ${choiceCls(i)}" data-ch="${i}" ${QL.done || QL.removed.has(i) || !QL.single || manual ? 'tabindex="-1"' : ''}>
          <b>${letters[i]}</b><span dir="rtl" lang="ar">${q.f(v, L)}</span>
        </button>`).join('')}</div>`}</div>
      ${QL.single ? feedback : ''}
      ${QL.revealed ? originalAnswerHTML(q, 'ql-ex') : ''}
      ${teamRows}
      ${QL.single ? '' : feedback}
      <div class="ql-actions">${actions}</div>
    </div>`;
  layer.classList.add('open');

  // الأحداث
  $$('.ql-ch', layer).forEach((b) => b.addEventListener('click', () => pickChoice(Number(b.dataset.ch))));
  $('#qlPause')?.addEventListener('click', togglePause);
  $('#qlTime')?.addEventListener('click', addTime);
  $('#qlFifty')?.addEventListener('click', fifty);
  $('#qlFontUp').addEventListener('click', () => { s.choiceFont = Math.min(1.8, +(s.choiceFont + 0.1).toFixed(1)); saveSettings(); renderLayer(); });
  $('#qlFontDown').addEventListener('click', () => { s.choiceFont = Math.max(0.7, +(s.choiceFont - 0.1).toFixed(1)); saveSettings(); renderLayer(); });
  $('#qlClose')?.addEventListener('click', closeQuestion);
  $('#qlReveal')?.addEventListener('click', () => { QL.revealed = true; stopTimer(); renderLayer(); });
  $('#qlYes')?.addEventListener('click', () => settle({ [QL.teams[0]]: 'c' }));
  $('#qlNo')?.addEventListener('click', () => settle({ [QL.teams[0]]: 'w' }));
  $('#qlUnanswered')?.addEventListener('click', () => settle({ [QL.teams[0]]: 't' }));
  $$('[data-ta]', layer).forEach((b) => b.addEventListener('click', () => {
    if (QL.done || (manual && !QL.revealed)) return;
    const ti = Number(b.dataset.ta);
    QL.answers[ti] = manual ? (b.dataset.v === 't' ? null : b.dataset.v === '1') : Number(b.dataset.v);
    Sound.play('click');
    renderLayer();
  }));
  const record = () => {
    if (manual && (!QL.revealed || !QL.teams.every((ti) => QL.answers[ti] !== undefined))) return;
    const res = {};
    for (const ti of QL.teams) {
      const a = QL.answers[ti];
      if (manual) res[ti] = a === true ? 'c' : a === false ? 'w' : 't';
      else res[ti] = a === undefined ? 't' : a === q.answer ? 'c' : 'w';
    }
    settle(res);
  };
  $('#qlRecord')?.addEventListener('click', record);
  $('#qlRevealAll')?.addEventListener('click', () => {
    if (manual) { QL.revealed = true; stopTimer(); renderLayer(); }
    else record();
  });
}

function pickChoice(i, keyboard = false) {
  if (!QL || QL.q.isOpen || QL.done || QL.revealed || effectiveJudging() === 'manual' || i < 0 || i >= QL.q.list.length || QL.removed.has(i)) return;
  if (!QL.single) {
    if (!keyboard) return;
    // للفريق الذي يركز عليه المعلم، وإلا للفريق التالي الذي لم يسجل إجابة.
    const focused = document.activeElement?.closest('.ta-row')?.querySelector('[data-ta]')?.dataset.ta;
    const ti = focused != null && QL.teams.includes(Number(focused)) ? Number(focused)
      : QL.teams.find((team) => QL.answers[team] === undefined) ?? QL.teams[0];
    QL.answers[ti] = i;
    Sound.play('click');
    renderLayer();
    return;
  }
  QL.picked = i;
  settle({ [QL.teams[0]]: i === QL.q.answer ? 'c' : 'w' });
}

function togglePause() {
  if (!QL || QL.done || QL.timeUp || QL.revealed) return;
  QL.paused = !QL.paused;
  renderLayer();
}

function addTime() {
  if (!QL || QL.done || QL.timeUp || QL.revealed) return;
  if (QL.single) {
    const tm = R.teams[QL.teams[0]];
    if (!tm.life.time) return;
    tm.life.time = false;
  }
  QL.remaining += 10;
  Sound.play('click');
  renderLayer();
}

function fifty() {
  if (!QL || QL.q.isOpen || !QL.single || QL.done || QL.revealed || QL.timeUp || QL.removed.size) return;
  const tm = R.teams[QL.teams[0]];
  if (!tm.life.fifty) return;
  tm.life.fifty = false;
  const wrong = shuffle(QL.q.list.map((_, i) => i).filter((i) => i !== QL.q.answer));
  wrong.slice(0, Math.min(2, wrong.length)).forEach((i) => QL.removed.add(i));
  Sound.play('click');
  renderLayer();
}

function closeQuestion() {
  if (!QL || (QL.revealed && !QL.done)) return;
  const wasDone = QL.done;
  const ql = QL;
  stopTimer();
  QL = null;
  S.layer = null;
  const layer = $('#layer');
  layer.classList.remove('open');
  layer.innerHTML = '';
  if (wasDone) {
    if (R.mode === 'board') {
      const ti = ql.teams[0];
      const res = ql.results[ti];
      R.used[ql.idx] = { team: res === 'c' ? ti : -1, res };
      R.turn = (R.turn + 1) % R.teams.length;
    } else {
      R.seq += 1;
    }
    if (isOver()) { finishRound(); return; }
  }
  renderGame();
  if (wasDone && R.mode === 'direct') openQuestion(R.seq);
}

function isOver() {
  const s = S.settings;
  const total = R.qs.length;
  const done = R.mode === 'board' ? Object.keys(R.used).length : R.seq;
  if (done >= total) return true;
  if (!['bridge', 'direct'].includes(R.mode) && s.finish === 'target') {
    const ch = R.teams.map((x) => x.chances);
    const equal = Math.min(...ch) === Math.max(...ch);
    if (equal && Math.max(...R.teams.map((x) => x.score)) >= s.target) return true;
  }
  return false;
}

/* ===================== التقرير ===================== */
function finishRound() {
  stopTimer();
  clearRound();
  show(renderReport);
  // لا يعود زر "رجوع" إلى لوحة جولة منتهية — back from report goes to setup, not the finished board
  S.history = S.history.filter((f) => f !== renderGame);
  confetti();
  Sound.play('win');
}

function bindReportActions() {
  $('#rpAgain').addEventListener('click', () => startRound(selectQuestions(S.settings.lessons, R.qs.length)));
  $('#rpSetup').addEventListener('click', () => { S.history = [homeScreen]; show(renderSetup, { push: false }); });
  $('#rpHome').addEventListener('click', () => { S.history = []; show(homeScreen, { push: false }); });
  renderTopbar();
}

function renderDirectReport() {
  const st = R.teams[0].st;
  const played = st.c + st.w + st.t;
  const accuracy = played ? Math.round(st.c / played * 100) : 0;
  const label = (res) => t(res === 'c' ? 'stCorrect' : res === 'w' ? 'stWrong' : 'noAnswer');
  screenHTML(`
    <section class="panel report direct-report">
      <div class="eyebrow">${t('directReport')}</div>
      <div class="rp-hero"><span class="direct-emblem" aria-hidden="true">◈</span><div class="rp-ht">
        <h2 data-direct-audience="${R.directAudience}">${directAudienceName()}</h2><p>${t('directReportSub')}</p>
      </div></div>
      <div class="direct-summary" aria-label="${t('directReport')}">
        <div><b>${fmt(played)}/${fmt(R.qs.length)}</b><small>${t('directAnswered')}</small></div>
        <div class="correct"><b>${fmt(st.c)}</b><small>${t('stCorrect')}</small></div>
        <div class="wrong"><b>${fmt(st.w)}</b><small>${t('stWrong')}</small></div>
        <div><b>${fmt(st.t)}</b><small>${t('noAnswer')}</small></div>
        <div><b>${fmt(accuracy)}${I18N.lang === 'ar' ? '٪' : '%'}</b><small>${t('stAccuracy')}</small></div>
      </div>
      <div class="direct-results scroll"><h3>${t('directResults')}</h3>
        ${played ? `<ol>${R.qs.map((q, i) => {
          const log = R.log[i];
          if (!log) return '';
          const res = log.results[0];
          return `<li class="direct-result ${res}"><span>${t('qOf', fmt(i + 1), fmt(R.qs.length))}</span><span>${esc(q.lesson[I18N.lang])}</span><strong>${res === 'c' ? '✓' : res === 'w' ? '✗' : '—'} ${label(res)}</strong></li>`;
        }).join('')}</ol>` : `<p class="muted">${t('directEmpty')}</p>`}
      </div>
      <div class="rp-actions">
        <button class="btn-primary" id="rpAgain">↻ ${t('playAgain')}</button>
        <button class="btn-ghost" id="rpSetup">⚙ ${t('newSetup')}</button>
        <button class="btn-ghost" id="rpHome">⌂ ${t('home')}</button>
      </div>
    </section>`);
  bindReportActions();
}

function renderReport() {
  if (R.mode === 'direct') { renderDirectReport(); return; }
  const order = R.teams.map((tm, i) => ({ ...tm, i })).sort((a, b) => b.score - a.score);
  const top = order[0];
  const tie = order.length > 1 && order[1].score === top.score;
  const played = R.mode === 'board' ? Object.keys(R.used).length : R.seq;
  const medal = ['🥇', '🥈', '🥉'];
  // ترتيب تنافسي: الفرق المتساوية تأخذ المرتبة نفسها — competition ranking
  const ranks = order.map((x) => order.findIndex((y) => y.score === x.score));
  const tied = order.filter((x) => x.score === top.score);
  const acc = (st) => {
    const tot = st.c + st.w + st.t;
    return tot ? Math.round((st.c / tot) * 100) : 0;
  };

  let hero;
  if (R.mode === 'bridge') {
    const p = Math.round((R.planks / R.qs.length) * 100);
    hero = `<div class="rp-hero"><span class="trophy">🌉</span><div class="rp-ht"><h2>${p === 100 ? t('bridgeDone') : t('bridgePartial', fmt(p))}</h2><p>${t('bridgeProgress', fmt(R.planks), fmt(R.qs.length))}</p></div></div>`;
  } else {
    hero = `<div class="rp-hero"><span class="trophy">🏆</span><div class="rp-ht"><small>${tie ? '' : t('winner')}</small><h2>${tie ? t('tie') : esc(tn(top.i))}</h2><p>${tie ? `${tied.length > 3 ? t('tieCount', fmt(tied.length)) : tied.map((x) => esc(tn(x.i))).join(' • ')} — ` : ''}${fmt(top.score, 'en')} ${t('pts')}</p></div></div>`;
  }

  screenHTML(`
    <section class="panel report">
      <div class="eyebrow">${t('reportEyebrow')}</div>
      ${hero}
      <div class="rp-stats">
        <div><b>${fmt(played)}</b><small>${t('stPlayed')}</small></div>
        <div><b>${fmt(R.teams.reduce((a, x) => a + x.st.c, 0))}</b><small>${t('stCorrect')}</small></div>
        <div><b>${fmt(R.teams.reduce((a, x) => a + x.st.w, 0))}</b><small>${t('stWrong')}</small></div>
        <div><b>${fmt(R.teams.reduce((a, x) => a + x.st.t, 0))}</b><small>${t('stTime')}</small></div>
      </div>
      <div class="rp-list scroll${order.length > 4 ? ' dense' : ''}"><table class="rp-table">
        <thead><tr><th>${t('rank')}</th><th>${t('team')}</th><th>${t('pts')}</th><th>${t('stCorrect')}</th><th>${t('stWrong')}</th><th>${t('stTime')}</th><th>${t('stAccuracy')}</th></tr></thead>
        <tbody>${order.map((x, r) => `<tr style="--tc:var(--team${x.i})">
          <td>${medal[ranks[r]] || fmt(ranks[r] + 1)}</td><td><span class="dot"></span>${esc(tn(x.i))}</td><td class="gold">${fmt(x.score, 'en')}</td>
          <td>${fmt(x.st.c)}</td><td>${fmt(x.st.w)}</td><td>${fmt(x.st.t)}</td>
          <td><div class="acc"><i style="width:${acc(x.st)}%"></i><span>${fmt(acc(x.st))}${I18N.lang==='ar'?'٪':'%'}</span></div></td></tr>`).join('')}</tbody>
      </table></div>
      <div class="rp-actions">
        <button class="btn-primary" id="rpAgain">↻ ${t('playAgain')}</button>
        <button class="btn-ghost" id="rpSetup">⚙ ${t('newSetup')}</button>
        <button class="btn-ghost" id="rpHome">⌂ ${t('home')}</button>
      </div>
    </section>`);
  bindReportActions();
}

/* ===================== اختصارات لوحة المفاتيح ===================== */
addEventListener('keydown', (e) => {
  if (!QL || e.target.matches('input, select, textarea')) return;
  const k = e.key.toLowerCase();
  // بعد كشف الإجابة في التحكيم اليدوي يجب الحكم (✓/✗) — لا يُغلق السؤال بـ Esc حتى لا تُكشف الإجابة ثم يُعاد فتحه
  if (k === 'escape') { e.preventDefault(); if (!(QL.revealed && !QL.done)) closeQuestion(); }
  else if (k === 'enter' && QL.done) closeQuestion();
  else if (k === 'p') togglePause();
  else if (k === 't') addTime();
  else if (k === 'f') fifty();
  else if (['1', '2', '3', '4'].includes(k)) { e.preventDefault(); pickChoice(Number(k) - 1, true); }
});

export { toast };
