// Journey 01 — Road to N3: the home map, stage pages, Worlds, Toolbox and Review.
import { el, sentence } from './components.js';
import { icon } from './icons.js';
import {
  state, title, byId, link, pad, journey, stages, stageByNumber, worldByNumber, partOf, stageModules,
  developedCount, stageVocabulary, moduleLabel, locationChips, slugOf, WORLD_ICONS, CORE_SLUGS,
} from './state.js';
import {
  getProgress, setCurrentStage, setViewed, isModuleDone, setModuleDone, isStageMarked, setStageMarked,
  stageStatus, STATUS_LABEL, exportAll, importAll, storageAvailable,
} from './progress.js';
import { renderBlock, quiz, vocabGrid, labView } from './blocks.js';

/** Re-render the current view in place (keeps the scroll position). */
const refresh = () => window.dispatchEvent(new CustomEvent('jj-refresh'));
const stageHref = (stage, slug) => `stage/${pad(stage.number)}${slug ? `/${slug}` : ''}`;
const levelBadge = stage => el('span', { className: `level-badge level-${stage.level}` }, stage.level);
const statusIcon = status => ({ completed: '✓', 'in-progress': '◐', 'not-started': '○' }[status]);
const bar = (value, total, label) => el('div', { className: 'progress-bar', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(total), 'aria-valuenow': String(value), 'aria-label': label },
  el('span', { style: `width:${total ? (value / total) * 100 : 0}%` }));
const stageName = stage => el('span', {}, el('span', { lang: 'en' }, title(stage.title)), ' · ', el('span', { lang: 'zh-Hans' }, stage.title.zh), stage.title.ja ? [' · ', el('span', { lang: 'ja' }, stage.title.ja)] : '');

function journeySummary() {
  const list = stages();
  const completed = list.filter(stage => stageStatus(stage).status === 'completed').length;
  const percent = (completed / list.length * 100).toFixed(1).replace(/\.0$/, '');
  const current = stageByNumber(getProgress().current_stage);
  return el('section', { className: 'journey-summary' },
    el('div', { className: 'journey-title' },
      el('p', { className: 'eyebrow' }, 'Journey 01'),
      el('h1', {}, 'Road to N3 ', el('span', { className: 'title-zh', lang: 'zh-Hans' }, '通往 N3 之路')),
      el('p', { className: 'meta' }, 'Stable journey · Flexible learning · Expanding worlds. Visit any stage at any time.')),
    el('div', { className: 'journey-stats' },
      el('p', { className: 'big-progress' }, el('strong', {}, String(completed)), ` / ${list.length} stages completed · ${percent}%`),
      bar(completed, list.length, `${completed} of ${list.length} stages completed`),
      el('p', { className: 'current-line' }, icon('onigiri', { size: 22 }), 'My current stage: ',
        link(stageHref(current), `Stage ${pad(current.number)} · ${title(current.title)}`, { className: 'current-link' }))));
}

