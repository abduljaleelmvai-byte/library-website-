import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Category } from './category.entity';
import { Enquiry } from './enquiry.entity';

export enum BookLanguage {
  MALAYALAM = 'MALAYALAM',
  ENGLISH = 'ENGLISH',
}

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'book_code', type: 'varchar', length: 64, nullable: true })
  bookCode: string | null;

  @Column({ name: 'call_no', type: 'varchar', length: 120, nullable: true })
  callNo: string | null;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({
    name: 'title_malayalam',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  titleMalayalam: string | null;

  @Column({ type: 'varchar', length: 255 })
  author: string;

  @Column({
    name: 'author_malayalam',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  authorMalayalam: string | null;

  @Column({
    type: 'enum',
    enum: BookLanguage,
  })
  language: BookLanguage;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId: string;

  @ManyToOne(() => Category, (category) => category.books, {
    eager: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'category_id' })
  category: Category;

  @Column({ type: 'varchar', length: 150, nullable: true })
  section: string | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  genre: string | null;

  @Column({
    name: 'genre_malayalam',
    type: 'varchar',
    length: 180,
    nullable: true,
  })
  genreMalayalam: string | null;

  @Column({
    name: 'original_category',
    type: 'varchar',
    length: 150,
    nullable: true,
  })
  originalCategory: string | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  isbn: string | null;

  @Column({ type: 'varchar', length: 180, nullable: true })
  publisher: string | null;

  @Column({ name: 'published_year', type: 'int', nullable: true })
  publishedYear: number | null;

  @Column({ name: 'shelf_location', type: 'varchar', length: 120, nullable: true })
  shelfLocation: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  /** Optional: name of the person who donated this book. */
  @Column({ name: 'donor_name', type: 'varchar', length: 160, nullable: true })
  donorName: string | null;

  @Column({ name: 'is_available', type: 'boolean', default: true })
  isAvailable: boolean;

  @Column({ name: 'search_text', type: 'text', nullable: true, select: false })
  searchText: string | null;

  @Column({
    name: 'search_phonetic',
    type: 'text',
    nullable: true,
    select: false,
  })
  searchPhonetic: string | null;

  @OneToMany(() => Enquiry, (enquiry) => enquiry.book)
  enquiries: Enquiry[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
