import { IsOptional, IsString, MinLength } from 'class-validator';

export class AssignStudentDto {
  @IsString()
  @MinLength(2)
  studentName: string;

  @IsOptional()
  @IsString()
  studentPhone?: string;

  @IsOptional()
  @IsString()
  adminNotes?: string;
}