function stageTile(stage, { current, viewed }) {
  const { status } = stageStatus(stage);
  const hasContent = developedCount(stage) > 0;
  const name = `Stage ${pad(stage.number)}: ${title(stage.title)} · ${stage.title.zh}`;
  const flags = [STATUS_LABEL[status], hasContent ? 'content available' : 'content not yet developed', stage.number === current ? 'my current stage' : '', stage.number === viewed ? 'viewing' : ''].filter(Boolean).join(', ');
  return el('a', {
    href: `#/journey/${pad(stage.number)}`, className: `stage-tile status-${status}${stage.number === current ? ' is-current' : ''}${stage.number === viewed ? ' is-viewed' : ''}${hasContent ? ' has-content' : ' no-content'}`,
    title: `${name} — ${flags}`, 'aria-label': `${name}. ${flags}`, 'data-stage': String(stage.number),
    'aria-current': stage.number === viewed ? 'true' : null,
  }, el('span', { className: 'tile-number' }, pad(stage.number)), status === 'completed' ? el('span', { className: 'tile-check', 'aria-hidden': 'true' }, '✓') : '',
  stage.number === current ? el('span', { className: 'tile-flag', 'aria-hidden': 'true' }, '★') : '');
}
function stageMap(viewed) {
  const current = getProgress().current_stage;
  const map = el('div', { className: 'stage-map' },
    journey().parts.map(part => el('div', { className: `map-part part-${part.level}` },
      el('h2', { className: 'map-label' }, el('strong', {}, part.level), ` · ${title(part.title)} `, el('span', { lang: 'zh-Hans' }, part.title.zh),
        el('span', { className: 'meta' }, ` Stage ${pad(part.first)}–${pad(part.last)}`)),
      el('div', { className: 'map-row' }, stages().filter(stage => stage.number >= part.first && stage.number <= part.last).map(stage => stageTile(stage, { current, viewed }))))));
  map.addEventListener('keydown', event => {
    const tile = event.target.closest('.stage-tile');
    if (!tile) return;
    const tiles = [...map.querySelectorAll('.stage-tile')];
    const index = tiles.indexOf(tile);
    const columns = getComputedStyle(tile.parentElement).gridTemplateColumns.split(' ').length || 10;
    const step = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -index, End: tiles.length - 1 - index }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    tiles[Math.max(0, Math.min(tiles.length - 1, index + step))].focus();
  });
  const legend = el('div', { className: 'map-legend', 'aria-label': 'Legend' },
    el('span', {}, el('i', { className: 'swatch status-not-started' }), 'Not started'),
    el('span', {}, el('i', { className: 'swatch status-in-progress' }), 'In progress'),
    el('span', {}, el('i', { className: 'swatch status-completed' }, '✓'), 'Completed'),
    el('span', {}, el('i', { className: 'swatch is-current' }, '★'), 'My current stage'),
    el('span', {}, el('i', { className: 'swatch is-viewed' }), 'Viewing'),
    el('span', {}, el('i', { className: 'swatch has-content' }), 'Content available'),
    el('span', {}, el('i', { className: 'swatch no-content' }), 'Not yet developed'));
  return el('section', { className: 'map-section', 'aria-label': '60-stage map' }, map, legend);
}

