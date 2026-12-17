import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1700000000000 implements MigrationInterface {
  name = 'InitialSchema1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "users_role_enum" AS ENUM ('SUPER_ADMIN', 'ADMIN');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "books_language_enum" AS ENUM ('MALAYALAM', 'ENGLISH');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "enquiries_status_enum" AS ENUM (
          'PENDING',
          'APPROVED',
          'ASSIGNED_TO_STUDENT',
          'DELIVERED',
          'RETURNED',
          'REJECTED'
        );
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(120) NOT NULL,
        "email" character varying(180) NOT NULL,
        "password_hash" character varying(255) NOT NULL,
        "role" "users_role_enum" NOT NULL DEFAULT 'ADMIN',
        "is_active" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "categories" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "code_number" integer NOT NULL,
        "name" character varying(120) NOT NULL,
        "description" text,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_categories_code_number" UNIQUE ("code_number"),
        CONSTRAINT "PK_categories_id" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "books" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "book_code" character varying(64),
        "title" character varying(255) NOT NULL,
        "author" character varying(255) NOT NULL,
        "language" "books_language_enum" NOT NULL,
        "category_id" uuid NOT NULL,
        "isbn" character varying(64),
        "publisher" character varying(180),
        "published_year" integer,
        "shelf_location" character varying(120),
        "description" text,
        "is_available" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_books_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_books_category" FOREIGN KEY ("category_id")
          REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "enquiries" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "book_id" uuid NOT NULL,
        "requester_name" character varying(150) NOT NULL,
        "phone_number" character varying(40) NOT NULL,
        "place" character varying(200) NOT NULL,
        "landmark" character varying(255),
        "status" "enquiries_status_enum" NOT NULL DEFAULT 'PENDING',
        "assigned_student_name" character varying(150),
        "assigned_student_phone" character varying(40),
        "admin_notes" text,
        "approved_by_id" uuid,
        "approved_at" TIMESTAMPTZ,
        "assigned_at" TIMESTAMPTZ,
        "delivered_at" TIMESTAMPTZ,
        "returned_at" TIMESTAMPTZ,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_enquiries_id" PRIMARY KEY ("id"),
        CONSTRAINT "FK_enquiries_book" FOREIGN KEY ("book_id")
          REFERENCES "books"("id") ON DELETE CASCADE ON UPDATE NO ACTION,
        CONSTRAINT "FK_enquiries_approved_by" FOREIGN KEY ("approved_by_id")
          REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_books_language" ON "books" ("language")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_books_available" ON "books" ("is_available")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_books_category" ON "books" ("category_id")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_enquiries_status" ON "enquiries" ("status")`);
    await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_enquiries_book" ON "enquiries" ("book_id")`);

    // Seed default numbered categories for quick selection by number
    await queryRunner.query(`
      INSERT INTO "categories" ("code_number", "name", "description") VALUES
        (1, 'Novel & Fiction', 'Novels, literary fiction, and translated fiction'),
        (2, 'Short Stories', 'Short story collections and anthologies'),
        (3, 'Poetry & Drama', 'Poems, plays, and classic verse'),
        (4, 'History & Biography', 'Biographies, autobiographies, and historical works'),
        (5, 'Science & Technology', 'Popular science, mathematics, computing, and nature'),
        (6, 'Children & Young Adult', 'Storybooks and youth reading'),
        (7, 'Academic & Reference', 'Study guides, dictionaries, and reference material'),
        (8, 'Philosophy & Culture', 'Philosophy, ethics, religion, and cultural studies'),
        (9, 'Travel & Essays', 'Travelogues, memoirs, and essays'),
        (10, 'General & Miscellaneous', 'General library collection')
      ON CONFLICT ("code_number") DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_enquiries_book"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_enquiries_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_books_category"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_books_available"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "IDX_books_language"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "enquiries"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "books"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "categories"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "enquiries_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "books_language_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "users_role_enum"`);
  }
}
