// Renderers for the structured blocks that make up stage modules and notes.
import { el, sentence, speech, annotated, canSpeak, speakText, KANJI } from './components.js';
import { renderLab, kanaRows, voicedKanaRows, youonRows, splitMorae } from './labs.js';
import { renderCompatibility } from './compatibility.js';
import { renderBuilderModel } from './builder-model.js';
import { icon } from './icons.js';
import { state, title, byId, link, pad, stageVocabulary, locationChips } from './state.js';
import { recordAssessment } from './progress.js';

export const roleKey = () => el('div', { className: 'role-key' }, el('span', { className: 'topic' }, '● Topic'), el('span', { className: 'object' }, '● Object'), el('span', { className: 'predicate' }, '● Predicate'), 'Select a highlighted phrase for its English explanation.');
const zhLine = text => text ? el('p', { className: 'translation-zh', lang: 'zh-Hans' }, text) : '';
const shuffle = list => { const copy = [...list]; for (let i = copy.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; } return copy; };

export function table(headers = [], rows = []) {
  const japaneseIndex = headers.findIndex(header => /^(Japanese|Verb|Example)$/i.test(header));
  const readingIndex = headers.findIndex(header => /^(Kana|Reading)$/i.test(header));
  const englishIndex = headers.findIndex(header => /^(English|Meaning|Meaning or nuance)$/i.test(header));
  return el('div', { className: 'table-wrap' }, el('table', {},
    el('thead', {}, el('tr', {}, headers.map(cell => el('th', { scope: 'col' }, String(cell))))),
    el('tbody', {}, rows.map(row => el('tr', {}, row.map((cell, index) => {
      if (cell instanceof Node) return el('td', {}, cell);
      if (index === japaneseIndex && typeof cell === 'string') {
        const vocab = state.data.vocabulary.find(item => item.japanese === cell);
        const meaning = vocab?.english || (englishIndex >= 0 ? row[englishIndex] : '');
        if (meaning && /[぀-ヿ㐀-鿿]/.test(cell)) {
          return el('td', { lang: 'ja' }, annotated({ text: cell, english: meaning, reading: vocab?.reading || row[readingIndex], romaji: vocab?.romaji, ruby: vocab?.ruby }));
        }
      }
      return el('td', {}, String(cell));
    }))))));
}

// ---- Vocabulary tiles -------------------------------------------------------
const VOICED = /[がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽゔガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポヴ]/;
const SMALL = /[ゃゅょっぁぃぅぇぉャュョッァィゥェォー]/;
/** Sounds or scripts in a word that are taught after the given stage (shown as Preview). */
export function previewReason(text, stageNumber) {
  if (!stageNumber) return '';
  const reasons = [];
  if (stageNumber < 2 && /[ァ-ヺ]/.test(text)) reasons.push('katakana, Stage 02');
  if (stageNumber < 3 && VOICED.test(text)) reasons.push('voiced sounds, Stage 03');
  if (stageNumber < 4 && SMALL.test(text)) reasons.push('combined or long sounds, Stage 04');
  if (stageNumber < 5 && KANJI.test(text)) reasons.push('kanji, Stage 05');
  return reasons.join(' · ');
}
export function vocabTile(word, stageNumber) {
  const preview = previewReason(word.japanese, stageNumber);
  const notes = [word.kanji && word.kanji !== word.japanese ? `Kanji: ${word.kanji}` : '', word.note].filter(Boolean).join(' · ');
  return el('div', { className: 'vocab-card' },
    el('button', {
      type: 'button', className: `vocab-tile${[...word.japanese].length > 7 ? ' vocab-xlong' : [...word.japanese].length > 4 ? ' vocab-long' : ''}`, lang: 'ja', 'data-meaning': word.english,
      'data-reading': word.reading && word.reading !== word.japanese ? word.reading : null,
      'data-romaji': word.romaji, 'data-explanation': notes || null, 'data-preview': preview || null, 'data-speak': word.japanese,
      'aria-label': `${word.japanese}: ${word.english}. Tap to hear it.`,
    }, word.japanese),
    preview ? el('span', { className: 'preview-badge', title: `Includes ${preview}` }, 'Preview') : '',
    el('span', { className: 'romaji' }, word.romaji),
    el('span', { className: 'translation-zh', lang: 'zh-Hans' }, word.chinese),
    el('span', { className: 'translation-en' }, word.english));
}
export function vocabGrid(ids, stageNumber) {
  return el('div', { className: 'vocab-grid' }, ids.map(id => byId('vocabulary', id)).filter(Boolean).map(word => vocabTile(word, stageNumber)));
}

