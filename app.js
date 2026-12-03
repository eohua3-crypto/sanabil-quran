import { createCourseViews, practiceProgress, resolveDrill } from './course-view.js';
import { quranWords } from './quran-words.js';
import { hardWordCategories } from './hard-words.js';
import { mistakeGroups, mistakesSource } from './letter-mistakes.js';
import { basicsSections, basicsSource } from './tajweed-basics.js';
import { ahkamSections, ahkamSource } from './ahkam-details.js';
import { morePages, moreSource } from './tajweed-more.js';
import { ruleExamples } from './rule-examples.js';
import { ruleSubtypes } from './rule-subtypes.js';
import { letters, lessons, questions, references, surahs, vowels } from './content.js';
import { decodeTo16k, concatWithGap, distance as voiceDistance, verdict as voiceVerdict } from './voice-compare.js';
import { letterKeys, letterTraits, places, articulationFamilies, traitPairs, traits, rules, ruleSections, rulePaths, moreSurahs, extraQuestions } from './curriculum.js';
import { letterAudio, verseAudio, chapterAudio } from './audio-index.js';
import { bookName, bookAuthor, bookPublisher, bookSections, bookLessons } from './book.js';

surahs[0].number = 1;
surahs[1].number = 112;
const basmala = surahs[0].verses[0];
surahs.push(...moreSurahs.map(([number, title, id, verses]) => ({ number, title, id, reader: 'أحمد الدبّاغ', countBasmala: false, verses: [basmala, ...verses] })));

const icons = {
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  screen: '<rect x="2.5" y="3.5" width="19" height="13" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  sound: '<path d="M3 9v6h4l5 4V5L7 9H3zm13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  book: '<path d="M12 7v14M3 19V5a8 8 0 0 1 9 2 8 8 0 0 1 9-2v14a8 8 0 0 0-9 2 8 8 0 0 0-9-2Z"/>',
  home: '<path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/>',
  feather: '<path d="M20.3 3.7a5 5 0 0 0-7 0L5 12v7h7l8.3-8.3a5 5 0 0 0 0-7ZM3 21 16 8M9 15h7"/>',
  sparkles: '<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4L12 2ZM5 2v5M2.5 4.5h5M19 16v6m-3-3h6"/>',
  headphones: '<path d="M3 14v-2a9 9 0 0 1 18 0v2M3 14a2 2 0 0 1 2-2h2v8H5a2 2 0 0 1-2-2zm18 0a2 2 0 0 0-2-2h-2v8h2a2 2 0 0 0 2-2z"/>',
  puzzle: '<path d="M4 4h5a3 3 0 1 1 6 0h5v5a3 3 0 1 0 0 6v5h-5a3 3 0 1 0-6 0H4v-5a3 3 0 1 0 0-6z"/>',
  library: '<path d="M4 4h4v16H4zm6 0h4v16h-4zm6 1 3-1 4 15-4 1z"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  star: '<path d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
  play: '<path d="m8 5 12 7-12 7z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>',
};

const icon = (name) => name === 'letter'
  ? '<span aria-hidden="true">أ</span>'
  : `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const number = (value) => new Intl.NumberFormat('ar-IQ-u-nu-arab').format(value);
const $ = (selector, root = document) => root.querySelector(selector);
const main = $('#content');
const titles = Object.fromEntries(lessons.map(({ id, title }) => [id, title]));
Object.assign(titles, { home: 'الرئيسية', quiz: 'الاختبارات', sources: 'المراجع', guide: 'المنهج والدروس', lesson: 'درس من المختصر المفيد', levels: 'مسارات التعلّم', drill: 'التدريب الصوتي', classroom: 'وضع الصف', hard: 'كلمات صعبة النطق', mistakes: 'أخطاء النطق الشائعة', basics: 'علم التجويد وحكمه', ahkam: 'تفصيل الأحكام', quranintro: morePages.quranintro.title, basmalaways: morePages.basmalaways.title, hurufbook: morePages.hurufbook.title, sifatbook: morePages.sifatbook.title });
const progressKey = 'sanabil-quran-progress-v1';
const completed = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(progressKey) || '[]');
  if (Array.isArray(saved)) {
    lessons.forEach(({ id }) => { if (saved.includes(id)) completed.add(id); });
  }
} catch { /* Progress remains available during this visit. */ }

const sourceLink = (url, text) => `<a class="text-link" target="_blank" rel="noopener noreferrer" href="${url}">${text}</a>`;
const heading = (title, description) => `<div class="page-heading"><h1>${title}</h1>${description ? `<p>${description}</p>` : ''}</div>`;
const chips = (items, label, extras = '') => `<div class="tabs ${extras}" role="group" aria-label="${label}">${items.map((item, index) => `<button type="button" class="chip" data-choice="${index}" aria-pressed="false">${item}</button>`).join('')}</div>`;
const tile = (lesson) => `<span class="tile-icon ${lesson.color}">${icon(lesson.icon)}</span>`;
let dispose = () => {};

// --- Global Upgrade: Theme, Streak, Celebration & Bilingual UI ---
const themeKey = 'sanabil-theme';
const langKey = 'sanabil-lang';
const streakKey = 'sanabil-streak-v1';
let currentLang = 'ar';
try { currentLang = localStorage.getItem(langKey) === 'en' ? 'en' : 'ar'; } catch {}

const i18n = {
  ar: {
    skip: 'تخطَّ إلى المحتوى', brandTitle: 'بيان التلاوة', brandSub: 'أحكام التلاوة ومخارج الحروف وتصحيح النطق',
    navHome: 'الرئيسية', navGuide: 'المنهج والدروس', navLearnLabel: 'التعلّم',
    navLevels: 'مسارات التعلّم', navLetters: 'مخارج الحروف', navTraits: 'صفات الحروف',
    navVowels: 'الحركات والضبط', navTajweed: 'أحكام التلاوة', navPracticeLabel: 'التطبيق',
    navSurahs: 'تلاوة السور', navQuiz: 'الاختبارات', navHard: 'كلمات صعبة النطق', navClassroom: 'وضع الصف',
    navSources: 'المصادر', institute: 'معهد القرآن الكريم طوز خورماتو',
    myProgress: 'تقدّمي', mHome: 'الرئيسية', mGuide: 'الدروس', mSurahs: 'التلاوة',
    mQuiz: 'الاختبارات', mSources: 'المراجع', progressTitle: 'تقدّمي في الدروس',
    heroTitle: 'رحلتك مع <em>القرآن الكريم</em>',
    heroDesc: 'استمع إلى نطق الحروف مع الحركات. تعلّم صفاتها وأحكام التلاوة، ثم تدرّب على قراءة الآيات بصوتك.',
    heroStart: 'ابدأ التعلّم', heroContinue: 'تابع رحلتك', heroCurriculum: 'استعرض المنهج',
    nextLesson: 'الدرس التالي · ', listenCompare: 'استمع، قارن، طبّق',
    openLevels: 'افتح مسارات التعلّم', classroomBtn: 'وضع الصف',
    learningPath: 'مسار التعلّم', allLessons: 'جميع الدروس',
    quickQuiz: 'اختبار قصير', quickQuizDesc: 'اختر موضوعًا وراجع ما تعلّمت.', startQuiz: 'ابدأ الاختبار',
    offlineTitle: 'تعلّم دون إنترنت', offlineDesc: 'احفظ الدروس والصوت على هذا الجهاز.', saveOffline: 'احفظ الدروس على الجهاز',
    lStarter: 'المبتدئ', lStarterDesc: 'الحروف والحركات',
    lPractice: 'المتوسّط', lPracticeDesc: 'أحكام التلاوة والوقف',
    lAdvanced: 'المتقدّم', lAdvancedDesc: 'مواضع خاصة من رواية حفص',
    pBasics: 'أساسيات النطق', pTajweed: 'التجويد', pApply: 'التلاوة والتطبيق', pBook: 'دروس المختصر المفيد',
  },
  en: {
    skip: 'Skip to content', brandTitle: 'Bayan Al-Tilawa', brandSub: 'Tajweed rules, letter articulation and pronunciation',
    navHome: 'Home', navGuide: 'Curriculum & Lessons', navLearnLabel: 'Learn',
    navLevels: 'Learning Paths', navLetters: 'Articulation Points', navTraits: 'Letter Traits',
    navVowels: 'Vowels & Marks', navTajweed: 'Tajweed Rules', navPracticeLabel: 'Practice',
    navSurahs: 'Surah Recitation', navQuiz: 'Quizzes', navHard: 'Tricky Words', navClassroom: 'Classroom Mode',
    navSources: 'Sources', institute: 'Holy Quran Institute · Tuz Khurmatu',
    myProgress: 'Progress', mHome: 'Home', mGuide: 'Lessons', mSurahs: 'Recite',
    mQuiz: 'Quiz', mSources: 'Sources', progressTitle: 'My Learning Progress',
    heroTitle: 'Your Journey with <em>The Holy Quran</em>',
    heroDesc: 'Listen to Arabic letters with vowels, master articulation points and Tajweed rules, and practice reciting verses aloud.',
    heroStart: 'Start Learning', heroContinue: 'Continue Journey', heroCurriculum: 'Browse Curriculum',
    nextLesson: 'Next lesson · ', listenCompare: 'Listen, Compare, Practice',
    openLevels: 'Open Learning Paths', classroomBtn: 'Classroom Mode',
    learningPath: 'Learning Path', allLessons: 'All Lessons',
    quickQuiz: 'Quick Quiz', quickQuizDesc: 'Pick a topic and review what you learned.', startQuiz: 'Start Quiz',
    offlineTitle: 'Learn Offline', offlineDesc: 'Save lessons and audio to this device.', saveOffline: 'Save Lessons Offline',
    lStarter: 'Beginner', lStarterDesc: 'Letters & Vowels',
    lPractice: 'Intermediate', lPracticeDesc: 'Tajweed & Stopping Rules',
    lAdvanced: 'Advanced', lAdvancedDesc: 'Hafs Recitation Details',
    pBasics: 'Pronunciation Basics', pTajweed: 'Tajweed', pApply: 'Recitation & Practice', pBook: 'Al-Mukhtasar Lessons',
  }
};
const t = (key) => (i18n[currentLang] && i18n[currentLang][key]) || i18n.ar[key] || key;

function updateStreak() {
  const today = new Date().toISOString().slice(0, 10);
  let data = { count: 1, lastDay: today };
  try {
    const raw = JSON.parse(localStorage.getItem(streakKey) || 'null');
    if (raw && raw.lastDay) {
      if (raw.lastDay === today) data = raw;
      else {
        const diff = (new Date(today) - new Date(raw.lastDay)) / 86400000;
        data = { count: diff <= 1.5 ? (raw.count || 1) + 1 : 1, lastDay: today };
      }
    }
    localStorage.setItem(streakKey, JSON.stringify(data));
  } catch {}
  const el = $('#streak-count');
  if (el) el.textContent = currentLang === 'en' ? String(data.count) : number(data.count);
}

function celebrate() {
  const layer = $('#confetti-layer');
  if (layer && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const colors = ['#7c52d3', '#f6c453', '#2ab37a', '#ec4899', '#38bdf8'];
    for (let i = 0; i < 24; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dur', `${1.0 + Math.random() * 0.8}s`);
      piece.style.animationDelay = `${Math.random() * 0.22}s`;
      layer.appendChild(piece);
      setTimeout(() => piece.remove(), 2100);
    }
  }
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const now = ctx.currentTime;
    [[523.25, 0, 0.14], [659.25, 0.11, 0.22]].forEach(([freq, start, dur]) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, now + start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + start);
      osc.stop(now + start + dur);
    });
  } catch {}
}

function applyLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'ar';
  try { localStorage.setItem(langKey, currentLang); } catch {}
  document.documentElement.lang = currentLang;
  document.documentElement.dir = currentLang === 'en' ? 'ltr' : 'rtl';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (i18n[currentLang][key]) el.textContent = i18n[currentLang][key];
  });
  const langBtn = $('#lang-toggle');
  if (langBtn) langBtn.textContent = currentLang === 'en' ? 'عربي' : 'EN';
  updateProgress();
  updateStreak();
}

function applyTheme(theme) {
  const isDark = theme === 'dark';
  document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
  try { localStorage.setItem(themeKey, isDark ? 'dark' : 'light'); } catch {}
  const btn = $('#theme-toggle');
  if (btn) btn.innerHTML = icon(isDark ? 'sun' : 'moon');
}

function updateProgress() {
  $('#progress-number').textContent = `${number(completed.size)} من ${number(lessons.length)}`;
  const [done, total] = practiceProgress();
  $('#progress-detail').innerHTML = `<p>أكملت ${number(done)} من ${number(total)} تدريبات الاستماع والتطبيق.</p><p>أكملت ${number(completed.size)} من ${number(lessons.length)} دروس. يُحفَظ تقدّمك في هذا المتصفح.</p><ul>${
    lessons.map(({ id, title }) => `<li><span>${title}</span><strong class="${completed.has(id) ? 'good' : 'muted'}">${completed.has(id) ? 'مكتمل' : 'لم يكتمل'}</strong></li>`).join('')
  }</ul>`;
}

function completion(id) {
  return `<div class="bottom-actions"><button id="complete-lesson" type="button" class="btn ${completed.has(id) ? 'secondary' : 'primary'}" ${completed.has(id) ? 'disabled' : ''}>${icon('check')} ${completed.has(id) ? 'أكملتُ الدرس' : 'أكملتُ التدريب'}</button><a class="text-link" href="#sources">مصادر الدروس</a><span class="good" id="completion-message" role="status"></span></div>`;
}

function bindCompletion(id) {
  $('#complete-lesson')?.addEventListener('click', (event) => {
    completed.add(id);
    try { localStorage.setItem(progressKey, JSON.stringify([...completed])); } catch { /* The current visit still tracks progress. */ }
    event.currentTarget.disabled = true;
    event.currentTarget.classList.replace('primary', 'secondary');
    event.currentTarget.innerHTML = `${icon('check')} أكملتُ الدرس`;
    $('#completion-message').textContent = 'أحسنت! أُضيف الدرس إلى تقدّمك.';
    updateProgress();
  });
}

function home() {
  const next = lessons.find(({ id }) => !completed.has(id))?.id ?? 'quiz';
  const nextLesson = lessons.find(({ id }) => id === next);
  return `
    <section class="hero" aria-labelledby="welcome">
      <div class="hero-copy">
        <h1 id="welcome">${t('heroTitle')}</h1>
        <p>${t('heroDesc')}</p>
        <div class="actions">
          <a class="btn primary" href="#${next}">${icon('play')} ${completed.size ? t('heroContinue') : t('heroStart')}</a>
          <a class="btn secondary" href="#guide">${icon('library')} ${t('heroCurriculum')}</a>
        </div>
        ${nextLesson ? `<p class="hero-next">${t('nextLesson')}<strong>${nextLesson.title}</strong></p>` : ''}
      </div>
      <div class="hero-visual"><img src="hero.webp" width="1050" height="700" alt="رسم لمصحف مفتوح على رحل خشبي"></div>
    </section>
    <section aria-labelledby="course-title" class="course-entry">
      <div class="section-heading"><h2 id="course-title">${t('listenCompare')}</h2></div>
      <div class="path-grid">
        ${[['starter',t('lStarter'),t('lStarterDesc'),'feather','lilac'],['practice',t('lPractice'),t('lPracticeDesc'),'sound','mint'],['advanced',t('lAdvanced'),t('lAdvancedDesc'),'book','amber']].map(([id,title,description,graphic,color]) => `
          <a class="path-card course-entry-card ${color}-tint" href="#levels:${id}">${tile({ color, icon: graphic })}<h3>${title}</h3><p>${description}</p></a>`).join('')}
      </div>
      <div class="actions"><a class="btn primary" href="#levels">${t('openLevels')}</a><a class="btn secondary" href="#classroom">${icon('screen')} ${t('classroomBtn')}</a></div>
    </section>
    <section aria-labelledby="lessons-title">
      <div class="section-heading"><h2 id="lessons-title">${t('learningPath')}</h2><a class="text-link" href="#guide">${t('allLessons')}</a></div>
      <div class="path-grid">
        ${[
          [t('pBasics'), 'lilac', 'feather', ['letters','vowels','traits']],
          [t('pTajweed'), 'mint', 'sparkles', ['tajweed','guide']],
          [t('pApply'), 'amber', 'headphones', ['surahs','quiz']],
        ].map(([label, color, graphic, links]) => `
          <section class="path-card">
            ${tile({ color, icon: graphic })}<h3>${label}</h3>
            <div class="path-links">${links.map(id => `<a href="#${id}"><span>${id === 'guide' ? t('pBook') : titles[id]}</span>${completed.has(id) ? icon('check') : ''}</a>`).join('')}</div>
          </section>`).join('')}
      </div>
    </section>
    <section class="quiz-strip" aria-labelledby="more-strip-title">
      <div><h3 id="more-strip-title">المزيد من «التجويد المصوّر»</h3><p>القرآن وسرعات التلاوة، والتعوذ والبسملة، والحروف وأعضاء النطق، والتفخيم والقلقلة.</p></div>
      <nav class="chips" style="display:flex;flex-wrap:wrap;gap:.4rem">${Object.keys(morePages).map(k => `<a class="chip topic-link" href="#${k}">${morePages[k].title}</a>`).join('')}</nav>
    </section>
    <section class="quiz-strip" aria-labelledby="ahkam-strip-title">
      <div><h3 id="ahkam-strip-title">تفصيل الأحكام</h3><p>النون والميم والإدغام واللام وأزمنة الغنّة وعلامات الضبط.</p></div>
      <a class="btn primary" href="#ahkam">اقرأ الأحكام</a>
    </section>
    <section class="quiz-strip" aria-labelledby="basics-strip-title">
      ${tile({ icon: 'book', color: 'amber' })}
      <div><h3 id="basics-strip-title">علم التجويد وحكمه</h3><p>تعريف التجويد، واللحن الجلي والخفي، وحكم الالتزام بالتجويد.</p></div>
      <a class="btn primary" href="#basics">اقرأ الأساسيات</a>
    </section>
    <section class="quiz-strip" aria-labelledby="mistakes-strip-title">
      ${tile({ icon: 'sound', color: 'lilac' })}
      <div><h3 id="mistakes-strip-title">أخطاء النطق الشائعة</h3><p>لكل حرف أخطاؤه الشائعة، مع كلمات قرآنية للتدرّب وتجنّبها.</p></div>
      <a class="btn primary" href="#mistakes">اقرأ الأخطاء</a>
    </section>
    <section class="quiz-strip" aria-labelledby="hard-strip-title">
      ${tile({ icon: 'mic', color: 'pink' })}
      <div><h3 id="hard-strip-title">${currentLang === 'en' ? 'Tricky Quranic Words (8 Categories)' : 'كلمات صعبة النطق (٨ أبواب)'}</h3><p>${currentLang === 'en' ? 'Listen to single-word pronunciation and test your voice.' : 'اسمع نطق الكلمة المفردة فقط وتدرّب على لفظها بصوتك.'}</p></div>
      <a class="btn primary" href="#hard">${currentLang === 'en' ? 'Explore Words' : 'استعرض المواضع'}</a>
    </section>
    <section class="quiz-strip" aria-labelledby="quiz-strip-title">
      ${tile({ icon: 'puzzle', color: 'lilac' })}
      <div><h3 id="quiz-strip-title">${t('quickQuiz')}</h3><p>${t('quickQuizDesc')}</p></div>
      <a class="btn secondary" href="#quiz">${t('startQuiz')}</a>
    </section>
    <section class="quiz-strip" aria-labelledby="offline-title">
      ${tile({ icon: 'download', color: 'mint' })}
      <div><h3 id="offline-title">${t('offlineTitle')}</h3><p>${t('offlineDesc')}</p><p id="offline-status" role="status"></p></div>
      <button class="btn secondary" id="save-offline">${t('saveOffline')}</button>
    </section>`;
}

function bindChoices(callback, initial = 0) {
  const buttons = [...main.querySelectorAll('[data-choice]')];
  const select = (index) => {
    stopSample();
    buttons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.choice) === index)));
    callback(index);
  };
  buttons.forEach(button => button.addEventListener('click', () => select(Number(button.dataset.choice))));
  select(initial);
}

let samplePlayer;
let sampleButton;

function stopSample() {
  if (samplePlayer) samplePlayer.pause();
  if (sampleButton) {
    sampleButton.setAttribute('aria-pressed', 'false');
    delete sampleButton.dataset.playing;
  }
  samplePlayer = undefined;
  sampleButton = undefined;
}

const sample = (paths, label, primary = false, accessibleLabel = '') => {
  const files = (Array.isArray(paths) ? paths : [paths]).filter(Boolean);
  return files.length ? `<button type="button" class="btn ${primary ? 'primary' : 'secondary'} sample-button" data-sample="${files.join('|')}" aria-pressed="false" ${accessibleLabel ? `aria-label="${accessibleLabel}"` : ''}>${icon('sound')} ${label}</button>` : '';
};
const ayahSample = (ref, label = 'اسمع الشاهد من الآية') => sample(verseAudio[ref], label);
const audioOptions = () => `<div class="audio-tools">
  <label>سرعة الأمثلة <select id="sample-speed" class="chip"><option value="1">عادية</option><option value="0.8">بطيئة</option></select></label>
  <label class="repeat"><input type="checkbox" id="sample-repeat"> كرّر المثال</label>
  <span class="playback-status" id="sample-status" role="status"></span>
