// يربط بنك الأسئلة (js/bank) بواجهة اللعبة. الأسئلة مولّدة: ٨٢ درسًا × ٣ مستويات
import { CH, make, newSeed, rng } from './bank/core.js';
import './bank/bank1.js';
import './bank/bank2.js';
import './bank/bank3.js';
import { LESSONS_EN, CHAPTERS_EN } from './lessons-en.js';

export const freshSeed = newSeed;
export function shuffle(arr) { return rng(newSeed()).s(arr); }
export const CHAPTERS = CH.map((c, i) => ({ id: `c${c.id}`, term: c.term, ar: c.title, en: CHAPTERS_EN[i], lessons: c.lessons.map((l, k) => ({ id: l.id, ar: l.title, en: LESSONS_EN[i][k] })) }));
export const ALL_LESSONS = CHAPTERS.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c })));
export const lessonById = (id) => ALL_LESSONS.find((l) => l.id === id);
export const BANK_VERSION = 'full-1';
export const MAX_ROUND = 60;

function build(lessonId, lv, id, seed) {
  const q = make(lessonId, lv, seed);
  return { id, sourceId: `${lessonId}/${lv}/${q.seed}`, diff: lv + 1, lesson: lessonById(lessonId), q: () => q.q, list: q.list, answer: q.ans, isOpen: false, answerText: q.list[q.ans], fig: q.fig, f: (v) => v, ex: () => q.e };
}
/** نسخة البنك التي حُفظت بها جولة؛ تتغير إذا تغيرت الصيغ حتى لا تُستعاد أسئلة مختلفة */
export const SAVE_VERSION = 3;
export function restoreQuestion(sourceId, id) { const [l, lv, seed] = sourceId.split('/'); return build(l, Number(lv), id, Number(seed)); }
const sig = (q) => q.q() + q.fig + (q.fig ? '' : q.answerText);
function fresh(lessonId, lv, id, seen) { let q; for (let i = 0; i < 25; i++) { q = build(lessonId, lv, id); if (!seen.has(sig(q))) break; } seen.add(sig(q)); return q; }

/** الحد الأعلى لأسئلة الجولة */
export const availableCount = (ids) => Math.min(MAX_ROUND, (ids || []).length * 15);

export function selectQuestions(ids, count) {
  const r = rng(newSeed()), seen = new Set(), lv = r.s([0, 1, 2]);
  let bag = [];
  const list = Array.from({ length: Math.min(count, availableCount(ids)) }, (_, i) => { if (!bag.length) bag = r.s(ids); return fresh(bag.pop(), lv[i % 3], 0, seen); });
  return r.s(list).map((q, i) => ({ ...q, id: i + 1 }));
}
/** بديل من الدرس والمستوى نفسيهما */
export const swapQuestion = (q, all) => fresh(q.lesson.id, q.diff - 1, q.id, new Set(all.map(sig)));
export const addQuestion = (lessonId, lv, all) => fresh(lessonId, lv, all.length + 1, new Set(all.map(sig)));
