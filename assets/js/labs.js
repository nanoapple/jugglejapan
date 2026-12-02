// All examples are deliberately fixed, so that conjugations and translations
// do not depend on guessing a verb's class from its spelling.
const forms = [
  ["plain", "Plain present / future"],
  ["negative", "Plain negative"],
  ["past", "Plain past"],
  ["pastNegative", "Plain past negative"],
  ["polite", "Polite present / future"],
  ["politeNegative", "Polite negative"],
  ["politePast", "Polite past"],
  ["politePastNegative", "Polite past negative"],
];

const verbs = [
  { name: "書く", reading: "かく", romaji: "kaku", type: "Godan · く", a: "書か (kaka)", i: "書き (kaki)", values: ["書く", "書かない", "書いた", "書かなかった", "書きます", "書きません", "書きました", "書きませんでした"] },
  { name: "待つ", reading: "まつ", romaji: "matsu", type: "Godan · つ", a: "待た (mata)", i: "待ち (machi)", values: ["待つ", "待たない", "待った", "待たなかった", "待ちます", "待ちません", "待ちました", "待ちませんでした"] },
  { name: "話す", reading: "はなす", romaji: "hanasu", type: "Godan · す", a: "話さ (hanasa)", i: "話し (hanashi)", values: ["話す", "話さない", "話した", "話さなかった", "話します", "話しません", "話しました", "話しませんでした"] },
  { name: "使う", reading: "つかう", romaji: "tsukau", type: "Godan · う", a: "使わ (tsukawa)", i: "使い (tsukai)", values: ["使う", "使わない", "使った", "使わなかった", "使います", "使いません", "使いました", "使いませんでした"] },
  { name: "帰る", reading: "かえる", romaji: "kaeru", type: "Godan · る", a: "帰ら (kaera)", i: "帰り (kaeri)", values: ["帰る", "帰らない", "帰った", "帰らなかった", "帰ります", "帰りません", "帰りました", "帰りませんでした"] },
  { name: "行く", reading: "いく", romaji: "iku", type: "Godan · く (exception)", a: "行か (ika)", i: "行き (iki)", values: ["行く", "行かない", "行った", "行かなかった", "行きます", "行きません", "行きました", "行きませんでした"] },
  { name: "読む", reading: "よむ", romaji: "yomu", type: "Godan · む", a: "読ま (yoma)", i: "読み (yomi)", values: ["読む", "読まない", "読んだ", "読まなかった", "読みます", "読みません", "読みました", "読みませんでした"] },
  { name: "買う", reading: "かう", romaji: "kau", type: "Godan · う", a: "買わ (kawa)", i: "買い (kai)", values: ["買う", "買わない", "買った", "買わなかった", "買います", "買いません", "買いました", "買いませんでした"] },
  { name: "食べる", reading: "たべる", romaji: "taberu", type: "Ichidan", a: "Not an A-row shift", i: "Not an I-row shift", values: ["食べる", "食べない", "食べた", "食べなかった", "食べます", "食べません", "食べました", "食べませんでした"] },
  { name: "見る", reading: "みる", romaji: "miru", type: "Ichidan", a: "Not an A-row shift", i: "Not an I-row shift", values: ["見る", "見ない", "見た", "見なかった", "見ます", "見ません", "見ました", "見ませんでした"] },
  { name: "する", reading: "する", romaji: "suru", type: "Irregular", a: "し (shi), before ない", i: "し (shi), before ます", values: ["する", "しない", "した", "しなかった", "します", "しません", "しました", "しませんでした"] },
  { name: "来る", reading: "くる", romaji: "kuru", type: "Irregular", a: "来 (こ / ko), before ない", i: "来 (き / ki), before ます", values: ["来る", "来ない", "来た", "来なかった", "来ます", "来ません", "来ました", "来ませんでした"] },
];

