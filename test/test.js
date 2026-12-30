// Run with: node test/test.js
const fs = require('fs'), path = require('path'), Far = require('../converter.js');
const S = (text, options) => Far.toArabic(text, options).map(t => t.ar).join(''), N = s => s.normalize('NFC');
let failed = 0, passed = 0;
const same = (label, got, want) => { if (N(got) === N(want)) passed++; else { failed++; console.log(`FAIL ${label}\n  got  ${got}\n  want ${want}`); } };

// Single words: letters, vowels, doubled letters, hamza, words that start with a vowel
const WORDS = {
  buug: 'بُوگ', geel: 'گێێل', dheg: 'ڈێگ', hooyo: 'هۆۆيۆ', caano: 'عَانۆ', waddan: 'وَدَّن', kutub: 'كُتُب', gabadh: 'گَبَڈ', gabadhdhii: 'گَبَڈِّي',
  shabeel: 'شَبێێل', khudaar: 'خُدَار', awwal: 'أَوَّل', illaa: 'إِلَّا', waa: 'وَا', wuu: 'وُو', waayo: 'وَايۆ',
  aabbe: 'آبّێ', iyo: 'إِيۆ', uu: 'أُو', ey: 'ئێيْ', eey: 'ئێێيْ', oo: 'ئۆۆ', oday: 'ئۆدَيْ', iiga: 'إِيگَ', iga: 'إِگَ', ayaa: 'أَيَا', ayuu: 'أَيُو',
  "su'aal": 'سُؤَال', "mas'uul": 'مَسْؤُول', "ra'yi": 'رَأْيِ', "la'aan": 'لَآن', "lo'": 'لۆء', "lo'da": 'لۆءْدَ', "go'aan": 'گۆءَان', "ba'": 'بَأ', "da'da": 'دَأْدَ'
};
for (const w in WORDS) same(w, S(w), WORDS[w]);

// Sentences: punctuation, numbers, quotes, capitals, text that is left alone
same('sentence', S('Waan ku jeclahay'), 'وَان كُ جێعْلَهَيْ');
same('punctuation', S('Nabad ma tahay? Haa, waa nabad.'), 'نَبَد مَ تَهَيْ؟ هَا، وَا نَبَد.');
same('year', S('Waxaan dhashay sannadkii 1990.'), 'وَحَان ڈَشَيْ سَنَّدْكِي ١٩٩٠.');
same('decimals', S('3.5% iyo 1,200'), '٣٫٥٪ إِيۆ ١٬٢٠٠');
same('western digits', S('3.5% iyo 1,200', { digits: false }), '3.5% إِيۆ 1,200');
same('quotes', S("'waa nabad' lo' iyo 'geel'"), "'وَا نَبَد' لۆء إِيۆ 'گێێل'");
same('phone quotes', S('lo’da iyo su’aal “Haa”'), 'لۆءْدَ إِيۆ سُؤَال «هَا»');
same('links and acronyms', S('BBC Somali www.bbc.com/somali'), 'BBC سۆمَلِ www.bbc.com/somali');
same('all capitals', S('WAA NABAD HOOYO'), S('waa nabad hooyo'));
same('hyphen', S('la-taliye'), 'لَ-تَلِيێ');
same('no vowel marks', S('waan ku jeclahay waddan', { marks: false }), 'وان ك جێعلهي ودّن');

// Names and religious words
same('name', S('Magacaygu waa Cali.'), 'مَگَعَيْگُ وَا علي.');
same('name by sound', S('Cali', { names: false }), 'عَلِ');
same('aadan, the ordinary word', S('haddii aadan imaan'), 'هَدِّي آدَن إِمَان');
same('Aadan, the name', S('Aadan iyo Maxamedna'), 'آدم إِيۆ محمد\u200Cنَ');
same('cilmigu, not the name', S('Cilmigu waa iftiin'), 'عِلْمِگُ وَا إِفْتِين');
same('endings', S('Ramadaanka ducada salaadda'), 'رمضان\u200Cكَ دعاء\u200Cدَ صلاة\u200Cدَ');
same('set phrases', S('Asalaamu caleykum, Bismillaahi Raxmaani Raxiim. In shaa Allaah'), 'السلام عليكم، بسم الله الرحمن الرحيم. إن شاء الله');
same('own spelling', S('salaan', { words: { salaan: { swap: { 0: 'ص' } } } }), 'صَلَان');
for (const [w, ar] of Far.whole) same('name back: ' + w, Far.whole.get(Far.toLatin(ar).toLowerCase()) || '', ar);

// Every word of the Universal Declaration of Human Rights in Somali, there and back.
// Foreign words with two different vowels side by side gain a hamza; there is one here.
const EXPECTED = { helitoanka: "helito'anka" }, seen = new Map();
for (const w of fs.readFileSync(path.join(__dirname, 'words.txt'), 'utf8').trim().split('\n')) {
  const ar = N(S(w, { names: false }));
  same('there and back: ' + w, Far.toLatin(ar).toLowerCase(), EXPECTED[w] || w);
  if (seen.has(ar)) { failed++; console.log(`FAIL ${w} and ${seen.get(ar)} are written the same`); }
  seen.set(ar, w);
}
console.log(`${passed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
