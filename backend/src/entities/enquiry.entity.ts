import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Book } from './book.entity';
import { User } from './user.entity';

export enum EnquiryStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  ASSIGNED_TO_STUDENT = 'ASSIGNED_TO_STUDENT',
  DELIVERED = 'DELIVERED',
  RETURNED = 'RETURNED',
  REJECTED = 'REJECTED',
}

@Entity('enquiries')
export class Enquiry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'book_id', type: 'uuid' })
  bookId: string;

  @ManyToOne(() => Book, (book) => book.enquiries, {
    eager: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'book_id' })
  book: Book;

  @Column({ name: 'requester_name', type: 'varchar', length: 150 })
  requesterName: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 40 })
  phoneNumber: string;

  @Column({ type: 'varchar', length: 200 })
  place: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  landmark: string | null;

  @Column({ name: 'is_palliative', type: 'boolean', default: false })
  isPalliative: boolean;

  @Column({
    name: 'palliative_name',
    type: 'varchar',
    length: 180,
    nullable: true,
  })
  palliativeName: string | null;

  @Column({
    type: 'enum',
    enum: EnquiryStatus,
    default: EnquiryStatus.PENDING,
  })
  status: EnquiryStatus;

  @Column({ name: 'assigned_student_name', type: 'varchar', length: 150, nullable: true })
  assignedStudentName: string | null;

  @Column({ name: 'assigned_student_phone', type: 'varchar', length: 40, nullable: true })
  assignedStudentPhone: string | null;

  @Column({ name: 'admin_notes', type: 'text', nullable: true })
  adminNotes: string | null;

  @Column({ name: 'approved_by_id', type: 'uuid', nullable: true })
  approvedById: string | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approved_by_id' })
  approvedBy: User | null;

  @Column({ name: 'approved_at', type: 'timestamptz', nullable: true })
  approvedAt: Date | null;

  @Column({ name: 'assigned_at', type: 'timestamptz', nullable: true })
  assignedAt: Date | null;

  @Column({ name: 'delivered_at', type: 'timestamptz', nullable: true })
  deliveredAt: Date | null;

  @Column({ name: 'returned_at', type: 'timestamptz', nullable: true })
  returnedAt: Date | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
