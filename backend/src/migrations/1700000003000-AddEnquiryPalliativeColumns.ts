import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEnquiryPalliativeColumns1700000003000
  implements MigrationInterface
{
  name = 'AddEnquiryPalliativeColumns1700000003000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "enquiries"
        ADD COLUMN IF NOT EXISTS "is_palliative" boolean NOT NULL DEFAULT false,
        ADD COLUMN IF NOT EXISTS "palliative_name" character varying(180)
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_enquiries_palliative"
        ON "enquiries" ("is_palliative")
    `);
    await queryRunner.query(`UPDATE "books" SET "search_text" = NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_enquiries_palliative"`);
    await queryRunner.query(`
      ALTER TABLE "enquiries"
        DROP COLUMN IF EXISTS "palliative_name",
        DROP COLUMN IF EXISTS "is_palliative"
    `);
  }
}
