// الاختبار الورقي القابل للطباعة — Printable paper test

import { t, I18N, fmt } from './i18n.js';
import { selectQuestions, availableCount, swapQuestion, addQuestion, CHAPTERS } from './questions.js';
import { S, $, $$, esc, openModal, modalHTML, toast } from './ui.js';
import { lessonPickerHTML, bindLessonPicker, questionImageHTML } from './app.js';

const P = { lessons: [], count: 10, addL: '1-1', addLv: 0, school: '', qs: null };

export function openPaper() {
  P.lessons = [...S.settings.lessons];
  P.qs = null;
  $('#print').innerHTML = '';
  openModal(renderPaper);
}

function renderPaper() {
  const L = I18N.lang;
  const cap = availableCount(P.lessons);
  P.count = cap ? Math.max(1, Math.min(cap, Math.floor(Number(P.count) || 10))) : 0;
  const root = modalHTML(`
    <header class="m-head">
      <div><h2>${t('paperTitle')}</h2><p>${t('paperSub')}</p></div>
      <button class="x-btn" data-close>×</button>
    </header>
    <div class="paper-wrap">
      <aside class="paper-side">
        <label class="mini col">${t('paperSchool')}<input id="ppSchool" class="field" value="${esc(P.school)}" maxlength="60"></label>
        <label class="mini col">${t('paperCount')}<input id="ppCount" class="field num" type="number" min="1" max="${cap}" value="${P.count}" ${cap ? '' : 'disabled'}></label>
        <button class="btn-ghost sm" id="ppMax" ${cap ? '' : 'disabled'}>${t('allAvailable')}</button>
        <div class="muted">${t('selectedLessons', fmt(P.lessons.length))} • ${t('availableQuestions', fmt(cap))}</div>
        <div class="scroll small-pick">${lessonPickerHTML(P.lessons)}</div>
        <button class="btn-primary" id="ppGen" ${cap ? '' : 'disabled'}>${t('generatePaper')}</button>
        <div class="pp-add"><b>${t('addTitle')}</b><select id="ppAddL" class="field" aria-label="${t('content')}">${CHAPTERS.map((c) => `<optgroup label="${c[L]}">${c.lessons.map((l) => `<option value="${l.id}" ${l.id === P.addL ? 'selected' : ''}>${l[L]}</option>`).join('')}</optgroup>`).join('')}</select><div><select id="ppAddV" class="field" aria-label="${t('points')}">${t('levels').map((x, i) => `<option value="${i}" ${i === P.addLv ? 'selected' : ''}>${x}</option>`).join('')}</select><button class="btn-ghost sm" id="ppAdd">${t('addQ')}</button></div></div>
      </aside>
      <div class="paper-preview scroll">${P.qs?.length ? paperHTML(L, true) : `<div class="paper-empty"><p>${t('paperSub')}</p></div>`}</div>
    </div>
    <footer class="m-foot"><span></span><div class="ctl"><button class="btn-ghost sm" data-close>${t('close')}</button><button class="btn-gold" id="ppPrint" ${P.qs?.length ? '' : 'disabled'}>${t('print')}</button></div></footer>`, 'w-xl');

  const clearPaper = () => { P.qs = null; $('#print').innerHTML = ''; renderPaper(); };
  const again = (end) => { const y = $('.paper-preview').scrollTop; $('#print').innerHTML = ''; renderPaper(); const v = $('.paper-preview'); v.scrollTop = end ? v.querySelector('.pp-test')?.offsetHeight - v.clientHeight || 0 : y; };
  $$('[data-psw]', root).forEach((b) => b.addEventListener('click', () => { const i = Number(b.dataset.psw); P.qs[i] = swapQuestion(P.qs[i], P.qs); again(); }));
  $$('[data-pdel]', root).forEach((b) => b.addEventListener('click', () => { P.qs.splice(Number(b.dataset.pdel), 1); again(); }));
  $('#ppAddL').addEventListener('change', (e) => { P.addL = e.target.value; });
  $('#ppAddV').addEventListener('change', (e) => { P.addLv = Number(e.target.value); });
  $('#ppAdd').addEventListener('click', () => { P.qs = [...(P.qs || [])]; P.qs.push(addQuestion(P.addL, P.addLv, P.qs)); again(true); });
  const keep = () => { const y = $('.small-pick').scrollTop; renderPaper(); $('.small-pick').scrollTop = y; };
  bindLessonPicker(root, P.lessons, keep);
  $('#ppSchool').addEventListener('input', (e) => { P.school = e.target.value; });
  $('#ppSchool').addEventListener('change', () => { if (P.qs?.length) renderPaper(); });
  $('#ppCount').addEventListener('change', (e) => {
    P.count = cap ? Math.max(1, Math.min(cap, Math.floor(Number(e.target.value) || cap))) : 0;
    clearPaper();
  });
  $('#ppMax').addEventListener('click', () => { P.count = cap; clearPaper(); });
  $('#ppGen').addEventListener('click', () => {
    if (!availableCount(P.lessons)) { toast(t('noLessons')); return; }
    const qs = selectQuestions(P.lessons, P.count);
    if (!qs.length) { toast(t('noLessons')); return; }
    P.qs = qs;
    renderPaper();
  });
  $('#ppPrint').addEventListener('click', async () => {
    if (!P.qs?.length) return;
    const printRoot = $('#print');
    printRoot.innerHTML = paperHTML(L);
    await Promise.all([...printRoot.querySelectorAll('img')].map((img) => {
      img.loading = 'eager';
      return img.decode().catch(() => {});
    }));
    document.body.classList.add('printing');
    setTimeout(() => {
      window.print();
      document.body.classList.remove('printing');
    }, 50);
  });
}

