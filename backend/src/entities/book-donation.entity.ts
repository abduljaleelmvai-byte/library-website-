import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum DonationStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  COLLECTED = 'COLLECTED',
}

/** Someone offering to donate books, sent from the public home page. */
@Entity('book_donations')
export class BookDonation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'donor_name', type: 'varchar', length: 150 })
  donorName: string;

  @Column({ type: 'varchar', length: 200 })
  location: string;

  @Column({ name: 'phone_number', type: 'varchar', length: 30 })
  phoneNumber: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 20, default: DonationStatus.NEW })
  status: DonationStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