// ---- Kana -----------------------------------------------------------------
const VOWELS = ['a', 'i', 'u', 'e', 'o'];
const KANA_SETS = { basic: () => kanaRows, voiced: () => voicedKanaRows, all: () => [...kanaRows, ...voicedKanaRows], youon: () => youonRows };
const kanaSet = name => (KANA_SETS[name] || KANA_SETS.basic)();
const toKana = rows => rows.flatMap(([, ...cells]) => cells.filter(Boolean)).map(([hiragana, katakana, romaji]) => ({ hiragana, katakana, romaji }));
export const basicKana = () => toKana(kanaRows);
export const allKana = () => toKana([...kanaSet('all'), ...youonRows]);
// The basic kana each voiced row is built from, for "add ゛ / ゜" questions.
const VOICE_SOURCE = { G: ['K', '゛'], Z: ['S', '゛'], D: ['T', '゛'], B: ['H', '゛'], P: ['H', '゜'] };
function voicePairs() {
  return voicedKanaRows.flatMap(([name, ...cells]) => {
    const [from, mark] = VOICE_SOURCE[name];
    const source = kanaRows.find(([row]) => row === from).slice(1);
    return cells.map((cell, i) => ({ base: source[i], mark, cell }));
  });
}
function kanaTile(text, romaji, extra = '') {
  return el('button', { type: 'button', className: `kana-tile ${extra}`, lang: 'ja', 'data-sound': romaji, 'data-speak': text, 'aria-label': `${text}, ${romaji}` }, text);
}
export function kanaGrid(block) {
  const both = block.script === 'both';
  const index = block.script === 'katakana' ? 1 : 0;
  const rows = kanaSet(block.set).filter(([name]) => !block.rows || block.rows.includes(name));
  const columns = block.set === 'youon' ? ['ya', 'yu', 'yo'] : VOWELS;
  const wrap = el('div', { className: `kana-matrix${block.hide_romaji ? ' hide-answers' : ''}` });
  const grid = el('table', { className: 'kana-table' },
    el('caption', { className: 'sr-only' }, `${both ? 'Hiragana and katakana' : block.script} matrix`),
    el('thead', {}, el('tr', {}, el('th', { scope: 'col' }, ''), columns.map(vowel => el('th', { scope: 'col', 'data-col': vowel }, vowel)))));
  const body = el('tbody', {});
  for (const [name, ...cells] of rows) {
    const tr = el('tr', { 'data-row': name }, el('th', { scope: 'row' }, name));
    cells.forEach((cell, column) => {
      const td = el('td', { 'data-col': columns[column] });
      if (cell) {
        const [hiragana, katakana, romaji] = cell;
        if (both) td.append(el('span', { className: 'kana-pair' }, kanaTile(hiragana, romaji, 'hira'), kanaTile(katakana, romaji, 'kata')));
        else td.append(kanaTile(cell[index], romaji));
        td.append(el('span', { className: 'kana-romaji' }, romaji));
      } else td.append(el('span', { className: 'kana-gap', 'aria-label': 'empty' }, '·'));
      tr.append(td);
    });
    body.append(tr);
  }
  grid.append(body);
  if (block.controls) {
    const rowSelect = el('select', { 'aria-label': 'Highlight row' }, el('option', { value: '' }, 'All rows'), rows.map(([name]) => el('option', { value: name }, name)));
    const colSelect = el('select', { 'aria-label': 'Highlight column' }, el('option', { value: '' }, 'All columns'), columns.map(vowel => el('option', { value: vowel }, `${vowel}-column`)));
    const hide = el('input', { type: 'checkbox' });
    hide.checked = Boolean(block.hide_romaji);
    const update = () => {
      wrap.classList.toggle('hide-answers', hide.checked);
      grid.querySelectorAll('td').forEach(td => {
        const row = td.parentElement.dataset.row;
        const dim = (rowSelect.value && row !== rowSelect.value) || (colSelect.value && td.dataset.col !== colSelect.value);
        td.classList.toggle('dim', Boolean(dim));
      });
    };
    for (const control of [rowSelect, colSelect, hide]) control.addEventListener('change', update);
    const playRow = el('button', { type: 'button', className: 'small-button' }, icon('furin', { size: 16 }), 'Play highlighted');
    playRow.addEventListener('click', () => {
      const tiles = [...grid.querySelectorAll('td:not(.dim) .kana-tile')].filter(tile => !both || tile.classList.contains('hira'));
      const text = tiles.map(tile => tile.dataset.speak).join('、');
      if (!speakText(text)) playRow.textContent = 'No Japanese voice on this device';
    });
    wrap.append(el('div', { className: 'lab-controls' }, el('label', {}, 'Row', rowSelect), el('label', {}, 'Column', colSelect),
      el('label', { className: 'check' }, hide, ' Hide romaji (self-test)'), playRow));
  }
  wrap.append(el('div', { className: 'table-wrap kana-wrap' }, grid));
  return wrap;
}
function kanaPairs(block) {
  return el('div', { className: 'pairs-grid' }, (block.pairs || []).map(pair => {
    const kana = allKana();
    return el('div', { className: 'pair-card' },
      el('div', { className: 'pair-chars' }, pair.chars.map(char => {
        const found = kana.find(item => item.hiragana === char || item.katakana === char);
        return kanaTile(char, found?.romaji || '');
      })),
      el('p', {}, pair.note), zhLine(pair.zh));
  }));
}