function currentStageActions(stage) {
  const progress = getProgress();
  const isCurrent = progress.current_stage === stage.number;
  const actions = el('div', { className: 'stage-actions' });
  if (isCurrent) actions.append(el('span', { className: 'current-badge', tabindex: '-1', 'data-focus': 'set-current' }, '★ This is my current stage'));
  else {
    const set = el('button', { type: 'button', 'data-focus': 'set-current' }, '★ Set as my current stage');
    set.addEventListener('click', () => { setCurrentStage(stage.number); refresh(); });
    actions.append(set, link(`journey/${pad(progress.current_stage)}`, `↩ Return to my current stage (${pad(progress.current_stage)})`, { className: 'pill-link' }));
  }
  return actions;
}
function stageNeighbours(stage, prefix = 'journey') {
  const prev = stageByNumber(stage.number - 1);
  const next = stageByNumber(stage.number + 1);
  const href = target => prefix === 'journey' ? `journey/${pad(target.number)}` : stageHref(target);
  return el('nav', { className: 'stage-neighbours', 'aria-label': 'Previous and next stage' },
    prev ? link(href(prev), `← Stage ${pad(prev.number)} · ${title(prev.title)}`, { className: 'pill-link' }) : el('span'),
    next ? link(href(next), `Stage ${pad(next.number)} · ${title(next.title)} →`, { className: 'pill-link' }) : el('span'));
}
function moduleCards(stage) {
  return el('div', { className: 'module-cards' }, stageModules(stage).filter(item => item.core).map(item => {
    const done = isModuleDone(item.id);
    return el('a', { href: `#/${stageHref(stage, item.slug)}`, className: `module-card${item.developed ? '' : ' undeveloped'}${done ? ' done' : ''}${item.world ? ` world-${item.world}` : ''}` },
      el('span', { className: 'module-code' }, item.world ? icon(WORLD_ICONS[item.world], { size: 18 }) : '', item.code),
      el('strong', {}, item.label), el('span', { className: 'module-sub' }, item.developed ? item.title : 'Not yet developed'),
      el('span', { className: 'module-state' }, done ? '✓ Completed' : item.developed ? '○ Ready to learn' : '— Will grow later'));
  }));
}
function stagePanel(stage) {
  const { done, total, status, marked } = stageStatus(stage);
  const extensions = stageModules(stage).filter(item => !item.core).length;
  return el('section', { className: 'stage-panel', 'aria-labelledby': 'panel-title' },
    el('div', { className: 'panel-head' },
      el('div', {},
        el('p', { className: 'eyebrow' }, `Stage ${pad(stage.number)} · `, stage.level, ` · ${title(partOf(stage).title)}`),
        el('h2', { id: 'panel-title' }, stageName(stage)),
        el('p', { className: 'meta' }, `Math helper: ${title(stage.math_tool)} · ${stage.math_tool.zh}`)),
      el('div', { className: 'panel-progress' },
        el('p', {}, el('strong', {}, `${done} / ${total}`), ' core modules', marked ? ' · stage marked complete' : ''),
        bar(done, total, `${done} of ${total} core modules completed`),
        el('p', { className: `status-pill status-${status}` }, `${statusIcon(status)} ${STATUS_LABEL[status]}`))),
    el('div', { className: 'objectives' }, el('h3', {}, 'Learning objectives'), el('ul', {}, stage.objectives.map(text => el('li', {}, text)))),
    moduleCards(stage),
    extensions ? el('p', { className: 'meta' }, `+ ${extensions} more world module${extensions > 1 ? 's' : ''} inside this stage.`) : '',
    el('div', { className: 'panel-foot' }, link(stageHref(stage), `Open Stage ${pad(stage.number)} →`, { className: 'button-link' }), currentStageActions(stage)),
    stageNeighbours(stage));
}
function recentList() {
  const items = [...state.data.modules].sort((a, b) => (b.updated_at || '').localeCompare(a.updated_at || '') || a.id.localeCompare(b.id)).slice(0, 5);
  if (!items.length) return '';
  return el('section', { className: 'recent' }, el('h2', { className: 'small-heading' }, icon('sakura', { size: 22 }), 'Recently added'),
    el('ul', { className: 'compact-list' }, items.map(module => { const label = moduleLabel(module); return el('li', {}, link(label.href, label.text), el('span', { className: 'meta' }, ` · ${module.updated_at}`)); })));
}
let backupFlash = '';
export function backupPanel() {
  const status = el('p', { className: 'meta', 'aria-live': 'polite' }, backupFlash);
  const reopen = Boolean(backupFlash);
  backupFlash = '';
  const exportButton = el('button', { type: 'button' }, '⬇ Export progress (JSON)');
  exportButton.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(exportAll(), null, 2)], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: `jugglejapan-progress-${new Date().toISOString().slice(0, 10)}.json` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    status.textContent = 'Backup file created.';
  });
  const file = el('input', { type: 'file', accept: 'application/json,.json', className: 'sr-only', id: 'import-file' });
  file.addEventListener('change', async () => {
    const chosen = file.files?.[0];
    if (!chosen) return;
    try {
      const error = importAll(JSON.parse(await chosen.text()));
      status.textContent = error || 'Progress restored. A copy of the previous progress was kept in this browser.';
      if (!error) { backupFlash = status.textContent; refresh(); }
    } catch (_) { status.textContent = 'Could not read that file as JSON.'; }
  });
  return el('details', { className: 'backup', open: reopen ? '' : null }, el('summary', {}, 'Save or restore my progress'),
    el('p', {}, 'Progress lives only in this browser. If you change device, browser or site address, export a backup here and import it there.'),
    storageAvailable() ? '' : el('p', { className: 'notice' }, 'This browser is not allowing local storage, so progress will be lost when you close the page. Export before leaving.'),
    el('div', { className: 'stage-actions' }, exportButton, el('label', { for: 'import-file', className: 'file-button', tabindex: '0', role: 'button', onkeydown: event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); file.click(); } } }, '⬆ Import a backup'), file),
    status);
}

export function journeyHome(number) {
  const progress = getProgress();
  const requested = stageByNumber(number);
  if (requested) setViewed(requested.number, null);
  const viewed = requested || stageByNumber(progress.last_viewed_stage) || stageByNumber(progress.current_stage);
  return el('div', { className: 'journey-home' }, journeySummary(), stageMap(viewed.number), stagePanel(viewed), recentList(), backupPanel(),
    el('p', { className: 'disclaimer' }, journey().disclaimer));
}