const pairs = [
  { object: "コーヒー", objectReading: "コーヒー", objectRomaji: "kōhī", objectEn: "coffee", objectZh: "咖啡", verb: "飲む", values: ["飲む", "飲まない", "飲んだ", "飲まなかった", "飲みます", "飲みません", "飲みました", "飲みませんでした"], verbReading: ["のむ", "のまない", "のんだ", "のまなかった", "のみます", "のみません", "のみました", "のみませんでした"], verbRomaji: ["nomu", "nomanai", "nonda", "nomanakatta", "nomimasu", "nomimasen", "nomimashita", "nomimasen deshita"], en: ["drink", "drinks", "drank"], zh: "喝" },
  { object: "映画", objectReading: "えいが", objectRomaji: "eiga", objectEn: "a film", objectZh: "電影", verb: "見る", verbReading: ["みる", "みない", "みた", "みなかった", "みます", "みません", "みました", "みませんでした"], verbRomaji: ["miru", "minai", "mita", "minakatta", "mimasu", "mimasen", "mimashita", "mimasen deshita"], en: ["watch", "watches", "watched"], zh: "看" },
  { object: "りんご", objectReading: "りんご", objectRomaji: "ringo", objectEn: "an apple", objectZh: "蘋果", verb: "買う", verbReading: ["かう", "かわない", "かった", "かわなかった", "かいます", "かいません", "かいました", "かいませんでした"], verbRomaji: ["kau", "kawanai", "katta", "kawanakatta", "kaimasu", "kaimasen", "kaimashita", "kaimasen deshita"], en: ["buy", "buys", "bought"], zh: "買" },
  { object: "音楽", objectReading: "おんがく", objectRomaji: "ongaku", objectEn: "music", objectZh: "音樂", verb: "聞く", values: ["聞く", "聞かない", "聞いた", "聞かなかった", "聞きます", "聞きません", "聞きました", "聞きませんでした"], verbReading: ["きく", "きかない", "きいた", "きかなかった", "ききます", "ききません", "ききました", "ききませんでした"], verbRomaji: ["kiku", "kikanai", "kiita", "kikanakatta", "kikimasu", "kikimasen", "kikimashita", "kikimasen deshita"], en: ["listen to", "listens to", "listened to"], zh: "聽" },
  { object: "リビング", objectReading: "リビング", objectRomaji: "ribingu", objectEn: "the living room", objectZh: "客廳", verb: "掃除する", values: ["掃除する", "掃除しない", "掃除した", "掃除しなかった", "掃除します", "掃除しません", "掃除しました", "掃除しませんでした"], verbReading: ["そうじする", "そうじしない", "そうじした", "そうじしなかった", "そうじします", "そうじしません", "そうじしました", "そうじしませんでした"], verbRomaji: ["sōji suru", "sōji shinai", "sōji shita", "sōji shinakatta", "sōji shimasu", "sōji shimasen", "sōji shimashita", "sōji shimasen deshita"], en: ["clean", "cleans", "cleaned"], zh: "打掃" },
  { object: "晩ご飯", objectReading: "ばんごはん", objectRomaji: "bangohan", objectEn: "dinner", objectZh: "晚飯", verb: "作る", values: ["作る", "作らない", "作った", "作らなかった", "作ります", "作りません", "作りました", "作りませんでした"], verbReading: ["つくる", "つくらない", "つくった", "つくらなかった", "つくります", "つくりません", "つくりました", "つくりませんでした"], verbRomaji: ["tsukuru", "tsukuranai", "tsukutta", "tsukuranakatta", "tsukurimasu", "tsukurimasen", "tsukurimashita", "tsukurimasen deshita"], en: ["make", "makes", "made"], zh: "做" },
];

const topics = [
  { japanese: "私", reading: "わたし", romaji: "watashi", english: "I", chinese: "我", third: false, be: "am" },
  { japanese: "あなた", reading: "あなた", romaji: "anata", english: "You", chinese: "你", third: false, be: "are" },
  { japanese: "田中さん", reading: "たなかさん", romaji: "Tanaka-san", english: "Tanaka", chinese: "田中", third: true, be: "is" },
];

const explanations = [
  "The plain non-past form can describe a habit or a future action.",
  "ない makes the plain non-past negative.",
  "The plain past describes a completed action.",
  "なかった makes the plain past negative.",
  "ます is the polite non-past ending; the time still depends on context.",
  "ません is the polite non-past negative.",
  "ました is the polite past affirmative.",
  "ませんでした is the polite past negative.",
];

export const kanaRows = [
  ["Vowels", ["あ", "ア", "a"], ["い", "イ", "i"], ["う", "ウ", "u"], ["え", "エ", "e"], ["お", "オ", "o"]],
  ["K", ["か", "カ", "ka"], ["き", "キ", "ki"], ["く", "ク", "ku"], ["け", "ケ", "ke"], ["こ", "コ", "ko"]],
  ["S", ["さ", "サ", "sa"], ["し", "シ", "shi"], ["す", "ス", "su"], ["せ", "セ", "se"], ["そ", "ソ", "so"]],
  ["T", ["た", "タ", "ta"], ["ち", "チ", "chi"], ["つ", "ツ", "tsu"], ["て", "テ", "te"], ["と", "ト", "to"]],
  ["N", ["な", "ナ", "na"], ["に", "ニ", "ni"], ["ぬ", "ヌ", "nu"], ["ね", "ネ", "ne"], ["の", "ノ", "no"]],
  ["H", ["は", "ハ", "ha"], ["ひ", "ヒ", "hi"], ["ふ", "フ", "fu"], ["へ", "ヘ", "he"], ["ほ", "ホ", "ho"]],
  ["M", ["ま", "マ", "ma"], ["み", "ミ", "mi"], ["む", "ム", "mu"], ["め", "メ", "me"], ["も", "モ", "mo"]],
  ["Y", ["や", "ヤ", "ya"], null, ["ゆ", "ユ", "yu"], null, ["よ", "ヨ", "yo"]],
  ["R", ["ら", "ラ", "ra"], ["り", "リ", "ri"], ["る", "ル", "ru"], ["れ", "レ", "re"], ["ろ", "ロ", "ro"]],
  ["W", ["わ", "ワ", "wa"], null, null, null, ["を", "ヲ", "wo"]],
  ["N (final)", ["ん", "ン", "n"], null, null, null, null],
];

