/**
 * Multilingual search normalizer supporting English, Malayalam (മലയാളം),
 * and Manglish (Romanized Malayalam with common spelling variations).
 */

const VOWEL_SIGNS: Record<string, string> = {
  '\u0D3E': 'aa', // ാ
  '\u0D3F': 'i',  // ി
  '\u0D40': 'ee', // ീ
  '\u0D41': 'u',  // ു
  '\u0D42': 'oo', // ൂ
  '\u0D43': 'ri', // ൃ
  '\u0D46': 'e',  // െ
  '\u0D47': 'e',  // േ
  '\u0D48': 'ai', // ൈ
  '\u0D4A': 'o',  // ൊ
  '\u0D4B': 'o',  // ോ
  '\u0D4C': 'au', // ൗ
  '\u0D57': 'au', // ൗ length mark
};

const INDEPENDENT_VOWELS: Record<string, string> = {
  '\u0D05': 'a',  // അ
  '\u0D06': 'aa', // ആ
  '\u0D07': 'i',  // ഇ
  '\u0D08': 'ee', // ഈ
  '\u0D09': 'u',  // ഉ
  '\u0D0A': 'oo', // ഊ
  '\u0D0B': 'ri', // ഋ
  '\u0D0E': 'e',  // എ
  '\u0D0F': 'e',  // ഏ
  '\u0D10': 'ai', // ഐ
  '\u0D12': 'o',  // ഒ
  '\u0D13': 'o',  // ഓ
  '\u0D14': 'au', // ഔ
};

const CONSONANTS: Record<string, string> = {
  '\u0D15': 'k',   // ക
  '\u0D16': 'kh',  // ഖ
  '\u0D17': 'g',   // ഗ
  '\u0D18': 'gh',  // ഘ
  '\u0D19': 'ng',  // ങ
  '\u0D1A': 'ch',  // ച
  '\u0D1B': 'chh', // ഛ
  '\u0D1C': 'j',   // ജ
  '\u0D1D': 'jh',  // ഝ
  '\u0D1E': 'nj',  // ഞ
  '\u0D1F': 't',   // ട
  '\u0D20': 'th',  // ഠ
  '\u0D21': 'd',   // ഡ
  '\u0D22': 'dh',  // ഢ
  '\u0D23': 'n',   // ണ
  '\u0D24': 'th',  // ത
  '\u0D25': 'th',  // ഥ
  '\u0D26': 'd',   // ദ
  '\u0D27': 'dh',  // ധ
  '\u0D28': 'n',   // ന
  '\u0D29': 'n',   // ഩ
  '\u0D2A': 'p',   // പ
  '\u0D2B': 'ph',  // ഫ
  '\u0D2C': 'b',   // ബ
  '\u0D2D': 'bh',  // ഭ
  '\u0D2E': 'm',   // മ
  '\u0D2F': 'y',   // യ
  '\u0D30': 'r',   // ര
  '\u0D31': 'r',   // റ
  '\u0D32': 'l',   // ല
  '\u0D33': 'l',   // ള
  '\u0D34': 'zh',  // ഴ
  '\u0D35': 'v',   // വ
  '\u0D36': 'sh',  // ശ
  '\u0D37': 'sh',  // ഷ
  '\u0D38': 's',   // സ
  '\u0D39': 'h',   // ഹ
  '\u0D3A': 't',   // ഺ
};

const CHILLU_AND_MARKS: Record<string, string> = {
  '\u0D02': 'm',  // ം anusvara
  '\u0D03': 'h',  // ഃ visarga
  '\u0D7A': 'n',  // ൺ
  '\u0D7B': 'n',  // ൻ
  '\u0D7C': 'r',  // ർ
  '\u0D7D': 'l',  // ൽ
  '\u0D7E': 'l',  // ൾ
  '\u0D7F': 'k',  // ൿ
};

const VIRAMA = '\u0D4D';

/**
 * Strip zero-width joiners/non-joiners and normalize Unicode to NFC.
 */
