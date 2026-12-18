import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Book } from './book.entity';

@Entity('categories')
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'code_number', type: 'int', unique: true })
  codeNumber: number;

  @Column({ type: 'varchar', length: 120 })
  name: string;

  @Column({ name: 'name_malayalam', type: 'varchar', length: 160, nullable: true })
  nameMalayalam: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @OneToMany(() => Book, (book) => book.category)
  books: Book[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