// Voiced (゛ dakuten) and semi-voiced (゜ handakuten) rows, with the basic row each comes from.
// ぢ and づ are pronounced like じ and ず in standard Japanese; their romaji is marked with the
// spelling (di/du) so quizzes and the grid can tell them apart.
export const voicedKanaRows = [
  ["G", ["が", "ガ", "ga"], ["ぎ", "ギ", "gi"], ["ぐ", "グ", "gu"], ["げ", "ゲ", "ge"], ["ご", "ゴ", "go"]],
  ["Z", ["ざ", "ザ", "za"], ["じ", "ジ", "ji"], ["ず", "ズ", "zu"], ["ぜ", "ゼ", "ze"], ["ぞ", "ゾ", "zo"]],
  ["D", ["だ", "ダ", "da"], ["ぢ", "ヂ", "ji (di)"], ["づ", "ヅ", "zu (du)"], ["で", "デ", "de"], ["ど", "ド", "do"]],
  ["B", ["ば", "バ", "ba"], ["び", "ビ", "bi"], ["ぶ", "ブ", "bu"], ["べ", "ベ", "be"], ["ぼ", "ボ", "bo"]],
  ["P", ["ぱ", "パ", "pa"], ["ぴ", "ピ", "pi"], ["ぷ", "プ", "pu"], ["ぺ", "ペ", "pe"], ["ぽ", "ポ", "po"]],
];
// Combined sounds (拗音): an i-column kana plus a small ゃ, ゅ or ょ, one mora each.
// ぢゃ／ぢゅ／ぢょ are left out: they sound like じゃ／じゅ／じょ and are very rare.
export const youonRows = [
  ["K", ["きゃ", "キャ", "kya"], ["きゅ", "キュ", "kyu"], ["きょ", "キョ", "kyo"]],
  ["S", ["しゃ", "シャ", "sha"], ["しゅ", "シュ", "shu"], ["しょ", "ショ", "sho"]],
  ["T", ["ちゃ", "チャ", "cha"], ["ちゅ", "チュ", "chu"], ["ちょ", "チョ", "cho"]],
  ["N", ["にゃ", "ニャ", "nya"], ["にゅ", "ニュ", "nyu"], ["にょ", "ニョ", "nyo"]],
  ["H", ["ひゃ", "ヒャ", "hya"], ["ひゅ", "ヒュ", "hyu"], ["ひょ", "ヒョ", "hyo"]],
  ["M", ["みゃ", "ミャ", "mya"], ["みゅ", "ミュ", "myu"], ["みょ", "ミョ", "myo"]],
  ["R", ["りゃ", "リャ", "rya"], ["りゅ", "リュ", "ryu"], ["りょ", "リョ", "ryo"]],
  ["G", ["ぎゃ", "ギャ", "gya"], ["ぎゅ", "ギュ", "gyu"], ["ぎょ", "ギョ", "gyo"]],
  ["J", ["じゃ", "ジャ", "ja"], ["じゅ", "ジュ", "ju"], ["じょ", "ジョ", "jo"]],
  ["B", ["びゃ", "ビャ", "bya"], ["びゅ", "ビュ", "byu"], ["びょ", "ビョ", "byo"]],
  ["P", ["ぴゃ", "ピャ", "pya"], ["ぴゅ", "ピュ", "pyu"], ["ぴょ", "ピョ", "pyo"]],
];

