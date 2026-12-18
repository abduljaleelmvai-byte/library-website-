import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Replaces the old English-only categories with the library's own numbered
 * list (01, 02, ...) and stores each name in Malayalam and English. Existing books are moved onto the matching new category.
 */

// [number, Malayalam, English]
export const LIBRARY_CATEGORIES: Array<[number, string, string]> = [
  [1, 'നാടകങ്ങൾ', 'Drama'],
  [2, 'നോവലുകൾ', 'Novels'],
  [3, 'ആത്മകഥകൾ', 'Autobiographies'],
  [4, 'പ്രണയ നോവലുകൾ', 'Romance Novels'],
  [5, 'മതം', 'Religion'],
  [6, 'ഭാഷ', 'Language'],
  [7, 'യാത്രാവിവരണങ്ങൾ', 'Travelogues'],
  [8, 'ലേഖനങ്ങൾ', 'Essays'],
  [9, 'വ്യക്തിത്വ വികസനം', 'Personality Development'],
  [10, 'ചെറുകഥകൾ', 'Short Stories'],
  [11, 'കവിതകൾ', 'Poems'],
  [12, 'ഫാൻ്റസി', 'Fantasy'],
  [13, 'ഓർമ്മക്കുറിപ്പുകൾ', 'Memoirs'],
  [14, 'കല', 'Art'],
  [15, 'കത്തുകൾ', 'Letters'],
  [16, 'ത്രില്ലർ', 'Thriller'],
  [17, 'പൊതുവിജ്ഞാനം', 'General Knowledge'],
  [18, 'ജീവചരിത്രങ്ങൾ', 'Biographies'],
  [19, 'തത്വചിന്ത', 'Philosophy'],
  [20, 'ഹൊറർ നോവലുകൾ', 'Horror Novels'],
  [21, 'ചരിത്രം', 'History'],
  [22, 'ചരിത്ര നോവലുകൾ', 'Historical Novels'],
  [23, 'ബാലസാഹിത്യം', "Children's Literature"],
  [24, 'സാമൂഹ്യശാസ്ത്രം', 'Social Science'],
  [25, 'സംസ്കാരം', 'Culture'],
  [26, 'ശാസ്ത്രകഥാ നോവലുകൾ', 'Science Fiction Novels'],
  [27, 'ശാസ്ത്രം', 'Science'],
  [28, 'സാഹസിക നോവലുകൾ', 'Adventure Novels'],
  [29, 'ആരോഗ്യം', 'Health'],
  [30, 'കൃഷി', 'Agriculture'],
  [31, 'ഹാസ്യം', 'Humour'],
  [32, 'രസതന്ത്രം', 'Chemistry'],
  [33, 'ഭൗതികശാസ്ത്രം', 'Physics'],
  [34, 'സസ്യശാസ്ത്രം', 'Botany'],
  [35, 'ജന്തുശാസ്ത്രം', 'Zoology'],
  [36, 'ഇസ്‌ലാം മതം', 'Religion – Islam'],
  [37, 'ഹിന്ദു മതം', 'Religion – Hindu'],
  [38, 'ക്രിസ്തു മതം', 'Religion – Christian'],
  [39, 'രാഷ്ട്രതന്ത്രം', 'Political Science'],
  [40, 'സമൂഹശാസ്ത്രം', 'Sociology'],
  [41, 'സാമ്പത്തികശാസ്ത്രം', 'Economics'],
  [42, 'അക്കൗണ്ടൻസി', 'Accountancy'],
  [43, 'ബിസിനസ് സ്റ്റഡീസ്', 'Business Studies'],
  [44, 'ഗണിതശാസ്ത്രം', 'Mathematics'],
  [45, 'കമ്പ്യൂട്ടർ', 'Computer'],
];

// Old English category name -> new category number (for books already filed).
const OLD_TO_NEW: Record<string, number> = {
  'novel & fiction': 2,
  novels: 2,
  'short stories': 10,
  'poetry & drama': 11,
  'plays & screenplays': 1,
  'history & biography': 18,
  'science & technology': 27,
  'children & young adult': 23,
  'academic & reference': 17,
  'philosophy & culture': 19,
  'travel & essays': 7,
  'general & miscellaneous': 17,
};

export class MultilingualCategories1700000007000 implements MigrationInterface {
  name = 'MultilingualCategories1700000007000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "name_malayalam" varchar(160)`,
    );

    // Move the old categories out of the way (keep them until books move).
    const old: Array<{ id: string; name: string }> = await queryRunner.query(
      `SELECT "id", "name" FROM "categories"`,
    );
    await queryRunner.query(
      `UPDATE "categories" SET "code_number" = "code_number" + 100000`,
    );

    for (const [num, ml, en] of LIBRARY_CATEGORIES) {
      await queryRunner.query(
        `INSERT INTO "categories" ("code_number", "name", "name_malayalam", "description")
         VALUES ($1, $2, $3, NULL)`,
        [num, en, ml],
      );
    }

    const fresh: Array<{ id: string; code_number: number; name_malayalam: string }> =
      await queryRunner.query(
        `SELECT "id", "code_number", "name_malayalam" FROM "categories" WHERE "code_number" < 100000`,
      );
    const byNumber = new Map(fresh.map((c) => [c.code_number, c.id]));

    // Prefer the book's own Malayalam genre (e.g. "നോവലുകൾ"), else map by
    // the old category, else General Knowledge (17).
    const books: Array<{ id: string; category_id: string; genre_malayalam: string | null }> =
      await queryRunner.query(
        `SELECT "id", "category_id", "genre_malayalam" FROM "books"`,
      );
    const oldName = new Map(old.map((c) => [c.id, c.name.toLowerCase()]));
    for (const b of books) {
      const genre = (b.genre_malayalam || '').trim();
      const byGenre = genre
        ? fresh.find(
            (c) => genre === c.name_malayalam || genre.startsWith(`${c.name_malayalam} `),
          )
        : undefined;
      const target =
        byGenre?.id ||
        byNumber.get(OLD_TO_NEW[oldName.get(b.category_id) || ''] ?? 17) ||
        byNumber.get(17);
      await queryRunner.query(
        `UPDATE "books" SET "category_id" = $1 WHERE "id" = $2`,
        [target, b.id],
      );
    }

    await queryRunner.query(
      `DELETE FROM "categories" WHERE "code_number" >= 100000`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "categories" DROP COLUMN IF EXISTS "name_malayalam"`,
    );
  }
}