</div>`;
const practice = (destination, name = 'راجع في الاختبار') => `<a class="btn secondary" href="#quiz:${destination}">${name}</a>`;
const audioCredit = '<p class="muted audio-credit">الشواهد القرآنية بصوت القارئ كريم منصوري.</p>';

main.addEventListener('click', (event) => {
  const button = event.target.closest('[data-sample]');
  if (!button) return;
  const wasPlaying = sampleButton === button;
  stopSample();
  if (wasPlaying) return;
  $('#recitation')?.pause();
  $('#recording')?.pause();
  const files = button.dataset.sample.split('|');
  const status = button.closest('.word-example')?.querySelector('.word-playback-status') ?? $('#sample-status');
  document.querySelectorAll('.word-playback-status').forEach(message => { message.textContent = ''; });
  if (status) status.textContent = '';
  sampleButton = button;
  button.setAttribute('aria-pressed', 'true');
  const player = new Audio();
  samplePlayer = player;
  let current = 0;
  let clipEnd;
  const failed = () => {
    if (samplePlayer !== player) return;
    if (status) status.textContent = 'تعذّر تشغيل الصوت. تحقّق من اتصالك ثم جرّب مرة أخرى.';
    stopSample();
  };
  const play = () => {
    clipEnd = Number(/#t=[\d.]+,([\d.]+)$/.exec(files[current])?.[1]);
    player.src = files[current];
    player.playbackRate = Number($('#sample-speed')?.value || 1);
    player.play().catch(failed);
  };
  const advance = () => {
    if (samplePlayer !== player) return;
    clipEnd = undefined;
    current += 1;
    if (current === files.length && $('#sample-repeat')?.checked) current = 0;
    if (current < files.length) play();
    else stopSample();
  };
  const checkClipBoundary = () => {
    if (clipEnd && player.currentTime >= clipEnd - 0.015) advance();
  };
  player.addEventListener('ended', advance);
  player.addEventListener('pause', checkClipBoundary);
  player.addEventListener('timeupdate', checkClipBoundary);
  player.addEventListener('playing', () => { if (samplePlayer === player) button.dataset.playing = 'true'; });
  player.addEventListener('error', failed);
  play();
});

main.addEventListener('change', (event) => {
  if (event.target.id === 'sample-speed' && samplePlayer) samplePlayer.playbackRate = Number(event.target.value);
});

const wordPositions = [['first', 'أول الكلمة'], ['middle', 'وسط الكلمة'], ['last', 'آخر الكلمة']];
const wordMarks = [
  ['fatha', 'فتحة', '◌َ'], ['damma', 'ضمة', '◌ُ'], ['kasra', 'كسرة', '◌ِ'],
  ['sukun', 'سكون', '◌ْ'], ['shadda', 'شدّة', '◌ّ'], ['fathatan', 'تنوين فتح', '◌ً'],
  ['dammatan', 'تنوين ضم', '◌ٌ'], ['kasratan', 'تنوين كسر', '◌ٍ'],
  ['madd', 'مدّ', ''], ['leen', 'لين', ''],
];
const wordAudioBase = 'https://audio.qurancdn.com/wbw/';
const wordCredit = '<p class="word-credit">صوت الكلمات من <a class="text-link" href="https://quran.foundation/" target="_blank" rel="noopener noreferrer">مؤسسة القرآن (Quran Foundation)</a> · يحتاج تشغيلها إلى اتصال بالإنترنت.</p>';
const letterGlyph = glyph => glyph.replace('ـ','');

function formattedWord([before, target, after]) {
  return `<span class="quran-practice-word" aria-label="${before + target + after}">${before}<mark>${target}</mark>${after}</span>`;
}

function wordAudio([, , , , surah, verse, index]) {
  const path = [surah, verse, index].map(value => String(value).padStart(3, '0')).join('_');
  return `${wordAudioBase}${path}.mp3`;
}

function renderWordPractice(root, glyph, defaultMark, defaultPosition) {
  stopSample();
  const data = quranWords[letterGlyph(glyph)];
  if (!data) {
    root.innerHTML = '';
    return;
  }

  const suggestedPosition = wordPositions.find(([id]) => data[id]?.[defaultMark])?.[0];
  let position = (data[defaultPosition] ? defaultPosition : suggestedPosition) ?? Object.keys(data)[0];
  let mark = data[position][defaultMark] ? defaultMark : Object.keys(data[position])[0];

  const renderExamples = () => {
    const options = data[position];
    for (const button of root.querySelectorAll('[data-word-pos]')) {
      button.setAttribute('aria-pressed', String(button.dataset.wordPos === position));
    }
    for (const button of root.querySelectorAll('[data-word-mark]')) {
      const key = button.dataset.wordMark;
      button.hidden = !options[key];
      button.setAttribute('aria-pressed', String(key === mark));
    }
    $('.word-result', root).innerHTML = options[mark].map(item => {
      const [before, target, after, surah, , verse] = item;
      return `<article class="word-example">
        ${formattedWord(item)}
        <p class="word-reference">سورة ${surah} · آية ${number(verse)}</p>
        ${sample(wordAudio(item), '<span class="listen-label">اسمع الكلمة</span><span class="pause-label">أوقف الصوت</span>', true, `اسمع الكلمة ${before + target + after}`)}
        <p class="word-playback-status" role="status"></p>
      </article>`;
    }).join('');
    $('.word-stop-note', root).hidden = position !== 'last';
  };
  root.innerHTML = `<div class="word-practice-heading"><span class="tile-icon lilac">${icon('sound')}</span><div><h2>تدريب على الحرف في كلمة قرآنية</h2><p>اختر موضع الحرف وتشكيله، ثم استمع وردّد.</p></div></div>
    <fieldset class="word-filter"><legend>موضع الحرف</legend><div class="word-position-options">
      ${wordPositions.filter(([id]) => data[id]).map(([id, label]) => `<button type="button" class="chip" data-word-pos="${id}" aria-pressed="false">${label}</button>`).join('')}
    </div></fieldset>
    <fieldset class="word-filter"><legend>التشكيل</legend><div class="word-mark-options">
      ${wordMarks.map(([id, label, sign]) => `<button type="button" class="chip" data-word-mark="${id}" aria-pressed="false"><span aria-hidden="true">${sign}</span> ${label}</button>`).join('')}
    </div></fieldset>
    <div class="word-result" aria-live="polite"></div>
    <p class="word-stop-note muted" hidden>تشكيل الحرف هنا كما في المصحف. قد يتغيّر صوت آخر الكلمة عند الوقف.</p>
    ${wordCredit}`;
  root.onclick = event => {
    const positionButton = event.target.closest('[data-word-pos]');
    const markButton = event.target.closest('[data-word-mark]');
    if (!positionButton && !markButton) return;
    stopSample();
    if (positionButton) {
      position = positionButton.dataset.wordPos;
      if (!data[position][mark]) mark = Object.keys(data[position])[0];
    } else {
      mark = markButton.dataset.wordMark;
    }
    renderExamples();
  };
  renderExamples();
}

const traitModels = {
  'الهمس': ['س', 'sukun', 'middle'],
  'الجهر': ['ب', 'shadda', 'middle'],
  'الشدّة': ['ب', 'sukun', 'middle'],
  'التوسّط': ['ل', 'sukun', 'middle'],
  'الرخاوة': ['ش', 'sukun', 'middle'],
  'الاستعلاء': ['ص', 'kasra', 'first'],
  'الاستفال': ['س','kasra','first'],
  'الإطباق': ['ض', 'fatha'],
  'الانفتاح': ['ف', 'fatha'],
  'الإذلاق': ['ب', 'kasra','first'],
  'الإصمات': ['ق', 'damma','first'],
  'الصفير': ['س', 'sukun', 'middle'],
  'القلقلة': ['ق','sukun','middle'],
  'اللين': ['و','leen','middle'],
  'الانحراف': ['ل','sukun','middle'],
  'التكرير': ['ر','fatha','first'],
  'التفشّي': ['ش','sukun','middle'],
  'الاستطالة': ['ض','shadda','middle'],
  'الغنّة': ['ن','shadda','middle'],
};

const maddName = { ا: 'الألف المدّية', و: 'الواو المدّية', ي: 'الياء المدّية' };

function letterLinks(glyphs, mark = '') {
  return glyphs.split(' ').map(glyph => {
    const index = letters.findIndex(([letter]) => letterGlyph(letter) === letterGlyph(glyph));
    const [, name] = letters[index];
    const location = letterKeys[index] + (mark ? '-' + mark : '');
    return `<a class="chip topic-link" href="#letters:${location}" aria-label="تدرّب على ${mark === 'madd' ? maddName[glyph] : name}">${glyph}</a>`;
  }).join('');
}

function groupedPlaces() {
  return `<div class="explore-list">${places.map(([group, description, rows]) => `
    <details><summary><span>${group}</span><span class="group-count">${number(rows.length)}</span></summary>
    <p>${description}</p>
    ${rows.map(([place, glyphs]) => {
      const mark = group === 'الجوف' ? 'madd' : '';
      const note = group === 'اللسان' && glyphs.includes('ي') ? 'الياء غير المدّية' :
        group === 'الشفتان' && glyphs.includes('و') ? 'الواو غير المدّية' : '';
      return `<div class="topic-row"><div><h3>${place}</h3>${note ? `<p>${note}</p>` : ''}</div>
        <div class="word-position-options">${letterLinks(glyphs, mark)}</div></div>`;
    }).join('')}
    </details>`).join('')}</div>`;
}

function chapterJumps(items, label) {
  return `<nav class="lesson-jumps" aria-label="${label}">${items.map(([id, title, graphic]) =>
    `<button type="button" class="chip" data-jump="${id}">${icon(graphic)} ${title}</button>`).join('')}</nav>`;
}

function bindChapterJumps() {
  main.querySelectorAll('[data-jump]').forEach(button => button.addEventListener('click', () => {
    const panel = document.getElementById(button.dataset.jump);
    panel.focus({ preventScroll: true });
    panel.scrollIntoView({ block: 'start' });
  }));
}

function indexedChoices(indices, rows, label, extraClass = '') {
  return `<div class="tabs ${extraClass}" role="group" aria-label="${label}">${indices.map(index =>
    `<button type="button" class="chip" data-choice="${index}" aria-pressed="false">${rows[index][0]}</button>`).join('')}</div>`;
}

function letterLesson(selection) {
  main.innerHTML = heading(titles.letters, 'اختر حرفًا ثم استمع إلى نطقه في كلمات من القرآن بحسب موضعه وتشكيله.') + `
    ${chapterJumps([
      ['letter-training', 'استمع إلى الحروف', 'sound'], ['places-map', 'خريطة المخارج', 'grid'],
    ], 'أجزاء درس المخارج')}
    <section class="panel curriculum-anchor" id="letter-training" tabindex="-1">
      <h2>تدريب الحروف</h2>
      ${chips(letters.map(([glyph]) => glyph), 'الحروف', 'letters')}
      ${audioOptions()}
      <div class="lesson-display" id="letter-detail" aria-live="polite"></div><div class="word-practice" id="letter-word-practice"></div>
      <div class="bottom-actions">${practice('letters')} <a class="text-link" href="#traits">استكشف الصفات</a></div>
      ${completion('letters')}
    </section>
    <section class="panel curriculum-anchor" id="places-map" tabindex="-1">
      <h2>المخارج الخمسة ومواضعها السبعة عشر</h2>
      <p>المخرج هو موضع خروج الحرف. جرّب نطق حرف ساكن بعد همزة متحرّكة، مثل «أَبْ»، ولاحظ أين ينتهي صوته.</p>
      ${groupedPlaces()}
    </section>
    ${taisirCitation('٦–١٠')}`;
  const requestedMadd = selection?.endsWith('-madd');
  const requestedKey = requestedMadd ? selection.slice(0, -5) : selection;
  const selectedIndex = letterKeys.includes(requestedKey) ? letterKeys.indexOf(requestedKey) : 1;
  let initialMark = requestedMadd ? 'madd' : '';
  bindChapterJumps();
  bindChoices(index => {
    const [glyph, name, place, guide] = letters[index];
    const precedingVowel = { ا: 'فتحة', و: 'ضمّة', ي: 'كسرة' };
    const isMadd = initialMark === 'madd' && Object.hasOwn(maddName, glyph);
    const activeTraits = letterTraits(isMadd ? 'ا' : glyph);
    $('#letter-detail').innerHTML = `
      <div class="lesson-layout">
        <div><h3>${isMadd ? maddName[glyph] : name}</h3><p><strong>المخرج</strong> · ${isMadd ? 'الجوف' : place}</p>
          <p>${isMadd ? `استمع إلى امتداد الصوت بعد ${precedingVowel[glyph]} الحرف السابق.` : guide}</p>
          <div class="trait-badges">${activeTraits.map(trait => `<a href="#traits:${traits.findIndex(([name]) => name === trait)}">${trait}</a>`).join('')}</div>
        </div>
        <div class="lesson-glyph example" aria-hidden="true">${glyph}</div>
      </div>`;
    renderWordPractice($('#letter-word-practice'), glyph, isMadd ? 'madd' : glyph === 'ب' ? 'kasra' : undefined);
    initialMark = '';
  }, selectedIndex);
  main.querySelectorAll('[data-choice]').forEach((button, index) => { button.setAttribute('aria-label', letters[index][1]); });
}

function traitsLesson(selection) {
  const index = Number(selection);
  const otherTraits = traits.map((_, i) => i).slice(traitPairs.flat().length);
  main.innerHTML = heading(titles.traits, 'اختر الصفة، ثم اختر أحد حروفها واستمع إليه في كلمة قرآنية.') + `
    <section class="panel">
      <div class="curriculum-picker">
        <section>
          <h2>صفات لها مقابل</h2>
          <div class="trait-pairs">${traitPairs.map(pair => indexedChoices(pair, traits,
            pair.map(i => traits[i][0]).join(' و'), 'trait-pair')).join('')}</div>
        </section>
        <section>
          <h2>صفات بلا مقابل</h2>
          ${indexedChoices(otherTraits, traits, 'صفات بلا مقابل', 'trait-choices')}
        </section>
      </div>
      ${audioOptions()}
      <div id="trait-detail" class="lesson-display" aria-live="polite"></div>
      <div id="trait-word-practice" class="word-practice"></div>
      <div class="bottom-actions">${practice('traits')} <a class="text-link" href="#lesson:contrast">قارن بين صوتين من المختصر</a></div>${completion('traits')}
    </section>
    ${taisirCitation('١١–١٦')}`;
  bindChoices(i => {
    const [name, group, description] = traits[i];
    const [suggested, mark, position] = traitModels[name];
    const pair = traitPairs.find(indices => indices.includes(i));
    const contexts = pair?.filter(index => index !== i).map(index => traits[index][0]);
    const members = name === 'اللين' ? ['و','ي'] : letters.filter(([glyph]) => letterTraits(glyph).includes(name)).map(([glyph]) => letterGlyph(glyph));
    $('#trait-detail').innerHTML = `<h2>${name}</h2><p>${description}</p>
      ${contexts ? `<p class="muted">قارن في المجموعة مع ${contexts.join(' و')}.</p>` : ''}
      ${group && name !== 'اللين' ? `<p class="muted">${group}</p>` : ''}
      <div class="trait-letter-options" role="group" aria-label="حروف ${name}">${members.map(glyph => `<button class="chip" type="button" data-trait-letter="${glyph}" aria-pressed="false">${glyph}</button>`).join('')}</div>`;
    const buttons = [...$('#trait-detail').querySelectorAll('[data-trait-letter]')];
    const selectLetter = button => {
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      renderWordPractice($('#trait-word-practice'), button.dataset.traitLetter, mark, position);
    };
    buttons.forEach(button => button.addEventListener('click', () => selectLetter(button)));
    selectLetter(buttons.find(button => button.dataset.traitLetter === suggested) ?? buttons[0]);
  }, Number.isInteger(index) && index >= 0 && index < traits.length ? index : 0);
}

const marks = [
  ...vowels.map((row, index) => index === 1 ? ['الضمة','قُ','علامة تشبه الواو الصغيرة فوق الحرف. ضُمّ شفتيك عند نطق القاف المضمومة.','قُ'] : row),
  ['التنوين بالفتح','أً','صوت نون ساكنة يُسمع في الوصل.','أً'],
  ['التنوين بالضم','أٌ','صوت نون ساكنة بعد الضم في الوصل.','أٌ'],
  ['التنوين بالكسر','أٍ','صوت نون ساكنة بعد الكسر في الوصل.','أٍ'],
];
const markModels = [
  ['ب','fatha','first'], ['ق','damma','first'], ['ب','kasra','first'],
  ['ع','sukun','middle'], ['ب','shadda','middle'], ['ر','fathatan','last'],
  ['د','dammatan','last'], ['م','kasratan','last'],
];

function vowelLesson() {
  main.innerHTML = heading(titles.vowels, 'اختر علامة، ثم استمع إلى نطقها داخل كلمة من القرآن.') + `
    <section class="panel">
      ${chips(marks.map(([name]) => name), 'علامات الضبط')}
      ${audioOptions()}
      <div class="lesson-display" id="vowel-detail" aria-live="polite"></div>
      <div class="word-practice" id="vowel-word-practice"></div>
      <div class="bottom-actions">${practice('vowels')}</div>${completion('vowels')}
    </section>`;
  bindChoices(index => {
    const [name, example, description] = marks[index];
    const [glyph, mark, position] = markModels[index];
    $('#vowel-detail').innerHTML = `<h2>${name}</h2><div class="example">${example}</div><p>${description}</p>`;
    renderWordPractice($('#vowel-word-practice'), glyph, mark, position);
  });
}

function tajweedLesson(selection) {
  main.innerHTML = heading(titles.tajweed, 'اختر بابًا، واقرأ القاعدة ثم استمع إلى الشاهد وجرّب القراءة.') + `
    <section class="panel">
      <div class="curriculum-picker">${rulePaths.map(([label, indices]) => `
        <section><h2>${label}</h2>${indexedChoices(indices, rules, label)}</section>`).join('')}</div>
      ${audioOptions()}
      <div id="tajweed-detail" class="explore-list"></div>
      ${audioCredit}
      <div class="bottom-actions">${practice('tajweed')} <a class="text-link" href="#levels:practice">جميع تدريبات الأحكام</a>
        <a class="text-link" href="#guide:ruling">دروس التجويد في المختصر المفيد</a></div>${completion('tajweed')}
    </section>`;
  bindChoices(index => {
    const [name, items] = rules[index];
    const { pages, drill, related, itemDrills } = ruleSections[index];
    $('#tajweed-detail').innerHTML = `<h2>${name}</h2>${items.map(([title, example, guide, ref, instruction, extra], i) => {
      const drillId = itemDrills?.[i];
      const audio = title === 'السكت'
        ? sourceLink('https://www.youtube.com/watch?v=Hr6dnb_Dl5s', 'شاهد تطبيق السكت في درس العتبة العباسية')
        : ayahSample(ref);
      const exItems = exs => `<ol class="rule-ex-list">${exs.map(([r, phrase, note, surahName]) => `<li>
            <span class="example rule-ex-text">${phrase}</span>
            <span class="rule-ex-ref">سورة ${surahName} · الآية ${r.split(':')[1]}</span>
            <span class="rule-ex-note">${note}</span>
            ${sample(verseAudio[r] || `https://everyayah.com/data/Karim_Mansoori_40kbps/${r.split(':').map(n => n.padStart(3, '0')).join('')}.mp3`, 'اسمع الآية')}
          </li>`).join('')}</ol>`;
      const rare = exs => exs.length > 0 && exs.length < 5 ? '<p class="muted">هذا القسم قليل الورود في رواية حفص، فلا يتّسع لأكثر من هذه الأمثلة.</p>' : '';
      const subs = ruleSubtypes[`${index}-${i}`];
      const exs0 = ruleExamples[`${index}-${i}`] || [];
      const exList = subs ? subs.map(({ t, g, ex }) => `<div class="rule-ex">
          <h3>${t}${ex.length ? ` (${ex.length})` : ''}</h3><p>${g}</p>
          ${ex.length ? rare(ex) + exItems(ex) : '<p class="muted">ابحث عن هذه العلامة في المصحف المطبوع.</p>'}
        </div>`).join('')
        : exs0.length ? `<div class="rule-ex"><h3>أمثلة من القرآن (${exs0.length})</h3>${rare(exs0)}${exItems(exs0)}</div>` : '';
      return `<details ${i === 0 ? 'open' : ''}>
        <summary>${title}</summary>
        <p class="example rule-example">${example}</p><p>${guide}</p>
        <p class="muted">${instruction}</p>${exList}
        <div class="actions">${audio}${extra ? ayahSample(extra, 'اسمع الشاهد الثاني') : ''}
          ${drillId ? `<a class="btn secondary" href="#drill:${drillId}">${icon('sound')} استمع وطبّق</a>` : ''}
        </div>
      </details>`;
    }).join('')}
    ${drill ? `<div class="actions rule-next"><a class="btn secondary" href="#drill:${drill}">${icon('sound')} جرّب التدريب الصوتي</a></div>` : ''}
    ${related ? `<div class="actions rule-next">${related.map(i => `<a class="text-link" href="#tajweed:${i}">${rules[i][0]}</a>`).join('')}</div>` : ''}
    ${taisirCitation(pages)}`;
  }, selection !== undefined && /^\d+$/.test(selection) && Number(selection) < rules.length ? Number(selection) : 0);
}

function surahLesson() {
  main.innerHTML = heading(titles.surahs, 'استمع إلى القارئ وتابع الآيات، ثم اقرأ كلّ آية بصوتك.') + `
    <section class="panel">
      ${chips(surahs.map(({ title }) => 'سورة ' + title), 'السور')}
      ${audioOptions()}
      <div id="surah-detail"></div>
      ${completion('surahs')}
    </section>

    <section class="panel" id="full-quran">
      <h2>القرآن كاملًا</h2>
      <p>اختر القارئ والسورة واستمع إلى التلاوة كاملة. تحتاج هذه التلاوة إلى اتصال بالإنترنت.</p>
      <p><label for="fq-reciter">القارئ</label> <select class="chip" id="fq-reciter"><option value="https://server7.mp3quran.net/basit/">عبد الباسط عبد الصمد</option><option value="https://server10.mp3quran.net/minsh/">محمد صديق المنشاوي</option></select>
      <label for="fq-surah">السورة</label> <select class="chip" id="fq-surah">${FULL_QURAN_SURAHS.map((n, i) => `<option value="${i + 1}">${number(i + 1)}. ${n}</option>`).join('')}</select></p>
      <audio id="fq-audio" aria-label="تلاوة السورة كاملة" controls preload="none"></audio>
      <p><label for="fq-speed">سرعة التلاوة</label> <select class="chip" id="fq-speed"><option value="1">عادية</option><option value="0.85">أبطأ قليلًا</option></select></p>
      <p id="fq-error" role="status" hidden>تعذّر تشغيل التلاوة. تحقّق من اتصال الإنترنت.</p>
    </section>
    <section class="panel">
      <h2>سجّل تلاوتك</h2>
      <p>استمع إلى تسجيلك وقارن قراءتك بتلاوة القارئ. يبقى التسجيل على جهازك حتى تغادر الدرس.</p>
      <div id="record-controls" class="actions">
        <button id="start-record" type="button" class="btn secondary">${icon('mic')} ابدأ التسجيل</button>
        <button id="stop-record" type="button" class="btn secondary" disabled>أوقف التسجيل</button>
      </div>
      <p id="record-status" class="record-status" role="status"></p>
      <audio id="recording" aria-label="تسجيل تلاوتك" controls hidden></audio>
    </section>`;
  bindChoices(index => {
    $('#recitation')?.pause();
    const surah = surahs[index];
    const detail = $('#surah-detail');
    const chapterPath = surah.id && chapterAudio[surah.id] && `audio/${surah.id}.mp3`;
    const verseList = surah.verses.map((verse, i) => {
      const verseNumber = surah.countBasmala ? i + 1 : i;
      const ref = verseNumber ? `${surah.number}:${verseNumber}` : '1:1';
      return `<div class="ayah">
        ${verseNumber ? `<span class="ayah-index">${number(verseNumber)}</span>` : ''}
        <span class="example">${verse}</span>
        ${ayahSample(ref, verseNumber ? `اسمع الآية ${number(verseNumber)}` : 'اسمع البسملة')}
      </div>`;
    }).join('');
    detail.innerHTML = `
      <div class="lesson-display">${verseList}</div>
      <div class="audio-row">
        ${audioCredit}
        ${chapterPath ? `
          <p><strong>التلاوة الكاملة بصوت ${surah.reader}</strong></p>
          <audio id="recitation" aria-label="تلاوة سورة ${surah.title}" src="${chapterPath}" controls preload="none"></audio>
          <p><label for="audio-speed">سرعة التلاوة</label> <select class="chip" id="audio-speed"><option value="1">عادية</option><option value="0.85">أبطأ قليلًا</option></select><label class="repeat"><input type="checkbox" id="audio-repeat"> كرّر التلاوة</label></p>
          <p id="recitation-error" role="status" hidden>تعذّر تشغيل التلاوة هنا. يمكنك سماعها من رابط التسجيل.</p>
          <p>${sourceLink('https://shiamedia.com/play-' + surah.id, 'التسجيل في موقع صوت الشيعة')}</p>
        ` : `<div>${sample(surah.verses.map((_, i) => verseAudio[i ? `${surah.number}:${i}` : '1:1']), 'اسمع الآيات بالتتابع', true)}</div>`}
      </div>`;
    const player = $('#recitation');
    if (player) {
      player.addEventListener('error', () => { $('#recitation-error', detail).hidden = false; });
      $('#audio-speed').addEventListener('change', (event) => { player.playbackRate = Number(event.currentTarget.value); });
      $('#audio-repeat').addEventListener('change', (event) => { player.loop = event.currentTarget.checked; });
      player.addEventListener('play', () => { stopSample(); $('#recording').pause(); });
    }
  });
  const fqAudio = $('#fq-audio');
  const fqLoad = () => {
    fqAudio.pause();
    const n = String($('#fq-surah').value).padStart(3, '0');
    fqAudio.src = `${$('#fq-reciter').value}${n}.mp3`;
    fqAudio.playbackRate = Number($('#fq-speed').value);
    $('#fq-error').hidden = true;
  };
  $('#fq-reciter').addEventListener('change', fqLoad);
  $('#fq-surah').addEventListener('change', fqLoad);
  $('#fq-speed').addEventListener('change', (event) => { fqAudio.playbackRate = Number(event.currentTarget.value); });
  fqAudio.addEventListener('error', () => { $('#fq-error').hidden = false; });
  fqAudio.addEventListener('play', () => { stopSample(); $('#recitation')?.pause(); });
  fqLoad();
  const disposeRecorder = bindRecorder();
  dispose = () => { fqAudio.pause(); disposeRecorder(); };
}

const FULL_QURAN_SURAHS = ['الفاتحة','البقرة','آل عمران','النساء','المائدة','الأنعام','الأعراف','الأنفال','التوبة','يونس','هود','يوسف','الرعد','إبراهيم','الحجر','النحل','الإسراء','الكهف','مريم','طه','الأنبياء','الحج','المؤمنون','النور','الفرقان','الشعراء','النمل','القصص','العنكبوت','الروم','لقمان','السجدة','الأحزاب','سبأ','فاطر','يس','الصافات','ص','الزمر','غافر','فصلت','الشورى','الزخرف','الدخان','الجاثية','الأحقاف','محمد','الفتح','الحجرات','ق','الذاريات','الطور','النجم','القمر','الرحمن','الواقعة','الحديد','المجادلة','الحشر','الممتحنة','الصف','الجمعة','المنافقون','التغابن','الطلاق','التحريم','الملك','القلم','الحاقة','المعارج','نوح','الجن','المزمل','المدثر','القيامة','الإنسان','المرسلات','النبأ','النازعات','عبس','التكوير','الانفطار','المطففين','الانشقاق','البروج','الطارق','الأعلى','الغاشية','الفجر','البلد','الشمس','الليل','الضحى','الشرح','التين','العلق','القدر','البينة','الزلزلة','العاديات','القارعة','التكاثر','العصر','الهمزة','الفيل','قريش','الماعون','الكوثر','الكافرون','النصر','المسد','الإخلاص','الفلق','الناس'];

async function ensureMicPermission() {
  try {
    const cap = window.Capacitor;
    if (cap?.isNativePlatform?.()) {
      const P = cap.Plugins?.SpeechRecognition || cap.registerPlugin?.('SpeechRecognition');
      if (P?.requestPermissions) await P.requestPermissions();
    }
  } catch {}
}

function bindRecorder() {
  const start = $('#start-record');
  const stop = $('#stop-record');
  const status = $('#record-status');
  const recording = $('#recording');
  let recorder;
  let stream;
  let url;
  let timer;
  let active = true;
  const resetStream = () => {
    clearTimeout(timer);
    stream?.getTracks().forEach(track => track.stop());
    stream = undefined;
  };
  const del = document.createElement('button');
  del.type = 'button';
  del.className = 'btn secondary';
  del.id = 'delete-record';
  del.hidden = true;
  del.textContent = 'احذف التسجيل';
  recording.insertAdjacentElement('afterend', del);
  const clearAudio = () => {
    recording.pause();
    recording.removeAttribute('src');
    recording.load();
    recording.hidden = true;
    del.hidden = true;
    if (url) URL.revokeObjectURL(url);
    url = undefined;
  };

  recording.addEventListener('play', () => { stopSample(); $('#recitation')?.pause(); });
  if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
    start.disabled = true;
    status.textContent = 'التسجيل غير متاح في هذا المتصفح.';
  }
  start.addEventListener('click', async () => {
    start.disabled = true;
    status.textContent = 'اسمح للمتصفح باستعمال الميكروفون للبدء.';
    try {
      await ensureMicPermission();
      const input = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!active) {
        input.getTracks().forEach(track => track.stop());
        return;
      }
      stream = input;
      stopSample();
      $('#recitation')?.pause();
      clearAudio();
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.addEventListener('dataavailable', ({ data }) => { if (data.size) chunks.push(data); });
      recorder.addEventListener('stop', () => {
        resetStream();
        if (!active) return;
        start.disabled = false;
        stop.disabled = true;
        if (!chunks.length) {
          status.textContent = 'لم يُحفَظ صوت. جرّب مرة أخرى.';
          return;
        }
        url = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType }));
        recording.src = url;
        recording.hidden = false;
        del.hidden = false;
        status.textContent = 'تسجيلك جاهز للاستماع. إن لم يعجبك فاحذفه وسجّل من جديد.';
      });
      recorder.start();
      timer = setTimeout(() => { if (recorder.state !== 'inactive') recorder.stop(); }, 60000);
      stop.disabled = false;
      status.textContent = 'جارٍ التسجيل. اقرأ الآن، ثم أوقف التسجيل عند الانتهاء.';
    } catch (err) {
      resetStream();
      if (!active) return;
      start.disabled = false;
      status.textContent = `تعذّر تشغيل الميكروفون. تحقّق من إذن الوصول واتصال الميكروفون. (${err?.name || 'خطأ'})`;
    }
  });
  stop.addEventListener('click', () => {
    stop.disabled = true;
    if (recorder?.state === 'recording') recorder.stop();
  });
  del.addEventListener('click', () => {
    clearAudio();
    status.textContent = 'حُذف التسجيل. يمكنك التسجيل من جديد.';
  });
  return () => {
    active = false;
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    resetStream();
    clearAudio();
  };
}

function quiz(selection) {
  const listening = [
    ['ما الحرف الذي سمعته بالفتحة؟', ['الباء','التاء','الثاء'], 0, 'هذا صوت الباء المفتوحة «بَ».', letterAudio['baa-fatha']],
    ['ما الحرف الذي سمعته بالكسرة؟', ['السين','الشين','الصاد'], 1, 'هذا صوت الشين المكسورة «شِ».', letterAudio['sheen-kasra']],
    ['أيّ حرف سمعتَ اسمه؟', ['الكاف','الغين','القاف'], 2, 'القاف يخرج من أقصى اللسان عند الحنك الرخو.', letterAudio.qaaf],
    ['ما الحركة التي سمعتها مع الهمزة؟', ['الفتحة','الكسرة','الضمّة'], 2, 'هذه همزة مضمومة «أُ».', letterAudio['hamza-damma']],
    ['أيّ صوت مدّ سمعته مع الباء؟', ['ياء المدّ','ألف المدّ','واو المدّ'], 1, 'سمعت «بَا» وفيها ألف بعد الفتحة.', letterAudio['baa-madd-alif']],
    ['أيّ حرف سُمعت فيه القلقلة في آخر الآية؟', ['الدال','الحاء','الهاء'], 0, 'الدال في «أَحَدٌ» تسكن عند الوقف وتُقلقل.', verseAudio['112:1']],
  ];
  const topics = [
    ['all','مراجعة عامة',[...questions, ...Object.values(extraQuestions).flat()]],
    ['listen','اختبار الاستماع',listening],
    ['letters','المخارج',[questions[0], questions[2], ...extraQuestions.letters]],
    ['vowels','الحركات والضبط',[questions[1], questions[4], ['أيّ حرف عليه ضمّة؟',['بِ','بُ','بَ'],1,'علامة الضمّة فوق الحرف تشبه واوًا صغيرة.'], ['أيّ حرف عليه سكون؟',['بّ','بَ','بْ'],2,'تعرّف السكون من العلامة فوق الحرف.']]],
    ['traits','الصفات',extraQuestions.traits],
    ['tajweed','أحكام التلاوة',[questions[3], questions[5], ...extraQuestions.tajweed]],
  ];
  const active = topics.find(([id]) => id === selection) ?? topics[0];
  const bank = active[2];
  let index = 0;
  let score = 0;
  main.innerHTML = heading(titles.quiz, 'اختر إجابة لكلّ سؤال واقرأ الشرح بعد الإجابة.') + `<nav class="tabs" aria-label="موضوع الاختبار">
    ${topics.map(([id, title]) => `<a class="chip topic-link" href="#quiz:${id}" ${id === active[0] ? 'aria-current="page"' : ''}>${title}</a>`).join('')}
  </nav><section class="panel" id="question"></section>`;
  const target = $('#question');
  const show = (focus = false) => {
    stopSample();
    if (index >= bank.length) {
      target.innerHTML = `<h2 tabindex="-1">أكملت الاختبار!</h2><p class="example">${number(score)} من ${number(bank.length)}</p><p>يمكنك العودة إلى الدروس أو المحاولة مرة أخرى.</p><div class="bottom-actions"><button id="restart-quiz" class="btn primary">أعد الاختبار</button><a class="btn secondary" href="#home">عُد إلى الرئيسية</a></div>`;
      $('#restart-quiz').addEventListener('click', () => { index = 0; score = 0; show(true); });
    } else {
      const [prompt, options, answer, explanation, sound] = bank[index];
      target.innerHTML = `<p class="muted">السؤال ${number(index + 1)} من ${number(bank.length)}</p><h2 tabindex="-1">${prompt}</h2>${sound ? `<div class="actions">${sample(sound, 'استمع قبل الإجابة', true)}</div>${audioOptions()}` : ''}<div class="quiz-options">${options.map((option, i) => `<button class="btn secondary" data-answer="${i}">${option}</button>`).join('')}</div><p id="feedback" class="feedback" role="status"></p><button id="next-question" class="btn primary" disabled>${index === bank.length - 1 ? 'عرض النتيجة' : 'السؤال التالي'}</button>`;
      const buttons = [...target.querySelectorAll('[data-answer]')];
      const next = $('#next-question');
      buttons.forEach((button, i) => button.addEventListener('click', () => {
        const correct = i === answer;
        if (correct) { score += 1; celebrate(); }
        buttons.forEach(option => { option.disabled = true; });
        buttons[answer].classList.add('correct');
        if (!correct) button.classList.add('incorrect');
        const feedback = $('#feedback');
        feedback.classList.add(correct ? 'good' : 'retry');
        feedback.textContent = (correct ? 'أحسنت! ' : 'الإجابة الصحيحة هي «' + options[answer] + '». ') + explanation;
        next.disabled = false;
        next.focus();
      }));
      next.addEventListener('click', () => { index += 1; show(true); });
    }
    if (focus) $('h2', target).focus();
  };
  show();
}

function sources() {
  main.innerHTML = heading(titles.sources, 'مراجع محتوى الدروس وروابط تسجيلات التلاوة.') + `
    <section class="panel">
      <h2>مراجع الدروس</h2>
      ${taisirCitation()}
      <p class="muted">مرجع دروس مخارج الحروف، وصفات الحروف، وأحكام التلاوة.</p>
      ${bookCitation()}
      <p><a class="text-link" href="#guide">استعرض الدروس المستخرجة من الكتاب</a></p>
      <ul class="source-list">
        <li>${sourceLink(references.tajweed, 'دروس في تجويد القرآن — مكتبة المعارف الإسلامية')}<div class="muted">مخارج الحروف والضبط القرآني وأحكام التلاوة.</div></li>
        <li>${sourceLink('https://books.almaaref.org/view.php?id=521', 'صفات الحروف — مكتبة المعارف الإسلامية')}</li>
        <li>${sourceLink(references.prayer, 'منهاج الصالحين — مكتب السيد علي الحسيني السيستاني')}<div class="muted">فصل القراءة في الصلاة، ولا سيّما المسألتان ٦٠٣ و٦٠٦.</div></li>
        <li>${sourceLink(references.institute, 'المجمع العلمي للقرآن الكريم — العتبة العباسية المقدسة')}<div class="muted">مرجع للاطلاع على موضوعات دورات التلاوة والنطق في المجمع العلمي.</div></li>
      </ul>
    </section>
    <section class="panel">
      <h2>مصادر الصوت</h2>
      <p>${sourceLink('https://everyayah.com/recitations_ayat.html', 'التلاوة المرتّلة للشيخ محمود خليل الحصري — EveryAyah')} · ${sourceLink('https://github.com/cpfair/quran-align', 'توقيت المقاطع من quran-align — Collin Fair')} (CC BY 4.0).</p>
      <p>${sourceLink('https://quran.foundation/', 'صوت الكلمات القرآنية — Quran Foundation')} و${sourceLink('https://github.com/risan/quran-json', 'نص أمثلة الكلمات — quran-json')} (${sourceLink('https://creativecommons.org/licenses/by-sa/4.0/', 'CC BY-SA 4.0')}).</p>
      <ul class="source-list">
        <li>${sourceLink('https://www.i-love-quran.com/ar/sounds', 'أصوات الحروف والحركات — أحب القرآن')}<div class="muted">نماذج نطق الحروف والحركات.</div></li>
        <li>${sourceLink('https://everyayah.com/', 'شواهد الآيات بصوت كريم منصوري — EveryAyah')}</li>
        <li>${sourceLink('https://www.youtube.com/watch?v=jvDMfzcjJBY', 'درس مخارج الحروف بصوت الشيخ رافع العامري — معهد القرآن الكريم في العتبة العباسية المقدسة')}</li>
      </ul>
    </section>
    <section class="panel">
      <h2>التلاوات من مكتبة صوت الشيعة</h2>
      <ul class="source-list">${surahs.filter(surah => surah.id).map(surah => `<li>${sourceLink('https://shiamedia.com/play-' + surah.id, 'سورة ' + surah.title + ' — ' + surah.reader)}</li>`).join('')}</ul>
    </section>`;
}

const taisirCitation = () => `<div class="book-reference">
  <span class="reference-icon">${icon('book')}</span>
  <div><strong>التجويد المصوّر</strong><p>د. أيمن رشدي سويد</p></div>
