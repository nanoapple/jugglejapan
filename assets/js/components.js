export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value == null) continue;
    if (key === 'className' || key === 'textContent') node[key] = value;
    else if (key.startsWith('on') && typeof value === 'function') node.addEventListener(key.slice(2).toLowerCase(), value);
    else node.setAttribute(key, value);
  }
  for (const child of children.flat()) {
    if (child != null) node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return node;
}

const defaults = { furigana: true, romaji: false, chinese: true, english: false };
export function setupPreferences() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem('jugglejapan-preferences') || '{}') || {}; } catch (_) { /* storage is optional */ }
  const prefs = { ...defaults };
  for (const key of Object.keys(defaults)) if (typeof saved[key] === 'boolean') prefs[key] = saved[key];
  const container = document.getElementById('preferences');
  for (const [key, label] of Object.entries({ furigana: 'Furigana', romaji: 'Romaji', chinese: '中文', english: 'English' })) {
    const input = el('input', { type: 'checkbox' });
    input.checked = prefs[key];
    input.addEventListener('change', () => {
      prefs[key] = input.checked;
      apply();
      try { localStorage.setItem('jugglejapan-preferences', JSON.stringify(prefs)); } catch (_) { /* storage is optional */ }
    });
    container.append(el('label', {}, input, ` ${label}`));
  }
  function apply() {
    for (const key of Object.keys(defaults)) document.body.classList.toggle(`hide-${key}`, !prefs[key]);
  }
  apply();
}

export function setupTooltip() {
  const tooltip = document.getElementById('tooltip');
  let active = null;
  function close() {
    if (active) active.removeAttribute('aria-describedby');
    active = null;
    tooltip.hidden = true;
  }
  function open(target) {
    if (active && active !== target) active.removeAttribute('aria-describedby');
    active = target;
    tooltip.replaceChildren();
    for (const [key, label] of [['meaning', 'English'], ['reading', 'Reading'], ['romaji', 'Romaji'], ['role', 'Role'], ['register', 'Register'], ['explanation', 'Note']]) {
      if (target.dataset[key]) tooltip.append(el('p', {}, el('strong', {}, `${label}: `), target.dataset[key]));
    }
    target.setAttribute('aria-describedby', 'tooltip');
    tooltip.hidden = false;
    const box = target.getBoundingClientRect();
    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    tooltip.style.left = `${Math.max(12, Math.min(box.left, innerWidth - width - 12))}px`;
    tooltip.style.top = `${box.bottom + height + 10 <= innerHeight ? box.bottom + 6 : Math.max(8, box.top - height - 6)}px`;
  }
  document.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    const target = event.target.closest('[data-meaning]');
    if (target) open(target);
  });
  document.addEventListener('pointerout', event => {
    if (event.pointerType !== 'touch' && active && !active.contains(event.relatedTarget) && !tooltip.contains(event.relatedTarget)) close();
  });
  document.addEventListener('focusin', event => {
    const target = event.target.closest('[data-meaning]');
    if (target) open(target);
  });
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-meaning]');
    if (target) { if (active === target && event.detail !== 0 && !tooltip.hidden) close(); else open(target); }
    else if (!tooltip.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  window.addEventListener('scroll', close, true);
  window.addEventListener('resize', close);
}

export function speech(text) {
  const button = el('button', { type: 'button', 'aria-label': `Read aloud: ${text}` }, '♪ Listen');
  const synth = window.speechSynthesis;
  const refresh = () => {
    const voice = synth?.getVoices().find(v => /^ja(?:-|$)/i.test(v.lang));
    button.disabled = !voice;
    button.title = voice ? 'Read aloud in Japanese' : 'No Japanese voice is available on this device.';
  };
  if (!synth || !window.SpeechSynthesisUtterance) { button.disabled = true; button.title = 'Speech is not supported on this device.'; return button; }
  refresh();
  synth.addEventListener('voiceschanged', refresh, { once: true });
  button.addEventListener('click', () => {
    const voice = synth.getVoices().find(v => /^ja(?:-|$)/i.test(v.lang));
    if (!voice) { refresh(); return; }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ja-JP';
    utterance.voice = voice;
    synth.cancel();
    synth.speak(utterance);
  });
  return button;
}

export function sentence(item) {
  const line = el('div', { className: 'japanese', lang: 'ja' });
  for (const part of item.segments || []) {
    if (!part.english) { line.append(document.createTextNode(part.text)); continue; }
    const button = el('button', { type: 'button', className: `segment ${part.role || ''}`, 'data-meaning': part.english,
      'data-reading': part.reading, 'data-romaji': part.romaji, 'data-role': part.role, 'data-register': part.register || item.register,
      'data-explanation': part.explanation });
    if (part.ruby?.length) {
      for (const piece of part.ruby) {
        if (piece.reading) button.append(el('ruby', {}, piece.base, el('rt', {}, piece.reading)));
        else button.append(document.createTextNode(piece.base));
      }
    } else button.append(document.createTextNode(part.text));
    const wrap = el('span', { className: 'segment-wrap' }, button);
    if (part.romaji) wrap.append(el('span', { className: 'romaji' }, part.romaji));
    line.append(wrap);
  }
  if (!item.segments?.length) line.textContent = item.japanese || '';
  const result = el('div', { className: 'sentence' }, line);
  if (item.chinese) result.append(el('p', { className: 'translation-zh' }, item.chinese));
  if (item.english) result.append(el('p', { className: 'translation-en' }, item.english));
  if (item.japanese) result.append(speech(item.japanese));
  return result;
}
