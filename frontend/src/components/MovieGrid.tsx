import { Movie } from "@/types/movie";
import MovieCard from "./MovieCard";

interface MovieGridProps {
  movies: Movie[];
  onToggleFavorite: (movie: Movie) => void;
}

export const MovieGrid = ({ movies, onToggleFavorite }: MovieGridProps) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {movies.map((movie) => (
        <MovieCard
          key={movie.imdbID}
          movie={movie}
          isFavorite={movie.isFavorite ?? false}
          onToggleFavorite={onToggleFavorite}
        />
      ))}
    </div>
  );
};
