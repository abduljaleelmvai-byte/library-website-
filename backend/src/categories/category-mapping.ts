import { LIBRARY_CATEGORIES } from '../migrations/1700000007000-MultilingualCategories';

const normalizeText = (value: string): string =>
  value.trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Maps every standard library name, Excel genre/section label (from both
 * Malayalam and English workbooks), and legacy category name onto one of
 * the 45 numbered categories (01-45).
 */
const EXACT_GENRE_TO_NUMBER: Record<string, number> = (() => {
  const map: Record<string, number> = {};

  for (const [num, ml, en] of LIBRARY_CATEGORIES) {
    map[normalizeText(ml)] = num;
    map[normalizeText(en)] = num;
  }

  const aliases: Array<[string, number]> = [
    // 11-col Malayalam Excel (Col 10 & Col 11)
    ['നാടകങ്ങൾ / തിരക്കഥകൾ', 1],
    ['plays & screenplays', 1],
    ['മതം / ആത്മീയത', 5],
    ['religion & spirituality', 5],
    ['ഭാഷ / നിഘണ്ടുക്കൾ', 6],
    ['language & dictionaries', 6],
    ['ലേഖനങ്ങൾ / നിരൂപണം', 8],
    ['essays & criticism', 8],
    ['വ്യക്തിത്വ വികസനം / മനഃശാസ്ത്രം', 9],
    ['self-help & psychology', 9],
    ['ഫാൻ്റസി / പുരാണ നോവലുകൾ', 12],
    ['fantasy & mythology novels', 12],
    ['കല / സംഗീതം / സിനിമ / കായികം', 14],
    ['arts, music, cinema & sports', 14],
    ['കത്തുകൾ / പ്രസംഗങ്ങൾ', 15],
    ['letters & speeches', 15],
    ['ത്രില്ലർ / കുറ്റാന്വേഷണ നോവലുകൾ', 16],
    ['thriller & crime novels', 16],
    ['പൊതുവിജ്ഞാനം / റഫറൻസ്', 17],
    ['general knowledge & reference', 17],
    ['ചരിത്രം / ഭൂമിശാസ്ത്രം', 21],
    ['history & geography', 21],
    ['സാമൂഹ്യശാസ്ത്രം / നിയമം / വിദ്യാഭ്യാസം', 24],
    ['social science, law & education', 24],
    ['സംസ്കാരം / നാടോടി വിജ്ഞാനം', 25],
    ['culture & folklore', 25],
    ['ശാസ്ത്രം / ഗണിതം', 27],
    ['science & mathematics', 27],
    ['health & medicine', 29],
    ['കൃഷി / ഗൃഹശാസ്ത്രം', 30],
    ['agriculture & home', 30],
    ['ഹാസ്യം / കാർട്ടൂൺ', 31],
    ['humour & cartoons', 31],

    // English categorised Excel (Genre / Subject)
    ['drama & plays', 1],
    ['contemporary literary fiction', 2],
    ['classic literature', 2],
    ['indian fiction (english & translation)', 2],
    ['feel-good & healing fiction', 2],
    ['young adult fiction', 2],
    ['autobiography & memoir', 3],
    ['romance', 4],
    ['english language & grammar', 6],
    ['dictionaries', 6],
    ['geography & travel', 7],
    ['essays, letters & speeches', 8],
    ['self-help & personal development', 9],
    ['psychology', 9],
    ['poetry', 11],
    ['arts & architecture', 14],
    ['thriller & suspense', 16],
    ['mystery, crime & detective', 16],
    ['encyclopedias, year books & general knowledge', 17],
    ['entrance exam preparation (neet / jee / keam)', 17],
    ['biography', 18],
    ['horror & ghost stories', 20],
    ['historical fiction', 22],
    ["children's fiction", 23],
    ['education & career guidance', 24],
    ['folk tales, fables & mythology', 25],
    ['science fiction', 26],
    ['biology (botany & zoology)', 27],
    ['general science', 27],
    ['engineering & technology', 27],
    ['adventure', 28],
    ['political science & constitution', 39],
    ['sociology & social issues', 40],
    ['commerce, accountancy & management', 42],
    ['mathematics & statistics', 44],
    ['computer science', 45],

    // English Section fallbacks
    ['fiction', 2],
    ['life writing', 18],
    ['literature', 8],
    ['non-fiction', 17],
    ["children's books", 23],
    ['education', 24],
    ['commerce & economics', 42],
    ['reference', 17],
    ['competitive exams', 17],

    // Legacy InitialSchema category names
    ['novel & fiction', 2],
    ['poetry & drama', 11],
    ['history & biography', 18],
    ['science & technology', 27],
    ['children & young adult', 23],
    ['academic & reference', 17],
    ['philosophy & culture', 19],
    ['travel & essays', 7],
    ['general & miscellaneous', 17],
  ];

  for (const [label, num] of aliases) {
    map[normalizeText(label)] = num;
  }

  return map;
})();