// ---- Stage page ---------------------------------------------------------------
function moduleNav(stage, activeSlug) {
  const items = stageModules(stage);
  const entry = item => el('li', {}, el('a', { href: `#/${stageHref(stage, item.slug)}`, className: `${item.developed ? '' : 'undeveloped'}${isModuleDone(item.id) ? ' done' : ''}`, 'aria-current': item.slug === activeSlug ? 'page' : null },
    el('span', { className: 'nav-state', 'aria-hidden': 'true' }, isModuleDone(item.id) ? '✓' : item.developed ? '○' : '–'),
    el('span', { className: 'nav-code' }, item.code), el('span', {}, item.world ? item.title : item.label),
    item.core ? '' : el('span', { className: 'ext-badge' }, 'extra')));
  const fixed = slug => items.filter(item => item.slug === slug).map(entry);
  const worlds = [1, 2, 3].map(number => {
    const list = items.filter(item => item.world === number);
    const world = worldByNumber(number);
    return el('li', {}, el('details', { open: '' }, el('summary', {}, icon(WORLD_ICONS[number], { size: 18 }), `World ${number} · ${world.title}`), el('ul', {}, list.map(entry))));
  });
  const { done, total } = stageStatus(stage);
  const nav = el('nav', { className: 'module-nav', 'aria-label': `Stage ${pad(stage.number)} modules` },
    el('ul', {}, el('li', {}, el('a', { href: `#/${stageHref(stage)}`, 'aria-current': activeSlug ? null : 'page' }, el('span', { className: 'nav-state', 'aria-hidden': 'true' }, '◇'), el('span', {}, 'Stage overview'))),
      fixed('initial'), fixed('reinforcement'), worlds, fixed('review')));
  const details = el('details', { className: 'module-nav-wrap' }, el('summary', {}, `Stage ${pad(stage.number)} · ${title(stage.title)} — ${done}/${total}`), nav);
  if (window.matchMedia('(min-width: 900px)').matches) details.open = true;
  return el('aside', { className: 'stage-aside' }, details);
}
const breadcrumb = (stage, item) => el('nav', { className: 'breadcrumb', 'aria-label': 'Breadcrumb' },
  link('journey', 'Journey 01'), ' / ', el('span', {}, stage.level), ' / ', link(stageHref(stage), `Stage ${pad(stage.number)}`), item ? [' / ', el('span', { 'aria-current': 'page' }, `${item.code} ${item.world ? item.title : item.label}`)] : '');

