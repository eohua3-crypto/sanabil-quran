import { courseLevels, drills } from './courses.js';
import { courseClips } from './course-clips.js';

const credit = '<p class="muted course-credit">المقاطع من تلاوة الشيخ محمود خليل الحصري عبر EveryAyah. يلزم اتصال بالإنترنت لتشغيل المقارنات.</p>';
const storageKey = 'sanabil-completed-practice-v1';
export const resolveDrill = id => drills.find(drill => drill.id === id);
const completedDrills = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
  if (Array.isArray(saved)) saved.filter(resolveDrill).forEach(id => completedDrills.add(id));
} catch { /* The current session can still track progress. */ }
export const practiceProgress = () => [completedDrills.size, drills.length];

export function createCourseViews({ main, heading, icon, number, sample, audioOptions, stopSample, updateProgress }) {
  const find = selector => main.querySelector(selector);
  const routeLink = (route, title, classes = 'btn secondary') => `<a class="${classes}" href="#${route}">${title}</a>`;
  const byLevel = id => drills.filter(drill => drill.level === id);
  const countDone = items => items.filter(drill => completedDrills.has(drill.id)).length;
  const lessonList = items => `<div class="course-lessons">${items.map(drill => `
    <a class="course-lesson-link" href="#drill:${drill.id}">
      <span><strong>${drill.title}</strong><small>${drill.family}</small></span>
      <span class="course-lesson-state">${completedDrills.has(drill.id) ? `${icon('check')} مكتمل` : 'افتح التدريب'}</span>
    </a>`).join('')}</div>`;

  function levels(selected) {
    const active = courseLevels.find(level => level.id === selected);
    const cards = active ? [active] : courseLevels;
    main.innerHTML = heading('مسارات التعلّم', 'اختر المستوى المناسب وابدأ بتدريب قصير.') + `
      <nav class="tabs" aria-label="مستوى التعلّم">
        <a class="chip topic-link" href="#levels" ${!active ? 'aria-current="page"' : ''}>كل المستويات</a>
        ${courseLevels.map(level => `<a class="chip topic-link" href="#levels:${level.id}" ${level === active ? 'aria-current="page"' : ''}>${level.title}</a>`).join('')}
      </nav>
      <div class="course-levels">
        ${cards.map(level => {
          const items = byLevel(level.id);
          const done = countDone(items);
          const next = items.find(drill => !completedDrills.has(drill.id)) ?? items[0];
          return `<section class="panel course-panel ${level.color}">
            <div class="course-panel-head"><span class="tile-icon ${level.color}">${icon(level.icon)}</span><div><h2>${level.title}</h2><p>${level.subtitle}</p></div></div>
            <div class="course-progress"><progress value="${done}" max="${items.length}" aria-label="تقدّم ${level.title}"></progress><span>${number(done)} من ${number(items.length)} تدريبات</span></div>
            <div class="course-links">${level.links.map(([id,title]) => routeLink(id,title,'text-link')).join('')}</div>
            ${lessonList(items)}
            <div class="bottom-actions">${routeLink(`drill:${next.id}`, done === 0 ? 'ابدأ المستوى' : done === items.length ? 'راجع المستوى' : 'تابع المستوى', 'btn primary')}</div>
          </section>`;
        }).join('')}
      </div>
      <section class="quiz-strip course-strip">${icon('screen')}<div><h2>وضع الصف</h2><p>اعرض التدريب للطلاب وتحكّم في وقت إظهار الإجابة.</p></div>${routeLink('classroom','افتح وضع الصف')}</section>`;
  }

  function clipButton(key, label, primary = false) {
    const [, , surah, verse, from, to] = courseClips[key];
    const code = [surah,verse].map(value => String(value).padStart(3,'0')).join('');
    const url = `https://everyayah.com/data/Husary_64kbps/${code}.mp3#t=${from / 1000},${to / 1000}`;
    return sample(url, label, primary);
  }

  const citeClip = key => {
    const [, surah, , verse] = courseClips[key];
    return `سورة ${surah} · آية ${number(verse)}`;
  };
  const verseClip = key => courseClips[key][0];
  const comparison = (key, label) => `<article class="course-comparison word-example">
    <h3>${label}</h3><p class="course-phrase">${verseClip(key)}</p><p class="word-reference">${citeClip(key)}</p>
    ${clipButton(key, `اسمع ${label}`, true)}<p class="word-playback-status" role="status"></p>
  </article>`;

  const optionSet = (prompt, choices, type) => `<fieldset class="course-options ${type}">
    <legend>${prompt}</legend>
    <div>${choices.map(choice => `<button type="button" class="chip" data-pick="${choice}" aria-pressed="false">${choice}</button>`).join('')}</div>
  </fieldset>`;

  function renderTask(drill) {
    const [key, charPrompt, chars, correctChar, rulePrompt, rules, correctRule, reason] = drill.task;
    const step = find('#drill-step');
    step.innerHTML = `
      <h2>اكتشف الحكم</h2>
      <div class="course-task-prompt word-example">
        ${clipButton(key,'اسمع مقطع التمرين',true)}<p class="word-playback-status" role="status"></p>
        <p class="course-phrase" id="exercise-phrase" hidden>${verseClip(key)}</p>
        <p id="exercise-citation" class="word-reference" hidden>${citeClip(key)}</p>
        <button type="button" class="btn secondary" id="show-words" aria-expanded="false" aria-controls="exercise-phrase exercise-citation">أظهر كلمات المقطع</button>
      </div>
      <form id="drill-answer">
        ${optionSet(charPrompt, chars, 'letter-pick')}
        ${optionSet(rulePrompt, rules, 'rule-pick')}
        <div class="bottom-actions">
          <button type="submit" class="btn primary" id="check-drill" disabled>تحقّق من إجابتي</button>
          <button type="button" class="btn secondary" id="reset-drill" hidden>أعد المحاولة</button>
        </div>
      </form>
      <p id="exercise-feedback" class="course-feedback" role="status"></p>`;
    const answers = { letter: '', rule: '' };
    const form = find('#drill-answer');
    const submit = find('#check-drill');
    const reset = find('#reset-drill');
    const result = find('#exercise-feedback');
    const words = find('#exercise-phrase');
    const wordsRef = find('#exercise-citation');
    const showWords = find('#show-words');
    const revealWords = visible => {
      words.hidden = wordsRef.hidden = !visible;
      showWords.setAttribute('aria-expanded', String(visible));
      showWords.textContent = visible ? 'أخفِ كلمات المقطع' : 'أظهر كلمات المقطع';
    };
    showWords.addEventListener('click', () => revealWords(words.hidden));
    form.addEventListener('click', event => {
      const choice = event.target.closest('[data-pick]');
      if (!choice) return;
      const group = choice.closest('fieldset');
      const letter = group.classList.contains('letter-pick');
      answers[letter ? 'letter' : 'rule'] = choice.dataset.pick;
      group.querySelectorAll('[data-pick]').forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
      submit.disabled = !answers.letter || !answers.rule;
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      reset.hidden = false;
      revealWords(true);
      const correct = answers.letter === correctChar && answers.rule === correctRule;
      form.querySelectorAll('fieldset').forEach(group => {
        const letter = group.classList.contains('letter-pick');
        const wanted = letter ? correctChar : correctRule;
        const picked = letter ? answers.letter : answers.rule;
        group.querySelectorAll('[data-pick]').forEach(button => {
          button.disabled = true;
          if (button.dataset.pick === wanted) button.classList.add('answer-correct');
          if (button.dataset.pick === picked && picked !== wanted) button.classList.add('answer-missed');
        });
      });
      if (correct) {
        completedDrills.add(drill.id);
        try { localStorage.setItem(storageKey, JSON.stringify([...completedDrills])); } catch { /* Current session remains usable. */ }
        updateProgress();
      }
      result.textContent = `${correct ? 'أحسنت! ' : `الإجابة: ${correctChar} · ${correctRule}. `}${reason}`;
      result.classList.add(correct ? 'good' : 'retry');
      reset.focus();
    });
    reset.addEventListener('click', () => {
      stopSample();
      renderTask(drill);
      find('#drill-step [data-sample]').focus();
    });
  }

  function drillView(id) {
    const drill = resolveDrill(id);
    if (!drill) {
      levels();
      return;
    }
    const level = courseLevels.find(level => level.id === drill.level);
    const items = byLevel(level.id);
    const next = items[items.indexOf(drill) + 1];
    main.innerHTML = `
      <div class="lesson-breadcrumb"><a class="text-link" href="#levels">مسارات التعلّم</a><span aria-hidden="true">/</span><a class="text-link" href="#levels:${level.id}">${level.title}</a></div>
      ${heading(drill.title, drill.family)}
      <section class="panel course-drill">
        <div class="course-steps" role="group" aria-label="خطوات التدريب">
          <button type="button" class="chip" data-stage="listen" aria-pressed="true">${icon('sound')} استمع</button>
          <button type="button" class="chip" data-stage="compare" aria-pressed="false">${icon('book')} قارن</button>
          <button type="button" class="chip" data-stage="apply" aria-pressed="false">${icon('puzzle')} طبّق</button>
        </div>
        ${audioOptions()}
        <div id="drill-step"></div>
        ${credit}
      </section>
      <nav class="lesson-pager" aria-label="متابعة التدريب">
        ${routeLink(drill.source,'اقرأ شرح الحكم')}
        ${routeLink(`classroom:${drill.id}`,'اعرض في الصف')}
        ${next ? routeLink(`drill:${next.id}`,'التدريب التالي','btn primary') : routeLink(`levels:${level.id}`,'ارجع إلى المستوى','btn primary')}
      </nav>`;
    const step = find('#drill-step');
    const stages = [...main.querySelectorAll('[data-stage]')];
    const setStage = stage => {
      stopSample();
      stages.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.stage === stage)));
      if (stage === 'apply') {
        renderTask(drill);
      } else if (stage === 'compare') {
        step.innerHTML = `<h2>قارن المقاطع</h2><p>${drill.intro}</p><div class="comparison-grid">${drill.models.map(([key,label]) => comparison(key,label)).join('')}</div>`;
      } else {
        const [key] = drill.models[0];
        step.innerHTML = `<h2>استمع ثم ردّد</h2><p>${drill.intro}</p><div class="comparison-grid single-clip">${comparison(key,drill.models[0][1])}</div>`;
      }
    };
    stages.forEach(button => button.addEventListener('click', () => setStage(button.dataset.stage)));
    setStage('listen');
  }

  function classroom(id) {
    const drill = resolveDrill(id) ?? resolveDrill('nun-ikhfa');
    const index = drills.indexOf(drill);
    const [key, letterPrompt, , letter, rulePrompt, , rule, reason] = drill.task;
    const previous = drills[index - 1];
    const next = drills[index + 1];
    main.innerHTML = `<section id="classroom" class="classroom-board" aria-labelledby="board-heading">
      <div class="board-tools">
        <div><p>وضع الصف</p><h1 id="board-heading">${drill.title}</h1></div>
        <div class="board-actions">${routeLink(`drill:${drill.id}`,'وضع الطالب')}<button class="btn secondary" type="button" id="classroom-fullscreen">ملء الشاشة</button></div>
      </div>
      <div class="board-selector"><label for="classroom-select">المثال</label>
        <select id="classroom-select" class="chip">${courseLevels.map(level => `<optgroup label="${level.title}">${byLevel(level.id).map(item => `<option value="${item.id}" ${item === drill ? 'selected' : ''}>${item.title}</option>`).join('')}</optgroup>`).join('')}</select>
      </div>
      <div class="board-content">
        <p class="course-phrase">${verseClip(key)}</p><p class="word-reference">${citeClip(key)}</p>
        <p class="board-prompt">${letterPrompt} ${rulePrompt}</p>
        <div class="board-actions">
          ${clipButton(key, 'شغّل المقطع', true)}
          <button class="btn secondary" id="classroom-reveal" type="button" aria-expanded="false" aria-controls="classroom-answer">أظهر الإجابة</button>
        </div>
        ${audioOptions()}
        <div class="board-answer" id="classroom-answer" hidden>
          <h2>${letter} · ${rule}</h2><p>${reason}</p>
        </div>
      </div>
      <nav class="lesson-pager board-pager" aria-label="أمثلة وضع الصف">
        ${previous ? routeLink(`classroom:${previous.id}`,'المثال السابق') : '<button class="btn secondary" disabled>المثال السابق</button>'}
        <span>${number(index + 1)} من ${number(drills.length)}</span>
        ${next ? routeLink(`classroom:${next.id}`,'المثال التالي') : '<button class="btn secondary" disabled>المثال التالي</button>'}
      </nav>
    </section>`;
    find('#classroom-select').addEventListener('change', event => { location.hash = `classroom:${event.currentTarget.value}`; });
    const reveal = find('#classroom-reveal');
    const answer = find('#classroom-answer');
    reveal.addEventListener('click', () => {
      answer.hidden = !answer.hidden;
      reveal.setAttribute('aria-expanded', String(!answer.hidden));
      reveal.textContent = answer.hidden ? 'أظهر الإجابة' : 'أخفِ الإجابة';
    });
    const full = find('#classroom-fullscreen');
    const syncFullscreen = () => {
      const expanded = document.fullscreenElement === main || main.classList.contains('board-expanded');
      full.textContent = expanded ? 'اخرج من ملء الشاشة' : 'ملء الشاشة';
      full.setAttribute('aria-pressed', String(expanded));
    };
    const closeExpanded = event => {
      if (event.key !== 'Escape' || !main.classList.contains('board-expanded')) return;
      main.classList.remove('board-expanded');
      syncFullscreen();
      full.focus();
    };
    syncFullscreen();
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('keydown', closeExpanded);
    full.addEventListener('click', async () => {
      if (main.classList.contains('board-expanded')) {
        main.classList.remove('board-expanded');
      } else if (document.fullscreenElement === main) {
        await document.exitFullscreen().catch(() => {});
      } else {
        try {
          await main.requestFullscreen();
        } catch {
          main.classList.add('board-expanded');
        }
      }
      syncFullscreen();
    });
    return () => {
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('keydown', closeExpanded);
    };
  }

  return { levels, drill: drillView, classroom };
}
