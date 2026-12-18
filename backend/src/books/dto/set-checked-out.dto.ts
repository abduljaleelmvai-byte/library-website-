import { ArrayMaxSize, IsArray, IsString, MaxLength } from 'class-validator';

export class SetCheckedOutDto {
  /** Book numbers (accession numbers) of every book that is checked out now. */
  @IsArray()
  @ArrayMaxSize(20000)
  @IsString({ each: true })
  @MaxLength(64, { each: true })
  numbers: string[];
}
