import { Movie, SearchMoviesResponse, FavoritesResponse } from '@/types/movie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3005/movies';

export const movieApi = {
  searchMovies: async (query: string, page: number = 1): Promise<SearchMoviesResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/search?query=${encodeURIComponent(query)}&page=${page}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status}: Failed to search movies`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Search movies error:', error);
      throw error;
    }
  },

  getFavorites: async (page: number = 1): Promise<FavoritesResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/favorites/list?page=${page}`);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status}: Failed to get favorites`);
      }

      return response.json();
    } catch (error) {
      console.error('Get favorites error:', error);
      throw error;
    }
  },

  addToFavorites: async (movie: Movie): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/favorites`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(movie),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status}: Failed to add to favorites`);
      }
    } catch (error) {
      console.error('Add to favorites error:', error);
      throw error;
    }
  },

  removeFromFavorites: async (imdbID: string): Promise<void> => {
    try {
      const response = await fetch(`${API_BASE_URL}/favorites/${imdbID}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Error ${response.status}: Failed to remove from favorites`);
      }
    } catch (error) {
      console.error('Remove from favorites error:', error);
      throw error;
    }
  },
};

