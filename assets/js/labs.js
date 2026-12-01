// All examples are deliberately fixed, so that conjugations and translations
// do not depend on guessing a verb's class from its spelling.
const forms = [
  ["plain", "Plain present / future"],
  ["negative", "Plain negative"],
  ["past", "Plain past"],
  ["pastNegative", "Plain past negative"],
  ["polite", "Polite present / future"],
  ["politeNegative", "Polite negative"],
  ["progressive", "Ongoing action"],
  ["potential", "Potential (can)"],
];

const verbs = [
  { name: "書く", reading: "かく", romaji: "kaku", type: "Godan · く", a: "書か (kaka)", i: "書き (kaki)", values: ["書く", "書かない", "書いた", "書かなかった", "書きます", "書きません", "書いている", "書ける"] },
  { name: "泳ぐ", reading: "およぐ", romaji: "oyogu", type: "Godan · ぐ", a: "泳が (oyoga)", i: "泳ぎ (oyogi)", values: ["泳ぐ", "泳がない", "泳いだ", "泳がなかった", "泳ぎます", "泳ぎません", "泳いでいる", "泳げる"] },
  { name: "話す", reading: "はなす", romaji: "hanasu", type: "Godan · す", a: "話さ (hanasa)", i: "話し (hanashi)", values: ["話す", "話さない", "話した", "話さなかった", "話します", "話しません", "話している", "話せる"] },
  { name: "待つ", reading: "まつ", romaji: "matsu", type: "Godan · つ", a: "待た (mata)", i: "待ち (machi)", values: ["待つ", "待たない", "待った", "待たなかった", "待ちます", "待ちません", "待っている", "待てる"] },
  { name: "死ぬ", reading: "しぬ", romaji: "shinu", type: "Godan · ぬ", a: "死な (shina)", i: "死に (shini)", values: ["死ぬ", "死なない", "死んだ", "死ななかった", "死にます", "死にません", "死んでいる", "死ねる"] },
  { name: "遊ぶ", reading: "あそぶ", romaji: "asobu", type: "Godan · ぶ", a: "遊ば (asoba)", i: "遊び (asobi)", values: ["遊ぶ", "遊ばない", "遊んだ", "遊ばなかった", "遊びます", "遊びません", "遊んでいる", "遊べる"] },
  { name: "読む", reading: "よむ", romaji: "yomu", type: "Godan · む", a: "読ま (yoma)", i: "読み (yomi)", values: ["読む", "読まない", "読んだ", "読まなかった", "読みます", "読みません", "読んでいる", "読める"] },
  { name: "買う", reading: "かう", romaji: "kau", type: "Godan · う", a: "買わ (kawa)", i: "買い (kai)", values: ["買う", "買わない", "買った", "買わなかった", "買います", "買いません", "買っている", "買える"] },
  { name: "食べる", reading: "たべる", romaji: "taberu", type: "Ichidan", a: "Not an A-row shift", i: "Not an I-row shift", values: ["食べる", "食べない", "食べた", "食べなかった", "食べます", "食べません", "食べている", "食べられる"] },
  { name: "見る", reading: "みる", romaji: "miru", type: "Ichidan", a: "Not an A-row shift", i: "Not an I-row shift", values: ["見る", "見ない", "見た", "見なかった", "見ます", "見ません", "見ている", "見られる"] },
  { name: "する", reading: "する", romaji: "suru", type: "Irregular", a: "し (shi), before ない", i: "し (shi), before ます", values: ["する", "しない", "した", "しなかった", "します", "しません", "している", "できる"] },
  { name: "来る", reading: "くる", romaji: "kuru", type: "Irregular", a: "来 (こ / ko), before ない", i: "来 (き / ki), before ます", values: ["来る", "来ない", "来た", "来なかった", "来ます", "来ません", "来ている", "来られる"] },
];

