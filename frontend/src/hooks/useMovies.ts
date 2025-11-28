import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { movieApi } from '@/lib/api';
import { Movie, SearchMoviesResponse } from '@/types/movie';

export const useSearchMovies = (query: string, page: number = 1, enabled: boolean = false) => {
  return useQuery({
    queryKey: ['movies', 'search', query, page],
    queryFn: () => movieApi.searchMovies(query, page),
    enabled: enabled && query.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
};

export const useFavorites = (page: number = 1) => {
  return useQuery({
    queryKey: ['movies', 'favorites', page],
    queryFn: () => movieApi.getFavorites(page),
    retry: 1,
  });
};

export const useAddToFavorites = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: movieApi.addToFavorites,
    onMutate: async (newMovie) => {
      await queryClient.cancelQueries({ queryKey: ['movies', 'favorites'] });
      await queryClient.cancelQueries({ queryKey: ['movies', 'search'] });

      const previousFavorites = queryClient.getQueryData<SearchMoviesResponse>(['movies', 'favorites']);

      queryClient.setQueriesData({ queryKey: ['movies', 'search'] }, (oldData: SearchMoviesResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          data: {
            ...oldData.data,
            movies: oldData.data.movies.map((movie: Movie) =>
              movie.imdbID === newMovie.imdbID ? { ...movie, isFavorite: true } : movie
            ),
          },
        };
      });

      return { previousFavorites };
    },
    onError: (err, newMovie, context) => {
      if (context?.previousFavorites) {
        queryClient.setQueryData(['movies', 'favorites'], context.previousFavorites);
      }
      queryClient.invalidateQueries({ queryKey: ['movies', 'search'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'favorites'] });
      queryClient.invalidateQueries({ queryKey: ['movies', 'search'] });
    },
  });
};

export const useRemoveFromFavorites = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: movieApi.removeFromFavorites,
    onMutate: async (imdbID) => {
      await queryClient.cancelQueries({ queryKey: ['movies', 'favorites'] });
      await queryClient.cancelQueries({ queryKey: ['movies', 'search'] });

      const previousFavorites = queryClient.getQueryData<SearchMoviesResponse>(['movies', 'favorites']);

      queryClient.setQueriesData({ queryKey: ['movies', 'search'] }, (oldData: SearchMoviesResponse | undefined) => {
        if (!oldData) return oldData;
        return {
          ...oldData,
          data: {
            ...oldData.data,
            movies: oldData.data.movies.map((movie: Movie) =>
              movie.imdbID === imdbID ? { ...movie, isFavorite: false } : movie
            ),
          },
        };
      });

      return { previousFavorites };
    },
    onError: (err, imdbID, context) => {
      if (context?.previousFavorites) {
        queryClient.setQueryData(['movies', 'favorites'], context.previousFavorites);
      }
      queryClient.invalidateQueries({ queryKey: ['movies', 'search'] });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['movies', 'favorites'] });
      queryClient.invalidateQueries({ queryKey: ['movies', 'search'] });
    },
  });
};

