import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import { BookLanguage } from '../../entities/book.entity';

export class CreateBookDto {
  @IsOptional()
  @IsString()
  bookCode?: string;

  @IsOptional()
  @IsString()
  callNo?: string;

  @IsString()
  @MinLength(1)
  title: string;

  @IsOptional()
  @IsString()
  titleMalayalam?: string;

  @IsString()
  @MinLength(1)
  author: string;

  @IsOptional()
  @IsString()
  authorMalayalam?: string;

  @IsEnum(BookLanguage)
  language: BookLanguage;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  categoryNumber?: number;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsString()
  section?: string;

  @IsOptional()
  @IsString()
  genre?: string;

  @IsOptional()
  @IsString()
  genreMalayalam?: string;

  @IsOptional()
  @IsString()
  originalCategory?: string;

  @IsOptional()
  @IsString()
  isbn?: string;

  @IsOptional()
  @IsString()
  publisher?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1000)
  @Max(2100)
  publishedYear?: number;

  @IsOptional()
  @IsString()
  shelfLocation?: string;

  @IsOptional()
  @IsString()
  donorName?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