// ---- Quizzes ----------------------------------------------------------------
const QUIZ_HINT = {
  'kana-romaji': 'Choose the sound.', 'romaji-kana': 'Choose the kana.', 'listen-kana': 'Listen, then choose the kana.',
  'hira-kata': 'Choose the matching katakana.', 'kata-hira': 'Choose the matching hiragana.', 'kana-voice': 'Add the mark, then choose the result.', 'mora-count': 'Count the beats (morae).',
  'word-meaning': 'Choose the English meaning.', 'meaning-word': 'Choose the Japanese word.', 'listen-word': 'Listen, then choose the word.',
};
function buildQuestions(block, ctx) {
  const mode = block.mode;
  const count = block.count || 10;
  const make = (items, prompt, answer, extra = {}) => shuffle(items).slice(0, count).map(item => {
    const correct = answer(item);
    const distractors = shuffle(items.map(answer).filter(value => value !== correct)).filter((value, i, list) => list.indexOf(value) === i).slice(0, 3);
    return { prompt: prompt(item), answer: correct, options: shuffle([correct, ...distractors]), item, ...extra };
  });
  if (mode === 'mora-count') {
    const ids = block.ids?.length ? block.ids : ctx.pool || (ctx.stage ? stageVocabulary([ctx.stage]) : []);
    const words = ids.map(id => byId('vocabulary', id)).filter(word => word && /^[\u3040-\u30ff]+$/.test(word.japanese));
    return shuffle(words).slice(0, count).map(word => {
      const n = splitMorae(word.japanese).length;
      const options = [n - 1, n, n + 1, n + 2].filter(value => value > 0).map(String);
      return { prompt: word.japanese, answer: String(n), options, item: word, promptLang: 'ja', sub: w => w.english };
    });
  }
  if (mode === 'kana-voice') {
    const script = block.script === 'katakana' ? 1 : 0;
    return make(voicePairs(), p => `${p.base[script]} ＋ ${p.mark}`, p => p.cell[script], { promptLang: 'ja', optionLang: 'ja' });
  }
  if (mode.includes('kana') || mode === 'hira-kata' || mode === 'kata-hira' || mode === 'kana-romaji') {
    let kana = toKana(kanaSet(block.set));
    // ぢ／づ sound the same as じ／ず, so sound-to-kana questions leave them out.
    if (mode === 'romaji-kana' || mode === 'listen-kana') kana = kana.filter(k => !k.romaji.includes('('));
    const script = block.script === 'katakana' ? 'katakana' : 'hiragana';
    if (mode === 'kana-romaji') return make(kana, k => k[script], k => k.romaji, { promptLang: 'ja' });
    if (mode === 'romaji-kana') return make(kana, k => k.romaji, k => k[script], { optionLang: 'ja' });
    if (mode === 'listen-kana') return make(kana, k => k[script], k => k[script], { listen: true, optionLang: 'ja' });
    if (mode === 'hira-kata') return make(kana, k => k.hiragana, k => k.katakana, { promptLang: 'ja', optionLang: 'ja' });
    if (mode === 'kata-hira') return make(kana, k => k.katakana, k => k.hiragana, { promptLang: 'ja', optionLang: 'ja' });
  }
  const ids = block.ids?.length ? block.ids : ctx.pool || (ctx.stage ? stageVocabulary([ctx.stage]) : []);
  const words = ids.map(id => byId('vocabulary', id)).filter(Boolean);
  if (words.length < 4) return [];
  if (mode === 'word-meaning') return make(words, w => w.japanese, w => w.english, { promptLang: 'ja' });
  if (mode === 'meaning-word') return make(words, w => w.english, w => w.japanese, { optionLang: 'ja', sub: w => w.chinese });
  if (mode === 'listen-word') return make(words, w => w.japanese, w => w.japanese, { listen: true, optionLang: 'ja' });
  return [];
}
export function quiz(block, ctx = {}) {
  const root = el('section', { className: 'quiz-block' });
  const area = el('div', { className: 'quiz-area', 'aria-live': 'polite' });
  const start = el('button', { type: 'button', className: 'primary-button' }, icon('sparkle', { size: 18 }), 'Start · はじめる');
  root.append(el('div', { className: 'quiz-head' }, el('h3', {}, block.title || 'Practice'), el('span', { className: 'meta' }, `${QUIZ_HINT[block.mode] || ''} ${block.count || 10} questions.`), start), area);
  start.addEventListener('click', () => run());
  function run() {
    const listening = block.mode.startsWith('listen');
    if (listening && !canSpeak()) {
      area.replaceChildren(el('p', { className: 'notice' }, 'Listening practice needs a Japanese voice in this browser or operating system, and none is available here. The other checks work without one.'));
      return;
    }
    const questions = buildQuestions(block, ctx);
    if (!questions.length) { area.replaceChildren(el('p', { className: 'empty' }, 'Not enough material for this check yet.')); return; }
    let index = 0; let score = 0;
    start.textContent = 'Restart';
    const show = () => {
      const q = questions[index];
      const prompt = q.listen
        ? el('button', { type: 'button', className: 'listen-button', onclick: () => speakText(q.prompt) }, icon('furin', { size: 28 }), 'Play again')
        : el('div', { className: 'quiz-prompt', lang: q.promptLang || 'en' }, q.prompt, q.sub ? el('span', { className: 'translation-zh', lang: 'zh-Hans' }, q.sub(q.item)) : '');
      const feedback = el('p', { className: 'quiz-feedback' });
      const next = el('button', { type: 'button', className: 'primary-button', hidden: '' }, index + 1 < questions.length ? 'Next →' : 'See result');
      const options = el('div', { className: 'quiz-options' }, q.options.map(option => {
        const button = el('button', { type: 'button', className: 'quiz-option', lang: q.optionLang || 'en' }, option);
        button.addEventListener('click', () => {
          options.querySelectorAll('button').forEach(other => { other.disabled = true; if (other.textContent === q.answer) other.classList.add('correct'); });
          if (option === q.answer) { score += 1; feedback.textContent = '◎ せいかい! Correct.'; } else { button.classList.add('wrong'); feedback.textContent = `× The answer is ${q.answer}.`; }
          next.hidden = false; next.focus();
        });
        return button;
      }));
      next.addEventListener('click', () => { index += 1; if (index < questions.length) show(); else finish(); });
      area.replaceChildren(el('p', { className: 'meta' }, `Question ${index + 1} / ${questions.length}`), prompt, options, feedback, next);
      if (q.listen) speakText(q.prompt);
    };
    const finish = () => {
      recordAssessment({ stage_id: ctx.stage?.id || null, module_id: ctx.module?.id || null, scope: ctx.scope || null, quiz: block.mode, score, total: questions.length });
      area.replaceChildren(el('p', { className: 'quiz-score' }, `${score} / ${questions.length}`),
        el('p', {}, score === questions.length ? 'すごい! Perfect.' : 'Saved on this device. Try again whenever you like.'));
      start.focus();
    };
    show();
  }
  return root;
}
function questionsBlock(block, ctx = {}) {
  let answered = 0; let score = 0;
  const items = block.items || [];
  return el('section', { className: 'quiz-block' }, el('h3', {}, block.title || 'Questions'),
    el('ol', { className: 'question-list' }, items.map(item => {
      const feedback = el('p', { className: 'quiz-feedback', 'aria-live': 'polite' });
      const options = el('div', { className: 'quiz-options' }, item.options.map((option, i) => {
        const button = el('button', { type: 'button', className: 'quiz-option' }, option);
        button.addEventListener('click', () => {
          options.querySelectorAll('button').forEach((other, j) => { other.disabled = true; if (j === item.answer) other.classList.add('correct'); });
          if (i === item.answer) score += 1; else button.classList.add('wrong');
          feedback.textContent = `${i === item.answer ? '◎ Correct.' : '× Not quite.'} ${item.explain || ''}`;
          answered += 1;
          if (answered === items.length) recordAssessment({ stage_id: ctx.stage?.id || null, module_id: ctx.module?.id || null, quiz: 'questions', score, total: items.length });
        });
        return button;
      }));
      return el('li', {}, el('p', { className: 'question-prompt' }, item.prompt), options, feedback);
    })));
}

