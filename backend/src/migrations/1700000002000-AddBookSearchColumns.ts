import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBookSearchColumns1700000002000 implements MigrationInterface {
  name = 'AddBookSearchColumns1700000002000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "books"
        ADD COLUMN IF NOT EXISTS "search_text" text,
        ADD COLUMN IF NOT EXISTS "search_phonetic" text
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "books"
        DROP COLUMN IF EXISTS "search_phonetic",
        DROP COLUMN IF EXISTS "search_text"
    `);
  }
}