function relatedTools(stage) {
  const notes = stage.related_knowledge_ids.map(id => byId('knowledge', id)).filter(Boolean);
  const labs = stage.related_lab_ids.map(id => byId('labs', id)).filter(Boolean);
  if (!notes.length && !labs.length) return '';
  return el('section', { className: 'related-box' }, el('h3', {}, icon('dango', { size: 22 }), 'Related knowledge & tools'),
    el('ul', { className: 'compact-list' }, ...notes.map(note => el('li', {}, '📜 ', link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title)))),
      ...labs.map(lab => el('li', {}, '🍡 ', link(`labs/${encodeURIComponent(lab.id)}`, title(lab.title))))));
}
function stageOverview(stage) {
  const { status, marked, done, total } = stageStatus(stage);
  const markButton = el('button', { type: 'button', 'data-focus': 'stage-mark', 'aria-pressed': String(marked) }, marked ? '✓ Stage marked complete — undo' : 'I have reviewed this stage: mark it complete');
  markButton.addEventListener('click', () => { setStageMarked(stage.id, !marked); refresh(); });
  const prereqs = stage.recommended_prerequisites.map(id => state.data.stages.find(item => item.id === id)).filter(Boolean);
  return el('div', {},
    el('p', { className: 'eyebrow' }, `Journey 01 / ${stage.level} / Stage ${pad(stage.number)}`),
    el('h1', { className: 'stage-title' }, title(stage.title)),
    el('p', { className: 'stage-subtitle' }, el('span', { lang: 'zh-Hans' }, stage.title.zh), stage.title.ja ? [' · ', el('span', { lang: 'ja' }, stage.title.ja)] : ''),
    el('div', { className: 'stage-meta' }, levelBadge(stage), el('span', { className: `status-pill status-${status}` }, `${statusIcon(status)} ${STATUS_LABEL[status]}`),
      el('span', {}, `Core progress: ${done} / ${total}`), el('span', {}, `Math helper: ${title(stage.math_tool)} · ${stage.math_tool.zh}`)),
    el('div', { className: 'objectives' }, el('h3', {}, 'Learning objectives'), el('ul', {}, stage.objectives.map(text => el('li', {}, text)))),
    prereqs.length ? el('p', { className: 'meta' }, 'Recommended before this (not required): ', ...prereqs.flatMap((item, i) => [i ? ', ' : '', link(stageHref(item), `Stage ${pad(item.number)} ${title(item.title)}`)])) : '',
    moduleCards(stage), relatedTools(stage),
    el('div', { className: 'panel-foot' }, currentStageActions(stage), markButton),
    el('p', { className: 'meta' }, 'A stage completes automatically when all six core modules are marked. You can also mark it yourself after reviewing it; nothing is ever locked.'));
}
function moduleView(stage, item) {
  const root = el('div', {});
  const done = isModuleDone(item.id);
  const world = item.world ? worldByNumber(item.world) : null;
  root.append(el('p', { className: 'eyebrow' }, item.world ? [icon(WORLD_ICONS[item.world], { size: 16 }), ` World ${item.world} · ${world.title} · ${item.code}`] : `Module ${item.code}`),
    el('h1', { className: 'module-title' }, item.developed ? item.title : `${item.code} ${item.label}`),
    item.module?.title?.zh ? el('p', { className: 'stage-subtitle', lang: 'zh-Hans' }, item.module.title.zh) : '',
    el('div', { className: 'stage-meta' }, el('span', { className: item.core ? 'core-badge' : 'ext-badge' }, item.core ? 'Core module' : 'Extension'),
      item.module?.register ? el('span', { className: 'register-badge' }, `Register: ${item.module.register}`) : '',
      el('span', {}, done ? '✓ Completed' : item.developed ? '○ Not completed yet' : '— Content not yet developed')));
  if (!item.developed) {
    root.append(el('div', { className: 'placeholder' }, icon('sakura', { size: 40 }),
      el('p', {}, el('strong', {}, 'Content not yet developed.'), ' This module will grow with your learning journey.'),
      el('p', { className: 'translation-zh', lang: 'zh-Hans' }, '本模块内容尚未开发，会随着你的学习逐步充实。'),
      el('p', { className: 'meta' }, 'It cannot be marked complete until it holds real learning material. You can still mark the whole stage complete from the stage overview.')),
    relatedTools(stage));
    return root;
  }
  if (item.module.summary) root.append(el('p', { className: 'module-summary' }, item.module.summary));
  const ctx = { stage, module: item.module };
  const body = el('div', { className: 'module-body' });
  for (const block of item.module.blocks) body.append(renderBlock(block, ctx));
  root.append(body);
  const toggle = el('button', { type: 'button', 'data-focus': 'module-done', className: done ? 'done-button is-done' : 'done-button', 'aria-pressed': String(done) }, done ? '✓ Completed — tap to undo' : 'Mark this module complete');
  toggle.addEventListener('click', () => { setModuleDone(item.id, !done); refresh(); });
  root.append(el('div', { className: 'complete-box' }, toggle, el('span', { className: 'meta' }, item.core ? 'Counts towards this stage’s 6 core modules.' : 'Extension module: tracked separately, never lowers stage progress.')));
  return root;
}
export function stagePage(number, slug) {
  const stage = stageByNumber(number);
  if (!stage) return null;
  const items = stageModules(stage);
  const item = slug ? items.find(entry => entry.slug === slug) : null;
  if (slug && !item) return null;
  setViewed(stage.number, slug || null);
  const article = el('article', { className: 'module-view' }, breadcrumb(stage, item), item ? moduleView(stage, item) : stageOverview(stage));
  const order = [null, ...items.map(entry => entry.slug)];
  const position = order.indexOf(slug || null);
  const label = s => s === null ? 'Stage overview' : (entry => `${entry.code} ${entry.world ? entry.title : entry.label}`)(items.find(entry => entry.slug === s));
  article.append(el('nav', { className: 'module-pager', 'aria-label': 'Previous and next module' },
    position > 0 ? link(stageHref(stage, order[position - 1]), `← ${label(order[position - 1])}`, { className: 'pill-link' }) : el('span'),
    position < order.length - 1 ? link(stageHref(stage, order[position + 1]), `${label(order[position + 1])} →`, { className: 'pill-link' }) : el('span')),
  stageNeighbours(stage, 'stage'));
  return el('div', { className: 'stage-layout' }, moduleNav(stage, slug), article);
}