// ---- Shared knowledge and labs ------------------------------------------------
/** Renders a lab with its companion widgets into its own container. */
export function labView(id) {
  const container = el('div', { className: 'lab-embed' });
  renderLab(id, container, { el, sentence, speech });
  if (id === 'verb-matrix') renderCompatibility(container);
  if (id === 'sentence-builder') renderBuilderModel(container);
  return container;
}
export function knowledgeBody(note) {
  const root = el('div', { className: 'note-body' });
  for (const block of note.blocks || []) root.append(renderBlock(block));
  const examples = (note.example_ids || []).map(id => byId('examples', id)).filter(Boolean);
  if (examples.length) root.append(el('h3', { className: 'block-heading' }, 'Examples · 例文'), el('div', { className: 'panel' }, roleKey(), ...examples.map(sentence)));
  const vocabulary = (note.vocabulary_ids || []).map(id => byId('vocabulary', id)).filter(Boolean);
  if (vocabulary.length) root.append(el('h3', { className: 'block-heading' }, 'Related vocabulary'), table(['Japanese', 'Reading', 'Romaji', 'English', '中文'], vocabulary.map(v => [
    annotated({ text: v.japanese, reading: v.reading, romaji: v.romaji, english: v.english, ruby: v.ruby }), v.reading,
    el('span', { className: 'romaji' }, v.romaji), el('span', { className: 'translation-en' }, v.english), el('span', { className: 'translation-zh' }, v.chinese),
  ])));
  return root;
}

