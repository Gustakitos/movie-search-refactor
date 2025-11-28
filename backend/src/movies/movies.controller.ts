import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Query,
  Body,
  HttpException,
  HttpStatus,
} from "@nestjs/common";
import { MoviesService } from "./movies.service";
import { MovieDto } from "./dto/movie.dto";
import { SearchMoviesDto } from "./dto/search-movies.dto";
import { PaginationDto } from "./dto/pagination.dto";

@Controller("movies")
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) { }

  @Get("search")
  async searchMovies(@Query() queryDto: SearchMoviesDto) {
    if (!queryDto || typeof queryDto.query !== "string") {
      throw new HttpException(
        "Search query is invalid",
        HttpStatus.BAD_REQUEST,
      );
    }

    const page = queryDto.page && queryDto.page > 0 ? queryDto.page : 1;

    return await this.moviesService.getMovieByTitle(queryDto.query, page);
  }

  @Post("favorites")
  addToFavorites(@Body() movieToAdd: MovieDto) {
    return this.moviesService.addToFavorites(movieToAdd);
  }

  @Delete("favorites/:imdbID")
  removeFromFavorites(@Param("imdbID") imdbID: string) {
    return this.moviesService.removeFromFavorites(imdbID);
  }

  @Get("favorites/list")
  getFavorites(@Query() query: PaginationDto) {
    return this.moviesService.getFavorites(query.page);
  }
}
