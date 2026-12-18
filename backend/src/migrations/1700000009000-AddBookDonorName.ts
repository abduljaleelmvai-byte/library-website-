import { MigrationInterface, QueryRunner } from 'typeorm';

/** Optional name of the person who donated the book. */
export class AddBookDonorName1700000009000 implements MigrationInterface {
  name = 'AddBookDonorName1700000009000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "books" ADD COLUMN IF NOT EXISTS "donor_name" varchar(160)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "books" DROP COLUMN IF EXISTS "donor_name"`);
  }
}
