/* Somali <-> Arabic script. No page code in here: text in, text out. */
const Far = (() => {
  const FATHA = '\u064E', DAMMA = '\u064F', KASRA = '\u0650', SHADDA = '\u0651', SUKUN = '\u0652', ZWNJ = '\u200C';
  const MARKS = /[\u064B-\u0652\u0670]/g;

  const CON = {
    b: 'ب', t: 'ت', j: 'ج', x: 'ح', kh: 'خ', d: 'د', r: 'ر', s: 'س', sh: 'ش', dh: 'ڈ', c: 'ع', g: 'گ',
    f: 'ف', q: 'ق', k: 'ك', l: 'ل', m: 'م', n: 'ن', w: 'و', h: 'ه', y: 'ي',
    p: 'پ', v: 'ڤ', z: 'ز' // loan letters, not in the Somali alphabet
  };
  // Arabic letters that Somali folds into one of its own
  const ALT = { s: ['س', 'ص', 'ث', 'ز'], d: ['د', 'ض', 'ط', 'ظ', 'ذ'], t: ['ت', 'ط'], q: ['ق', 'غ'] };

  // Vowel after a consonant, and vowel at the start of a word: [short, long]
  const AFTER = { a: [FATHA, FATHA + 'ا'], i: [KASRA, KASRA + 'ي'], u: [DAMMA, DAMMA + 'و'], e: ['ێ', 'ێێ'], o: ['ۆ', 'ۆۆ'] };
  const START = { a: ['أ' + FATHA, 'آ'], i: ['إ' + KASRA, 'إ' + KASRA + 'ي'], u: ['أ' + DAMMA, 'أ' + DAMMA + 'و'], e: ['ئێ', 'ئێێ'], o: ['ئۆ', 'ئۆۆ'] };

  /* ---- Names and religious words that keep their Arabic spelling ----
     "word" matches whole words; "word-" matches only with an ending (duca-da);
     "Word!" needs its capital, because the lower-case form is another Somali word. */
  const LEX = `
    Maxamed,Maxammed,Muxamed,Muxammad,Muxammed=محمد
    Axmed,Axmad=أحمد
    Cali=علي
    Cusmaan,Cismaan=عثمان
    Abuubakar,Abuubakr,Abuukar=أبو بكر
    Xuseen,Xuseyn,Xusseen,Xusayn=حسين
    Ibraahim,Ibraahiim,Ibrahim=إبراهيم
    Yuunis,Yuunus,Yoonis=يونس
    Muuse,Muusa=موسى
    Ciise,Ciisa=عيسى
    Daa'uud,Daauud,Daawuud,Daawud=داود
    Suleymaan,Sulaymaan,Suleemaan,Saleebaan=سليمان
    Aadan!,Aadam=آدم
    Idiris,Idriis=إدريس
    Saalax=صالح
    Yaxye,Yaxya=يحيى
    Sakariye,Sakariya,Zakariye,Zakariya=زكريا
    Mustafe,Mustafa=مصطفى
    Daahir!=طاهر
    Siciid=سعيد
    Feysal,Faysal=فيصل
    Xamse,Xamsa,Xamza=حمزة
    Xamdi=حمدي
    Suhayb=صهيب
    Talxa=طلحة
    Mucaawiya=معاوية
    Cilmi!=علمي
    Shukri=شكري
    Xaaji=حاجي
    Cabdi=عبدي
    Nuuradiin,Nuurudiin,Nuuraddiin=نور الدين
    Muxyadiin,Muxyaddiin=محيي الدين
    Cabdullaahi,Cabdulaahi,Cabdillaahi,Cabdilaahi,Cabdallah,Cabdalla=عبد الله
    Cabdiraxmaan,Cabdirahmaan,Cabduraxmaan=عبد الرحمن
    Cabdiraxiim=عبد الرحيم
    Cabdiqaadir,Cabdulqaadir=عبد القادر
    Cabdicasiis,Cabdulcasiis=عبد العزيز
    Cabdirashiid=عبد الرشيد
    Cabdirisaaq,Cabdirasaaq,Cabdirizaaq,Cabdirazaaq=عبد الرزاق
    Cabdikariim=عبد الكريم
    Cabdifataax,Cabdifitaax=عبد الفتاح
    Cabdinaasir=عبد الناصر
    Cabdisalaam=عبد السلام
    Cabdixakiim=عبد الحكيم
    Cabdixamiid=عبد الحميد
    Cabdiwahaab=عبد الوهاب
    Cabdiwaaxid=عبد الواحد
    Cabdiwali=عبد الولي
    Cabdilatiif,Cabdillatiif=عبد اللطيف
    Cabdimajiid=عبد المجيد
    Cabdiqani=عبد الغني
    Cabdisamad=عبد الصمد
    Faadumo,Faaduma,Faadima,Faatima,Fadumo=فاطمة
    Caasha,Caasho,Caa'isha,Caaisha=عائشة
    Khadiija,Khadiijo=خديجة
    Maryan,Maryama,Maryamo,Meryem=مريم
    Xaliimo,Xaliima=حليمة
    Seynab,Saynab,Zaynab,Zeynab=زينب
    Xaawo,Xaawa=حواء
    Aamina!,Aamino!=آمنة
    Safiyo,Safiya,Safiyya=صفية
    Ruqiyo,Ruqiya,Ruqiyya=رقية
    Xafsa,Xafso=حفصة
    Nimco,Nimca=نعمة
    Raxma,Raxmo=رحمة
    Samiira,Samiiro=سميرة
    Naciima,Naciimo=نعيمة
    Saciida,Saciido=سعيدة
    Sacdiya,Sacdiyo=سعدية
    Fowsiya,Fowsiyo,Fawsiya,Fawsiyo=فوزية
    Sumaya,Sumayo,Sumayya=سمية
    Salma=سلمى
    Layla,Leyla,Laylo=ليلى
    Asma,Asmaa=أسماء
    Muna=منى
    Huda=هدى
    Hibo,hiba-=هبة
    Samsam=زمزم
    Ikraan=إكرام
    Makka=مكة
    Madiina=مدينة
    Alle,Allaah,Allah=الله
    Ilaahay,Illaahay,Ilaahey=إلهي
    Ilaah=إله
    Rabbi=ربي
    Nabi=نبي
    Qur'aan,Quraan,Qur'an,Quran=قرآن
    salaad=صلاة
    soon=صوم
    sako,saka-,sakaat,zakaat=زكاة
    xaj=حج
    cumro,cumra-=عمرة
    Ramadaan,Ramadan=رمضان
    duco,duca-=دعاء
    janno,janna-=جنة
    xaaraan=حرام
    xadiis=حديث
    suurad=سورة
    aayad=آية
    sheekh,sheikh,shiikh=شيخ
    shaydaan,sheydaan,shaytaan=شيطان`;
  const PHRASES = {
    asalamucalaykum: 'السلام عليكم',
    asalamucalaykumwaraxmatulahiwabarakatuh: 'السلام عليكم ورحمة الله وبركاته',
    wacalaykumasalam: 'وعليكم السلام', wacalaykumusalam: 'وعليكم السلام',
    bismilah: 'بسم الله', bismilahi: 'بسم الله', bismilahiraxmaniraxim: 'بسم الله الرحمن الرحيم',
    alxamdulilah: 'الحمد لله', alxamdulilahi: 'الحمد لله', alxamdulilahirabilcalamin: 'الحمد لله رب العالمين',
    inshalah: 'إن شاء الله', mashalah: 'ما شاء الله', subxanalah: 'سبحان الله', astaqfirulah: 'أستغفر الله',
    jasakalah: 'جزاك الله', jasakalahukhayran: 'جزاك الله خيرا', jasakalahukhayr: 'جزاك الله خيرا', jasakalahkhayr: 'جزاك الله خيرا',
    lailahailalah: 'لا إله إلا الله', alahuakbar: 'الله أكبر', salalahucalayhiwasalam: 'صلى الله عليه وسلم'
  };
  const PHRASE_BACK = {
    'السلام عليكم': 'Assalaamu calaykum', 'السلام عليكم ورحمة الله وبركاته': 'Assalaamu calaykum waraxmatullaahi wabarakaatuh',
    'وعليكم السلام': 'Wacalaykum assalaam', 'بسم الله': 'Bismillaah', 'بسم الله الرحمن الرحيم': 'Bismillaahi Raxmaani Raxiim',
    'الحمد لله': 'Alxamdu lillaah', 'الحمد لله رب العالمين': 'Alxamdu lillaahi rabbil caalamiin', 'إن شاء الله': 'inshaa Allaah',
    'ما شاء الله': 'maashaa Allaah', 'سبحان الله': 'Subxaanallaah', 'أستغفر الله': 'Astaqfirullaah', 'جزاك الله': 'Jasaakallaah',
    'جزاك الله خيرا': 'Jasaakallaahu khayran', 'لا إله إلا الله': 'Laa ilaaha illallaah', 'الله أكبر': 'Allaahu akbar',
    'صلى الله عليه وسلم': 'sallallaahu calayhi wasallam'
  };
  const ENDINGS = ['kii', 'gii', 'tii', 'dii', 'kan', 'gan', 'tan', 'dan', 'ka', 'ga', 'ta', 'da', 'ku', 'gu', 'tu', 'du', 'na', 'se'];

  const whole = new Map(), stems = new Map(), capital = new Set(), back = new Map(Object.entries(PHRASE_BACK));
  for (const line of LEX.trim().split('\n')) {
    const [names, ar] = line.trim().split('=');
    names.split(',').forEach((n, i) => {
      const w = n.replace(/[-!]$/, ''), k = w.toLowerCase();
      if (n.endsWith('!')) capital.add(k);
      if (!n.endsWith('-')) whole.set(k, ar);
      stems.set(k, ar);
      if (!i && !back.has(ar)) back.set(ar, w);
    });
  }

  /* ---- Latin -> units: every consonant or vowel, single or double ---- */
  function units(word) {
    const u = [];
    for (let i = 0; i < word.length;) {
      const ch = word[i];
      if ('aeiou'.includes(ch)) {
        const n = word[i + 1] === ch ? 2 : 1;
        u.push({ v: ch, n, src: word.slice(i, i += n) });
        continue;
      }
      const two = word.slice(i, i + 2), key = two === 'sh' || two === 'dh' || two === 'kh' ? two : ch, p = u[u.length - 1];
      i += key.length;
      if (key !== "'" && p && p.c === key && p.n === 1) { p.n = 2; p.src += key; }
      else u.push({ c: key, n: 1, src: key });
    }
    return u;
  }

  // Which letter carries a hamza, by the ordinary Arabic rules (e counts as i, o counts as u)
  function seat(prev, next) {
    const cls = x => x && x.v ? ('ie'.includes(x.v) ? 'i' : 'uo'.includes(x.v) ? 'u' : 'a') : '';
    const nx = cls(next), pv = cls(prev);
    if (nx === 'i') return 'ئ';
    if (!pv) {
      if (prev && prev.c === 'y' && nx) return 'ئ';
      if (!nx || (prev && prev.c === 'w')) return 'ء';
      return nx === 'u' ? 'ؤ' : 'أ';
    }
    const long = prev.n === 2 || 'eo'.includes(prev.v);
    if (pv === 'i') return long && !nx ? 'ء' : 'ئ';
    if (pv === 'u') return long ? 'ء' : 'ؤ';
    return nx === 'u' ? 'ؤ' : long ? 'ء' : 'أ';
  }

  /* ---- units -> Arabic pieces, one per unit, so the page can show how a word is built ---- */
  function pieces(u, swap = {}, joined = false) {
    const out = [];
    for (let k = 0; k < u.length; k++) {
      const x = u[k], p = u[k - 1], n = u[k + 1], open = n && n.v;
      if (x.v) {
        const i = x.n - 1;
        let ar;
        if (!p && !joined) ar = START[x.v][i];
        else if (p && p.v) { // two vowels in a row: a hamza keeps them apart
          const h = seat(p, x);
          ar = h === 'أ' && x.v === 'a' && i ? 'آ' : h + AFTER[x.v][i];
        } else ar = AFTER[x.v][i];
        out.push({ src: x.src, ar, unit: k });
        continue;
      }
      if (x.c === "'") {
        const h = seat(p, open ? n : null);
        if (h === 'أ' && open && n.v === 'a' && n.n === 2) { out.push({ src: "'aa", ar: 'آ', unit: k }); k++; continue; }
        out.push({ src: "'", ar: h + (n && !open ? SUKUN : ''), unit: k });
        continue;
      }
      let ar = swap[k] || CON[x.c] || x.c;
      if (x.n === 2) ar += SHADDA;
      else if (!open && (n || x.c === 'w' || x.c === 'y')) ar += SUKUN;
      out.push({ src: x.src, ar, unit: k, key: x.c });
    }
    return out;
  }
  const join = p => p.map(x => x.ar).join('');
  const bare = s => s.replace(/[\u064E\u064F\u0650\u0652]/g, '');

  const plain = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’‘ʼʾʔ`´]/g, "'");
  const fold = s => plain(s).replace(/[^a-z]/g, '').replace(/e([iy])/g, 'a$1').replace(/ai/g, 'ay').replace(/z/g, 's').replace(/(.)\1+/g, '$1');
  const heads = new Set(Object.keys(PHRASES).map(k => k.slice(0, 2)));

  // All-capital groups that cannot be Somali words (BBC, UNHCR, III) stay as they are
  function acronym(w, shouting) {
    if (w.length < 2 || w !== w.toUpperCase() || w === w.toLowerCase()) return false;
    if (/^[IVX]+$/.test(w)) return !shouting;
    const u = units(plain(w));
    return !u.some(x => x.v) || (u.length > 1 && !!u[0].c && !!u[1].c) || u.some((x, i) => x.c && u[i + 1]?.c && u[i + 2]?.c);
  }

  /* ---- one word ---- */
  function word(src, o = {}) {
    const w = plain(src), own = o.words && Object.hasOwn(o.words, w) ? o.words[w] : null, u = units(w);
    if (own && own.text) return { kind: 'own', ar: own.text, parts: null };
    if (own && own.swap) { const p = pieces(u, own.swap); return { kind: 'own', ar: join(p), parts: p }; }
    if (o.names !== false && !(own && own.sound)) {
      const capOk = k => !capital.has(k) || /^\p{Lu}/u.test(src);
      if (whole.has(w) && capOk(w)) return { kind: 'name', ar: whole.get(w), parts: null };
      for (const e of ENDINGS) {
        const s = w.slice(0, -e.length);
        if (w.endsWith(e) && stems.has(s) && capOk(s) && (!capital.has(s) || e === 'na' || e === 'se')) return { kind: 'name', ar: stems.get(s) + ZWNJ + join(pieces(units(e), {}, true)), parts: null };
      }
    }
    const p = pieces(u);
    return { kind: own ? 'own' : 'sound', ar: join(p), parts: p };
  }

  const L = 'A-Za-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u024F', Q = "'’‘ʼʾʔ`´";
  const TOKENS = new RegExp(`((?:https?:\\/\\/|www\\.)\\S+|[\\w.+-]+@[\\w-]+\\.[\\w.-]+|@\\w+)|([${L}]+(?:[${Q}][${L}]+)*)|(\\d+(?:[.,]\\d+)*)|(\\s+)|([^])`, 'gu');
  const PUNCT = { ',': '،', ';': '؛', '?': '؟', '“': '«', '”': '»' };
  const PUNCT_BACK = { '،': ',', '؛': ';', '؟': '?', '«': '“', '»': '”', '٪': '%' };
  const digits = s => s.replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/\./g, '٫').replace(/,/g, '٬');

  /* ---- Somali text -> tokens ----
     o: { marks, digits, names, words } */
  function toArabic(text, o = {}) {
    text = text.normalize('NFC');
    const letters = text.replace(/[^A-Za-z]/g, ''), shouting = letters.length > 8 && letters.replace(/[^A-Z]/g, '').length > letters.length * .7;
    const raw = [...text.matchAll(TOKENS)], out = [];
    let quote = false;
    for (let i = 0; i < raw.length; i++) {
      const [m, url, w, num, space, other] = raw[i];
      if (url) { out.push({ src: m, ar: m, kind: 'kept' }); continue; }
      if (num) { out.push({ src: m, ar: o.digits === false ? m : digits(m) }); continue; }
      if (space) { if (m.includes('\n')) quote = false; out.push({ src: m, ar: m }); continue; }
      if (other) {
        if (Q.includes(m)) quote = !quote && !!raw[i + 1]?.[2];
        out.push({ src: m, ar: PUNCT[m] || (m === '%' && o.digits !== false ? '٪' : m) });
        continue;
      }
      if (o.names !== false && heads.has(fold(w).slice(0, 2))) { // set phrases, longest first
        let best = 0, s = '', end = i;
        for (let j = i, n = 0; j < raw.length && n < 6; j++) {
          if (raw[j][2]) { s += raw[j][0]; n++; if (PHRASES[fold(s)]) { best = fold(s); end = j; } }
          else if (raw[j][0] !== ' ' && raw[j][0] !== '-') break;
        }
        if (best) { out.push({ src: raw.slice(i, end + 1).map(r => r[0]).join(''), ar: PHRASES[best], kind: 'name', phrase: true }); i = end; continue; }
      }
      if (acronym(w, shouting)) { out.push({ src: w, ar: w, kind: 'kept' }); continue; }
      let src = w;
      if (!quote && raw[i + 1]?.[5] && Q.includes(raw[i + 1][0])) { src += raw[i + 1][0]; i++; } // lo' ends in a hamza
      const r = word(src, o);
      out.push({ src, key: plain(src), kind: r.kind, parts: r.parts, ar: o.marks === false ? bare(r.ar) : r.ar });
    }
    return out;
  }

  /* ---- Arabic script -> Somali ---- */
  const REV = Object.fromEntries(Object.entries(CON).map(([k, v]) => [v, k]));
  Object.assign(REV, { 'ک': 'k', 'ی': 'y', 'ھ': 'h', 'ہ': 'h', 'ة': 'a', 'ث': 's', 'ذ': 'd', 'ص': 's', 'ض': 'd', 'ط': 'd', 'ظ': 'd', 'غ': 'q', 'چ': 'j', 'ٹ': 't' });
  function readWord(w) {
    const cl = [];
    for (const ch of w.replace(/\u0640/g, '')) /[\u064B-\u0652\u0670]/.test(ch) && cl.length ? cl[cl.length - 1].m += ch : cl.push({ b: ch, m: '' });
    let out = '', prev = '';
    cl.forEach(({ b, m }, k) => {
      const nx = cl[k + 1], vowelNext = nx && 'ێۆ'.includes(nx.b);
      const mv = m.includes(FATHA) ? 'a' : m.includes(KASRA) ? 'i' : m.includes(DAMMA) ? 'u' : m.includes('\u064B') ? 'an' : m.includes('\u064D') ? 'in' : m.includes('\u064C') ? 'un' : '';
      if (b === 'ێ' || b === 'ۆ') { out += b === 'ێ' ? 'e' : 'o'; prev = 'long'; return; }
      if (!k && 'اأإآٱئؤء'.includes(b)) {
        if (b === 'آ') { out += 'aa'; prev = 'long'; }
        else if (mv) { out += mv; prev = mv; }
        else if (!vowelNext) { prev = b === 'إ' ? 'i' : 'a'; out += prev; }
        return;
      }
      if (b === 'آ') { out += "'aa"; prev = 'long'; return; }
      if ('أإؤئء'.includes(b)) { out += "'" + mv; prev = mv || 'stop'; return; }
      if (b === 'ا' || b === 'ى') { out += prev === 'a' ? 'a' : 'aa'; prev = 'long'; return; }
      if (b === 'ي' || b === 'ی' || b === 'و') {
        const v = b === 'و' ? 'u' : 'i';
        if (!m && !vowelNext && prev === v) { out += v; prev = 'long'; return; }
        if (!m && !vowelNext && prev === 'open' && !(nx && nx.b === 'ا')) { out += v + v; prev = 'long'; return; }
      }
      const l = REV[b] || b;
      out += (m.includes(SHADDA) ? l + l : l) + mv;
      prev = mv || (m.includes(SUKUN) ? 'stop' : 'open');
    });
    return out;
  }
  const ARABIC = /([\u0621-\u063A\u0641-\u064A\u0640\u066E-\u06D3\u0750-\u077F][\u0621-\u063A\u0641-\u0652\u0640\u0670-\u06D3\u0750-\u077F\u200C]*)|([٠-٩۰-۹\d]+(?:[٫٬.,][٠-٩۰-۹\d]+)*)|(\s+)|([^])/gu;
  function toLatin(text, o = {}) {
    text = text.normalize('NFC');
    const raw = [...text.matchAll(ARABIC)], mine = new Map();
    for (const k in o.words || {}) mine.set(word(k, { words: o.words }).ar.normalize('NFC'), k);
    let out = '', start = true;
    const put = s => { out += start ? s.replace(/^\p{L}/u, c => c.toUpperCase()) : s; start = false; };
    for (let i = 0; i < raw.length; i++) {
      const [m, w, num, space] = raw[i];
      if (num) { out += m.replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/٫/g, '.').replace(/٬/g, ','); start = false; continue; }
      if (space) { if (m.includes('\n')) start = true; out += m; continue; }
      if (!w) { out += PUNCT_BACK[m] || m; if (/[.!?؟]/.test(m)) start = true; else if (/\p{L}/u.test(m)) start = false; continue; }
      if (mine.has(w)) { put(mine.get(w)); continue; }
      let hit = '', end = i, s = '';
      for (let j = i, n = 0; j < raw.length && n < 8; j++) { // names and set phrases, longest first
        if (raw[j][1]) { const [stem] = raw[j][1].split(ZWNJ); if (back.has(s + stem)) { hit = back.get(s + stem) + raw[j][1].slice(stem.length).split(ZWNJ).map(readWord).join(''); end = j; } s += raw[j][1]; n++; }
        else if (raw[j][0] === ' ') s += ' '; else break;
      }
      if (hit) { put(hit); i = end; continue; }
      put(w.split(ZWNJ).map(readWord).join(''));
    }
    return out;
  }
  // A word of two or more letters with no mark and no vowel letter has lost its short vowels
  const unmarked = text => (text.match(/[\u0621-\u064A\u066E-\u06D3]{2,}/g) || []).some(w => !back.has(w)) && !/[\u064E\u064F\u0650]/.test(text);

  return { CON, ALT, AFTER, START, units, pieces, word, toArabic, toLatin, unmarked, plain, bare, join, whole, stems, back, MARKS, ZWNJ };
})();
if (typeof module !== 'undefined') module.exports = Far;
