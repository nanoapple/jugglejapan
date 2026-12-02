import { icon } from './icons.js';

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
  container.append(speedControl());
}

// Speech speed. 1 is the browser's normal pace, which is hard to follow while
// learning, so the default is noticeably slower. The choice is remembered.
const RATE_KEY = 'jugglejapan-speech-rate';
const DEFAULT_RATE = 0.7;
const rates = [[0.5, 'とてもゆっくり · Very slow'], [0.6, 'もっとゆっくり · Slower'], [0.7, 'ゆっくり · Slow'], [0.85, 'すこしゆっくり · A little slow'], [1, 'ふつう · Normal']];
export function getSpeechRate() {
  let value = NaN;
  try { value = Number(localStorage.getItem(RATE_KEY)); } catch (_) { /* storage is optional */ }
  return rates.some(([rate]) => rate === value) ? value : DEFAULT_RATE;
}
function speedControl() {
  const select = el('select', { id: 'speech-rate' }, rates.map(([rate, label]) => el('option', { value: String(rate) }, label)));
  select.value = String(getSpeechRate());
  select.addEventListener('change', () => {
    try { localStorage.setItem(RATE_KEY, select.value); } catch (_) { /* storage is optional */ }
  });
  return el('span', { className: 'speed-control' },
    el('label', { for: 'speech-rate' }, icon('furin', { size: 18 }), ' 話す速さ · Voice speed '), select,
    speech('こんにちは。ゆっくり話しますね。', 'Try'), voiceControl());
}

