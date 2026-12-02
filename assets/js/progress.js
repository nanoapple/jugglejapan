// Learning progress for Journey 01, stored only in this browser (localStorage).
// Nothing here is inferred from page visits: modules and stages are completed
// only when the learner marks them. Export / import keeps a portable backup.
import { CORE_SLUGS } from './state.js';

const KEY = 'jugglejapan-journey';
const PREFIX = 'jugglejapan-';
const blank = () => ({
  version: 1, journey_id: 'journey-01', current_stage: 1, last_viewed_stage: null, last_viewed_module: null,
  completed_modules: {}, completed_stages: {}, assessments: [], review_records: [],
});
let progress = load();
let storageOk = true;

function load() {
  const base = blank();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    return sanitize(saved, base);
  } catch (_) { return base; }
}
function sanitize(saved, base = blank()) {
  if (!saved || typeof saved !== 'object') return base;
  const result = { ...base, ...saved };
  const number = value => Number.isInteger(value) && value >= 1 && value <= 60 ? value : null;
  result.current_stage = number(saved.current_stage) || 1;
  result.last_viewed_stage = number(saved.last_viewed_stage);
  for (const key of ['completed_modules', 'completed_stages']) if (!saved[key] || typeof saved[key] !== 'object' || Array.isArray(saved[key])) result[key] = {};
  for (const key of ['assessments', 'review_records']) if (!Array.isArray(saved[key])) result[key] = [];
  return result;
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(progress)); storageOk = true; } catch (_) { storageOk = false; }
}
const today = () => new Date().toISOString().slice(0, 10);

export const getProgress = () => progress;
export const storageAvailable = () => { try { localStorage.setItem(`${PREFIX}probe`, '1'); localStorage.removeItem(`${PREFIX}probe`); return storageOk; } catch (_) { return false; } };
export function setCurrentStage(number) { progress.current_stage = number; save(); }
export function setViewed(number, slug = null) {
  if (progress.last_viewed_stage === number && progress.last_viewed_module === slug) return;
  progress.last_viewed_stage = number; progress.last_viewed_module = slug; save();
}
export const isModuleDone = id => Boolean(progress.completed_modules[id]);
export function setModuleDone(id, done) {
  if (done) progress.completed_modules[id] = today(); else delete progress.completed_modules[id];
  save();
}
export const isStageMarked = id => Boolean(progress.completed_stages[id]);
export function setStageMarked(id, done) {
  if (done) progress.completed_stages[id] = today(); else delete progress.completed_stages[id];
  save();
}
export function recordAssessment(record) {
  progress.assessments.push({ ...record, at: new Date().toISOString() });
  if (progress.assessments.length > 500) progress.assessments = progress.assessments.slice(-500);
  save();
}

/**
 * Stage status from real records only. A stage is completed when its six core
 * modules are marked, or when the learner marked the whole stage after review.
 * Extension modules never reduce progress.
 */
export function stageStatus(stage) {
  const coreIds = CORE_SLUGS.map(slug => `${stage.id}-${slug}`);
  const done = coreIds.filter(isModuleDone).length;
  const marked = isStageMarked(stage.id);
  const touched = Object.keys(progress.completed_modules).some(id => id.startsWith(`${stage.id}-`)) ||
    progress.assessments.some(record => record.stage_id === stage.id);
  const status = marked || done === coreIds.length ? 'completed' : touched ? 'in-progress' : 'not-started';
  return { done, total: coreIds.length, marked, status };
}
export const STATUS_LABEL = { 'not-started': 'Not started', 'in-progress': 'In progress', completed: 'Completed' };

/** Everything JuggleJapan keeps in this browser, as one portable JSON object. */
export function exportAll() {
  const storage = {};
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX) && key !== KEY) storage[key] = localStorage.getItem(key);
    }
  } catch (_) { /* storage is optional */ }
  return { app: 'JuggleJapan', format: 1, exported_at: new Date().toISOString(), journey: progress, storage };
}
/** Restore a backup made by exportAll. Returns an error message, or '' on success. */
export function importAll(backup) {
  if (!backup || backup.app !== 'JuggleJapan' || typeof backup.journey !== 'object') return 'This file is not a JuggleJapan backup.';
  try { localStorage.setItem(`${PREFIX}backup-before-import`, JSON.stringify(exportAll())); } catch (_) { /* optional */ }
  progress = sanitize(backup.journey);
  save();
  try {
    for (const [key, value] of Object.entries(backup.storage || {})) {
      if (key.startsWith(PREFIX) && typeof value === 'string' && key !== `${PREFIX}backup-before-import`) localStorage.setItem(key, value);
    }
  } catch (_) { /* optional */ }
  return storageOk ? '' : 'Imported for this visit only: this browser is not allowing local storage.';
}