const pairs = [
  { object: "ご飯", objectReading: "ごはん", objectRomaji: "gohan", objectEn: "rice", objectZh: "飯", verb: "食べる", verbReading: ["たべる", "たべない", "たべた", "たべなかった", "たべます", "たべません", "たべている", "たべられる"], verbRomaji: ["taberu", "tabenai", "tabeta", "tabenakatta", "tabemasu", "tabemasen", "tabete iru", "taberareru"], en: ["eat", "eats", "ate", "eating"], zh: "吃" },
  { object: "水", objectReading: "みず", objectRomaji: "mizu", objectEn: "water", objectZh: "水", verb: "飲む", values: ["飲む", "飲まない", "飲んだ", "飲まなかった", "飲みます", "飲みません", "飲んでいる", "飲める"], verbReading: ["のむ", "のまない", "のんだ", "のまなかった", "のみます", "のみません", "のんでいる", "のめる"], verbRomaji: ["nomu", "nomanai", "nonda", "nomanakatta", "nomimasu", "nomimasen", "nonde iru", "nomeru"], en: ["drink", "drinks", "drank", "drinking"], zh: "喝" },
  { object: "本", objectReading: "ほん", objectRomaji: "hon", objectEn: "a book", objectZh: "書", verb: "読む", verbReading: ["よむ", "よまない", "よんだ", "よまなかった", "よみます", "よみません", "よんでいる", "よめる"], verbRomaji: ["yomu", "yomanai", "yonda", "yomanakatta", "yomimasu", "yomimasen", "yonde iru", "yomeru"], en: ["read", "reads", "read", "reading"], zh: "讀" },
  { object: "映画", objectReading: "えいが", objectRomaji: "eiga", objectEn: "a film", objectZh: "電影", verb: "見る", verbReading: ["みる", "みない", "みた", "みなかった", "みます", "みません", "みている", "みられる"], verbRomaji: ["miru", "minai", "mita", "minakatta", "mimasu", "mimasen", "mite iru", "mirareru"], en: ["watch", "watches", "watched", "watching"], zh: "看" },
  { object: "手紙", objectReading: "てがみ", objectRomaji: "tegami", objectEn: "a letter", objectZh: "信", verb: "書く", verbReading: ["かく", "かかない", "かいた", "かかなかった", "かきます", "かきません", "かいている", "かける"], verbRomaji: ["kaku", "kakanai", "kaita", "kakanakatta", "kakimasu", "kakimasen", "kaite iru", "kakeru"], en: ["write", "writes", "wrote", "writing"], zh: "寫" },
  { object: "りんご", objectReading: "りんご", objectRomaji: "ringo", objectEn: "an apple", objectZh: "蘋果", verb: "買う", verbReading: ["かう", "かわない", "かった", "かわなかった", "かいます", "かいません", "かっている", "かえる"], verbRomaji: ["kau", "kawanai", "katta", "kawanakatta", "kaimasu", "kaimasen", "katte iru", "kaeru"], en: ["buy", "buys", "bought", "buying"], zh: "買" },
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
  "ている here describes an action in progress.",
  "The potential form expresses ability; が marks the thing one can act on here.",
];