// ---- Worlds -----------------------------------------------------------------
export function worldsPage(worldId) {
  const filterWorld = el('select', { 'aria-label': 'World' }, el('option', { value: '' }, 'All three worlds'), state.data.worlds.map(world => el('option', { value: String(world.number) }, `World ${world.number} · ${world.title}`)));
  const filterLevel = el('select', { 'aria-label': 'Level' }, el('option', { value: '' }, 'All levels'), ['N5', 'N4', 'N3'].map(level => el('option', { value: level }, level)));
  const keyword = el('input', { type: 'search', placeholder: 'Keyword · キーワード', 'aria-label': 'Filter by keyword' });
  const preset = state.data.worlds.find(world => world.id === worldId);
  if (preset) filterWorld.value = String(preset.number);
  const results = el('div', {});
  const worldModules = state.data.modules.filter(module => module.kind === 'world');
  function update() {
    const needle = keyword.value.trim().toLowerCase();
    results.replaceChildren(...state.data.worlds.filter(world => !filterWorld.value || String(world.number) === filterWorld.value).map(world => {
      const modules = worldModules.filter(module => module.world === world.number).filter(module => {
        const stage = state.data.stages.find(item => item.id === module.stage_id);
        if (filterLevel.value && stage.level !== filterLevel.value) return false;
        if (!needle) return true;
        const words = (module.vocabulary_ids || []).map(id => byId('vocabulary', id)).filter(Boolean);
        return JSON.stringify([module.title, module.summary, title(stage.title), stage.title.zh, words]).toLowerCase().includes(needle);
      }).sort((a, b) => a.id.localeCompare(b.id));
      const notes = state.data.knowledge.filter(note => (note.worlds || []).includes(world.id));
      return el('section', { className: `world-section world-${world.number}` },
        el('div', { className: 'section-heading' }, el('h2', {}, icon(WORLD_ICONS[world.number], { size: 34 }), `World ${world.number} · ${world.title} `, el('span', { className: 'title-zh', lang: 'zh-Hans' }, world.title_zh))),
        el('p', {}, world.description),
        modules.length ? el('div', { className: 'world-modules' }, modules.map(module => {
          const label = moduleLabel(module);
          return el('article', { className: 'card world-module' }, el('p', { className: 'eyebrow' }, `Stage ${pad(label.stage.number)} · ${module.display_code}`),
            el('h3', {}, link(label.href, title(module.title))), el('p', { className: 'meta' }, `${title(label.stage.title)} · ${label.stage.level}`),
            module.vocabulary_ids?.length ? vocabGrid(module.vocabulary_ids.slice(0, 6), label.stage.number) : el('p', {}, module.summary || ''));
        })) : el('p', { className: 'empty' }, 'No world modules match yet. They appear here automatically as stages grow.'),
        notes.length ? el('p', { className: 'meta' }, 'Related knowledge notes: ', ...notes.flatMap((note, i) => [i ? ' · ' : '', link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title))])) : '');
    }));
  }
  for (const control of [filterWorld, filterLevel]) control.addEventListener('change', update);
  keyword.addEventListener('input', update);
  update();
  return el('div', {}, el('h1', { className: 'page-title' }, icon('fan', { size: 46 }), el('span', {}, 'Worlds')),
    el('p', {}, 'Another way to browse the Journey: every scene, word list and dialogue from the three worlds, by stage.'),
    el('div', { className: 'lab-controls' }, el('label', {}, 'World', filterWorld), el('label', {}, 'Level', filterLevel), el('label', {}, 'Keyword', keyword)), results);
}