</div>`;

const bookCitation = (pages = '') => `<div class="book-reference">
  <span class="reference-icon">${icon('book')}</span>
  <div><strong>${bookName}</strong><p>${bookAuthor} · ${bookPublisher} · الطبعة الثالثة، ٢٠٢١</p>${pages ? `<p class="book-pages">الصفحات ${pages}</p>` : ''}</div>
</div>`;

const normalizeSearch = value => value.normalize('NFKC')
  .replace(/[\u064b-\u065f\u0670ـ]/g, '').replace(/[أإآٱ]/g, 'ا')
  .replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/\s+/g, ' ').trim().toLowerCase();

function guide(selected) {
  const active = bookSections.find(section => section.id === selected);
  main.innerHTML = heading(titles.guide, 'اختر درسًا بحسب مستواك، واستمع إلى الشاهد قبل أن تجرّب القراءة.') + `
    <section class="panel fundamentals" aria-labelledby="fundamentals-title">
      <div class="course-heading"><h2 id="fundamentals-title">التدريب التفاعلي</h2><a href="#levels" class="btn secondary">مسارات التعلّم</a><a href="#classroom" class="btn secondary">${icon('screen')} وضع الصف</a></div>
      <div class="study-shortcuts">${lessons.map(lesson => `<a href="#${lesson.id}">${tile(lesson)}<strong>${lesson.title}</strong></a>`).join('')}</div>
    </section>
    <section class="panel guide-panel" aria-labelledby="book-index-title">
      <h2 id="book-index-title">دروس المختصر المفيد</h2>
      ${bookCitation()}
      <label class="book-search" for="book-search">${icon('search')}<input id="book-search" type="search" placeholder="ابحث مثلًا عن المدّ أو البسملة" aria-label="ابحث في دروس المختصر المفيد"></label>
      <div class="tabs section-filters" role="group" aria-label="أبواب المختصر المفيد">
        <button type="button" class="chip" data-book-filter="all" aria-pressed="${String(!active)}">جميع الدروس</button>
        ${bookSections.map(section => `<button type="button" class="chip" data-book-filter="${section.id}" aria-pressed="${String(section === active)}">${section.title}</button>`).join('')}
      </div>
      <p id="book-results-count" class="muted" role="status"></p>
      <div id="book-results" class="book-results"></div>
    </section>`;
  const search = $('#book-search');
  const selectors = [...main.querySelectorAll('[data-book-filter]')];
  let filter = active?.id ?? 'all';
  const present = () => {
    const terms = normalizeSearch(search.value).split(' ').filter(Boolean);
    const sections = bookSections.filter(section => filter === 'all' || section.id === filter);
    let count = 0;
    $('#book-results').innerHTML = sections.map(section => {
      const matches = bookLessons.filter(lesson => {
        if (lesson.section !== section.id) return false;
        const haystack = normalizeSearch([section.title, lesson.title, ...lesson.points].join(' '));
        return terms.every(term => haystack.includes(term));
      });
      if (!matches.length) return '';
      count += matches.length;
      return `<section class="book-group"><div class="book-group-title">${tile(section)}<div><h3>${section.title}</h3><p class="muted">ص ${section.pages}</p></div></div>
        <div class="book-lesson-list">${matches.map(lesson => `<a href="#lesson:${lesson.id}" class="book-lesson-link"><strong>${lesson.title}</strong><span class="lesson-page">ص ${lesson.pages}</span></a>`).join('')}</div></section>`;
    }).join('');
    $('#book-results-count').textContent = count ? `${number(count)} درسًا` : 'لم نجد درسًا مطابقًا. جرّب كلمة أقصر أو اختر جميع الدروس.';
  };
  selectors.forEach(button => button.addEventListener('click', () => {
    filter = button.dataset.bookFilter;
    selectors.forEach(item => item.setAttribute('aria-pressed', String(button === item)));
    present();
  }));
  search.addEventListener('input', present);
  present();
}

function bookLesson(id) {
  const current = bookLessons.find(lesson => lesson.id === id);
  if (!current) {
    guide();
    return;
  }
  const section = bookSections.find(item => item.id === current.section);
  const [question, options, answer, feedback] = current.quiz;
  const index = bookLessons.indexOf(current);
  const previous = bookLessons[index - 1];
  const next = bookLessons[index + 1];
  const related = current.related ? `<a class="btn secondary" href="#${current.related[0]}">${current.related[1]}</a>` : '';
  main.innerHTML = `
    <div class="lesson-breadcrumb"><a class="text-link" href="#guide">المنهج</a><span aria-hidden="true">/</span><a class="text-link" href="#guide:${section.id}">${section.title}</a></div>
    ${heading(current.title, '')}
    <nav class="lesson-jumps" aria-label="أجزاء الدرس">
      <button type="button" class="chip" data-jump="lesson-explain">${icon('book')} الشرح</button>
      <button type="button" class="chip" data-jump="lesson-listen">${icon('sound')} استمع</button>
      <button type="button" class="chip" data-jump="lesson-review">${icon('puzzle')} جرّب</button>
    </nav>
    <section class="panel book-detail" id="lesson-explain" tabindex="-1">
      <h2>الشرح</h2>
      <ul class="book-points">${current.points.map(point => `<li>${point}</li>`).join('')}</ul>
      ${current.illustration ? `<figure class="book-diagram"><img src="${current.illustration}" width="640" height="250" alt="رسوم توضح أوضاع الشفتين عند الباء والواو والميم ومسار الغنة عند النون والميم"><figcaption>مقتطف من رسوم المخارج في المختصر المفيد، ص ٢٧.</figcaption></figure>` : ''}
    </section>
    <section class="panel book-detail" id="lesson-listen" tabindex="-1">
      <h2>استمع وردّد</h2>
      ${audioOptions()}
      <div class="recorded-examples">${current.models.map(([ref, label]) => ayahSample(ref, label)).join('')}</div>
      ${audioCredit}
      ${current.external ? `<p>${sourceLink(...current.external)}</p>` : ''}
    </section>
    <section class="panel book-detail" id="lesson-review" tabindex="-1">
      <h2>جرّب ما تعلّمت</h2>
      <p>${question}</p>
      <div class="quiz-options book-options">${options.map((option, i) => `<button class="btn secondary" type="button" data-book-answer="${i}">${option}</button>`).join('')}</div>
      <p id="book-feedback" class="feedback" role="status"></p>
      ${related ? `<div class="bottom-actions">${related}</div>` : ''}
    </section>
    ${bookCitation(current.pages)}
    <nav class="lesson-pager" aria-label="التنقل بين دروس المختصر">
      ${previous ? `<a class="btn secondary" href="#lesson:${previous.id}">السابق · ${previous.title}</a>` : '<a class="btn secondary" href="#guide">جميع الدروس</a>'}
      ${next ? `<a class="btn primary" href="#lesson:${next.id}">التالي · ${next.title}</a>` : '<a class="btn primary" href="#guide">جميع الدروس</a>'}
    </nav>`;
  bindChapterJumps();
  const buttons = [...main.querySelectorAll('[data-book-answer]')];
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    buttons.forEach(item => { item.disabled = true; });
    buttons[answer].classList.add('correct');
    const result = $('#book-feedback');
    result.textContent = (i === answer ? 'أحسنت! ' : 'الإجابة الصحيحة: ' + options[answer] + '. ') + feedback;
    result.classList.add(i === answer ? 'good' : 'retry');
    if (i === answer) celebrate();
    if (i !== answer) button.classList.add('incorrect');
  }));
}


function normalizeArabic(text) {
  return String(text || '')
    .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[\s.,،؛؟!«»"()\[\]]+/g, ' ')
    .trim();
}

const verseWordsCache = new Map();
const reciterAyahCache = new Map();
const reciters = [
  { id: 'Minshawy_Murattal_128kbps', name: 'الشيخ محمد صديق المنشاوي', enName: 'Muhammad Al-Minshawi' },
  { id: 'Abdul_Basit_Murattal_192kbps', name: 'الشيخ عبد الباسط عبد الصمد', enName: 'Abdul Basit' },
  { id: 'Husary_128kbps', name: 'الشيخ محمود الحصري', enName: 'Mahmoud Al-Husary' },
];
let selectedReciter = reciters[0].id;
try { selectedReciter = localStorage.getItem('sanabil-reciter') || selectedReciter; } catch {}
if (!reciters.some(r => r.id === selectedReciter)) selectedReciter = reciters[0].id;

async function getVerseWords(surah, ayah) {
  const key = `${surah}:${ayah}`;
  if (verseWordsCache.has(key)) return verseWordsCache.get(key);
  const res = await fetch(`https://api.quran.com/api/v4/verses/by_key/${key}?words=true&word_fields=text_uthmani`);
  const data = await res.json();
  const words = (data?.verse?.words || [])
    .filter(w => w.char_type_name === 'word' && normUthmani(w.text_uthmani).length > 0)
    .map((w, idx) => ({ ...w, realIndex: idx + 1 }));
  verseWordsCache.set(key, words);
  return words;
}