// ---- Mora counting (a simplified teaching model) ----
const SMALL_GLIDES = /[ゃゅょぁぃぅぇぉゎャュョァィゥェォヮ]/;
const MORA_TYPES = {
  basic: ["Basic", "基本音"], combined: ["Combined 拗音", "拗音"], sokuon: ["Small っ 促音", "促音"],
  long: ["Long ー 長音", "长音"], n: ["ん 撥音", "拨音"],
};
const MORA_NOTES = {
  sokuon: "A held silence before the next consonant: one full beat with no vowel.",
  long: "Stretches the previous vowel for one more beat.",
  n: "ん is a beat of its own, never part of the kana before it.",
  combined: "Two kana, one beat: the small ゃ／ゅ／ょ joins the kana before it.",
};
/** Splits kana text into morae: small ゃゅょ (and small vowels) join the kana before them. */
export function splitMorae(text) {
  const morae = [];
  for (const char of text.replace(/[\s、。！？!?・]/g, "")) {
    if (SMALL_GLIDES.test(char) && morae.length) { const last = morae[morae.length - 1]; last.text += char; last.type = "combined"; continue; }
    const type = /[っッ]/.test(char) ? "sokuon" : char === "ー" ? "long" : /[んン]/.test(char) ? "n" : "basic";
    morae.push({ text: char, type });
  }
  return morae;
}
const moraPresets = [
  ["びよういん", "beauty salon"], ["びょういん", "hospital"], ["きって", "stamp"], ["にっぽん", "Japan"],
  ["おかあさん", "mother"], ["せんせい", "teacher"], ["コーヒー", "coffee"], ["とうきょう", "Tokyo"],
  ["チョコレート", "chocolate"], ["がっこう", "school"],
];
function renderMora(root, { el, speech }) {
  const input = el("input", { type: "text", lang: "ja", value: "とうきょう", "aria-label": "Kana to count", className: "mora-input" });
  const presets = el("div", { className: "mora-presets" }, ...moraPresets.map(([word, en]) => {
    const button = el("button", { type: "button", className: "small-button", lang: "ja", title: en }, word);
    button.addEventListener("click", () => { input.value = word; update(); });
    return button;
  }));
  const output = el("div", { className: "mora-output", "aria-live": "polite" });
  const update = () => {
    const text = input.value.trim();
    const morae = splitMorae(text);
    if (!morae.length) { output.replaceChildren(el("p", { className: "meta" }, "Type some hiragana or katakana.")); return; }
    if (/[^\u3040-\u30ff\s、。！？!?・]/.test(text)) {
      output.replaceChildren(el("p", { className: "notice" }, "The counter reads kana only. Write kanji or romaji words in hiragana or katakana first."));
      return;
    }
    const tiles = morae.map((mora, i) => el("button", {
      type: "button", className: `mora-tile mora-${mora.type}`, lang: "ja", "data-speak": mora.type === "basic" || mora.type === "combined" ? mora.text : null,
      "data-meaning": MORA_TYPES[mora.type][0], "data-explanation": MORA_NOTES[mora.type] || null, "aria-label": `Beat ${i + 1}: ${mora.text}, ${MORA_TYPES[mora.type][0]}`,
    }, el("span", { className: "mora-text" }, mora.text), el("span", { className: "mora-beat" }, String(i + 1))));
    const used = [...new Set(morae.map(mora => mora.type))];
    output.replaceChildren(
      el("div", { className: "mora-row" }, ...tiles, speech(text)),
      el("p", { className: "mora-count" }, `${morae.length} morae · ${morae.length} 拍`),
      el("p", { className: "meta" }, ...used.map((type, i) => el("span", { className: `mora-key mora-${type}` }, `${i ? " " : ""}${MORA_TYPES[type][0]}`))),
      el("p", { className: "meta" }, "Each box is one beat of equal length. Clap once per box while saying the word. Tap a box to hear it; small っ and ー have no sound of their own, they hold the beat."));
  };
  input.addEventListener("input", update);
  root.append(el("p", { className: "meta" }, "Type a word in kana, or pick one. A simplified model: it counts written kana, so it treats every long vowel written with a vowel kana as its own beat, which matches standard speech."),
    el("div", { className: "lab-controls" }, el("label", {}, "Word", input)), presets, output);
  update();
}

const voicingRules = [
  { from: "K", to: "G", mark: "゛", rule: "k → g", note: "Same mouth position as k; the vocal cords vibrate.", zh: "口型与 k 相同，声带振动。" },
  { from: "S", to: "Z", mark: "゛", rule: "s → z", note: "し becomes じ (ji), not zi.", zh: "し 变成 じ（ji），不是 zi。" },
  { from: "T", to: "D", mark: "゛", rule: "t → d", note: "ち and つ become ぢ and づ, which sound the same as じ and ず.", zh: "ち、つ 变成 ぢ、づ，读音与 じ、ず 相同。" },
  { from: "H", to: "B", mark: "゛", rule: "h → b", note: "Not a pure voicing of h: the h row once sounded closer to p, which explains b and p.", zh: "并非 h 的纯粹浊化：は行古时更接近 p 音，所以对应 b 和 p。" },
  { from: "H", to: "P", mark: "゜", rule: "h → p", note: "Only the h row takes the small circle ゜.", zh: "只有 は行 能加圆圈 ゜。" },
];