const kanaRows = [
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

const operators = [
  { name: "は · topic", ja: "私は学生です。", reading: "わたしはがくせいです。", romaji: "Watashi wa gakusei desu.", en: "As for me, I am a student.", zh: "至於我，我是學生。", note: "は introduces the topic; it is pronounced wa here." },
  { name: "が · subject", ja: "猫がいます。", reading: "ねこがいます。", romaji: "Neko ga imasu.", en: "There is a cat.", zh: "有一隻貓。", note: "が marks the subject of existence." },
  { name: "を · object", ja: "本を読みます。", reading: "ほんをよみます。", romaji: "Hon o yomimasu.", en: "I read a book.", zh: "我讀書。", note: "を marks the direct object; it is pronounced o." },
  { name: "に · destination", ja: "学校に行きます。", reading: "がっこうにいきます。", romaji: "Gakkō ni ikimasu.", en: "I go to school.", zh: "我去學校。", note: "に marks the destination." },
  { name: "で · place of action", ja: "学校で勉強します。", reading: "がっこうでべんきょうします。", romaji: "Gakkō de benkyō shimasu.", en: "I study at school.", zh: "我在學校學習。", note: "で marks where an action takes place, unlike destination に." },
  { name: "から · from", ja: "九時から働きます。", reading: "くじからはたらきます。", romaji: "Kuji kara hatarakimasu.", en: "I work from nine o'clock.", zh: "我從九點開始工作。", note: "から marks the starting point." },
  { name: "まで · until", ja: "五時まで働きます。", reading: "ごじまではたらきます。", romaji: "Goji made hatarakimasu.", en: "I work until five o'clock.", zh: "我工作到五點。", note: "まで marks the endpoint." },
  { name: "も · also", ja: "私もお茶を飲みます。", reading: "わたしもおちゃをのみます。", romaji: "Watashi mo ocha o nomimasu.", en: "I also drink tea.", zh: "我也喝茶。", note: "も follows 私, so the person is included too; moving も changes its scope." },
  { name: "だけ · only", ja: "お茶だけ飲みます。", reading: "おちゃだけのみます。", romaji: "Ocha dake nomimasu.", en: "I drink only tea.", zh: "我只喝茶。", note: "だけ limits the preceding noun, お茶, and works with an affirmative verb." },
  { name: "しか〜ない · nothing but", ja: "お茶しか飲みません。", reading: "おちゃしかのみません。", romaji: "Ocha shika nomimasen.", en: "I drink nothing but tea.", zh: "我除了茶以外什麼都不喝。", note: "しか limits the preceding noun and requires a negative predicate." },
  { name: "たい · desire", ja: "日本語を話したいです。", reading: "にほんごをはなしたいです。", romaji: "Nihongo o hanashitai desu.", en: "I want to speak Japanese.", zh: "我想說日語。", note: "たい expresses the speaker's desire, not ability." },
  { name: "ことができる · ability", ja: "日本語を話すことができます。", reading: "にほんごをはなすことができます。", romaji: "Nihongo o hanasu koto ga dekimasu.", en: "I can speak Japanese.", zh: "我會說日語。", note: "Dictionary form + ことができる expresses ability, not desire." },
];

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
        const td = el("td", {});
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
    output.replaceChildren(table);
  };
  select.addEventListener("change", update);
  root.append(control, output);
  update();
}

function renderBuilder(root, { el, sentence, speech }) {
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
    const particle = index === 7 ? "が" : "を";
    const japanese = `${topic.japanese}は${pair.object}${particle}${verb[index]}。`;
    const reading = `${topic.reading}は${pair.objectReading}${particle}${pair.verbReading[index]}。`;
    const romaji = `${topic.romaji} wa ${pair.objectRomaji} ${index === 7 ? "ga" : "o"} ${pair.verbRomaji[index]}.`;
    const [base, third, past, ing] = pair.en;
    const predicate = [
      topic.third ? third : base,
      `${topic.third ? "does" : "do"} not ${base}`,
      past,
      `did not ${base}`,
      topic.third ? third : base,
      `${topic.third ? "does" : "do"} not ${base}`,
      `${topic.be} ${ing}`,
      `can ${base}`,
    ][index];
    const english = `${topic.english} ${predicate} ${pair.objectEn}.`;
    const chinesePredicate = [
      `${pair.zh}${pair.objectZh}`,
      `不${pair.zh}${pair.objectZh}`,
      `${pair.zh}了${pair.objectZh}`,
      `沒有${pair.zh}${pair.objectZh}`,
      `${pair.zh}${pair.objectZh}`,
      `不${pair.zh}${pair.objectZh}`,
      `正在${pair.zh}${pair.objectZh}`,
      `會${pair.zh}${pair.objectZh}`,
    ][index];
    const chinese = `${topic.chinese}${chinesePredicate}。`;
    const segments = [
      { japanese: topic.japanese, text: topic.japanese, reading: topic.reading, romaji: topic.romaji, english: topic.english, chinese: topic.chinese, role: "topic" },
      { japanese: "は", text: "は", reading: "は", romaji: "wa", english: "topic marker", chinese: "主題助詞", role: "particle" },
      { japanese: pair.object, text: pair.object, reading: pair.objectReading, romaji: pair.objectRomaji, english: pair.objectEn, chinese: pair.objectZh, role: "object" },
      { japanese: particle, text: particle, reading: particle, romaji: index === 7 ? "ga" : "o", english: index === 7 ? "potential object marker" : "object marker", chinese: index === 7 ? "可能句的對象助詞" : "受詞助詞", role: "particle" },
      { japanese: verb[index], text: verb[index], reading: pair.verbReading[index], romaji: pair.verbRomaji[index], english: predicate, chinese: chinesePredicate, role: "verb", explanation: explanations[index] },
      { japanese: "。", text: "。", reading: "", romaji: "", role: "punctuation" },
    ];
    result.replaceChildren(
      sentence({ japanese, english, chinese, reading, romaji, segments }),
      el("p", { className: "furigana", textContent: reading }),
      el("p", { className: "romaji", textContent: romaji }),
      el("p", { textContent: explanations[index] }),
      speech(japanese),
    );
  };
  [topicSelect, pairSelect, formSelect].forEach(select => select.addEventListener("change", update));
  root.append(topicControl, pairControl, formControl, result);
  update();
}