async function getReciterAyah(reciterId, surah, ayah) {
  const pad3 = n => String(n).padStart(3, '0');
  return { url: `https://everyayah.com/data/${reciterId}/${pad3(surah)}${pad3(ayah)}.mp3` };
}

function normUthmani(text) {
  return String(text || '')
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ء/g, '')
    .replace(/[\s.,،؛؟!«»"()\[\]]+/g, ' ')
    .trim();
}

function wordSimilarity(a, b) {
  if (!a || !b) return 0;
  if (a === b) return 100;
  const sk = x => x.replace(/[اوي]/g, '');
  if (sk(a) && sk(a) === sk(b)) return 85;
  if (a.length >= 4 && b.length >= 4 && (a.includes(b) || b.includes(a))) return 65;
  return 0;
}

// Letter-only keys: drop Quranic signs, unify alif / ya / ta-marbuta / hamza-carrier forms, drop hamza.
const quranSignsPattern = /[ؐ-ًؚ-ٟـۖ-ۭ]/g;
const weakLettersPattern = /[اوي]/g;
function letterKey(text) {
  return String(text || '')
    .replace(/ٰ/g, 'ا')
    .replace(quranSignsPattern, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ء/g, '')
    .replace(/[^ء-ي]/g, '');
}
function targetWords(text) {
  return String(text || '').split(/\s+/).map(letterKey).filter(Boolean);
}


// Strict pronunciation matcher. Speech recognition returns letters, not vowel marks, so the check is made on the
// consonant skeleton of the word: a wrong, missing, extra or swapped letter is a mistake; only spelling variants of
// the same word (alif, hamza, ya, dagger alif) are tolerated. No "contains" or "looks similar" shortcuts.
function pronunciationMatches(heardText, targetTexts, { strict = false } = {}) {
  const tokens = targetWords(heardText);
  if (!tokens.length) return false;
  const targets = targetTexts.map(t => ({ words: targetWords(t).length || 1, key: targetWords(t).join('') })).filter(t => t.key);
  const same = (a, b) => {
    if (a === b) return true;
    if (strict) return false;
    const la = a.replace(weakLettersPattern, ''), lb = b.replace(weakLettersPattern, '');
    return la.length >= 2 && la === lb;
  };
  return targets.some(tg => {
    if (tokens.length > tg.words + 2) return false;
    for (let n = 1; n <= Math.min(tg.words + 1, tokens.length); n++) {
      for (let i = 0; i + n <= tokens.length; i++) {
        if (same(tokens.slice(i, i + n).join(''), tg.key)) return true;
      }
    }
    return false;
  });
}

// Returns the verse words an item points to, or [] when the word cannot be identified with certainty.
// It never falls back to a word by position alone: playing a neighbouring word is worse than playing nothing.
// The item's own word index only breaks ties when the same word appears more than once in the verse.
function findMatchingWordPositions(words, item) {
  // Only letter-bearing tokens are counted, so stop signs written as separate tokens do not shift the index.
  const units = words
    .map(word => ({ word, key: letterKey(word.text_uthmani) }))
    .filter(unit => unit.key);
  const hint = Math.max(0, (Number(item.w) || 1) - 1);
  const sequences = [item.word, ...(item.match || [])]
    .map(targetWords)
    .filter(seq => seq.length);
  const exactKeys = units.map(unit => unit.key);
  const looseKeys = exactKeys.map(key => key.replace(weakLettersPattern, ''));

  const windowsOf = (keys, seq) => {
    const hits = [];
    for (let i = 0; i + seq.length <= keys.length; i++) {
      if (seq.every((token, k) => keys[i + k] === token)) hits.push(i);
    }
    return hits;
  };
  const bestOf = (matcher) => {
    let best = null;
    for (const seq of sequences) {
      for (const start of matcher(seq)) {
        const candidate = { start, len: seq.length, dist: Math.abs(start - hint) };
        if (!best || candidate.len > best.len || (candidate.len === best.len && candidate.dist < best.dist)) best = candidate;
      }
    }
    return best;
  };

  // 1) Exact letter match: longest phrase first, then the occurrence closest to the item's word index.
  let best = bestOf(seq => windowsOf(exactKeys, seq));
  // 2) Spelling variant (e.g. Uthmani long alif or waw): accept only when the phrase occurs exactly once.
  if (!best) {
    best = bestOf(seq => {
      const loose = seq.map(token => token.replace(weakLettersPattern, ''));
      if (loose.some(token => !token)) return [];
      const hits = windowsOf(looseKeys, loose);
      return hits.length === 1 ? hits : [];
    });
  }
  return best ? units.slice(best.start, best.start + best.len).map(unit => unit.word) : [];
}

// Only one hard-word recitation plays at a time; starting another one stops the previous.
let stopActiveHardWord = () => {};

function showNoWordFound(statusEl) {
  if (!statusEl) return;
  statusEl.className = 'hard-status retry';
  statusEl.textContent = currentLang === 'en' ? 'Could not find this word in its verse, so no audio was played.' : 'تعذّر العثور على هذه الكلمة في موضعها من الآية، فلم يُشغَّل أي صوت.';
}

function setBtnPlaying(btn, on) {
  if (!btn) return;
  if (on) {
    btn.dataset.playing = 'true';
    if (btn.dataset.label === undefined) btn.dataset.label = btn.innerHTML;
    btn.textContent = currentLang === 'en' ? '⏹ Stop' : '⏹ إيقاف';
  } else {
    delete btn.dataset.playing;
    if (btn.dataset.label !== undefined) { btn.innerHTML = btn.dataset.label; delete btn.dataset.label; }
  }
}

const isTwoWordItem = (item) => Boolean(item.w2 || item.a2 || normUthmani(item.word).includes(' '));


// Voice comparison against the reciter is switched off: it rejected correct readings from real voices.
const USE_VOICE_COMPARE = false;
// Reference clips for the voice comparison: the recited word(s), decoded once and kept in memory.
const referenceCache = new Map();
async function fetchAudioBytes(url) {
  try { const r = await fetch(url); if (r.ok) return await r.arrayBuffer(); } catch {}
  const r2 = await fetch('/api/ref?u=' + encodeURIComponent(url));
  if (!r2.ok) throw new Error('reference unavailable');
  return r2.arrayBuffer();
}
async function hardWordReference(item) {
  const cacheKey = [item.s, item.a, item.w, item.word].join('|');
  if (referenceCache.has(cacheKey)) return referenceCache.get(cacheKey);
  try {
    const pad3 = n => String(n).padStart(3, '0');
    const urls = [];
    const parts = normUthmani(item.word).split(' ').filter(Boolean);
    if (isTwoWordItem(item) && parts.length >= 2) {
      const s2 = item.s2 || item.s, a2 = item.a2 || item.a;
      const l1 = await getVerseWords(item.s, item.a);
      const l2 = (s2 === item.s && a2 === item.a) ? l1 : await getVerseWords(s2, a2);
      for (let i = 0; i < parts.length; i++) {
        const second = i > 0;
        const m = findMatchingWordPositions(second ? l2 : l1, { word: parts[i], w: second ? (item.w2 || (item.w + i)) : item.w });
        if (!m.length) return null;
        urls.push(`${wordAudioBase}${pad3(second ? s2 : item.s)}_${pad3(second ? a2 : item.a)}_${pad3(m[0].realIndex)}.mp3`);
      }
    } else {
      const matched = findMatchingWordPositions(await getVerseWords(item.s, item.a), item);
      if (!matched.length) return null;
      matched.forEach(w => urls.push(`${wordAudioBase}${pad3(item.s)}_${pad3(item.a)}_${pad3(w.realIndex)}.mp3`));
    }
    const clips = [];
    for (const u of urls) clips.push(await decodeTo16k(await fetchAudioBytes(u)));
    const ref = concatWithGap(clips);
    referenceCache.set(cacheKey, ref);
    return ref;
  } catch { return null; }
}

async function playHardWord(item, btn, statusEl) {
  stopSample();
  stopActiveHardWord();
  setBtnPlaying(btn, true);
  if (statusEl) { statusEl.className = 'hard-status'; statusEl.textContent = currentLang === 'en' ? 'Loading word audio...' : 'جارٍ تحميل نطق الكلمة...'; }

  let stopped = false;
  const audio = new Audio();
  const cleanup = () => {
    stopped = true;
    setBtnPlaying(btn, false);
    audio.pause();
    audio.removeAttribute('src');
    if (stopActiveHardWord === cleanup) stopActiveHardWord = () => {};
  };
  stopActiveHardWord = cleanup;
  const prevDispose = dispose;
  dispose = () => { cleanup(); prevDispose(); };

  try {
    const pad3 = n => String(n).padStart(3, '0');
    let urls = [];
    const parts = normUthmani(item.word).split(' ').filter(Boolean);
    if (isTwoWordItem(item) && parts.length >= 2) {
      const s2 = item.s2 || item.s;
      const a2 = item.a2 || item.a;
      const l1 = await getVerseWords(item.s, item.a);
      const l2 = (s2 === item.s && a2 === item.a) ? l1 : await getVerseWords(s2, a2);
      if (stopped) return;
      for (let i = 0; i < parts.length; i++) {
        const second = i > 0;
        const hint = second ? (item.w2 || (item.w + i)) : item.w;
        const m = findMatchingWordPositions(second ? l2 : l1, { word: parts[i], w: hint });
        if (!m.length) { cleanup(); showNoWordFound(statusEl); return; }
        urls.push(`${wordAudioBase}${pad3(second ? s2 : item.s)}_${pad3(second ? a2 : item.a)}_${pad3(m[0].realIndex)}.mp3`);
      }
    } else {
      const words = await getVerseWords(item.s, item.a);
      if (stopped) return;
      const matchedWords = findMatchingWordPositions(words, item);
      if (!matchedWords.length) { cleanup(); showNoWordFound(statusEl); return; }
      urls = matchedWords.map(w => `${wordAudioBase}${pad3(item.s)}_${pad3(item.a)}_${pad3(w.realIndex)}.mp3`);
    }

    let idx = 0;
    const playNext = () => {
      if (stopped || idx >= urls.length) { cleanup(); return; }
      audio.src = urls[idx++];
      audio.play().then(() => { if (statusEl) statusEl.textContent = ''; }).catch(cleanup);
    };
    audio.addEventListener('ended', playNext);
    playNext();
  } catch {
    cleanup();
    if (statusEl) {
      statusEl.className = 'hard-status retry';
      statusEl.textContent = currentLang === 'en' ? 'Internet connection needed for word audio.' : 'يلزم اتصال بالإنترنت لسماع نطق الكلمة.';
    }
  }
}

async function playFullAyah(item, btn, statusEl) {
  stopSample();
  stopActiveHardWord();
  setBtnPlaying(btn, true);
  if (statusEl) { statusEl.className = 'hard-status'; statusEl.textContent = currentLang === 'en' ? 'Loading ayah...' : 'جارٍ تحميل تلاوة الآية...'; }
  let stopped = false;
  const audio = new Audio();
  const cleanup = () => {
    stopped = true;
    setBtnPlaying(btn, false);
    audio.pause();
    audio.removeAttribute('src');
    if (stopActiveHardWord === cleanup) stopActiveHardWord = () => {};
  };
  stopActiveHardWord = cleanup;
  const prevDispose = dispose;
  dispose = () => { cleanup(); prevDispose(); };
  try {
    const recFile = await getReciterAyah(selectedReciter, item.s, item.a);
    if (stopped || !recFile?.url) throw new Error('No ayah audio');
    audio.src = recFile.url.startsWith('http') ? recFile.url : `https://verses.quran.com/${recFile.url}`;
    audio.addEventListener('ended', cleanup);
    await audio.play();
    if (statusEl) statusEl.textContent = '';
  } catch {
    cleanup();
    if (statusEl) {
      statusEl.className = 'hard-status retry';
      statusEl.textContent = currentLang === 'en' ? 'Could not load recitation.' : 'تعذّر تشغيل تلاوة الآية.';
    }
  }
}

// Speech listeners: native Android plugin (inside the APK) or the browser's Web Speech API.
// Tap once to start listening, tap again to stop and get the transcripts.
function webSpeechListener(SR) {
  let rec = null, results = [], alts = [], interim = '', err = '', ended = true, stopping = false, waiters = [];
  const collect = () => [...results, ...(interim ? [interim] : [])];
  return {
    start(onAutoEnd) {
      results = []; alts = []; interim = ''; err = ''; ended = false; stopping = false;
      rec = new SR();
      rec.lang = 'ar-SA';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 3;
      rec.onresult = (e) => {
        interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) { results.push(r[0]?.transcript || ''); alts.push(...[...r].slice(1).map(a => a.transcript)); }
          else interim = r[0]?.transcript || '';
        }
      };
      rec.onerror = (ev) => { err = ev.error || 'error'; };
      rec.onend = () => {
        ended = true;
        const w = waiters; waiters = []; w.forEach(f => f());
        if (!stopping && onAutoEnd) onAutoEnd();
      };
      rec.start();
    },
    stop() {
      return new Promise((resolve) => {
        const done = () => resolve({ transcripts: collect().filter(Boolean), alts, error: err });
        if (ended) { done(); return; }
        stopping = true;
        waiters.push(done);
        try { rec.stop(); } catch { done(); }
      });
    },
    abort() { stopping = true; try { rec?.abort(); } catch {} },
  };
}

