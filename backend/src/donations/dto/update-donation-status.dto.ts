import { IsEnum } from 'class-validator';
import { DonationStatus } from '../../entities/book-donation.entity';

export class UpdateDonationStatusDto {
  @IsEnum(DonationStatus)
  status: DonationStatus;
}
