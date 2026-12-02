import { el, sentence, annotated, setupPreferences, setupTooltip } from './components.js';
import { icon, hydrateIcons } from './icons.js';
import { state, prepare, title, byId, link, pad, stages, locationChips, moduleLabel, locationsOf } from './state.js';
import { renderBlock, roleKey, knowledgeBody, labView, vocabGrid } from './blocks.js';
import { journeyHome, stagePage, worldsPage, toolboxPage, reviewPage } from './journey.js';

const app = document.getElementById('app');
const search = document.getElementById('search');
const labIcons = { 'kana-matrix': 'fan', 'sentence-builder': 'bento', 'verb-matrix': 'dango', 'grammar-operators': 'lantern', 'dakuten-transform': 'sakura', 'mora-counter': 'furin' };
const pageTitle = (text, name) => el('h1', { className: 'page-title' }, icon(name, { size: 46 }), el('span', {}, text));
const section = (heading, content, more, name) => el('section', { className: 'section' },
  el('div', { className: 'section-heading' }, el('h2', {}, name ? icon(name, { size: 30 }) : '', heading), more || ''), content);
const grid = nodes => el('div', { className: 'grid' }, nodes);
const noteCard = note => el('article', { className: 'card note-card' },
  el('h3', {}, icon('sakura', { size: 20 }), link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title))),
  note.title?.zh ? el('p', {}, note.title.zh) : '',
  el('p', { className: 'meta' }, note.summary || ''), locationChips('knowledge', note.id));
const journalCard = entry => el('article', { className: 'card journal-card' }, icon('brush', { size: 30, className: 'corner-icon' }), el('p', { className: 'eyebrow' }, entry.date), el('h3', {}, link(`journal/${encodeURIComponent(entry.id)}`, title(entry.title))));
const sorted = items => [...items].sort((a, b) => (b.updated_at || b.created_at || b.date || '').localeCompare(a.updated_at || a.created_at || a.date || '') || a.id.localeCompare(b.id));

function knowledgeList() {
  const root = el('div', {}, link('toolbox', '← Toolbox'), pageTitle('Knowledge library', 'scroll'), el('p', {}, 'Every note, by category. Each note also lives inside the stages listed on it.'));
  const select = el('select', { id: 'category-filter' }, el('option', { value: '' }, 'All categories'));
  for (const cat of state.data.taxonomy) select.append(el('option', { value: cat.id }, title(cat.title)));
  const results = el('div', { className: 'grid' });
  const update = () => results.replaceChildren(...state.data.knowledge.filter(note => !select.value || note.categories?.includes(select.value)).map(noteCard));
  select.addEventListener('change', update);
  root.append(el('label', {}, 'Category ', select), el('div', { className: 'section' }, results));
  update();
  return root;
}
function knowledgeDetail(note) {
  const root = el('article', {}, link('toolbox', '← Toolbox'), el('p', { className: 'eyebrow' }, 'Knowledge note'),
    pageTitle(title(note.title), 'scroll'), note.title?.zh ? el('p', {}, note.title.zh) : '',
    locationChips('knowledge', note.id),
    el('p', { className: 'meta' }, `Created ${note.created_at} · Updated ${note.updated_at}`),
    el('div', { className: 'tags' }, ...(note.categories || []).concat(note.tags || []).map(tag => el('span', { className: 'tag' }, tag))),
    el('p', {}, note.summary || ''), knowledgeBody(note));
  const refs = [['Related knowledge', 'knowledge', note.related_ids], ['Related tools', 'labs', note.lab_ids]];
  for (const [heading, kind, ids] of refs) {
    const items = (ids || []).map(id => byId(kind, id)).filter(Boolean);
    if (items.length) root.append(section(heading, el('ul', {}, items.map(item => el('li', {}, link(`${kind}/${encodeURIComponent(item.id)}`, title(item.title)))))));
  }
  if (note.references?.length) root.append(section('References', el('ul', {}, note.references.map(ref => el('li', {}, typeof ref === 'string' ? ref : JSON.stringify(ref))))));
  return root;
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
  for (const [heading, kind, ids] of [['Related knowledge', 'knowledge', entry.knowledge_ids], ['Related tools', 'labs', entry.lab_ids]]) {
    const items = (ids || []).map(id => byId(kind, id)).filter(Boolean);
    if (items.length) root.append(section(heading, el('ul', {}, items.map(item => el('li', {}, link(`${kind}/${encodeURIComponent(item.id)}`, title(item.title)))))));
  }
  return root;
}