export function renderBlock(block, ctx = {}) {
  switch (block.type) {
    case 'heading': return el('h3', { className: 'block-heading' }, block.text || '');
    case 'paragraph': return el('div', { className: 'para' }, el('p', {}, block.text || ''), zhLine(block.zh));
    case 'formula': return el('div', { className: 'formula' }, el('strong', {}, 'Simplified learning model · '), block.latex ? `\\[${block.latex}\\]` : block.text || '');
    case 'callout': case 'common_mistake': return el('div', { className: 'callout' }, el('p', {}, block.text || ''), zhLine(block.zh));
    case 'table': case 'matrix': return table(block.headers, block.rows);
    case 'list': return el('ul', {}, (block.items || []).map(item => el('li', {}, item)));
    case 'sentence': return el('div', { className: 'panel' }, sentence(block));
    case 'example': { const example = byId('examples', block.id); return example ? el('div', { className: 'panel' }, sentence(example)) : el('span'); }
    case 'vocab': return el('div', { className: 'vocab-block' }, block.title ? el('h4', {}, block.title) : '', vocabGrid(block.ids || [], ctx.stage?.number));
    case 'kana-grid': return kanaGrid(block);
    case 'kana-pairs': return kanaPairs(block);
    case 'quiz': return quiz(block, ctx);
    case 'questions': return questionsBlock(block, ctx);
    case 'knowledge': {
      const note = byId('knowledge', block.id);
      if (!note) return el('span');
      return el('section', { className: 'embedded-note' },
        el('p', { className: 'embed-label' }, icon('scroll', { size: 20 }), 'From your knowledge library · ', link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title))),
        note.summary ? el('p', { className: 'meta' }, note.summary) : '', knowledgeBody(note));
    }
    case 'lab': return el('section', { className: 'embedded-lab' },
      el('p', { className: 'embed-label' }, icon('dango', { size: 20 }), 'Interactive tool · ', link(`labs/${encodeURIComponent(block.id)}`, title(byId('labs', block.id)?.title))), labView(block.id));
    case 'lab_link': return el('p', {}, link(`labs/${encodeURIComponent(block.id || block.lab_id)}`, block.text || 'Open lab →'));
    default: return block.text ? el('p', {}, block.text) : el('span');
  }
}
export { locationChips, pad };
