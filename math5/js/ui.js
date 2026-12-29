// أدوات الواجهة والحالة المشتركة — UI helpers & shared state

import { ALL_LESSONS, availableCount, BANK_VERSION } from './questions.js';
import { t } from './i18n.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const DEFAULT_SETTINGS = {
  mode: 'board',
  teams: 2,
  names: { ar: ['الفريق أ', 'الفريق ب', 'الفريق ج', 'الفريق د', 'الفريق هـ', 'الفريق و', 'الفريق ز', 'الفريق ح'], en: ['Team A', 'Team B', 'Team C', 'Team D', 'Team E', 'Team F', 'Team G', 'Team H'] },
  customNames: [],
  judging: 'choices',
  directAudience: 'student',
  directJudging: 'choices',
  timer: 30,
  timerLevels: true, // يزيد الوقت مع المستوى
  points: 10,
  count: 20,
  bankVersion: BANK_VERSION,
  finish: 'end',
  target: 100,
  lessons: ALL_LESSONS.map((l) => l.id),
  choiceFont: 1,
};

export function normalizeSettings(out, { migrate = false } = {}) {
  const ids = new Set(ALL_LESSONS.map((l) => l.id));
  out.lessons = migrate ? [...DEFAULT_SETTINGS.lessons]
    : [...new Set((Array.isArray(out.lessons) ? out.lessons : DEFAULT_SETTINGS.lessons).filter((id) => ids.has(id)))];
  const cap = availableCount(out.lessons);
  out.count = cap ? (Math.max(1, Math.min(cap, Math.floor(Number(out.count) || 20)))) : 0;
  out.bankVersion = BANK_VERSION;
  if (!Array.isArray(out.customNames)) out.customNames = [];
  out.directAudience = out.directAudience === 'class' ? 'class' : 'student';
  out.directJudging = 'choices'; // الإجابة المباشرة بالضغط على خيار الطالب دائمًا
  return out;
}

function loadSettings() {
  try {
    const s = JSON.parse(localStorage.getItem('abq.settings') || '{}');
    const out = { ...DEFAULT_SETTINGS, ...s, names: DEFAULT_SETTINGS.names };
    return normalizeSettings(out, { migrate: s.bankVersion !== BANK_VERSION });
  } catch { return normalizeSettings({ ...DEFAULT_SETTINGS }); }
}

/** الحالة العامة للتطبيق */
export const S = {
  settings: loadSettings(),
  screen: null,     // دالة رسم الشاشة الحالية
  modal: null,      // دالة رسم النافذة الحالية
  layer: null,      // دالة رسم طبقة السؤال
  history: [],
  round: null,
};

export function saveSettings() {
  normalizeSettings(S.settings);
  const { names, ...rest } = S.settings;
  localStorage.setItem('abq.settings', JSON.stringify(rest));
}

export function teamName(i, L) {
  const c = S.settings.customNames[i];
  return c && c.trim() ? c.trim() : S.settings.names[L][i];
}

/* ---------- الشاشات ---------- */
export function show(renderFn, { push = true } = {}) {
  if (push && S.screen && S.screen !== renderFn) S.history.push(S.screen);
  S.screen = renderFn;
  closeModal();
  renderFn();
}

export function goBack() {
  const prev = S.history.pop();
  if (prev) { S.screen = prev; closeModal(); prev(); }
}

export function screenHTML(html) {
  const root = $('#screen');
  root.innerHTML = html;
  root.classList.remove('enter');
  void root.offsetWidth;
  root.classList.add('enter');
  return root;
}

/* ---------- النوافذ ---------- */
export function openModal(renderFn) {
  S.modal = renderFn;
  renderFn();
}

export function modalHTML(html, cls = '') {
  const root = $('#modal');
  const fresh = !root.classList.contains('open');
  root.innerHTML = `<div class="modal-backdrop" data-close></div><div class="modal-card ${cls}" role="dialog">${html}</div>`;
  root.classList.add('open');
  if (fresh) root.classList.add('pop');
  else root.classList.remove('pop');
  $$('[data-close]', root).forEach((b) => b.addEventListener('click', closeModal));
  return root;
}

export function closeModal() {
  S.modal = null;
  const root = $('#modal');
  root.classList.remove('open', 'pop');
  root.innerHTML = '';
}

/* ---------- تنبيه قصير ---------- */
export function toast(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = msg;
  $('#stage').appendChild(el);
  setTimeout(() => el.remove(), 2600);
}

/** تحجيم المنصة لتناسب أي شاشة — responsive stage fit.
 *  العرض المنطقي ثابت 1600، والارتفاع مرن بين 720 و1000 حسب نسبة الشاشة،
 *  وعلى أجهزة اللمس في الوضع العمودي تُدار المنصة 90° لتملأ الشاشة. */
export const STAGE = { W: 1600, H_MIN: 720, H_MAX: 1200 };
const coarse = matchMedia('(pointer: coarse)');
export function fitStage() {
  const st = $('#stage');
  const vw = window.visualViewport?.width || innerWidth;
  const vh = window.visualViewport?.height || innerHeight;
  const rotate = coarse.matches && vh > vw * 1.1;
  const w = rotate ? vh : vw, h = rotate ? vw : vh;
  const H = Math.round(Math.max(STAGE.H_MIN, Math.min(STAGE.H_MAX, STAGE.W * h / w)));
  const scale = Math.min(w / STAGE.W, h / H);
  st.style.setProperty('--scale', scale);
  st.style.height = H + 'px';
  st.style.setProperty('--sh', H + 'px');
  st.classList.toggle('short', H < 860);
  st.classList.toggle('rotated', rotate);
  st.classList.toggle('small', scale < 0.62);
  document.body.classList.toggle('touch', coarse.matches);
  if (rotate && !fitStage.hinted) { fitStage.hinted = true; setTimeout(() => toast(t('rotateHint')), 600); }
  if (!rotate) fitStage.hinted = false;
}