// Anything with a meaning or a sound gets the shared hover / focus / tap explanation.
const TIP = '[data-meaning], [data-sound]';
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
    for (const [key, label] of [['sound', 'Sound'], ['meaning', 'English'], ['reading', 'Reading'], ['romaji', 'Romaji'], ['role', 'Role'], ['register', 'Register'], ['explanation', 'Note'], ['preview', 'Preview']]) {
      if (target.dataset[key]) tooltip.append(el('p', {}, el('strong', {}, `${label}: `), target.dataset[key]));
    }
    if (target.dataset.speak && !canSpeak()) tooltip.append(el('p', { className: 'tooltip-note' }, 'No Japanese voice on this device, so it cannot be read aloud.'));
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
    const target = event.target.closest(TIP);
    if (target) open(target);
  });
  document.addEventListener('pointerout', event => {
    if (event.pointerType !== 'touch' && active && !active.contains(event.relatedTarget) && !tooltip.contains(event.relatedTarget)) close();
  });
  document.addEventListener('focusin', event => {
    const target = event.target.closest(TIP);
    if (target) open(target);
    else if (!tooltip.contains(event.target)) close();
  });
  document.addEventListener('click', event => {
    const target = event.target.closest(TIP);
    if (target?.dataset.speak) speakText(target.dataset.speak);
    if (target) open(target);
    else if (!tooltip.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  window.addEventListener('scroll', close, true);
  window.addEventListener('resize', close);
  window.addEventListener('hashchange', close);
}

const synth = window.speechSynthesis;
const VOICE_KEY = 'jugglejapan-voice';
// Android reports ja_JP, most browsers ja-JP: accept both.
const isJapanese = voice => /^ja(?:[-_]|$)/i.test(voice.lang);
export const japaneseVoices = () => (synth && window.SpeechSynthesisUtterance ? synth.getVoices().filter(isJapanese) : []);
function savedVoiceName() { try { return localStorage.getItem(VOICE_KEY) || ''; } catch (_) { return ''; } }
export function japaneseVoice() {
  const voices = japaneseVoices();
  if (!voices.length) return null;
  const saved = savedVoiceName();
  return voices.find(v => v.name === saved) || voices.find(v => v.localService) || voices[0];
}
/** True while the browser has not reported its voice list yet (Chrome loads it asynchronously). */
const voicesPending = () => Boolean(synth) && synth.getVoices().length === 0;
export const canSpeak = () => Boolean(synth && window.SpeechSynthesisUtterance) && (Boolean(japaneseVoice()) || voicesPending());
let current = null; // keep a reference so the utterance is not garbage-collected mid-sentence (Chrome)
let timer = 0;
/** Speak Japanese text. Returns false (and says nothing) when no Japanese voice exists. */
export function speakText(text, onDone) {
  if (!canSpeak() || !text) return false;
  const voice = japaneseVoice();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang?.replace('_', '-') || 'ja-JP';
  if (voice) utterance.voice = voice;
  utterance.rate = getSpeechRate();
  utterance.addEventListener('error', event => { if (event.error !== 'interrupted' && event.error !== 'canceled') console.warn('JuggleJapan speech error:', event.error); });
  if (onDone) { utterance.addEventListener('end', onDone); utterance.addEventListener('error', onDone); }
  current = utterance;
  clearTimeout(timer);
  // Chrome can drop an utterance queued in the same tick as cancel(), and can be
  // left paused after the tab was in the background, so resume and speak a moment later.
  const busy = synth.speaking || synth.pending;
  if (busy) synth.cancel();
  synth.resume();
  const go = () => { if (current === utterance) { synth.resume(); synth.speak(utterance); } };
  if (busy) timer = setTimeout(go, 60); else go();
  return true;
}
function setSpeechLabel(button, text) {
  button.querySelector('.speech-label').textContent = text;
}
function refreshSpeech(button) {
  if (!synth || !window.SpeechSynthesisUtterance) {
    button.disabled = true;
    setSpeechLabel(button, 'Speech unavailable');
    button.title = 'Speech is not supported on this device.';
    return;
  }
  const voice = canSpeak();
  button.disabled = !voice;
  setSpeechLabel(button, voice ? button.dataset.label : 'Japanese voice unavailable');
  button.title = voice ? 'Read aloud in Japanese' : 'No Japanese voice is available on this device.';
}
function refreshVoices() {
  document.querySelectorAll('[data-japanese-speech]').forEach(refreshSpeech);
  document.querySelectorAll('.voice-select').forEach(fillVoiceSelect);
}
if (synth?.addEventListener) synth.addEventListener('voiceschanged', refreshVoices);
else if (synth) synth.onvoiceschanged = refreshVoices;
function fillVoiceSelect(select) {
  const voices = japaneseVoices();
  const chosen = japaneseVoice();
  select.replaceChildren(...(voices.length ? voices.map(v => el('option', { value: v.name }, `${v.name}${v.localService ? '' : ' (online)'}`)) : [el('option', { value: '' }, 'No Japanese voice found')]));
  select.disabled = voices.length < 2;
  if (chosen) select.value = chosen.name;
}
function voiceControl() {
  const select = el('select', { id: 'speech-voice', className: 'voice-select' });
  fillVoiceSelect(select);
  select.addEventListener('change', () => { try { localStorage.setItem(VOICE_KEY, select.value); } catch (_) { /* storage is optional */ } });
  return el('label', { for: 'speech-voice' }, ' 声 · Voice ', select);
}

export function speech(text, label = 'Listen') {
  const button = el('button', { type: 'button', className: 'speech-button', 'aria-label': `Read aloud: ${text}`, 'data-japanese-speech': '', 'data-label': label },
    icon('furin', { size: 18 }), el('span', { className: 'speech-label' }, label));
  refreshSpeech(button);
  if (!synth || !window.SpeechSynthesisUtterance) return button;
  button.addEventListener('click', () => {
    document.querySelectorAll('.speech-button.speaking').forEach(node => node.classList.remove('speaking'));
    if (!speakText(text, () => button.classList.remove('speaking'))) { refreshSpeech(button); return; }
    button.classList.add('speaking');
  });
  return button;
}

export const KANJI = /[\u3400-\u9fff\u3005]/;
export function annotated(part, register) {
    if (!part.english) return document.createTextNode(part.text);
    const button = el('button', { type: 'button', className: `segment ${part.role || ''}`, 'data-meaning': part.english,
      'data-reading': part.reading, 'data-romaji': part.romaji, 'data-role': part.role, 'data-register': part.register || register,
      'data-explanation': part.explanation });
    if (part.ruby?.length) {
      for (const piece of part.ruby) {
        // Furigana is for kanji: never repeat a reading over text that is already kana.
        if (piece.reading && KANJI.test(piece.base) && piece.reading !== piece.base) button.append(el('ruby', {}, piece.base, el('rt', {}, piece.reading)));
        else button.append(document.createTextNode(piece.base));
      }
    } else button.append(document.createTextNode(part.text));
    const wrap = el('span', { className: 'segment-wrap' }, button);
    if (part.romaji) wrap.append(el('span', { className: 'romaji' }, part.romaji));
    return wrap;
}

export function sentence(item) {
  const line = el('div', { className: 'japanese', lang: 'ja' });
  const parts = [];
  for (const segment of item.segments || []) {
    const part = { ...segment, role: segment.role === 'verb' ? 'predicate' : segment.role };
    const previous = parts[parts.length - 1];
    if (part.role === 'particle' && previous && ((previous.role === 'topic' && part.text === 'は') || (previous.role === 'object' && part.text === 'を'))) {
      previous.ruby = [...(previous.ruby?.length ? previous.ruby : [{ base: previous.text }]), { base: part.text }];
      previous.text += part.text;
      previous.reading = `${previous.reading || ''}${part.reading || part.text}`;
      previous.romaji = `${previous.romaji || ''} ${part.romaji || ''}`.trim();
      previous.english = `${previous.english || ''} · ${part.english || ''}`;
    } else parts.push(part);
  }
  for (const part of parts) {
    line.append(annotated(part, item.register));
  }
  if (!item.segments?.length) line.textContent = item.japanese || '';
  const result = el('div', { className: 'sentence' }, line);
  if (item.chinese) result.append(el('p', { className: 'translation-zh' }, item.chinese));
  if (item.english) result.append(el('p', { className: 'translation-en' }, item.english));
  if (item.japanese) result.append(speech(item.japanese));
  return result;
}
