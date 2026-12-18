import { IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateDonationDto {
  @IsString()
  @MinLength(2, { message: 'Please enter your name.' })
  @MaxLength(150)
  donorName: string;

  @IsString()
  @MinLength(2, { message: 'Please enter your location.' })
  @MaxLength(200)
  location: string;

  @IsString()
  @Matches(/^[+()\d\s-]{6,20}$/, { message: 'Please enter a valid phone number.' })
  phoneNumber: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;
}
