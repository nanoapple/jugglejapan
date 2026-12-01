import { el } from './components.js';

const stems = [
  ['使う', '使わ', '使い'], ['買う', '買わ', '買い'],
  ['書く', '書か', '書き'], ['読む', '読ま', '読み'],
  ['話す', '話さ', '話し'], ['待つ', '待た', '待ち'],
  ['帰る', '帰ら', '帰り'], ['行く', '行か', '行き']
];

export function renderCompatibility(root) {
  const verb = el('select', { 'aria-label': 'Compatibility verb' }, stems.map(([name], index) => el('option', { value: index }, name)));
  const stem = el('select', { 'aria-label': 'Stem row' }, el('option', { value: '1' }, 'A row'), el('option', { value: '2' }, 'I row'));
  const suffix = el('select', { 'aria-label': 'Suffix' }, ...['ない', 'ます', 'ません'].map(value => el('option', { value }, value)));
  const output = el('p', { 'aria-live': 'polite' });
  function update() {
    const row = Number(stem.value);
    const valid = row === 1 ? suffix.value === 'ない' : suffix.value !== 'ない';
    const combination = stems[Number(verb.value)][row] + suffix.value;
    output.textContent = `${combination} — ${valid ? 'compatible · 合法' : 'incompatible · 不合法'}`;
    output.style.color = valid ? 'var(--success)' : 'var(--error)';
  }
  for (const control of [verb, stem, suffix]) control.addEventListener('change', update);
  root.append(
    el('section', { className: 'section panel' },
      el('h2', {}, 'Stem–suffix compatibility'),
      el('p', {}, 'This comparison covers only these godan stems and the three selected endings. A-row stems can also combine with other appropriate auxiliaries, such as れる and せる.'),
      el('p', {}, 'For verbs ending in う, the A-row changes to わ: 使う → 使わ, not 使あ.'),
      el('div', { className: 'lab-controls' },
        el('label', {}, 'Verb', verb), el('label', {}, 'Stem row', stem), el('label', {}, 'Suffix', suffix)),
      output));
  update();
}