function renderDakuten(root, { el }) {
  const findRow = name => [...kanaRows, ...voicedKanaRows].find(([row]) => row === name).slice(1);
  const tile = (cell, script, extra = "") => el("button", {
    type: "button", className: `kana-tile ${extra}`, lang: "ja", "data-speak": cell[script], "data-sound": cell[2], "aria-label": `${cell[script]}, ${cell[2]}`,
  }, cell[script]);
  const scriptControl = selectControl(el, "Script", [["0", "Hiragana"], ["1", "Katakana"]]);
  const scriptSelect = scriptControl.querySelector("select");
  const picker = el("div", { className: "dakuten-picker", role: "group", "aria-label": "Choose a base kana" });
  const result = el("div", { className: "dakuten-result", "aria-live": "polite" });
  const table = el("div", {});
  let chosen = ["K", 0];
  const show = () => {
    const script = Number(scriptSelect.value);
    const [rowName, column] = chosen;
    const base = findRow(rowName)[column];
    const steps = voicingRules.filter(rule => rule.from === rowName).map(rule => ({ rule, cell: findRow(rule.to)[column] }));
    result.replaceChildren(el("div", { className: "dakuten-chain" },
      tile(base, script, "big"),
      ...steps.flatMap(({ rule, cell }) => [
        el("span", { className: "dakuten-arrow" }, `＋${rule.mark} →`),
        tile(cell, script, "big"),
      ])),
    ...steps.map(({ rule, cell }) => el("p", {}, el("strong", {}, `${base[2]} → ${cell[2]} (${rule.rule}). `), rule.note, " ", el("span", { className: "translation-zh", lang: "zh-Hans" }, rule.zh))));
    picker.querySelectorAll("button").forEach(button => {
      const [r, c] = button.dataset.key.split(":");
      button.textContent = findRow(r)[Number(c)][script];
      button.setAttribute("aria-pressed", String(r === rowName && Number(c) === column));
    });
    table.replaceChildren(el("div", { className: "table-wrap" }, el("table", {},
      el("caption", { textContent: "Every transformation at once" }),
      el("thead", {}, el("tr", {}, ...["Rule", "Base", "", "Result"].map(text => el("th", { scope: "col", textContent: text })))),
      el("tbody", {}, ...voicingRules.map(rule => el("tr", {},
        el("th", { scope: "row", textContent: rule.rule }),
        el("td", {}, ...findRow(rule.from).map(cell => tile(cell, script, "small"))),
        el("td", { textContent: `＋${rule.mark}` }),
        el("td", {}, ...findRow(rule.to).map(cell => tile(cell, script, "small")))))))));
  };
  for (const rowName of ["K", "S", "T", "H"]) {
    picker.append(el("div", { className: "dakuten-row" }, el("span", { className: "meta" }, rowName),
      ...findRow(rowName).map((cell, column) => {
        const button = el("button", { type: "button", className: "small-button", lang: "ja", "data-key": `${rowName}:${column}` }, cell[0]);
        button.addEventListener("click", () => { chosen = [rowName, column]; show(); });
        return button;
      })));
  }
  scriptSelect.addEventListener("change", show);
  root.append(el("p", { className: "meta" }, "Pick a kana from the k, s, t or h rows to see what ゛ and ゜ do. Tap any result to hear it."),
    el("div", { className: "lab-controls" }, scriptControl), picker, result, table);
  show();
}

