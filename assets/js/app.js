import { el, sentence, speech, annotated, setupPreferences, setupTooltip } from './components.js';
import { renderLab } from './labs.js';
import { renderCompatibility } from './compatibility.js';
import { renderBuilderModel } from './builder-model.js';
import { icon, hydrateIcons } from './icons.js';

const app = document.getElementById('app');
const search = document.getElementById('search');
let data;
const title = value => typeof value === 'string' ? value : value?.en || value?.zh || '';
const link = (path, label) => el('a', { href: `#/${path}` }, label);
const byId = (kind, id) => data[kind].find(item => item.id === id);
const worldIcons = { explorer: 'torii', manga: 'cat', 'inner-voice': 'moon' };
const labIcons = { 'kana-matrix': 'fan', 'sentence-builder': 'bento', 'verb-matrix': 'dango', 'grammar-operators': 'lantern' };
const pageTitle = (text, name) => el('h1', { className: 'page-title' }, icon(name, { size: 52 }), el('span', {}, text));
const section = (heading, content, more, name) => el('section', { className: 'section' },
  el('div', { className: 'section-heading' }, el('h2', {}, name ? icon(name, { size: 30 }) : '', heading), more || ''), content);
const grid = nodes => el('div', { className: 'grid' }, nodes);
const noteCard = note => el('article', { className: 'card note-card' },
  el('h3', {}, icon('sakura', { size: 20 }), link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title))),
  note.title?.zh ? el('p', {}, note.title.zh) : '',
  el('p', { className: 'meta' }, note.summary || ''),
  el('p', { className: 'meta' }, `Updated ${note.updated_at || note.created_at}`));