/**
 * Ordered keyword rules for messy free-text tags (e.g. `Category (original)`
 * entries like `SLF IMPR`, `KERAL HISTORY`, `POEM MALA`, etc.).
 * Specific sub-genres appear before broad umbrella terms like `novel` or `science`.
 */
const KEYWORD_RULES: Array<[RegExp, number]> = [
  [/\bautobiog/i, 3],
  [/\bbiograph/i, 18],
  [/\bmemoir/i, 13],
  [/\bhistoric(?:al)?\s*(?:fiction|novel)|ചരിത്ര\s*നോവൽ/i, 22],
  [/\bkeral(?:a|am)?\s*history|\bhistory\b|ചരിത്രം/i, 21],
  [/\bscience\s*fiction|\bsci[-\s]?fi|ശാസ്ത്രകഥ/i, 26],
  [/\bhorror|\bghost|ഹൊറർ/i, 20],
  [/\bromance|\blove\s+stor|പ്രണയ/i, 4],
  [/\badventure|സാഹസിക/i, 28],
  [/\bfantasy|\bmythology|ഫാൻ്റസി|പുരാണ/i, 12],
  [/\bthriller|\bsuspense|\bmystery|\bdetective|\bcrime|ത്രില്ലർ|കുറ്റാന്വേഷണ/i, 16],
  [/\bshort\s*stor|\bstor(?:y|ies)\b|ചെറുകഥ/i, 10],
  [/\bchild|\bbalasahithyam|ബാലസാഹിത്യം/i, 23],
  [/\bdrama|\bplay(?:s)?\b|\bscreen\s*play|\bskit|നാടക|തിരക്കഥ/i, 1],
  [/\bpoem|\bpoetry|\bsongs\b|കവിത/i, 11],
  [/\bnovel|\bnovella|നോവൽ/i, 2],
  [/\bislam|\bislamic|ഇസ്[‌\s]?ലാം/i, 36],
  [/\bhindu|ഹിന്ദു/i, 37],
  [/\bchristian|\bbible|ക്രിസ്തു/i, 38],
  [/\breligio|\bspiritual|മതം|ആത്മീയ/i, 5],
  [/\btravel|\btravelogue|\bravelogue|യാത്ര/i, 7],
  [/\bletter|കത്ത്|കത്തുകൾ/i, 15],
  [/\bessay|\bspeech|\btalks\b|\binterview|\bdialogue|\bcriticism|ലേഖന|പ്രസംഗ|നിരൂപണ/i, 8],
  [/\bself[-\s]*(?:help|impr|impro|improv|develop)|\bslf\s*impr|\bsel\s*impro|\bpersonal(?:ity)?\s*dev|\bpsycholog|വ്യക്തിത്വ|മനഃശാസ്ത്ര/i, 9],
  [/\bphilosoph|തത്വചിന്ത/i, 19],
  [/\blanguage|\blinguistics|\bgrammar|\bdictionar|ഭാഷ|നിഘണ്ടു/i, 6],
  [/\bhumour|\bhumor|\bcartoon|ഹാസ്യ/i, 31],
  [/\bhealth|\bmedicin|ആരോഗ്യ/i, 29],
  [/\bagricult|കൃഷി/i, 30],
  [/\bchemist|രസതന്ത്ര/i, 32],
  [/\bphysic|ഭൗതിക/i, 33],
  [/\bbotan|സസ്യ/i, 34],
  [/\bzoolog|ജന്തു/i, 35],
  [/\bpolitic|\bconstitution|രാഷ്ട്രതന്ത്ര/i, 39],
  [/\bsociol|സമൂഹശാസ്ത്ര/i, 40],
  [/\beconom|സാമ്പത്തിക/i, 41],
  [/\baccountanc|\bcommerce|അക്കൗണ്ടൻസി/i, 42],
  [/\bbusiness|\bmanagement|ബിസിനസ്/i, 43],
  [/\bmath|ഗണിത/i, 44],
  [/\bcomputer|കമ്പ്യൂട്ടർ/i, 45],
  [/\bscience|\bgen(?:eral|ral)?\s*science|\bbiology|\bengineer|\btechnolog|ശാസ്ത്ര/i, 27],
  [/\bsocial\s*science|\bsocila\s*science|\beducation|\blaw\b|\bstudy\b|സാമൂഹ്യ/i, 24],
  [/\bculture|\bfolklore|\bfolk\s*tales|സംസ്കാര|നാടോടി/i, 25],
  [/\bart|\bcinema|\bmusic|\bsports|\bkolkkali|\bmedia|കല|സംഗീത|സിനിമ|കായിക/i, 14],
  [/\bgeneral\s*knowledge|\byear\s*book|\bencycloped|\breference|\bneet\b|\bjee\b|\bkeam\b|പൊതുവിജ്ഞാന/i, 17],
];

