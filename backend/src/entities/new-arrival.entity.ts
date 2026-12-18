import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

/** A "New Arrival" cover image uploaded by an admin, shown on the home page. */
@Entity('new_arrivals')
export class NewArrival {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  title: string | null;

  @Column({ name: 'mime_type', type: 'varchar', length: 60 })
  mimeType: string;

  /** Raw image bytes, kept in Postgres so they persist with the database volume. */
  @Column({ type: 'bytea', select: false })
  image: Buffer;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