const operators = [
  { name: "Base", ja: "食べる", reading: "たべる", romaji: "taberu", en: "I eat / will eat.", zh: "我吃／會吃。", note: "V: the plain non-past form can refer to a habit or the future." },
  { name: "Negation", ja: "食べない", reading: "たべない", romaji: "tabenai", en: "I do not / will not eat.", zh: "我不吃。", note: "N(V): ない negates eating." },
  { name: "Negation + よ", ja: "食べないよ", reading: "たべないよ", romaji: "tabenai yo", en: "I'm not going to eat, you know.", zh: "我不吃喔。", note: "N(V) + よ; よ informs or emphasizes to the listener." },
  { name: "Desire", ja: "食べたい", reading: "たべたい", romaji: "tabetai", en: "I want to eat.", zh: "我想吃。", note: "Want(V): たい expresses desire, not ability." },
  { name: "Potential", ja: "食べられる", reading: "たべられる", romaji: "taberareru", en: "I can eat.", zh: "我能吃。", note: "Can(V): potential expresses ability or possibility; context can also make this form passive." },
  { name: "Intention not to", ja: "食べないつもりだ", reading: "たべないつもりだ", romaji: "tabenai tsumori da", en: "I intend not to eat.", zh: "我打算不吃。", note: "I(N(V)): negation is inside the intention." },
  { name: "No intention to", ja: "食べるつもりはない", reading: "たべるつもりはない", romaji: "taberu tsumori wa nai", en: "I have no intention of eating.", zh: "我沒有吃的打算。", note: "N(I(V)): the intention itself is negated. The two intentions can overlap in practice, but differ in scope." },
  { name: "Emphatic negation", ja: "絶対に食べない", reading: "ぜったいにたべない", romaji: "zettai ni tabenai", en: "I will absolutely not eat.", zh: "我絕對不吃。", note: "Absolutely(N(V)) emphasizes refusal or determination." },
  { name: "Thought", ja: "食べないと思う", reading: "たべないとおもう", romaji: "tabenai to omou", en: "I think I will not eat.", zh: "我想我不會吃。", note: "Think(N(V)): the thought concerns not eating." },
  { name: "Obligation", ja: "食べなければならない", reading: "たべなければならない", romaji: "tabenakereba naranai", en: "I must eat.", zh: "我必須吃。", note: "Must(V) expresses an obligation to eat." },
  { name: "Not required", ja: "食べなくてもいい", reading: "たべなくてもいい", romaji: "tabenakute mo ii", en: "I do not have to eat.", zh: "我不必吃。", note: "Not-required(V): eating is optional, not forbidden." },
  { name: "Prohibited", ja: "食べてはいけない", reading: "たべてはいけない", romaji: "tabete wa ikenai", en: "I must not eat.", zh: "我不能吃（禁止吃）。", note: "Forbidden(V): eating is prohibited, not merely optional." },
];

const rubyReadings = { "田中": "たなか", "掃除": "そうじ", "映画": "えいが", "音楽": "おんがく", "絶対": "ぜったい", "晩": "ばん", "飯": "はん", "私": "わたし", "飲": "の", "見": "み", "買": "か", "聞": "き", "作": "つく", "食": "た", "思": "お", "書": "か", "待": "ま", "話": "はな", "使": "つか", "帰": "かえ", "行": "い", "読": "よ", "来": "く" };
function rubyParts(text) {
  return text.split(/(田中|掃除|映画|音楽|絶対|晩|飯|私|飲|見|買|聞|作|食|思|書|待|話|使|帰|行|読|来)/u).filter(Boolean).map(base => ({ base, reading: rubyReadings[base] }));
}
function rubyText(el, text) {
  return el("span", { lang: "ja" }, ...rubyParts(text).map(part => part.reading
    ? el("ruby", {}, part.base, el("rt", { className: "furigana", textContent: part.reading }))
    : part.base));
}

function selectControl(el, label, options) {
  const select = el("select", { "aria-label": label });
  options.forEach(([value, text]) => select.append(el("option", { value, textContent: text })));
  return el("label", {}, label, " ", select);
}

function translations(el, english, chinese) {
  return [
    el("p", { className: "translation-en", textContent: english }),
    el("p", { className: "translation-zh", textContent: chinese }),
  ];
}

function renderKana(root, { el, speech }) {
  const control = selectControl(el, "Kana script", [["0", "Hiragana"], ["1", "Katakana"]]);
  const select = control.querySelector("select");
  const output = el("div", {});
  const update = () => {
    const script = Number(select.value);
    const table = el("table", {});
    table.append(el("caption", { textContent: `${script ? "Katakana" : "Hiragana"}: the 46 basic kana` }));
    table.append(el("thead", {}, el("tr", {}, ...["Row", "a", "i", "u", "e", "o"].map(text => el("th", { scope: "col", textContent: text })))));
    const body = el("tbody", {});
    kanaRows.forEach(([row, ...cells]) => {
      const tr = el("tr", {}, el("th", { scope: "row", textContent: row }));
      cells.forEach(cell => {
        const td = el("td", cell ? { title: cell[2], tabindex: "0", "aria-label": `${cell[script]}, ${cell[2]}` } : {});
        if (cell) {
          td.append(el("span", { textContent: cell[script] }), " ", el("span", { className: "romaji", textContent: cell[2] }), " ", speech(cell[script]));
        } else {
          td.textContent = "—";
        }
        tr.append(td);
      });
      body.append(tr);
    });
    table.append(body);
    output.replaceChildren(el("div", { className: "table-wrap" }, table));
  };
  select.addEventListener("change", update);
  root.append(control, output);
  update();
}

