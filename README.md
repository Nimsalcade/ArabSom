# ArabSom

Writes Somali in Arabic script as you type, and turns it back into Latin letters. It changes the letters, not the language: the words stay Somali.

> Waan ku jeclahay, hooyo. → وَان كُ جێعْلَهَيْ، هۆۆيۆ.

The spelling is a proposal, not an official standard.

## Deploy on Vercel

1. In Vercel, add a new project and import this repository.
2. Keep the framework preset on **Other**. Leave the build command and output directory empty.
3. Deploy.

There is no build step and nothing to install. Every push to `main` deploys again.

## Files

| File | What it holds |
|---|---|
| `index.html` | The page |
| `converter.js` | The spelling rules, the names list and the conversion both ways |
| `test/` | Checks for the rules. Run them with `node test/test.js` |

To try it on a computer, open `index.html` in a browser.

## The spelling

**Consonants**

| | | | | | |
|---|---|---|---|---|---|
| ' ء | B ب | T ت | J ج | X ح | KH خ |
| D د | R ر | S س | SH ش | DH ڈ | C ع |
| G گ | F ف | Q ق | K ك | L ل | M م |
| N ن | W و | H ه | Y ي | | |

G is the Persian گ and DH is the Urdu ڈ. P, V and Z are not in the Somali alphabet, so they become پ ڤ ز in foreign words.

**Vowels**

| | After a letter | Starting a word |
|---|---|---|
| a, aa | بَ بَا | أَ آ |
| i, ii | بِ بِي | إِ إِي |
| u, uu | بُ بُو | أُ أُو |
| e, ee | بێ بێێ | ئێ ئێێ |
| o, oo | بۆ بۆۆ | ئۆ ئۆۆ |

E and O use the Kurdish letters ێ and ۆ.

**Marks:** a doubled consonant takes ّ. A consonant with no vowel after it takes ْ, except at the end of a word, where only W and Y take it.

**Names:** common Muslim names and religious words keep their Arabic spelling, such as Maxamed → محمد.

## Changing the rules

Everything is near the top of `converter.js`:

- `CON` has the consonants.
- `AFTER` and `START` have the vowels.
- `LEX` has the names, one line each, written `Maxamed,Muxamed=محمد`.

Run `node test/test.js` after a change. It also converts 680 words from the Universal Declaration of Human Rights to Arabic script and back, and checks that they return unchanged.
