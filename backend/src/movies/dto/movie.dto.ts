import { IsBoolean, IsNotEmpty, IsString } from "class-validator";

export class MovieDto {

  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  imdbID: string;

  @IsString()
  @IsNotEmpty()
  year: string;

  @IsString()
  @IsNotEmpty()
  poster: string;

  @IsBoolean()
  isFavorite: boolean;
}