function renderBuilder(root, { el, sentence }) {
  const topicControl = selectControl(el, "Topic", topics.map((topic, index) => [String(index), `${topic.japanese} (${topic.english})`]));
  const pairControl = selectControl(el, "Object and verb", pairs.map((pair, index) => [String(index), `${pair.object}を${pair.verb}`]));
  const formControl = selectControl(el, "Verb form", forms.map(([value, label]) => [value, label]));
  const topicSelect = topicControl.querySelector("select");
  const pairSelect = pairControl.querySelector("select");
  const formSelect = formControl.querySelector("select");
  const result = el("div", { "aria-live": "polite" });
  const update = () => {
    const topic = topics[Number(topicSelect.value)];
    const pair = pairs[Number(pairSelect.value)];
    const index = forms.findIndex(([value]) => value === formSelect.value);
    const verb = pair.values || verbs.find(item => item.name === pair.verb).values;
    const particle = "を";
    const verbReading = pair.verbReading[index];
    const verbRomaji = pair.verbRomaji[index];
    const japanese = `${topic.japanese}は${pair.object}${particle}${verb[index]}。`;
    const reading = `${topic.reading}は${pair.objectReading}${particle}${verbReading}。`;
    const romaji = `${topic.romaji} wa ${pair.objectRomaji} o ${verbRomaji}.`;
    const [base, third, past] = pair.en;
    const predicate = [
      topic.third ? third : base,
      `${topic.third ? "does" : "do"} not ${base}`,
      past,
      `did not ${base}`,
      topic.third ? third : base,
      `${topic.third ? "does" : "do"} not ${base}`,
      past,
      `did not ${base}`,
    ][index];
    const english = `${topic.english} ${predicate} ${pair.objectEn}.`;
    const chinesePredicate = [
      `${pair.zh}${pair.objectZh}`,
      `不${pair.zh}${pair.objectZh}`,
      `${pair.zh}了${pair.objectZh}`,
      `沒有${pair.zh}${pair.objectZh}`,
      `${pair.zh}${pair.objectZh}`,
      `不${pair.zh}${pair.objectZh}`,
      `${pair.zh}了${pair.objectZh}`,
      `沒有${pair.zh}${pair.objectZh}`,
    ][index];
    const chinese = `${topic.chinese}${chinesePredicate}。`;
    const segments = [
      { japanese: topic.japanese, text: topic.japanese, reading: topic.reading, ruby: rubyParts(topic.japanese), romaji: topic.romaji, english: topic.english, chinese: topic.chinese, role: "topic" },
      { japanese: "は", text: "は", reading: "は", romaji: "wa", english: "topic marker", chinese: "主題助詞", role: "particle" },
      { japanese: pair.object, text: pair.object, reading: pair.objectReading, ruby: rubyParts(pair.object), romaji: pair.objectRomaji, english: pair.objectEn, chinese: pair.objectZh, role: "object" },
      { japanese: particle, text: particle, reading: particle, romaji: "o", english: "object marker", chinese: "受詞助詞", role: "particle" },
      { japanese: verb[index], text: verb[index], reading: verbReading, ruby: rubyParts(verb[index]), romaji: verbRomaji, english: predicate, chinese: chinesePredicate, role: "verb", explanation: explanations[index] },
      { japanese: "。", text: "。", reading: "", romaji: "", role: "punctuation" },
    ];
    result.replaceChildren(
      sentence({ japanese, english, chinese, reading, romaji, segments }),
      el("p", { className: "romaji", textContent: romaji }),
      el("p", { textContent: explanations[index] }),
    );
  };
  [topicSelect, pairSelect, formSelect].forEach(select => select.addEventListener("change", update));
  root.append(topicControl, pairControl, formControl, result);
  update();
}