// ---- Toolbox ----------------------------------------------------------------
const labIcons = { 'kana-matrix': 'fan', 'sentence-builder': 'bento', 'verb-matrix': 'dango', 'grammar-operators': 'lantern', 'dakuten-transform': 'sakura', 'mora-counter': 'furin' };
export function toolboxPage() {
  const labs = el('div', { className: 'grid' }, state.data.labs.map(lab => el('article', { className: 'card lab-card' },
    el('div', { className: 'card-icon' }, icon(labIcons[lab.id] || 'sparkle', { size: 48 })), el('h3', {}, link(`labs/${encodeURIComponent(lab.id)}`, title(lab.title))),
    el('p', {}, lab.description || ''), locationChips('labs', lab.id))));
  const notes = el('div', { className: 'grid' }, state.data.knowledge.map(note => el('article', { className: 'card note-card' },
    el('h3', {}, icon('sakura', { size: 20 }), link(`knowledge/${encodeURIComponent(note.id)}`, title(note.title))), note.title?.zh ? el('p', {}, note.title.zh) : '',
    el('p', { className: 'meta' }, note.summary || ''), locationChips('knowledge', note.id))));
  const vocabFilter = el('input', { type: 'search', placeholder: 'Filter words · 単語', 'aria-label': 'Filter vocabulary' });
  const vocabResults = el('div', {});
  const updateVocab = () => {
    const needle = vocabFilter.value.trim().toLowerCase();
    vocabResults.replaceChildren(vocabGrid(state.data.vocabulary.filter(word => !needle || JSON.stringify(word).toLowerCase().includes(needle)).map(word => word.id)));
  };
  vocabFilter.addEventListener('input', updateVocab); updateVocab();
  const section = (heading, iconName, ...content) => el('section', { className: 'section' }, el('div', { className: 'section-heading' }, el('h2', {}, icon(iconName, { size: 30 }), heading)), ...content);
  return el('div', {}, el('h1', { className: 'page-title' }, icon('dango', { size: 46 }), el('span', {}, 'Toolbox')),
    el('p', {}, 'Interactive tools, your knowledge library and reference lists. Each one is also linked from the stages that use it.'),
    section('Interactive tools · 実験', 'dango', labs),
    section('Knowledge library · 知識', 'scroll', el('p', {}, link('knowledge', 'Browse by category (grammar, vocabulary, writing…) →')), notes),
    section(`Vocabulary library · 単語 (${state.data.vocabulary.length})`, 'sakura', el('div', { className: 'lab-controls' }, vocabFilter), vocabResults),
    section('Kanji reference · 漢字', 'brush', el('p', { className: 'empty' }, 'Not yet developed. Kanji begin in Stage 05; this list will grow as kanji are added.')));
}
export function labLocations(id) { return locationChips('labs', id); }

