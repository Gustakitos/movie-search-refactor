"use client";

import { MovieGrid } from "@/components/MovieGrid";
import Pagination from "@/components/pagination";

import { Button } from "@/components/ui/button";
import { useFavorites, useRemoveFromFavorites } from "@/hooks/useMovies";
import { usePagination } from "@/hooks/usePagination";
import { Movie } from "@/types/movie";
import Link from "next/link";
import { toast } from "sonner";

const Favorites = () => {
  const { currentPage, setCurrentPage, handlePageChange } = usePagination();

  const {
    data: favorites,
    isLoading,
    isError,
    error,
  } = useFavorites(currentPage);
  const removeFromFavorites = useRemoveFromFavorites();

  const handleRemoveFavorite = async (movie: Movie) => {
    try {
      await removeFromFavorites.mutateAsync(movie.imdbID);
      toast.success(`Removed "${movie.title}" from favorites`);

      if (favorites?.data.favorites.length === 1 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      }
    } catch (error) {
      console.error("Failed to remove favorite:", error);
      toast.error("Failed to remove favorite");
    }
  };

  const totalResults = favorites?.data.totalResults
    ? parseInt(favorites.data.totalResults.toString())
    : 0;
  const totalPages = favorites?.data.totalPages || 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center">
        <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-primary border-r-transparent" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center text-white">
        <p>
          Error:{" "}
          {error instanceof Error ? error.message : "Failed to load favorites"}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-12">
          <div className="flex items-center justify-center gap-3 mb-6">
            <h1 className="text-4xl md:text-5xl text-white font-bold bg-clip-text">
              My Favorites
            </h1>
          </div>
          <p className="text-center text-muted-foreground">
            {totalResults} {totalResults === 1 ? "movie" : "movies"} saved
          </p>
        </div>

        {totalResults === 0 ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-semibold mb-2 text-white">
              No Favorites Yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Start adding movies to your favorites from the search page
            </p>
            <Link href="/">
              <Button className="bg-gradient-primary">Search Movies</Button>
            </Link>
          </div>
        ) : (
          <>
            <MovieGrid
              movies={favorites?.data.favorites || []}
              onToggleFavorite={handleRemoveFavorite}
            />

            {totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Favorites;