/**
 * Matches a raw category/genre label to one of the 45 standard category numbers,
 * returning null if no standard mapping applies.
 */
export function matchStandardCategoryNumber(raw: string | null | undefined): number | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) return null;

  const normalized = normalizeText(trimmed);
  if (EXACT_GENRE_TO_NUMBER[normalized] !== undefined) {
    return EXACT_GENRE_TO_NUMBER[normalized];
  }

  // Handle "Main / Sub" labels (e.g. "കല / സംഗീതം / സിനിമ" or "Drama / Plays").
  for (const part of trimmed.split('/')) {
    const partNorm = normalizeText(part);
    if (partNorm && EXACT_GENRE_TO_NUMBER[partNorm] !== undefined) {
      return EXACT_GENRE_TO_NUMBER[partNorm];
    }
  }

  for (const [pattern, num] of KEYWORD_RULES) {
    if (pattern.test(trimmed)) {
      return num;
    }
  }

  return null;
}

/**
 * Resolves the canonical category number (01-45) from a book's stored metadata
 * fields, respecting language priority (Malayalam genre first for Malayalam
 * books; English genre/section first for English books).
 */
export function resolveBookCategoryNumber(fields: {
  language?: string | null;
  genreMalayalam?: string | null;
  genre?: string | null;
  section?: string | null;
  originalCategory?: string | null;
  currentCategoryName?: string | null;
}): number | null {
  const isMal = (fields.language || '').toUpperCase() === 'MALAYALAM';
  const candidates = isMal
    ? [
        fields.genreMalayalam,
        fields.genre,
        fields.section,
        fields.currentCategoryName,
        fields.originalCategory,
      ]
    : [
        fields.genre,
        fields.section,
        fields.genreMalayalam,
        fields.currentCategoryName,
        fields.originalCategory,
      ];

  for (const candidate of candidates) {
    const matched = matchStandardCategoryNumber(candidate);
    if (matched !== null) {
      return matched;
    }
  }

  return null;
}