function nativeSpeechListener(P) {
  let matches = [], handle = null, err = '';
  return {
    async start(onAutoEnd) {
      matches = []; err = '';
      const perm = await P.requestPermissions();
      if (perm && perm.speechRecognition && perm.speechRecognition !== 'granted') throw new Error('not-allowed');
      handle = await P.addListener('partialResults', (d) => { if (d?.matches?.length) matches = d.matches; });
      P.start({ language: 'ar-SA', maxResults: 3, partialResults: true, popup: false })
        .then((r) => { if (r?.matches?.length) matches = r.matches; })
        .catch((e) => { err = String(e); });
    },
    async stop() {
      try { await P.stop(); } catch {}
      try { await handle?.remove(); } catch {}
      return { transcripts: matches.slice(0, 1), alts: matches.slice(1), error: err };
    },
    abort() { try { P.stop(); } catch {} try { handle?.remove(); } catch {} },
  };
}

function createSpeechListener() {
  const cap = window.Capacitor;
  let native = null;
  try {
    if (cap?.isNativePlatform?.()) native = cap.Plugins?.SpeechRecognition || cap.registerPlugin?.('SpeechRecognition') || null;
  } catch {}
  if (native) return nativeSpeechListener(native);
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  return SR ? webSpeechListener(SR) : null;
}

