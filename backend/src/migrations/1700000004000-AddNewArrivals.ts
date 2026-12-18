import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNewArrivals1700000004000 implements MigrationInterface {
  name = 'AddNewArrivals1700000004000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "new_arrivals" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(200),
        "mime_type" character varying(60) NOT NULL,
        "image" bytea NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_new_arrivals_id" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "new_arrivals"`);
  }
}