const normalize = text => String(text).normalize('NFKC').normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase();
function searchPage(query) {
  const needle = normalize(query.trim());
  const root = el('div', {}, pageTitle('Search', 'search'), el('p', {}, `Results for “${query}”`));
  if (!needle) { root.append(el('p', {}, 'Enter a word or phrase to search.')); return root; }
  const has = item => normalize(JSON.stringify(item)).includes(needle);
  // Stages: by number ("14", "stage 14") or by title.
  const number = Number((needle.match(/^(?:stage\s*)?0*(\d{1,2})$/) || [])[1]);
  const stageHits = stages().filter(stage => stage.number === number || normalize(JSON.stringify([stage.title, stage.math_tool, stage.objectives])).includes(needle));
  if (stageHits.length) root.append(section('Stages', el('ul', { className: 'compact-list' }, stageHits.map(stage => el('li', {}, link(`stage/${pad(stage.number)}`, `Stage ${pad(stage.number)} · ${title(stage.title)} · ${stage.title.zh}`), el('span', { className: 'meta' }, ` · ${stage.level}`))))));
  const words = state.data.vocabulary.filter(has);
  const wordIds = new Set(words.map(word => word.id));
  const moduleHits = state.data.modules.filter(module => has([module.title, module.summary, module.blocks]) || (module.vocabulary_ids || []).some(id => wordIds.has(id)));
  if (moduleHits.length) root.append(section('In the Journey', el('ul', { className: 'compact-list' }, moduleHits.map(module => { const label = moduleLabel(module); return el('li', {}, link(label.href, label.text), el('span', { className: 'meta' }, ` · ${title(label.stage.title)}`)); }))));
  if (words.length) root.append(section('Vocabulary', el('div', {}, vocabGrid(words.map(word => word.id)),
    el('ul', { className: 'compact-list' }, words.map(word => { const where = locationsOf('vocabulary', word.id).modules; return where.length ? el('li', { lang: 'ja' }, word.japanese, ' — ', ...where.flatMap((module, i) => { const label = moduleLabel(module); return [i ? ' · ' : '', link(label.href, label.text)]; })) : ''; })))));
  const matchingExamples = new Set(state.data.examples.filter(has).map(item => item.id));
  const notes = state.data.knowledge.filter(item => has(item) || (item.vocabulary_ids || []).some(id => wordIds.has(id)) || (item.example_ids || []).some(id => matchingExamples.has(id)));
  if (notes.length) root.append(section('Knowledge', grid(notes.map(noteCard))));
  const examples = state.data.examples.filter(has);
  if (examples.length) root.append(section('Examples', el('div', { className: 'panel' }, roleKey(), ...examples.map(sentence))));
  const journal = state.data.journal.filter(has);
  if (journal.length) root.append(section('Journal', grid(journal.map(journalCard))));
  if (root.children.length === 2) root.append(el('p', { className: 'empty' }, 'No results found. Try another spelling, language or a stage number.'));
  return root;
}