const labCard = lab => el('article', { className: 'card lab-card' }, el('div', { className: 'card-icon' }, icon(labIcons[lab.id] || 'sparkle', { size: 56 })), el('h3', {}, link(`labs/${encodeURIComponent(lab.id)}`, title(lab.title))), el('p', {}, lab.description || ''));
const journalCard = entry => el('article', { className: 'card journal-card' }, icon('brush', { size: 30, className: 'corner-icon' }), el('p', { className: 'eyebrow' }, entry.date), el('h3', {}, link(`journal/${encodeURIComponent(entry.id)}`, title(entry.title))));
const sorted = items => [...items].sort((a, b) => (b.updated_at || b.created_at || b.date || '').localeCompare(a.updated_at || a.created_at || a.date || '') || a.id.localeCompare(b.id));
const matchesWorld = (item, id) => (item.worlds || []).includes(id);
function worldCard(world) {
  const notes = data.knowledge.filter(item => matchesWorld(item, world.id)).length;
  const examples = data.examples.filter(item => matchesWorld(item, world.id)).length;
  return el('article', { className: `card world-card world-${world.id}` },
    el('div', { className: 'card-icon' }, icon(worldIcons[world.id] || 'sparkle', { size: 64 })),
    el('h3', {}, link(`worlds/${encodeURIComponent(world.id)}`, title(world.title))),
    el('p', {}, world.description || ''), el('p', { className: 'meta' }, `${notes} knowledge notes · ${examples} examples`));
}
function home() {
  const fragment = document.createDocumentFragment();
  fragment.append(el('div', { className: 'hero' },
    el('div', { className: 'hero-art', 'aria-hidden': 'true' }, icon('onigiri', { size: 120, className: 'hero-mascot' }),
      icon('sakura', { size: 40, className: 'float f1' }), icon('sakura', { size: 26, className: 'float f2' }), icon('sparkle', { size: 22, className: 'float f3' })),
    el('p', { className: 'eyebrow' }, 'A personal Japanese learning laboratory'),
    el('h1', {}, 'Japanese, one pattern at a time.'),
    el('p', {}, '日本語を、もっと楽しく。'),
    el('p', {}, '理解结构，发现规律，建立语感。探索真实生活、漫画与内心世界，让知识随着发现自然生长。'),
    el('a', { href: '#/knowledge', className: 'button-link' }, 'Explore the knowledge base →')));
  if (data.examples.length) {
    const example = data.examples[Math.floor(Date.now() / 86400000) % data.examples.length];
    const panel = el('div', { className: 'panel' }, sentence(example), roleKey());
    const related = data.knowledge.filter(note => (note.example_ids || []).includes(example.id) || (example.knowledge_ids || []).includes(note.id));
    if (related.length) panel.append(el('p', {}, 'Explore: ', ...related.flatMap((note, i) => [i ? ' · ' : '', link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title))])));
    fragment.append(section('一日一文 · One sentence a day', panel, '', 'furin'));
  }
  fragment.append(section('Knowledge accumulation', el('div', { className: 'stats' },
    ...[['Knowledge Notes', data.knowledge.length, 'scroll'], ['Vocabulary', data.vocabulary.length, 'sakura'], ['Example Sentences', data.examples.length, 'furin'], ['Interactive Labs', data.labs.length, 'dango']]
      .map(([label, count, name]) => el('div', { className: 'stat' }, icon(name, { size: 34 }), el('strong', {}, count), el('span', {}, label)))),
    el('span', { className: 'meta' }, 'A growing collection, not a completion score.'), 'sparkle'));
  fragment.append(section('Three worlds, one knowledge base', grid(data.worlds.map(worldCard)), link('worlds', 'All worlds →'), 'torii'));
  fragment.append(section('Recently discovered', grid(sorted(data.knowledge).slice(0, 3).map(noteCard)), link('knowledge', 'All notes →'), 'scroll'));
  fragment.append(section('Grammar playground', grid(data.labs.map(labCard)), link('labs', 'All labs →'), 'dango'));
  fragment.append(section('Recent journal', data.journal.length ? grid(sorted(data.journal).slice(0, 3).map(journalCard)) : el('p', { className: 'empty' }, 'Your learning journal will grow here.'), link('journal', 'Journal →'), 'brush'));
  return fragment;
}
function roleKey() {
  return el('div', { className: 'role-key' }, el('span', { className: 'topic' }, '● Topic'), el('span', { className: 'object' }, '● Object'), el('span', { className: 'predicate' }, '● Predicate'), 'Select a highlighted phrase for its English explanation.');
}
function knowledgeList() {
  const root = el('div', {}, el('p', { className: 'eyebrow' }, 'A living knowledge base'), pageTitle('Knowledge', 'scroll'), el('p', {}, 'Browse by category, not by course order.'));
  const select = el('select', { id: 'category-filter' }, el('option', { value: '' }, 'All categories'));
  for (const cat of data.taxonomy) select.append(el('option', { value: cat.id }, title(cat.title)));
  const results = el('div', { className: 'grid' });
  const update = () => results.replaceChildren(...data.knowledge.filter(note => !select.value || note.categories?.includes(select.value)).map(noteCard));
  select.addEventListener('change', update);
  root.append(el('label', {}, 'Category ', select), el('div', { className: 'section' }, results));
  update();
  return root;
}
function table(headers = [], rows = []) {
  const japaneseIndex = headers.findIndex(header => /^(Japanese|Verb)$/i.test(header));
  const readingIndex = headers.findIndex(header => /^(Kana|Reading)$/i.test(header));
  const englishIndex = headers.findIndex(header => /^(English|Meaning|Meaning or nuance)$/i.test(header));
  return el('div', { className: 'table-wrap' }, el('table', {},
    el('thead', {}, el('tr', {}, headers.map(cell => el('th', { scope: 'col' }, String(cell))))),
    el('tbody', {}, rows.map(row => el('tr', {}, row.map((cell, index) => {
      if (cell instanceof Node) return el('td', {}, cell);
      if (index === japaneseIndex && typeof cell === 'string') {
        const vocab = data.vocabulary.find(item => item.japanese === cell);
        const meaning = vocab?.english || (englishIndex >= 0 ? row[englishIndex] : '');
        if (meaning && /[\u3040-\u30ff\u3400-\u9fff]/.test(cell)) {
          return el('td', {}, annotated({ text: cell, english: meaning, reading: vocab?.reading || row[readingIndex], romaji: vocab?.romaji, ruby: vocab?.ruby }));
        }
      }
      return el('td', {}, String(cell));
    }))))));
}
function renderBlock(block) {
  switch (block.type) {
    case 'heading': return el('h2', { className: 'section' }, block.text || '');
    case 'paragraph': return el('p', {}, block.text || '');
    case 'formula': return el('div', { className: 'formula' }, el('strong', {}, 'Simplified learning model · '), block.latex ? `\\[${block.latex}\\]` : block.text || '');
    case 'callout': case 'common_mistake': return el('div', { className: 'callout' }, block.text || '');
    case 'table': case 'matrix': return table(block.headers, block.rows);
    case 'sentence': return sentence(block);
    case 'lab_link': return el('p', {}, link(`labs/${encodeURIComponent(block.id || block.lab_id)}`, block.text || 'Open lab →'));
    default: return block.text ? el('p', {}, block.text) : el('span');
  }
}
function knowledgeDetail(note) {
  const root = el('article', {}, link('knowledge', '← Knowledge'), el('p', { className: 'eyebrow' }, 'Knowledge note'),
    pageTitle(title(note.title), 'scroll'), note.title?.zh ? el('p', {}, note.title.zh) : '',
    el('p', { className: 'meta' }, `Created ${note.created_at} · Updated ${note.updated_at}`),
    el('div', { className: 'tags' }, ...(note.categories || []).concat(note.tags || []).map(tag => el('span', { className: 'tag' }, tag))),
    el('p', {}, note.summary || ''));
  for (const block of note.blocks || []) root.append(renderBlock(block));
  const examples = (note.example_ids || []).map(id => byId('examples', id)).filter(Boolean);
  if (examples.length) root.append(section('Examples · 例文', el('div', { className: 'panel' }, roleKey(), ...examples.map(sentence))));
  const vocabulary = (note.vocabulary_ids || []).map(id => byId('vocabulary', id)).filter(Boolean);
  if (vocabulary.length) root.append(section('Related vocabulary', table(['Japanese', 'Reading', 'Romaji', 'English', '中文'], vocabulary.map(v => [
    annotated({ text: v.japanese, reading: v.reading, romaji: v.romaji, english: v.english, ruby: v.ruby }), v.reading,
    el('span', { className: 'romaji' }, v.romaji), el('span', { className: 'translation-en' }, v.english), el('span', { className: 'translation-zh' }, v.chinese)
  ]))));
  const refs = [
    ['Related knowledge', 'knowledge', note.related_ids],
    ['Related labs', 'labs', note.lab_ids],
    ['Worlds', 'worlds', note.worlds]
  ];
  for (const [heading, kind, ids] of refs) {
    const items = (ids || []).map(id => byId(kind, id)).filter(Boolean);
    if (items.length) root.append(section(heading, el('ul', {}, items.map(item => el('li', {}, link(`${kind}/${encodeURIComponent(item.id)}`, title(item.title)))))));
  }
  if (note.references?.length) root.append(section('References', el('ul', {}, note.references.map(ref => el('li', {}, typeof ref === 'string' ? ref : JSON.stringify(ref))))));
  return root;
}
function worldDetail(world) {
  const notes = data.knowledge.filter(item => matchesWorld(item, world.id));
  const examples = data.examples.filter(item => matchesWorld(item, world.id));
  return el('div', {}, link('worlds', '← Worlds'), el('p', { className: 'eyebrow' }, 'A view into shared knowledge'), pageTitle(title(world.title), worldIcons[world.id] || 'sparkle'), el('p', {}, world.description || ''),
    section('Knowledge', notes.length ? grid(notes.map(noteCard)) : el('p', { className: 'empty' }, 'No notes yet.')),
    section('Examples', examples.length ? el('div', { className: 'panel' }, roleKey(), ...examples.map(sentence)) : el('p', { className: 'empty' }, 'No examples yet.')));
}
function journalDetail(entry) {
  const root = el('article', {}, link('journal', '← Journal'), el('p', { className: 'eyebrow' }, entry.date), pageTitle(title(entry.title), 'brush'));
  const observations = Array.isArray(entry.observations) ? entry.observations : [entry.observations].filter(Boolean);
  root.append(el('ul', {}, observations.map(text => el('li', {}, text))));
  for (const [heading, value] of [['Questions', entry.questions], ['Reflections', entry.reflections]]) {
    const items = Array.isArray(value) ? value : [value].filter(Boolean);
    if (items.length) root.append(section(heading, el('ul', {}, items.map(text => el('li', {}, text)))));
  }
  const personal = entry.sentences || entry.personal_sentences || [];
  if (personal.length) root.append(section('Personal sentences', el('div', { className: 'panel' }, personal.map(item => typeof item === 'string' ? el('p', { lang: 'ja' }, item) : sentence(item)))));
  for (const [heading, kind, ids] of [['Related knowledge', 'knowledge', entry.knowledge_ids], ['Related labs', 'labs', entry.lab_ids]]) {
    const items = (ids || []).map(id => byId(kind, id)).filter(Boolean);
    if (items.length) root.append(section(heading, el('ul', {}, items.map(item => el('li', {}, link(`${kind}/${encodeURIComponent(item.id)}`, title(item.title)))))));
  }
  return root;
}
function errorsPage() {
  return el('div', {}, link('journal', '← Journal'), pageTitle('Error notebook', 'daruma'), el('p', { lang: 'ja' }, '七転び八起き · Fall seven times, get up eight.'), ...data.errors.map(error =>
    el('article', { className: 'panel section' }, el('p', { className: 'eyebrow' }, `${error.category} · ${error.date}`),
      el('h2', {}, `${error.incorrect} → ${error.correct}`), el('p', {}, error.english), el('p', {}, error.explanation),
      ...(error.knowledge_ids || []).map(id => byId('knowledge', id)).filter(Boolean).map(note => el('p', {}, link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title)))))));
}
const normalize = text => String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function searchPage(query) {
  const needle = normalize(query.trim());
  const root = el('div', {}, el('p', { className: 'eyebrow' }, 'Local search'), pageTitle('Search', 'search'), el('p', {}, `Results for “${query}”`));
  if (!needle) { root.append(el('p', {}, 'Enter a word or phrase to search.')); return root; }
  const matchingVocabulary = new Set(data.vocabulary.filter(item => normalize(JSON.stringify(item)).includes(needle)).map(item => item.id));
  const matchingExamples = new Set(data.examples.filter(item => normalize(JSON.stringify(item)).includes(needle)).map(item => item.id));
  for (const [kind, label] of [['knowledge', 'Knowledge'], ['vocabulary', 'Vocabulary'], ['examples', 'Examples'], ['journal', 'Journal']]) {
    const results = data[kind].filter(item => normalize(JSON.stringify(item)).includes(needle) ||
      (kind === 'knowledge' && ((item.vocabulary_ids || []).some(id => matchingVocabulary.has(id)) || (item.example_ids || []).some(id => matchingExamples.has(id)))));
    if (!results.length) continue;
    let nodes;
    if (kind === 'knowledge') nodes = results.map(noteCard);
    else if (kind === 'journal') nodes = results.map(journalCard);
    else if (kind === 'examples') nodes = results.map(item => el('div', { className: 'card' }, sentence(item)));
    else nodes = results.map(item => el('div', { className: 'card' }, el('h3', { lang: 'ja' }, annotated({ text: item.japanese, reading: item.reading, romaji: item.romaji, english: item.english, ruby: item.ruby })), el('p', {}, item.reading), el('p', { className: 'translation-en' }, item.english), el('p', { className: 'translation-zh' }, item.chinese)));
    root.append(section(label, grid(nodes)));
  }
  if (root.children.length === 3) root.append(el('p', { className: 'empty' }, 'No results found. Try another spelling or language.'));
  return root;
}
function route() {
  let parts;
  try { parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch (_) { parts = ['not-found']; }
  const [page, id] = parts;
  let view;
  if (!page) view = home();
  else if (page === 'knowledge' && !id) view = knowledgeList();
  else if (page === 'knowledge' && byId('knowledge', id)) view = knowledgeDetail(byId('knowledge', id));
  else if (page === 'worlds' && !id) view = el('div', {}, pageTitle('Three Worlds', 'torii'), el('p', {}, 'Three perspectives on the same growing knowledge base.'), grid(data.worlds.map(worldCard)));
  else if (page === 'worlds' && byId('worlds', id)) view = worldDetail(byId('worlds', id));
  else if (page === 'labs' && !id) view = el('div', {}, pageTitle('Lab', 'dango'), el('p', {}, 'Explore patterns with these interactive experiments.'), grid(data.labs.map(labCard)));
  else if (page === 'labs' && byId('labs', id)) {
    view = el('div', {}, link('labs', '← All labs'), pageTitle(title(byId('labs', id).title), labIcons[id] || 'sparkle'));
    renderLab(id, view, { el, sentence, speech });
    if (id === 'verb-matrix') renderCompatibility(view);
    if (id === 'sentence-builder') renderBuilderModel(view);
  } else if (page === 'journal' && !id) view = el('div', {}, pageTitle('Journal', 'brush'), el('p', {}, 'Notes from actual discoveries, not a progress tracker.'), link('errors', 'Open error notebook →'), section('Entries', grid(sorted(data.journal).map(journalCard))));
  else if (page === 'journal' && byId('journal', id)) view = journalDetail(byId('journal', id));
  else if (page === 'errors') view = errorsPage();
  else if (page === 'search') { search.value = id || ''; view = searchPage(id || ''); }
  else view = el('div', {}, pageTitle('Page not found', 'cat'), link('', 'Return home'));
  app.replaceChildren(view);
  const current = { knowledge: 'knowledge', worlds: 'worlds', labs: 'labs', journal: 'journal', errors: 'journal' }[page] || (page ? '' : 'home');
  for (const navLink of document.querySelectorAll('nav [data-nav]')) {
    if (navLink.dataset.nav === current) navLink.setAttribute('aria-current', 'page');
    else navLink.removeAttribute('aria-current');
  }
  if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([app]).catch(() => {});
  window.scrollTo(0, 0);
}
hydrateIcons();
setupPreferences();
setupTooltip();
document.getElementById('search-form').addEventListener('submit', event => { event.preventDefault(); location.hash = `#/search/${encodeURIComponent(search.value.trim())}`; });
fetch('data/index.json').then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); }).then(index => {
  data = index;
  for (const key of ['knowledge', 'vocabulary', 'examples', 'journal', 'errors', 'taxonomy', 'worlds', 'labs']) if (!Array.isArray(data[key])) throw new Error(`Missing ${key} collection`);
  window.addEventListener('hashchange', route);
  route();
}).catch(error => {
  app.replaceChildren(el('h1', {}, 'Could not load the notebook'), el('p', {}, 'Build the content index and serve this site with a local web server. See README for instructions.'), el('p', { className: 'meta' }, error.message));
});