function renderVerbMatrix(root, { el, speech }) {
  const shifts = {
    "書く": ["書か", "書き", "書く", "書け", "書こ"],
    "待つ": ["待た", "待ち", "待つ", "待て", "待と"],
    "話す": ["話さ", "話し", "話す", "話せ", "話そ"],
    "使う": ["使わ", "使い", "使う", "使え", "使お"],
    "帰る": ["帰ら", "帰り", "帰る", "帰れ", "帰ろ"],
    "行く": ["行か", "行き", "行く", "行け", "行こ"],
    "読む": ["読ま", "読み", "読む", "読め", "読も"],
    "買う": ["買わ", "買い", "買う", "買え", "買お"],
  };
  const shiftTable = el("table", {}, el("caption", { textContent: "Godan A / I / U / E / O rows" }),
    el("thead", {}, el("tr", {}, ...["Verb", "A", "I", "U", "E", "O"].map(text => el("th", { scope: "col", textContent: text })))));
  const shiftBody = el("tbody", {});
  Object.entries(shifts).forEach(([name, row]) => shiftBody.append(el("tr", {}, el("th", { scope: "row", textContent: name }), ...row.map(value => el("td", { textContent: value })))));
  shiftTable.append(shiftBody);
  const suffixControl = selectControl(el, "Suffix compatibility", [["a", "ない · A-row for godan"], ["i", "ます · I-row for godan"]]);
  const suffixSelect = suffixControl.querySelector("select");
  const suffixOutput = el("ul", { "aria-live": "polite" });
  const updateSuffix = () => {
    const index = suffixSelect.value === "a" ? 1 : 4;
    suffixOutput.replaceChildren(...verbs.map(verb => el("li", { textContent: `${verb.name} → ${verb.values[index]} (${verb.type})` })));
  };
  suffixSelect.addEventListener("change", updateSuffix);
  updateSuffix();
  const table = el("table", {});
  table.append(el("caption", { textContent: "Verb forms and A/I stem compatibility" }));
  table.append(el("thead", {}, el("tr", {}, ...["Verb", "Class", "A stem", "I stem", ...forms.map(([, label]) => label)].map(text => el("th", { scope: "col", textContent: text })))));
  const body = el("tbody", {});
  verbs.forEach(verb => {
    const verbHeading = el("th", { scope: "row" }, rubyText(el, verb.name), " ", el("span", { className: "romaji", textContent: verb.romaji }), " ", speech(verb.name));
    const stemCell = stem => {
      const match = stem.match(/^(.*?) \(([^)]+)\)(.*)$/);
      return match
        ? el("td", {}, match[1], " ", el("span", { className: "romaji", textContent: `(${match[2]})` }), match[3])
        : el("td", { textContent: stem });
    };
    body.append(el("tr", {}, verbHeading, el("td", { textContent: verb.type }), stemCell(verb.a), stemCell(verb.i), ...verb.values.map(value => el("td", { textContent: value }))));
  });
  table.append(body);
  root.append(
    el("p", { textContent: "Godan verbs shift to the A row before ない and the I row before ます. The う ending shifts to わ, not あ. Ichidan verbs drop る instead; する and 来る are irregular. These are stems, not standalone forms." }),
    el("p", { textContent: "行く is exceptional: its plain past is 行った, not 行いた. Each row crosses tense, polarity and politeness." }),
    el("div", { className: "table-wrap" }, shiftTable), suffixControl, suffixOutput,
    el("div", { className: "table-wrap" }, table),
  );
}

function renderOperators(root, { el, speech }) {
  const control = selectControl(el, "Expression", operators.map((operator, index) => [String(index), operator.name]));
  const select = control.querySelector("select");
  const result = el("div", { "aria-live": "polite" });
  const update = () => {
    const operator = operators[Number(select.value)];
    result.replaceChildren(
      el("p", {}, rubyText(el, operator.ja)),
      el("p", { className: "romaji", textContent: operator.romaji }),
      ...translations(el, operator.en, operator.zh),
      el("p", { textContent: operator.note }),
      speech(operator.ja),
    );
  };
  select.addEventListener("change", update);
  root.append(
    control,
    result,
    el("h3", { textContent: "Compare scope and ability" }),
    el("p", {}, rubyText(el, "食べないつもりだ。／ 食べるつもりはない。")),
    el("p", { className: "romaji", textContent: "Tabenai tsumori da. / Taberu tsumori wa nai." }),
    ...translations(el, "I intend not to eat. / I have no intention of eating.", "我打算不吃。／我沒有吃的打算。"),
    el("p", { textContent: "The first negates eating within an intention; the second negates the intention itself. Their practical implications can overlap." }),
    el("p", {}, rubyText(el, "食べたい。／ 食べられる。／ 食べることができる。")),
    el("p", { className: "romaji", textContent: "Tabetai. / Taberareru. / Taberu koto ga dekiru." }),
    ...translations(el, "I want to eat. / I can eat. / I can eat.", "我想吃。／我能吃。／我能吃。"),
    el("p", { textContent: "たい is desire; 食べられる and 食べることができる express ability or possibility. Not wanting to eat is different from being unable to eat; neither implies the other." }),
    el("p", {}, rubyText(el, "食べたくない。／ 食べられない。")),
    el("p", { className: "romaji", textContent: "Tabetakunai. / Taberarenai." }),
    ...translations(el, "I do not want to eat. / I cannot eat.", "我不想吃。／我不能吃。"),
  );
  update();
}

/**
 * Render a lab into root. Returns true for a supported ID, false otherwise.
 * The caller supplies DOM and speech helpers; no global state is retained.
 */
export function renderLab(id, root, helpers) {
  const renderers = {
    "kana-matrix": renderKana,
    "sentence-builder": renderBuilder,
    "verb-matrix": renderVerbMatrix,
    "grammar-operators": renderOperators,
    "dakuten-transform": renderDakuten,
    "mora-counter": renderMora,
  };
  const renderer = Object.hasOwn(renderers, id) ? renderers[id] : undefined;
  if (!renderer) return false;
  const previous = root.querySelector("[data-lab-content]");
  if (previous) previous.remove();
  const content = helpers.el("div", { "data-lab-content": "" });
  root.append(content);
  renderer(content, helpers);
  return true;
}
