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
    // BUG: No validation decorators
    // BUG: Not checking if movieToAdd is null/undefined
    return this.moviesService.addToFavorites(movieToAdd);
  }

  @Delete("favorites/:imdbID")
  removeFromFavorites(@Param("imdbID") imdbID: string) {
    // BUG: No validation
    return this.moviesService.removeFromFavorites(imdbID);
  }

  @Get("favorites/list")
  getFavorites(@Query("page") page?: string) {
    // BUG: No error handling if page is invalid
    // BUG: If page is "0" or negative, service will return wrong results
    // BUG: If page is "abc", parseInt returns NaN, service receives NaN
    const pageNumber = page ? parseInt(page, 10) : 1;
    // BUG: Not handling case where service throws HttpException for empty favorites
    return this.moviesService.getFavorites(pageNumber);
  }
}
