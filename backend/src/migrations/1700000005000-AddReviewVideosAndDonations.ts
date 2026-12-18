import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddReviewVideosAndDonations1700000005000 implements MigrationInterface {
  name = 'AddReviewVideosAndDonations1700000005000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "review_videos" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "title" character varying(200) NOT NULL,
        "description" text,
        "file_name" character varying(120) NOT NULL,
        "mime_type" character varying(60) NOT NULL,
        "size_bytes" bigint NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_review_videos_id" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "book_donations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "donor_name" character varying(150) NOT NULL,
        "location" character varying(200) NOT NULL,
        "phone_number" character varying(30) NOT NULL,
        "description" text,
        "status" character varying(20) NOT NULL DEFAULT 'NEW',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_book_donations_id" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "book_donations"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "review_videos"`);
  }
}