export function normalizeMalayalamText(input: string): string {
  return input
    .normalize('NFC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Transliterates Malayalam Unicode text into Romanized Manglish.
 */
export function malayalamToManglish(input: string): string {
  const clean = normalizeMalayalamText(input);
  let out = '';

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (INDEPENDENT_VOWELS[ch]) {
      out += INDEPENDENT_VOWELS[ch];
      continue;
    }

    if (CHILLU_AND_MARKS[ch]) {
      // Handle chillu-n + virama + റ (ൻ്റ -> nt, e.g. എൻ്റെ -> ente)
      if (ch === '\u0D7B' && next === VIRAMA && clean[i + 2] === '\u0D31') {
        out += 'nt';
        i += 2; // skip virama and റ; vowel sign (if any) handled next
        if (clean[i + 1] && VOWEL_SIGNS[clean[i + 1]]) {
          out += VOWEL_SIGNS[clean[i + 1]];
          i += 1;
        } else if (clean[i + 1] !== VIRAMA) {
          out += 'a';
        }
        continue;
      }
      out += CHILLU_AND_MARKS[ch];
      continue;
    }

    if (CONSONANTS[ch]) {
      // Handle conjunct: ന്റ -> nt (e.g. എന്റെ -> ente)
      if (ch === '\u0D28' && next === VIRAMA && clean[i + 2] === '\u0D31') {
        out += 'nt';
        i += 2; // skip virama and റ
        if (clean[i + 1] && VOWEL_SIGNS[clean[i + 1]]) {
          out += VOWEL_SIGNS[clean[i + 1]];
          i += 1;
        } else if (clean[i + 1] !== VIRAMA) {
          out += 'a';
        }
        continue;
      }

      out += CONSONANTS[ch];

      if (next === VIRAMA) {
        i += 1; // consonant cluster, suppress inherent 'a'
      } else if (next && VOWEL_SIGNS[next]) {
        out += VOWEL_SIGNS[next];
        i += 1;
      } else if (!next || /\s|[^\u0D00-\u0D7F]/.test(next)) {
        // Word-final consonant without virama keeps inherent 'a'
        out += 'a';
      } else {
        out += 'a';
      }
      continue;
    }

    if (VOWEL_SIGNS[ch]) {
      out += VOWEL_SIGNS[ch];
      continue;
    }

    if (ch === VIRAMA) {
      continue;
    }

    out += ch;
  }

  return out;
}

/**
 * Normalizes English or Manglish text into a canonical phonetic form so
 * spelling variations (katha/kadha, basheer/bashir, balyakalasakhi/baalyakaalasakhi)
 * resolve to the same search key.
 */
export function toPhoneticKey(input: string): string {
  // First transliterate any Malayalam characters present in the input
  const romanized = /[\u0D00-\u0D7F]/.test(input)
    ? malayalamToManglish(input)
    : input.toLowerCase();

  return romanized
    .toLowerCase()
    // Normalize common Manglish nasal/cluster patterns
    .replace(/nd/g, 'nt')
    .replace(/mb/g, 'mp')
    .replace(/ng/g, 'nk')
    .replace(/nj/g, 'nc')
    // Normalize aspirated / voiced Manglish consonant pairs (e.g. ട/ത/ദ -> d/t)
    .replace(/dh/g, 't')
    .replace(/th/g, 't')
    .replace(/d/g, 't')
    .replace(/bh/g, 'b')
    .replace(/ph/g, 'f')
    .replace(/kh/g, 'k')
    .replace(/gh/g, 'g')
    .replace(/zh/g, 'z')
    .replace(/sh/g, 's')
    .replace(/chh/g, 'c')
    .replace(/ch/g, 'c')
    .replace(/jh/g, 'j')
    // Normalize w -> v and y -> i (e.g. madhavikutty / madhavikkutti)
    .replace(/w/g, 'v')
    .replace(/y/g, 'i')
    // Normalize long/variant vowels for Manglish fuzzy matching
    // (exact spelling is still matched via searchText)
    .replace(/aa+/g, 'a')
    .replace(/ee+|ea|ie|e/g, 'i')
    .replace(/oo+|ou|o/g, 'u')
    .replace(/ai|ay/g, 'e')
    .replace(/au/g, 'u')
    // Collapse repeated characters (kk -> k, tt -> t, ss -> s, etc.)
    .replace(/([a-z0-9])\1+/g, '$1')
    // Strip non-alphanumeric separators so "balyakala sakhi" matches "balyakalasakhi"
    .replace(/[^a-z0-9]/g, '');
}

/**
 * Builds combined searchable text + phonetic Manglish string for a book record.
 */
export function buildBookSearchFields(book: {
  title?: string | null;
  titleMalayalam?: string | null;
  author?: string | null;
  authorMalayalam?: string | null;
  bookCode?: string | null;
  callNo?: string | null;
  section?: string | null;
  genre?: string | null;
  genreMalayalam?: string | null;
  originalCategory?: string | null;
  publisher?: string | null;
  isbn?: string | null;
}): { searchText: string; searchPhonetic: string } {
  const parts = [
    book.title,
    book.titleMalayalam,
    book.author,
    book.authorMalayalam,
    book.bookCode,
    book.callNo,
    book.section,
    book.genre,
    book.genreMalayalam,
    book.originalCategory,
    book.publisher,
    book.isbn,
  ]
    .filter((v): v is string => Boolean(v && v.trim()))
    .map((v) => v.trim());

  const mlParts = [
    book.titleMalayalam,
    book.authorMalayalam,
    book.genreMalayalam,
  ].filter((v): v is string => Boolean(v && v.trim()));

  const transliterated = mlParts.map((ml) => malayalamToManglish(ml));

  const normalizedRaw = [...parts, ...transliterated]
    .map((p) => normalizeMalayalamText(p))
    .join(' ');

  const phoneticTokens = [...parts, ...transliterated]
    .flatMap((p) => [p, ...p.split(/\s+/)])
    .map((p) => toPhoneticKey(p))
    .filter(Boolean);

  // Also add full-phrase joined phonetic keys for multi-word titles/authors
  const phrasePhonetics = parts.map((p) => toPhoneticKey(p)).filter(Boolean);

  const uniquePhonetic = Array.from(
    new Set([...phrasePhonetics, ...phoneticTokens]),
  ).join(' ');

  return {
    searchText: normalizedRaw,
    searchPhonetic: uniquePhonetic,
  };
}
