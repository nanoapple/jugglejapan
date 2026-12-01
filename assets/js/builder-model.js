import { el } from './components.js';

export function renderBuilderModel(root) {
  const pair = root.querySelector('[aria-label="Object and verb"]');
  const form = root.querySelector('[aria-label="Verb form"]');
  if (!pair || !form) return;
  const transformation = el('p', { 'aria-live': 'polite' });
  function update() {
    const predicate = root.querySelector('.segment.predicate')?.cloneNode(true);
    if (!predicate) return;
    predicate.querySelectorAll('rt').forEach(reading => reading.remove());
    const dictionary = pair.selectedOptions[0].textContent.split('を').pop();
    transformation.textContent = `${dictionary} → ${predicate.textContent} (${form.selectedOptions[0].textContent})`;
  }
  pair.addEventListener('change', update);
  form.addEventListener('change', update);
  root.append(el('section', { className: 'section callout' },
    el('strong', {}, 'Simplified learning model'),
    el('p', {}, 'S = (X + は) + (Y + を) + V; V = f(T, P, F). Here + joins text, T is tense, P polarity, and F formality. Context and irregular forms matter; this is not a complete grammar.'),
    transformation));
  update();
}
