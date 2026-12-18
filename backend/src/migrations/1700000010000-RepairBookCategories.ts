import { MigrationInterface, QueryRunner } from 'typeorm';
import { LIBRARY_CATEGORIES } from './1700000007000-MultilingualCategories';
import {
  matchStandardCategoryNumber,
  resolveBookCategoryNumber,
} from '../categories/category-mapping';

/**
 * Repairs books misclassified during earlier imports / 1700000007000 migration
 * (which ignored English `genre`, `section`, and `original_category` and
 * auto-created duplicate 46+ categories from Excel genre variants).
 */
export class RepairBookCategories1700000010000 implements MigrationInterface {
  name = 'RepairBookCategories1700000010000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Ensure all 45 canonical categories (01-45) exist with both names.
    for (const [num, ml, en] of LIBRARY_CATEGORIES) {
      await queryRunner.query(
        `INSERT INTO "categories" ("code_number", "name", "name_malayalam", "description")
         VALUES ($1, $2, $3, NULL)
         ON CONFLICT ("code_number") DO UPDATE
         SET "name" = EXCLUDED."name",
             "name_malayalam" = EXCLUDED."name_malayalam"`,
        [num, en, ml],
      );
    }

    const categories: Array<{
      id: string;
      code_number: number;
      name: string;
      description: string | null;
    }> = await queryRunner.query(
      `SELECT "id", "code_number", "name", "description" FROM "categories"`,
    );
    const byNumber = new Map(categories.map((c) => [c.code_number, c.id]));
    const catById = new Map(categories.map((c) => [c.id, c]));

    // 2. Re-map existing books onto the true canonical category using stored
    //    genre/section/original_category metadata and any stray 46+ category name.
    const books: Array<{
      id: string;
      category_id: string;
      language: string;
      genre_malayalam: string | null;
      genre: string | null;
      section: string | null;
      original_category: string | null;
    }> = await queryRunner.query(
      `SELECT "id", "category_id", "language", "genre_malayalam", "genre", "section", "original_category" FROM "books"`,
    );

    for (const book of books) {
      const currentCat = catById.get(book.category_id);
      const isStrayCategory =
        !currentCat ||
        currentCat.code_number > 45 ||
        currentCat.description === 'Auto-created from Excel import';

      const mappedNumber = resolveBookCategoryNumber({
        language: book.language,
        genreMalayalam: book.genre_malayalam,
        genre: book.genre,
        section: book.section,
        originalCategory: book.original_category,
        currentCategoryName: isStrayCategory ? currentCat?.name : null,
      });

      const targetNumber =
        mappedNumber ?? (isStrayCategory ? 17 : currentCat.code_number);
      const targetId = byNumber.get(targetNumber) ?? byNumber.get(17);

      if (targetId && targetId !== book.category_id) {
        await queryRunner.query(
          `UPDATE "books" SET "category_id" = $1, "updated_at" = now() WHERE "id" = $2`,
          [targetId, book.id],
        );
      }
    }

    // 3. Remove auto-created / duplicate categories (> 45) that have no books left.
    for (const cat of categories) {
      if (cat.code_number <= 45) continue;
      const shouldClean =
        cat.description === 'Auto-created from Excel import' ||
        matchStandardCategoryNumber(cat.name) !== null;
      if (!shouldClean) continue;

      const [{ cnt }] = (await queryRunner.query(
        `SELECT COUNT(*)::int AS cnt FROM "books" WHERE "category_id" = $1`,
        [cat.id],
      )) as Array<{ cnt: number }>;

      if (cnt === 0) {
        await queryRunner.query(`DELETE FROM "categories" WHERE "id" = $1`, [
          cat.id,
        ]);
      }
    }
  }

  public async down(): Promise<void> {
    // Book category repair is non-destructive and not reverted automatically.
  }
}