// Old addresses keep working: the former home, map and lab index lead into the new structure.
const REDIRECTS = { home: 'journey', today: 'journey', map: 'journey', 'learning-map': 'journey', labs: 'toolbox', lab: 'toolbox', errors: 'review' };
const NAV_FOR = { '': 'journey', journey: 'journey', stage: 'journey', worlds: 'worlds', toolbox: 'toolbox', knowledge: 'toolbox', labs: 'toolbox', review: 'review', errors: 'review', journal: 'journal' };
let previousPage = null;
function route(event) {
  const keepScroll = event?.type === 'jj-refresh';
  const focusKey = keepScroll ? document.activeElement?.dataset?.focus : null;
  let parts;
  try { parts = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent); } catch (_) { parts = ['not-found']; }
  const [page, id, sub] = parts;
  if (Object.hasOwn(REDIRECTS, page) && !(page === 'labs' && id)) { location.replace(`#/${REDIRECTS[page]}`); return; }
  let view = null;
  if (!page || page === 'journey') view = journeyHome(id);
  else if (page === 'stage') view = stagePage(id, sub);
  else if (page === 'worlds') view = worldsPage(id);
  else if (page === 'toolbox') view = toolboxPage();
  else if (page === 'review') view = reviewPage();
  else if (page === 'knowledge' && !id) view = knowledgeList();
  else if (page === 'knowledge' && byId('knowledge', id)) view = knowledgeDetail(byId('knowledge', id));
  else if (page === 'labs' && byId('labs', id)) {
    view = el('div', {}, link('toolbox', '← Toolbox'), pageTitle(title(byId('labs', id).title), labIcons[id] || 'sparkle'), locationChips('labs', id), labView(id));
  } else if (page === 'journal' && !id) view = el('div', {}, pageTitle('Journal', 'brush'), el('p', {}, 'Notes from actual discoveries and your own Japanese. Dates record when, never what you must do next.'), section('Entries', grid(sorted(state.data.journal).map(journalCard))));
  else if (page === 'journal' && byId('journal', id)) view = journalDetail(byId('journal', id));
  else if (page === 'search') { search.value = id || ''; view = searchPage(id || ''); }
  if (!view) view = el('div', {}, pageTitle('Page not found', 'cat'), link('journey', 'Return to the Journey'));
  const scrollY = window.scrollY;
  const stayOnMap = (page || 'journey') === 'journey' && previousPage === 'journey' && id;
  app.replaceChildren(view);
  const current = NAV_FOR[page || ''] || '';
  for (const navLink of document.querySelectorAll('nav [data-nav]')) {
    if (navLink.dataset.nav === current) navLink.setAttribute('aria-current', 'page');
    else navLink.removeAttribute('aria-current');
  }
  if (window.MathJax?.typesetPromise) window.MathJax.typesetPromise([app]).catch(() => {});
  if (keepScroll) { window.scrollTo(0, scrollY); if (focusKey) app.querySelector(`[data-focus="${focusKey}"]`)?.focus({ preventScroll: true }); }
  else if (stayOnMap) { window.scrollTo(0, scrollY); app.querySelector(`.stage-tile[data-stage="${Number(id)}"]`)?.focus({ preventScroll: true }); } else window.scrollTo(0, 0);
  previousPage = page || 'journey';
}
hydrateIcons();
setupPreferences();
setupTooltip();
document.getElementById('search-form').addEventListener('submit', event => { event.preventDefault(); location.hash = `#/search/${encodeURIComponent(search.value.trim())}`; });
fetch('data/index.json').then(response => { if (!response.ok) throw new Error(`HTTP ${response.status}`); return response.json(); }).then(index => {
  for (const key of ['knowledge', 'vocabulary', 'examples', 'journal', 'errors', 'taxonomy', 'worlds', 'labs', 'modules', 'journeys', 'stages']) if (!Array.isArray(index[key])) throw new Error(`Missing ${key} collection`);
  prepare(index);
  window.addEventListener('hashchange', route);
  window.addEventListener('jj-refresh', route);
  route();
}).catch(error => {
  app.replaceChildren(el('h1', {}, 'Could not load the notebook'), el('p', {}, 'Build the content index and serve this site with a local web server. See README for instructions.'), el('p', { className: 'meta' }, error.message));
});
export { renderBlock, annotated };
