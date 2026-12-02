// Shared, read-only access to the loaded content index and the Journey model.
import { el } from './components.js';

export const state = { data: null, modulesByStage: new Map() };

export const title = value => typeof value === 'string' ? value : value?.en || value?.zh || '';
export const byId = (kind, id) => state.data[kind].find(item => item.id === id);
export const link = (path, label, attrs = {}) => el('a', { href: `#/${path}`, ...attrs }, label);
export const pad = number => String(number).padStart(2, '0');

// The six core modules every stage has, in learning order. Their slugs are stable IDs.
export const CORE_SLUGS = ['initial', 'reinforcement', 'w1-01', 'w2-01', 'w3-01', 'review'];
const CORE_INFO = {
  initial: { code: '01', label: 'Initial Learning', zh: '初步学习' },
  reinforcement: { code: '02', label: 'Reinforcement', zh: '强化学习' },
  'w1-01': { code: 'W1.1', label: 'Japan Explorer', zh: '日本探索', world: 1 },
  'w2-01': { code: 'W2.1', label: 'Manga Decoder', zh: '漫画解码', world: 2 },
  'w3-01': { code: 'W3.1', label: 'Inner Voice', zh: '内心之声', world: 3 },
  review: { code: '06', label: 'Review & Assessment', zh: '复习与评测' },
};
export const WORLD_ICONS = { 1: 'torii', 2: 'cat', 3: 'moon' };

export function prepare(data) {
  state.data = data;
  state.modulesByStage = new Map();
  for (const module of data.modules) {
    if (!state.modulesByStage.has(module.stage_id)) state.modulesByStage.set(module.stage_id, []);
    state.modulesByStage.get(module.stage_id).push(module);
  }
}

export const journey = () => state.data.journeys.find(item => item.id === 'journey-01');
export const stages = () => state.data.stages.filter(stage => stage.journey_id === 'journey-01').sort((a, b) => a.number - b.number);
export const stageByNumber = number => stages().find(stage => stage.number === Number(number));
export const stageById = id => state.data.stages.find(stage => stage.id === id);
export const worldByNumber = number => state.data.worlds.find(world => world.number === Number(number));
export const partOf = stage => journey().parts.find(part => stage.number >= part.first && stage.number <= part.last);

export const slugOf = module => module.kind === 'world' ? `w${module.world}-${pad(module.sequence)}` : module.kind;
const orderKey = slug => slug === 'initial' ? 0 : slug === 'reinforcement' ? 1 : slug === 'review' ? 9 : 2;

/**
 * All modules of a stage in learning order: the six core modules (developed or
 * placeholders) plus every extension module that exists. Extensions appear
 * automatically when a new content file is added.
 */
export function stageModules(stage) {
  const developed = new Map((state.modulesByStage.get(stage.id) || []).map(module => [slugOf(module), module]));
  const slugs = new Set([...CORE_SLUGS, ...developed.keys()]);
  return [...slugs].sort((a, b) => orderKey(a) - orderKey(b) || a.localeCompare(b)).map(slug => {
    const module = developed.get(slug);
    const info = CORE_INFO[slug];
    const world = module?.world || info?.world || null;
    return {
      slug, id: `${stage.id}-${slug}`, stage, module, developed: Boolean(module),
      core: CORE_SLUGS.includes(slug), world,
      code: module?.display_code || info?.code || slug,
      label: info?.label || worldByNumber(world)?.title || slug,
      zh: info?.zh || '',
      title: module ? title(module.title) : info?.label || slug,
    };
  });
}
export const developedCount = stage => (state.modulesByStage.get(stage.id) || []).length;

/** Vocabulary IDs used anywhere in the given stages' modules, de-duplicated. */
export function stageVocabulary(stageList) {
  const ids = new Set();
  for (const stage of stageList) {
    for (const module of state.modulesByStage.get(stage.id) || []) {
      for (const id of module.vocabulary_ids || []) ids.add(id);
      for (const block of module.blocks || []) if (block.type === 'vocab') for (const id of block.ids || []) ids.add(id);
    }
  }
  return [...ids].filter(id => byId('vocabulary', id));
}

/** Where a record lives in the Journey: modules that use it, plus stages that list it. */
export function locationsOf(kind, id) {
  const modules = state.data.modules.filter(module => {
    if (kind === 'vocabulary') return (module.vocabulary_ids || []).includes(id) || module.blocks.some(block => block.type === 'vocab' && block.ids?.includes(id));
    if (kind === 'knowledge') return (module.related_knowledge_ids || []).includes(id) || module.blocks.some(block => block.type === 'knowledge' && block.id === id);
    if (kind === 'labs') return (module.lab_ids || []).includes(id) || module.blocks.some(block => block.type === 'lab' && block.id === id);
    return false;
  });
  const field = kind === 'knowledge' ? 'related_knowledge_ids' : kind === 'labs' ? 'related_lab_ids' : null;
  const stageList = field ? stages().filter(stage => (stage[field] || []).includes(id)) : [];
  return { modules, stages: stageList };
}

export function moduleLabel(module) {
  const stage = stageById(module.stage_id);
  const slug = slugOf(module);
  const code = module.display_code || CORE_INFO[slug]?.code || slug;
  return { stage, slug, text: `Stage ${pad(stage.number)} · ${code} ${title(module.title)}`, href: `stage/${pad(stage.number)}/${slug}` };
}

/** Small chips linking to every Journey location of a record. */
export function locationChips(kind, id) {
  const { modules, stages: stageList } = locationsOf(kind, id);
  const chips = new Map();
  for (const module of modules) { const label = moduleLabel(module); chips.set(label.href, label.text); }
  for (const stage of stageList) {
    const href = `stage/${pad(stage.number)}`;
    if (![...chips.keys()].some(key => key.startsWith(`${href}/`))) chips.set(href, `Stage ${pad(stage.number)} · ${title(stage.title)}`);
  }
  if (!chips.size) return '';
  return el('div', { className: 'location-chips' }, el('span', { className: 'meta' }, 'In the Journey:'),
    ...[...chips].map(([href, text]) => link(href, text, { className: 'chip' })));
}