function renderVerbMatrix(root, { el, speech }) {
  const table = el("table", {});
  table.append(el("caption", { textContent: "Verb forms and A/I stem compatibility" }));
  table.append(el("thead", {}, el("tr", {}, ...["Verb", "Class", "A stem", "I stem", ...forms.map(([, label]) => label)].map(text => el("th", { scope: "col", textContent: text })))));
  const body = el("tbody", {});
  verbs.forEach(verb => {
    const verbHeading = el("th", { scope: "row" }, verb.name, " ", el("span", { className: "furigana", textContent: verb.reading }), " ", el("span", { className: "romaji", textContent: verb.romaji }), " ", speech(verb.name));
    body.append(el("tr", {}, verbHeading, el("td", { textContent: verb.type }), el("td", { textContent: verb.a }), el("td", { textContent: verb.i }), ...verb.values.map(value => el("td", {}, value, " ", speech(value)))));
  });
  table.append(body);
  root.append(
    el("p", { textContent: "Godan verbs shift to the A row before ない and the I row before ます. The う ending shifts to わ, not あ. Ichidan verbs drop る instead; する and 来る are irregular. These are stems, not standalone forms." }),
    el("p", { textContent: "The potential form can also indicate possibility; ている may express a resulting state as well as an ongoing action." }),
    table,
  );
}

function renderOperators(root, { el, speech }) {
  const control = selectControl(el, "Expression", operators.map((operator, index) => [String(index), operator.name]));
  const select = control.querySelector("select");
  const result = el("div", { "aria-live": "polite" });
  const update = () => {
    const operator = operators[Number(select.value)];
    result.replaceChildren(
      el("p", { lang: "ja", textContent: operator.ja }),
      el("p", { className: "furigana", lang: "ja", textContent: operator.reading }),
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
    el("p", { lang: "ja", textContent: "私もお茶を飲みます。／ 私はお茶も飲みます。" }),
    el("p", { className: "furigana", lang: "ja", textContent: "わたしもおちゃをのみます。／ わたしはおちゃものみます。" }),
    el("p", { className: "romaji", textContent: "Watashi mo ocha o nomimasu. / Watashi wa ocha mo nomimasu." }),
    ...translations(el, "I also drink tea. / I drink tea too (as well as other things).", "我也喝茶。／我也喝茶（除了其他飲品）。"),
    el("p", { textContent: "The first も includes the person; the second includes tea." }),
    el("p", { lang: "ja", textContent: "日本語を話したいです。／ 日本語を話すことができます。／ 日本語が話せます。" }),
    el("p", { className: "furigana", lang: "ja", textContent: "にほんごをはなしたいです。／ にほんごをはなすことができます。／ にほんごがはなせます。" }),
    el("p", { className: "romaji", textContent: "Nihongo o hanashitai desu. / Nihongo o hanasu koto ga dekimasu. / Nihongo ga hanasemasu." }),
    ...translations(el, "I want to speak Japanese. / I can speak Japanese. / I can speak Japanese.", "我想說日語。／我會說日語。／我會說日語。"),
    el("p", { textContent: "たい is desire; ことができる and the potential form 話せる express ability. The potential form here marks Japanese with が." }),
  );
  update();
}

/**
 * Render a lab into root. Returns true for a supported ID, false otherwise.
 * The caller supplies DOM and speech helpers; no global state is retained.
 */
export function renderLab(id, root, helpers) {
  const renderer = {
    "kana-matrix": renderKana,
    "sentence-builder": renderBuilder,
    "verb-matrix": renderVerbMatrix,
    "grammar-operators": renderOperators,
  }[id];
  if (!renderer) return false;
  root.replaceChildren();
  renderer(root, helpers);
  return true;
}