function basicsLesson() {
  main.innerHTML = heading('علم التجويد وحكمه', 'تعريف التجويد، وما يدخل فيه، وأنواع اللحن، وحكم الالتزام به.') +
    basicsSections.map(sec => `
    <section class="panel">
      <h2>${sec.title}</h2>
      ${sec.intro ? `<p>${sec.intro}</p>` : ''}
      ${sec.points ? `<dl class="basics-list">${sec.points.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
      ${sec.list ? `<ul class="basics-bullets">${sec.list.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
    </section>`).join('') +
    `<p class="muted">المصدر: ${basicsSource}.</p>`;
}

function ahkamLesson() {
  main.innerHTML = heading('تفصيل الأحكام', 'النون الساكنة والتنوين والميم الساكنة وأقسام الإدغام واللام وأزمنة الغنّة، مع الأمثلة وعلامات ضبطها في المصحف.') +
    ahkamSections.map(sec => `
    <section class="panel">
      <h2>${sec.title}</h2>
      ${sec.intro ? `<p>${sec.intro}</p>` : ''}
      ${sec.quote ? `<p class="mistake-ex">${sec.quote}</p>` : ''}
      ${sec.points ? `<dl class="basics-list">${sec.points.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
      ${sec.list ? `<ul class="basics-bullets">${sec.list.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
      ${sec.after ? `<p>${sec.after}</p>` : ''}
    </section>`).join('') +
    `<p class="muted">المصدر: ${ahkamSource}.</p>`;
}

function morePageLesson(key) {
  const page = morePages[key];
  main.innerHTML = heading(page.title, page.desc) +
    page.sections.map(sec => `
    <section class="panel">
      <h2>${sec.title}</h2>
      ${sec.intro ? `<p>${sec.intro}</p>` : ''}
      ${sec.points ? `<dl class="basics-list">${sec.points.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>` : ''}
      ${sec.list ? `<ul class="basics-bullets">${sec.list.map(item => `<li>${item}</li>`).join('')}</ul>` : ''}
      ${sec.after ? `<p>${sec.after}</p>` : ''}
    </section>`).join('') +
    `<p class="muted">المصدر: ${moreSource}.</p>`;
}

function mistakesLesson() {
  main.innerHTML = heading('أخطاء النطق الشائعة', 'لكل حرف أخطاؤه التي يقع فيها المتعلمون، مع كلمات قرآنية للتدرّب. اقرأ الخطأ، ثم انطق الكلمة وتجنّبه.') +
    mistakeGroups.map(group => `
    <section class="panel">
      <h2>${group.title}</h2>
      ${group.letters.map(letter => `
        <details class="mistake-letter">
          <summary>${letter.name} <span class="muted">(${number(letter.items.length)})</span></summary>
          <ol>${letter.items.map(([text, example]) => `<li>${text}${example ? `<span class="mistake-ex">${example}</span>` : ''}</li>`).join('')}</ol>
        </details>`).join('')}
    </section>`).join('') +
    `<p class="muted">المصدر: ${mistakesSource}.</p>`;
}

function hardWords(selection) {
  const prevDisposeSpeech = dispose;
  dispose = () => { try { window.__activeStop?.(); } catch {} window.__activeStop = null; prevDisposeSpeech(); };
  const activeCat = hardWordCategories.find(c => c.id === selection) || hardWordCategories[0];
  let query = '';
  const allItems = hardWordCategories.flatMap(c => c.subsections.flatMap(sub => sub.items.map(it => ({ ...it, catTitle: c.title, subTitle: sub.title }))));

  main.innerHTML = heading(
    currentLang === 'en' ? 'Tricky Quranic Words (8 Categories)' : 'مواضع وكلمات صعبة النطق (٨ أبواب)',
    currentLang === 'en'
      ? 'Organized into 7 categories with subsections. Listen to the single word only, then pronounce it to check your accuracy.'
      : 'مقسّمة إلى ٨ أبواب رئيسية وأقسام فرعية. استمع لنطق الكلمة المفردة فقط، ثم انطقها للتحقق من صحّة لفظك.'
  ) + `
    <div class="hard-search-row">
      <div class="book-search">
        ${icon('search')}
        <input id="hard-search" type="search" placeholder="${currentLang === 'en' ? 'Search a word or surah...' : 'ابحث عن كلمة أو سورة (اختياري)...'}">
      </div>
      <label class="reciter-picker">
        <span>${currentLang === 'en' ? 'Reciter:' : 'القارئ:'}</span>
        <select id="reciter-select" class="chip">
          ${reciters.map(r => `<option value="${r.id}" ${r.id === selectedReciter ? 'selected' : ''}>${currentLang === 'en' ? r.enName : r.name}</option>`).join('')}
        </select>
      </label>
    </div>
    <nav class="tabs" aria-label="أبواب الكلمات الصعبة">
      ${hardWordCategories.map(cat => `<a class="chip topic-link" href="#hard:${cat.id}" ${cat.id === activeCat.id ? 'aria-current="page"' : ''}>${currentLang === 'en' ? cat.enTitle : cat.title}</a>`).join('')}
    </nav>
    <div id="hard-results"></div>
  `;

  const resultsEl = $('#hard-results');
  const searchInput = $('#hard-search');

  const renderList = () => {
    const q = normalizeArabic(query);
    if (q) {
      const matched = allItems.filter(it => normalizeArabic(it.word).includes(q) || normalizeArabic(it.surah).includes(q) || normalizeArabic(it.rule).includes(q));
      resultsEl.innerHTML = matched.length
        ? `<div class="hard-sub-heading"><h3>نتائج البحث</h3><span class="group-count">${number(matched.length)}</span></div><div class="hard-grid">${matched.map((it, idx) => renderCard(it, `s-${idx}`)).join('')}</div>`
        : `<section class="panel"><p class="muted">لا توجد كلمة مطابقة لبحثك.</p></section>`;
      bindCardEvents(matched, 's');
      return;
    }

    let html = `<section class="panel"><div class="course-panel-head">${tile({ color: activeCat.color, icon: activeCat.icon })}<div><h2>${currentLang === 'en' ? activeCat.enTitle : activeCat.title}</h2><p>${activeCat.description}</p></div></div></section>`;
    activeCat.subsections.forEach((sub, sIdx) => {
      html += `<div class="hard-sub-heading"><h3>${sub.title}</h3><span class="group-count">${number(sub.items.length)}</span></div>`;
      html += `<div class="hard-grid">${sub.items.map((it, iIdx) => renderCard(it, `${sIdx}-${iIdx}`)).join('')}</div>`;
    });
    resultsEl.innerHTML = html;
    activeCat.subsections.forEach((sub, sIdx) => bindCardEvents(sub.items, String(sIdx)));
  };

  const renderCard = (item, key) => `
    <article class="hard-card" data-key="${key}">
      <div class="hard-card-top">
        <span class="hard-ref">${item.surah} · ${number(item.a)}</span>
      </div>
      <div class="hard-word" lang="ar" dir="rtl">${item.word}</div>
      <p class="hard-rule">${item.rule}</p>
      <div class="hard-actions">
        <button type="button" class="btn secondary" data-hard-play="${key}">${icon('sound')} ${isTwoWordItem(item) ? (currentLang === 'en' ? 'Connected' : 'اسمع الوصل') : (currentLang === 'en' ? 'Word Only' : 'اسمع الكلمة')}</button>
        <button type="button" class="btn secondary" data-hard-ayah="${key}">${icon('play')} ${currentLang === 'en' ? 'Full Ayah' : 'الآية'}</button>
        <button type="button" class="btn primary" data-hard-speak="${key}">${icon('mic')} ${currentLang === 'en' ? 'Speak & Check' : 'انطق وتحقق'}</button>
      </div>
      <p class="hard-status" data-hard-status="${key}" role="status"></p>
    </article>`;

  const bindCardEvents = (items, prefix) => {
    items.forEach((item, i) => {
      const key = `${prefix}-${i}`;
      const playBtn = resultsEl.querySelector(`[data-hard-play="${key}"]`);
      const ayahBtn = resultsEl.querySelector(`[data-hard-ayah="${key}"]`);
      const speakBtn = resultsEl.querySelector(`[data-hard-speak="${key}"]`);
      const statusEl = resultsEl.querySelector(`[data-hard-status="${key}"]`);
      if (!playBtn || !speakBtn) return;

      playBtn.addEventListener('click', () => {
        if (playBtn.dataset.playing === 'true') { stopActiveHardWord(); return; }
        statusEl.textContent = '';
        playHardWord(item, playBtn, statusEl);
      });
      ayahBtn?.addEventListener('click', () => {
        if (ayahBtn.dataset.playing === 'true') { stopActiveHardWord(); return; }
        statusEl.textContent = '';
        playFullAyah(item, ayahBtn, statusEl);
      });

      const startLocalRecorder = () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          statusEl.className = 'hard-status retry';
          statusEl.textContent = currentLang === 'en' ? 'Microphone not supported here.' : 'الميكروفون غير متاح في هذا العارض.';
          return;
        }
        if (window.__activeRecorder && window.__activeRecorder.state === 'recording') {
          window.__activeRecorder.stop();
          return;
        }
        statusEl.className = 'hard-status';
        statusEl.textContent = currentLang === 'en' ? 'Recording (3s)... Speak now' : 'جارٍ التسجيل (٣ ثوانٍ)... انطق الآن';
        speakBtn.classList.add('mic-listening');
        ensureMicPermission().then(() => navigator.mediaDevices.getUserMedia({ audio: true })).then(stream => {
          const rec = new MediaRecorder(stream);
          window.__activeRecorder = rec;
          const chunks = [];
          rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
          rec.onstop = () => {
            stream.getTracks().forEach(tr => tr.stop());
            speakBtn.classList.remove('mic-listening');
            if (window.__activeRecorder === rec) window.__activeRecorder = null;
            if (!chunks.length) {
              statusEl.className = 'hard-status retry';
              statusEl.textContent = 'لم يتم التقاط صوت، حاول مجدداً.';
              return;
            }
            const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
            const url = URL.createObjectURL(blob);
            statusEl.className = 'hard-status good';
            statusEl.innerHTML = 'تم التسجيل — <button type="button" class="text-link" id="pb-' + key + '">اسمع صوتك وقارنه</button>';
            const pb = document.getElementById('pb-' + key);
            if (pb) pb.addEventListener('click', () => new Audio(url).play());
          };
          rec.start();
          setTimeout(() => { if (rec.state === 'recording') rec.stop(); }, 3200);
        }).catch(() => {
          speakBtn.classList.remove('mic-listening');
          statusEl.className = 'hard-status retry';
          statusEl.textContent = currentLang === 'en' ? 'Please allow microphone access.' : 'يرجى السماح بالوصول إلى الميكروفون من إعدادات المتصفح.';
        });
      };

      const speakLabel = speakBtn.innerHTML;
      let listener = null;
      let listening = false;
      const setListening = (on) => {
        listening = on;
        speakBtn.classList.toggle('mic-listening', on);
        speakBtn.innerHTML = on ? (currentLang === 'en' ? '⏹ Done — check' : '⏹ انتهيت — تحقق') : speakLabel;
      };
      const evaluate = ({ transcripts, alts, error }) => {
        const heard = (transcripts || []).map(t => String(t || '').trim()).filter(Boolean);
        if (!heard.length) {
          statusEl.className = 'hard-status retry';
          statusEl.textContent = ['not-allowed', 'service-not-allowed'].includes(error)
            ? (currentLang === 'en' ? 'Please allow microphone access.' : 'يرجى السماح بالوصول إلى الميكروفون.')
            : (currentLang === 'en' ? 'I heard nothing. Tap, speak clearly, then tap again.' : 'لم أسمع صوتاً. اضغط وانطق بوضوح ثم اضغط مرة أخرى.');
          return;
        }
        const targets = [item.word, ...(item.match || [])].filter(Boolean);
        // The best transcript is judged by letters; weaker alternatives only count when they spell the word exactly.
        const hit = heard.some(tr => pronunciationMatches(tr, targets))
          || (alts || []).some(tr => pronunciationMatches(tr, targets));
        if (hit) {
          statusEl.className = 'hard-status good';
          statusEl.textContent = currentLang === 'en'
            ? `The letters match (heard "${normUthmani(heard[0])}"). Vowel marks cannot be checked automatically: listen to the reciter and compare.`
            : `الحروف صحيحة (سمعتُ «${normUthmani(heard[0])}»). الحركات لا يمكن فحصها آلياً، فاستمع إلى القارئ وقارن بنفسك.`;
          playHardWord(item, playBtn, null);
        } else {
          statusEl.className = 'hard-status retry';
          statusEl.textContent = currentLang === 'en'
            ? `Heard "${normUthmani(heard[0])}", expected "${normUthmani(item.word)}" — letters differ, listen and retry`
            : `سمعتُ «${normUthmani(heard[0])}» والمطلوب «${normUthmani(item.word)}» — الحروف مختلفة، استمع وأعد المحاولة`;
          playHardWord(item, playBtn, null);
        }
      };
      const abortListening = () => {
        if (!listening) return;
        setListening(false);
        try { listener?.abort(); } catch {}
      };

      // Voice comparison mode: record the learner, then compare with the reference recitation of the word.
      let acoustic = null;
      const abortAcoustic = () => {
        if (!acoustic) return;
        const a = acoustic; acoustic = null;
        setListening(false);
        try { a.rec.ondataavailable = null; a.rec.onstop = null; if (a.rec.state !== 'inactive') a.rec.stop(); } catch {}
        a.stream.getTracks().forEach(tr => tr.stop());
      };
      const startAcoustic = async (ref) => {
        await ensureMicPermission();
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const rec = new MediaRecorder(stream);
        const chunks = [];
        rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
        rec.start();
        acoustic = { rec, stream, chunks, ref };
        setListening(true);
        window.__activeStop = abortAcoustic;
        statusEl.className = 'hard-status';
        statusEl.textContent = currentLang === 'en' ? 'Recording... say the word, then tap again to check' : 'أسجّل صوتك... انطق الكلمة ثم اضغط مرة أخرى للتحقق';
      };
      const finishAcoustic = async () => {
        const a = acoustic; acoustic = null;
        setListening(false);
        window.__activeStop = null;
        statusEl.className = 'hard-status';
        statusEl.textContent = currentLang === 'en' ? 'Checking...' : 'جارٍ التحقق...';
        const blob = await new Promise(resolve => {
          a.rec.onstop = () => resolve(new Blob(a.chunks, { type: a.rec.mimeType || 'audio/webm' }));
          try { a.rec.stop(); } catch { resolve(new Blob(a.chunks)); }
        });
        a.stream.getTracks().forEach(tr => tr.stop());
        try {
          const user = await decodeTo16k(await blob.arrayBuffer());
          const v = voiceVerdict(voiceDistance(user, a.ref));
          if (v.reason === 'silence') {
            statusEl.className = 'hard-status retry';
            statusEl.textContent = currentLang === 'en' ? 'I heard nothing. Tap, speak clearly, then tap again.' : 'لم أسمع صوتاً. اضغط وانطق بوضوح ثم اضغط مرة أخرى.';
          } else if (v.ok) {
            statusEl.className = 'hard-status good';
            statusEl.textContent = (currentLang === 'en' ? 'Well done! Matches the reciter.' : 'أحسنت! نطقك يطابق القارئ.') + ` (${v.score}٪)`;
            celebrate();
          } else {
            statusEl.className = 'hard-status retry';
            statusEl.textContent = (currentLang === 'en' ? 'Does not match the reciter, listen and try again' : 'نطقك لا يطابق القارئ، استمع وأعد المحاولة') + ` (${v.score}٪)`;
            playHardWord(item, playBtn, null);
          }
        } catch {
          statusEl.className = 'hard-status retry';
          statusEl.textContent = currentLang === 'en' ? 'Could not analyse the recording. Try again.' : 'تعذّر تحليل التسجيل. أعد المحاولة.';
        }
      };

      speakBtn.addEventListener('click', async () => {
        if (acoustic) { await finishAcoustic(); return; }
        if (listening) {
          setListening(false);
          statusEl.className = 'hard-status';
          statusEl.textContent = currentLang === 'en' ? 'Checking...' : 'جارٍ التحقق...';
          window.__activeStop = null;
          evaluate(await listener.stop());
          return;
        }
        if (window.__activeStop) { try { window.__activeStop(); } catch {} window.__activeStop = null; }
        stopActiveHardWord();
        stopSample();
        if (USE_VOICE_COMPARE && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
          statusEl.className = 'hard-status';
          statusEl.textContent = currentLang === 'en' ? 'Preparing the reciter audio...' : 'جارٍ تجهيز صوت القارئ للمقارنة...';
          const ref = await hardWordReference(item);
          if (ref) {
            try { await startAcoustic(ref); return; }
            catch {
              statusEl.className = 'hard-status retry';
              statusEl.textContent = currentLang === 'en' ? 'Please allow microphone access.' : 'يرجى السماح بالوصول إلى الميكروفون.';
              return;
            }
          }
        }
        listener = createSpeechListener();
        if (!listener) {
          startLocalRecorder();
          statusEl.textContent = currentLang === 'en' ? 'Speech check is not available on this device; recording only.' : 'التحقق التلقائي غير متاح على هذا الجهاز، سيُسجَّل صوتك فقط.';
          return;
        }
        statusEl.className = 'hard-status';
        statusEl.textContent = currentLang === 'en' ? 'Listening... recite, then tap again to check' : 'أستمع إليك... اقرأ، ثم اضغط مرة أخرى للتحقق';
        setListening(true);
        window.__activeStop = abortListening;
        try {
          await listener.start(async () => {
            if (!listening) return;
            setListening(false);
            window.__activeStop = null;
            evaluate(await listener.stop());
          });
        } catch (e) {
          setListening(false);
          window.__activeStop = null;
          statusEl.className = 'hard-status retry';
          statusEl.textContent = currentLang === 'en' ? 'Could not start speech recognition. Allow the microphone and the Google app, then retry.' : 'تعذّر تشغيل التعرف على الصوت. تأكد من السماح للميكروفون ووجود تطبيق Google ثم أعد المحاولة.';
        }
      });
    });
  };

  $('#reciter-select')?.addEventListener('change', (e) => {
    selectedReciter = e.target.value;
    try { localStorage.setItem('sanabil-reciter', selectedReciter); } catch {}
  });
  searchInput.addEventListener('input', () => {
    query = searchInput.value;
    renderList();
  });
  renderList();
}

const courseViews = createCourseViews({ main, heading, icon, number, sample, audioOptions, stopSample, updateProgress });
const renderers = { ...courseViews, letters: letterLesson, vowels: vowelLesson, traits: traitsLesson, tajweed: tajweedLesson, surahs: surahLesson, quiz, sources, guide, lesson: bookLesson, hard: hardWords, mistakes: mistakesLesson, basics: basicsLesson, ahkam: ahkamLesson, ...Object.fromEntries(Object.keys(morePages).map(key => [key, () => morePageLesson(key)])) };

let currentHash = (typeof location !== 'undefined' && location.hash) ? location.hash.slice(1) : '';
function navigateTo(hashString, focus = true) {
  currentHash = hashString || '';
  try {
    if (typeof history !== 'undefined' && history.replaceState) {
      history.replaceState(null, '', '#' + currentHash);
    } else {
      location.hash = currentHash;
    }
  } catch {}
  render(focus);
}

function render(focus = false) {
  dispose();
  dispose = () => {};
  stopSample();
  const [hash, selection] = currentHash.split(':');
  const route = Object.hasOwn(titles, hash) ? hash : 'home';
  const study = ['guide','lesson','letters','traits','vowels','tajweed','levels','drill'];
  if (route !== 'classroom') {
    main.classList.remove('board-expanded');
    if (document.fullscreenElement === main) document.exitFullscreen().catch(() => {});
  }
  main.scrollTop = 0;
  document.querySelectorAll('[data-nav]').forEach(link => {
    const mobileCourse = link.closest('.mobile-nav') && link.dataset.nav === 'guide' && study.includes(route);
    const relatedCourse = link.dataset.nav === 'levels' && route === 'drill';
    if (link.dataset.nav === route || mobileCourse || relatedCourse) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  $('#location').textContent = titles[route];
  const activeTitle = route === 'lesson' ? bookLessons.find(lesson => lesson.id === selection)?.title ?? titles.guide
    : route === 'drill' ? resolveDrill(selection)?.title ?? titles.levels : titles[route];
  document.title = `${activeTitle} | بيان التلاوة`;
  if (route === 'home') main.innerHTML = home();
  else {
    const disposeView = renderers[route](selection);
    if (disposeView) dispose = disposeView;
  }
  if (['letters', 'vowels', 'traits', 'tajweed', 'lesson', 'drill'].includes(route) && !$('#start-record')) {
    main.insertAdjacentHTML('beforeend', `
    <section class="panel record-panel">
      <h2>سجّل صوتك</h2>
      <p>اقرأ ما تعلّمته ثم استمع إلى تسجيلك وقارنه بالأصل. يبقى التسجيل على جهازك حتى تغادر الدرس.</p>
      <div id="record-controls" class="actions">
        <button id="start-record" type="button" class="btn secondary">${icon('mic')} ابدأ التسجيل</button>
        <button id="stop-record" type="button" class="btn secondary" disabled>أوقف التسجيل</button>
      </div>
      <p id="record-status" class="record-status" role="status"></p>
      <audio id="recording" aria-label="تسجيل صوتك" controls hidden></audio>
    </section>`);
    const disposeRecorder = bindRecorder();
    const disposeView = dispose;
    dispose = () => { disposeRecorder(); disposeView(); };
  }
  bindCompletion(route);
  if (focus) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

document.querySelectorAll('[data-icon]').forEach(holder => { holder.innerHTML = icon(holder.dataset.icon); });
const dialog = $('#progress-dialog');
$('#show-progress').addEventListener('click', () => dialog.showModal());
$('#close-progress').addEventListener('click', () => dialog.close());
window.addEventListener('hashchange', () => {
  if (location.hash !== '#content') {
    currentHash = location.hash.slice(1);
    render(true);
  }
});
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  const href = link.getAttribute('href');
  if (!href || href === '#content') return;
  event.preventDefault();
  navigateTo(href.slice(1), true);
});
try { applyTheme(localStorage.getItem(themeKey) || 'light'); } catch { applyTheme('light'); }
applyLanguage(currentLang);
$('#theme-toggle')?.addEventListener('click', () => {
  const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(nextTheme);
});
$('#lang-toggle')?.addEventListener('click', () => {
  applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
  render();
});
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

main.addEventListener('click', async (event) => {
  const button = event.target.closest('#save-offline');
  if (!button) return;
  const status = $('#offline-status');
  const show = (text) => { status.textContent = text; };
  if (!('serviceWorker' in navigator)) {
    show('حفظ الدروس غير متاح في هذا المتصفح.');
    return;
  }
  button.disabled = true;
  show('جارٍ تجهيز الدروس للحفظ…');
  try {
    const registration = await navigator.serviceWorker.register('sw.js');
    const { active } = registration.active ? registration : await navigator.serviceWorker.ready;
    if (!active) throw new Error('Service worker unavailable');
    const files = [
      './', 'app.js', 'content.js', 'curriculum.js', 'audio-index.js', 'book.js', 'guide-articulation.svg', 'quran-words.js', 'hard-words.js', 'letter-mistakes.js', 'tajweed-basics.js', 'ahkam-details.js', 'tajweed-more.js', 'rule-examples.js', 'rule-subtypes.js', 'voice-compare.js', 'courses.js', 'course-view.js', 'course-clips.js', 'style.css',
      'hero.webp', 'amiri.woff2', 'tajawal.woff2', 'tajawal-bold.woff2',
      'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
      ...Object.values(letterAudio), ...Object.values(verseAudio),
      ...Object.keys(chapterAudio).filter(key => chapterAudio[key]).map(key => `audio/${key}.mp3`),
    ];
    const channel = new MessageChannel();
    let timer;
    const finish = () => { clearTimeout(timer); channel.port1.close(); button.disabled = false; };
    channel.port1.onmessage = ({ data }) => {
      if (data.saved) {
        show('حُفظت الدروس والمقاطع المتاحة دون إنترنت على هذا الجهاز.');
        finish();
      } else if (data.failed) {
        show('تعذّر إكمال الحفظ. حاول مجددًا، وستتابع المقاطع المتبقية.');
        finish();
      } else {
        show(`حُفظ ${number(data.completed)} من ${number(data.total)} ملفًا.`);
      }
    };
    timer = setTimeout(() => { show('تأخّر الحفظ. تحقّق من الاتصال وحاول مرة أخرى.'); finish(); }, 180000);
    active.postMessage({ type: 'save-lessons', files }, [channel.port2]);
  } catch {
    show('تعذّر تجهيز الحفظ في هذا المتصفح.');
    button.disabled = false;
  }
});
