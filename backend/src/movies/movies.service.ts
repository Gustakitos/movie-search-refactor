import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { MovieDto } from "./dto/movie.dto";
import axios from "axios";
import * as fs from "fs/promises";
import * as path from "path";
import { ConfigService } from "@nestjs/config";
import { HttpService } from "@nestjs/axios";
import { Mutex } from "async-mutex";
import {
  OmdbMovie,
  OmdbSearchResponse,
  SearchResult,
} from "./interfaces/omdb.interface";
import { firstValueFrom } from "rxjs";

@Injectable()
export class MoviesService {
  private favorites: MovieDto[] = [];
  private readonly favoritesFilePath = path.join(
    process.cwd(),
    "data",
    "favorites.json",
  );
  private readonly mutex = new Mutex();
  private readonly baseUrl: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.loadFavorites();
    const apiKey = this.configService.get<string>("OMDB_API_KEY");
    this.baseUrl = `http://www.omdbapi.com/?apikey=${apiKey}`;
    this.ensureDataDirectory();
  }

  private async ensureDataDirectory() {
    try {
      const dir = path.dirname(this.favoritesFilePath);
      await fs.mkdir(dir, { recursive: true });
    } catch (error) {
      console.error("Error creating data directory:", error);
    }
  }

  private async loadFavorites(): Promise<void> {
    try {
      try {
        await fs.access(this.favoritesFilePath);
      } catch {
        this.favorites = [];
        return;
      }

      const fileContent = await fs.readFile(this.favoritesFilePath, "utf-8");
      this.favorites = JSON.parse(fileContent);
    } catch (error) {
      console.error("Error loading favorites:", error);
      this.favorites = [];
    }
  }

  private async saveFavorites(): Promise<void> {
    try {
      await fs.writeFile(
        this.favoritesFilePath,
        JSON.stringify(this.favorites, null, 2),
      );
    } catch (error) {
      console.error("Error saving favorites:", error);
      throw new HttpException(
        "Failed to save favorites",
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async searchMovies(title: string, page: number = 1): Promise<SearchResult> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get<OmdbSearchResponse>(
          `${this.baseUrl}&s=${title}&plot=full&page=${page}&type=movie`,
        ),
      );

      if (data.Response === "False" || data.Error) {
        return { movies: [], totalResults: "0" };
      }

      return {
        movies: data.Search || [],
        totalResults: data.totalResults || "0",
      };
    } catch (error) {
      console.error("Error searching movies:", error);
      throw new HttpException("Failed to fetch movies", HttpStatus.BAD_GATEWAY);
    }
  }

  async getMovieByTitle(title: string, page: number = 1) {
    const response = await this.searchMovies(title, page);

    await this.mutex.runExclusive(async () => {
      await this.loadFavorites();
    });

    const formattedResponse = response.movies.map((movie: OmdbMovie) => {
      const isFavorite = this.favorites.some(
        (fav) => fav.imdbID === movie.imdbID,
      );
      return {
        title: movie.Title,
        imdbID: movie.imdbID,
        year: movie.Year,
        poster: movie.Poster,
        isFavorite,
      };
    });

    return {
      data: {
        movies: formattedResponse,
        count: formattedResponse.length,
        totalResults: response.totalResults,
      },
    };
  }

  async addToFavorites(movieToAdd: MovieDto) {
    return await this.mutex.runExclusive(async () => {
      await this.loadFavorites();
      const isDuplicate = this.favorites.some(
        (movie) => movie.imdbID === movieToAdd.imdbID,
      );
      if (isDuplicate) {
        throw new HttpException(
          "Movie already in favorites",
          HttpStatus.BAD_REQUEST,
        );
      }

      this.favorites.push(movieToAdd);
      await this.saveFavorites();

      return {
        data: {
          message: "Movie added to favorites",
        },
      };
    });
  }

  async removeFromFavorites(movieId: string) {
    return await this.mutex.runExclusive(async () => {
      await this.loadFavorites();
      const movieIndex = this.favorites.findIndex(
        (movie) => movie.imdbID === movieId,
      );
      if (movieIndex === -1) {
        throw new HttpException(
          "Movie not found in favorites",
          HttpStatus.NOT_FOUND,
        );
      }

      this.favorites.splice(movieIndex, 1);
      await this.saveFavorites();

      return {
        data: {
          message: "Movie removed from favorites",
        },
      };
    });
  }

  async getFavorites(page: number = 1, pageSize: number = 10) {
    await this.mutex.runExclusive(async () => {
      await this.loadFavorites();
    });

    if (this.favorites.length === 0) {
      return {
        data: {
          favorites: [],
          count: 0,
          totalResults: "0",
          currentPage: page,
          totalPages: 0,
        },
      };
    }

    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedFavorites = this.favorites.slice(startIndex, endIndex);

    return {
      data: {
        favorites: paginatedFavorites,
        count: paginatedFavorites.length,
        totalResults: this.favorites.length.toString(),
        currentPage: page,
        totalPages: Math.ceil(this.favorites.length / pageSize),
      },
    };
  }
}
