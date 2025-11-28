"use client";

import { useState, useEffect } from "react";
import {
  useSearchMovies,
  useAddToFavorites,
  useRemoveFromFavorites,
} from "@/hooks/useMovies";
import { usePagination } from "@/hooks/usePagination";
import { Movie } from "@/types/movie";
import SearchBar from "@/components/searchBar";
import { MovieGrid } from "@/components/MovieGrid";
import Pagination from "@/components/pagination";
import { useDebounce } from "use-debounce";
import { toast } from "sonner";

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery] = useDebounce(searchQuery, 500);

  const { currentPage, setCurrentPage, handlePageChange } = usePagination();

  const {
    data: searchResults,
    isLoading,
    isError,
    error,
  } = useSearchMovies(debouncedQuery, currentPage, true);
  const addToFavorites = useAddToFavorites();
  const removeFromFavorites = useRemoveFromFavorites();

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedQuery, setCurrentPage]);

  const actualTotalPages = searchResults?.data.totalResults
    ? Math.ceil(parseInt(searchResults.data.totalResults) / 10)
    : 0;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleToggleFavorite = async (movie: Movie) => {
    try {
      if (movie.isFavorite) {
        await removeFromFavorites.mutateAsync(movie.imdbID);
        toast.success(`Removed "${movie.title}" from favorites`);
      } else {
        const movieToBeAdded: Movie = {
          ...movie,
          isFavorite: true,
        };

        await addToFavorites.mutateAsync(movieToBeAdded);
        toast.success(`Added "${movie.title}" to favorites`);
      }
    } catch (error) {
      console.error("Failed to toggle favorite:", error);
      toast.error("Failed to update favorites");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <h1 className="text-4xl md:text-5xl font-bold bg-clip-text">
              Movie Finder
            </h1>
          </div>
          <SearchBar onSearch={handleSearch} />
        </div>

        {isLoading && (
          <div className="text-center py-12">
            <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary border-r-transparent" />
            <p className="mt-4 text-muted-foreground">
              Searching for movies...
            </p>
          </div>
        )}

        {isError && (
          <div className="text-center py-12 text-red-500">
            <p>
              Error:
              {error instanceof Error
                ? error.message
                : "Failed to search movies"}
            </p>
          </div>
        )}

        {searchResults?.data.movies.length === 0 && !debouncedQuery && (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-2">Start Your Search</h2>
            <p className="text-muted-foreground">
              Search for your favorite movies and add them to your favorites
            </p>
          </div>
        )}

        {searchResults?.data.movies.length === 0 &&
          debouncedQuery &&
          !isLoading && (
            <div className="text-center py-12">
              <p className="text-xl text-muted-foreground">
                No movies found for &quot;{debouncedQuery}&quot;
              </p>
            </div>
          )}

        {searchResults?.data.movies && searchResults.data.movies.length > 0 && (
          <>
            <MovieGrid
              movies={searchResults.data.movies}
              onToggleFavorite={handleToggleFavorite}
            />

            {actualTotalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={actualTotalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
