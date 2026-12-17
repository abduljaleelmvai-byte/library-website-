import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUUID,
  MinLength,
  ValidateIf,
} from 'class-validator';

export class CreateEnquiryDto {
  @IsUUID()
  bookId: string;

  @IsString()
  @MinLength(2)
  requesterName: string;

  @IsString()
  @MinLength(6)
  phoneNumber: string;

  @IsString()
  @MinLength(2)
  place: string;

  @IsOptional()
  @IsString()
  landmark?: string;

  @IsOptional()
  @IsBoolean()
  isPalliative?: boolean;

  @ValidateIf((o: CreateEnquiryDto) => o.isPalliative === true)
  @IsString()
  @MinLength(2, {
    message: 'Name of the Palliative is required when Palliative is selected.',
  })
  palliativeName?: string;
}
