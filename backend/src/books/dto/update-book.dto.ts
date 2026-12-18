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

export class UpdateBookDto {
  @IsOptional()
  @IsString()
  bookCode?: string | null;

  @IsOptional()
  @IsString()
  callNo?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(1)
  title?: string;

  @IsOptional()
  @IsString()
  titleMalayalam?: string | null;

  @IsOptional()
  @IsString()
  @MinLength(1)
  author?: string;

  @IsOptional()
  @IsString()
  authorMalayalam?: string | null;

  @IsOptional()
  @IsEnum(BookLanguage)
  language?: BookLanguage;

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
  section?: string | null;

  @IsOptional()
  @IsString()
  genre?: string | null;

  @IsOptional()
  @IsString()
  genreMalayalam?: string | null;

  @IsOptional()
  @IsString()
  originalCategory?: string | null;

  @IsOptional()
  @IsString()
  isbn?: string | null;

  @IsOptional()
  @IsString()
  publisher?: string | null;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1000)
  @Max(2100)
  publishedYear?: number | null;

  @IsOptional()
  @IsString()
  shelfLocation?: string | null;

  @IsOptional()
  @IsString()
  donorName?: string | null;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
