import { MigrationInterface, QueryRunner } from 'typeorm';

/** Categories keep only Malayalam and English names. */
export class DropCategoryHindiArabic1700000008000 implements MigrationInterface {
  name = 'DropCategoryHindiArabic1700000008000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "categories" DROP COLUMN IF EXISTS "name_hindi"`,
    );
    await queryRunner.query(
      `ALTER TABLE "categories" DROP COLUMN IF EXISTS "name_arabic"`,
    );
  }

  public async down(): Promise<void> {
    // Nothing to restore.
  }
}
