import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { BookLanguage } from '../../entities/book.entity';

export class QueryBooksDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(BookLanguage)
  language?: BookLanguage;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  categoryNumber?: number;

  @IsOptional()
  @IsString()
  available?: string;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  page?: number;

  @Type(() => Number)
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}
