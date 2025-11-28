import { IsNotEmpty, IsString, IsOptional, IsInt, Min } from "class-validator";
import { Type } from "class-transformer";

export class SearchMoviesDto {
  @IsString()
  @IsNotEmpty()
  query: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;
}
