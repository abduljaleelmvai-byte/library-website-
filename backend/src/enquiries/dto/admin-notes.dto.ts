import { IsOptional, IsString } from 'class-validator';

export class AdminNotesDto {
  @IsOptional()
  @IsString()
  adminNotes?: string;
}
