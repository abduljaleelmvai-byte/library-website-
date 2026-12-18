import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookDonation } from '../entities/book-donation.entity';
import { DonationsController } from './donations.controller';

@Module({
  imports: [TypeOrmModule.forFeature([BookDonation])],
  controllers: [DonationsController],
})
export class DonationsModule {}