function paperHTML(L, edit = false) {
  if (!P.qs?.length) return '';
  const letters = t('letters');
  const head = (title) => `
    <header class="pp-head">
      <div><h1>${title}</h1>${P.school ? `<p>${esc(P.school)}</p>` : ''}</div>
      <div class="pp-fields"><span>${t('studentName')} ____________________</span><span>${t('classLbl')} ________</span><span>${t('dateLbl')} ________</span><span>${t('scoreLbl')} ____ / ${fmt(P.qs.length)}</span></div>
    </header>`;
  const test = `
    <section class="pp-page pp-test" dir="${L === 'ar' ? 'rtl' : 'ltr'}">
      ${head(t('paperHead'))}
      <p class="pp-instr">${t('paperInstr')}</p>
      <ol class="pp-list">${P.qs.map((q, i) => `
        <li><div class="pp-q" dir="rtl" lang="ar" data-source-id="${esc(q.sourceId)}"><b>${fmt(i + 1)}.</b> ${q.q(L)}</div>
          ${questionImageHTML(q)}
          ${edit ? `<div class="pp-edit"><span>${q.lesson[L]} • ${t('levels')[q.diff - 1]}</span><button data-psw="${i}">${t('swapQ')}</button><button data-pdel="${i}">${t('delQ')}</button></div>` : ''}
          ${q.isOpen ? `<div class="pp-answer-space" aria-label="${t('answerSpace')}"><span>${t('answerSpace')}</span><i></i><i></i><i></i></div>` : `<div class="pp-ch">${q.list.map((v, j) => `<span dir="rtl" lang="ar"><i>${letters[j] ?? ''}</i> ${q.f(v, L)}</span>`).join('')}</div>`}</li>`).join('')}</ol>
    </section>`;
  const key = `
    <section class="pp-page pp-key" dir="${L === 'ar' ? 'rtl' : 'ltr'}">
      <header class="pp-head"><div><h1>${t('answerKey')} — ${t('paperHead')}</h1>${P.school ? `<p>${esc(P.school)}</p>` : ''}</div></header>
      <table><thead><tr><th>#</th><th>${t('originalAnswer')}</th><th>${t('explain')}</th></tr></thead>
      <tbody>${P.qs.map((q, i) => `<tr data-source-id="${esc(q.sourceId)}" data-answer-index="${q.answer ?? ''}"><td>${fmt(i + 1)}</td><td dir="rtl" lang="ar">${q.isOpen ? q.f(q.answerText) : `${letters[q.answer] != null ? `<b>${letters[q.answer]}</b> — ` : ''}${q.f(q.answerText)}`}</td><td dir="rtl" lang="ar"><span class="paper-original-solution">${q.ex(L)}</span></td></tr>`).join('')}</tbody></table>
    </section>`;
  return test + key;
}
