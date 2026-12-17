import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddFormatColumns1700000001000 implements MigrationInterface {
  name = 'AddFormatColumns1700000001000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "books"
        ADD COLUMN IF NOT EXISTS "call_no" character varying(120),
        ADD COLUMN IF NOT EXISTS "title_malayalam" character varying(255),
        ADD COLUMN IF NOT EXISTS "author_malayalam" character varying(255),
        ADD COLUMN IF NOT EXISTS "section" character varying(150),
        ADD COLUMN IF NOT EXISTS "genre" character varying(180),
        ADD COLUMN IF NOT EXISTS "genre_malayalam" character varying(180),
        ADD COLUMN IF NOT EXISTS "original_category" character varying(150)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "books"
        DROP COLUMN IF EXISTS "original_category",
        DROP COLUMN IF EXISTS "genre_malayalam",
        DROP COLUMN IF EXISTS "genre",
        DROP COLUMN IF EXISTS "section",
        DROP COLUMN IF EXISTS "author_malayalam",
        DROP COLUMN IF EXISTS "title_malayalam",
        DROP COLUMN IF EXISTS "call_no"
    `);
  }
}