// ---- Review -----------------------------------------------------------------
export function reviewPage() {
  const list = stages();
  const started = list.filter(stage => stageStatus(stage).status !== 'not-started');
  const progress = getProgress();
  const options = () => list.map(stage => el('option', { value: String(stage.number) }, `${pad(stage.number)} · ${title(stage.title)}`));
  const from = el('select', { 'aria-label': 'From stage' }, options());
  const to = el('select', { 'aria-label': 'To stage' }, options());
  let picked = null;
  const setRange = (a, b, chosen = null) => { from.value = String(a); to.value = String(b); picked = chosen; update(); };
  const practice = el('div', {});
  const quick = el('div', { className: 'stage-actions' });
  const quickButton = (label, fn) => { const button = el('button', { type: 'button', className: 'small-button' }, label); button.addEventListener('click', fn); quick.append(button); };
  if (started.length) quickButton(`Stages I have started (${started.length})`, () => setRange(started[0].number, started[started.length - 1].number, started));
  quickButton(`My current stage (${pad(progress.current_stage)})`, () => setRange(progress.current_stage, progress.current_stage));
  for (const part of journey().parts) quickButton(`${part.level} · ${title(part.title)}`, () => setRange(part.first, part.last));
  function update() {
    let a = Number(from.value); let b = Number(to.value);
    if (a > b) [a, b] = [b, a];
    const scope = picked || list.filter(stage => stage.number >= a && stage.number <= b);
    picked = null;
    const pool = stageVocabulary(scope);
    const ctx = { pool, scope: scope.map(stage => stage.id) };
    const blocks = [];
    if (scope.some(stage => stage.number === 1)) blocks.push(quiz({ mode: 'kana-romaji', script: 'hiragana', title: 'Hiragana recognition' }, ctx));
    if (scope.some(stage => stage.number === 2)) blocks.push(quiz({ mode: 'kana-romaji', script: 'katakana', title: 'Katakana recognition' }, ctx), quiz({ mode: 'hira-kata', title: 'Hiragana ↔ katakana' }, ctx));
    if (pool.length >= 4) blocks.push(quiz({ mode: 'meaning-word', title: `Vocabulary: meaning → word (${pool.length} words)` }, ctx), quiz({ mode: 'word-meaning', title: 'Vocabulary: word → meaning' }, ctx), quiz({ mode: 'listen-word', title: 'Vocabulary: listening', count: 8 }, ctx));
    const reviews = scope.map(stage => stageModules(stage).find(item => item.slug === 'review')).filter(item => item?.developed);
    practice.replaceChildren(el('p', { className: 'meta' }, `Scope: ${scope.length} stage${scope.length === 1 ? '' : 's'} (${scope.map(stage => pad(stage.number)).join(', ')}).`),
      ...(blocks.length ? blocks : [el('p', { className: 'empty' }, 'No practice material has been developed for these stages yet. Practice appears here as their modules grow.')]),
      reviews.length ? el('p', {}, 'Full stage assessments: ', ...reviews.flatMap((item, i) => [i ? ' · ' : '', link(stageHref(item.stage, 'review'), `Stage ${pad(item.stage.number)} ${item.title}`)])) : '');
  }
  from.addEventListener('change', update); to.addEventListener('change', update);
  const first = started[0]?.number || progress.current_stage;
  const last = started[started.length - 1]?.number || progress.current_stage;
  from.value = String(first); to.value = String(last); picked = started.length ? started : null;
  update();
  const history = [...progress.assessments].reverse().slice(0, 12);
  const stageLabel = id => { const stage = state.data.stages.find(item => item.id === id); return stage ? `Stage ${pad(stage.number)}` : 'Mixed review'; };
  return el('div', {}, el('h1', { className: 'page-title' }, icon('daruma', { size: 46 }), el('span', {}, 'Review')),
    el('p', {}, 'Choose any stages and practise at your own pace. Nothing here has a timer or a deadline.'),
    el('section', { className: 'panel' }, el('h2', { className: 'small-heading' }, 'Choose what to review'), quick,
      el('div', { className: 'lab-controls' }, el('label', {}, 'From', from), el('label', {}, 'To', to)), practice),
    el('section', { className: 'section' }, el('h2', { className: 'small-heading' }, icon('daruma', { size: 24 }), 'Error notebook · 七転び八起き'),
      ...state.data.errors.map(error => el('article', { className: 'panel error-card' }, el('p', { className: 'eyebrow' }, `${error.category} · ${error.date}`),
        el('h3', { lang: 'ja' }, el('s', {}, error.incorrect), ' → ', error.correct), el('p', {}, error.english), el('p', {}, error.explanation),
        locationChips('knowledge', (error.knowledge_ids || [])[0])))),
    el('section', { className: 'section' }, el('h2', { className: 'small-heading' }, icon('scroll', { size: 24 }), 'My recent checks'),
      history.length ? el('ul', { className: 'compact-list' }, history.map(record => el('li', {}, `${record.at.slice(0, 10)} · ${stageLabel(record.stage_id)} · ${record.quiz} · `, el('strong', {}, `${record.score} / ${record.total}`))))
        : el('p', { className: 'empty' }, 'No checks yet. Results stay on this device.')),
    backupPanel());
}
export { CORE_SLUGS, slugOf, sentence };
