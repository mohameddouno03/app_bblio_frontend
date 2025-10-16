import { authService } from './authService';

// Cache simple pour éviter les rechargements inutiles
let booksCache = null;
let lastFetchTime = null;
const CACHE_DURATION = 1000; // 1 seconde de cache

export const bookService = {
  getAllBooks: async (forceRefresh = false) => {
    try {
      // Utiliser le cache si disponible et pas trop vieux
      const now = Date.now();
      if (!forceRefresh && booksCache && lastFetchTime && (now - lastFetchTime) < CACHE_DURATION) {
        console.log('📚 Retour des livres depuis le cache');
        return booksCache;
      }

      const response = await authService.api.get('/books');
      const booksData = response.data || [];
      
      // Mettre à jour le cache
      booksCache = booksData;
      lastFetchTime = Date.now();
      
      console.log('✅ Books reçus depuis API:', booksData);
      return booksData;
    } catch (error) {
      console.error('❌ Erreur bookService.getAllBooks:', error);
      // Retourner le cache en cas d'erreur, ou un tableau vide
      return booksCache || [];
    }
  },

  getBookById: async (id) => {
    try {
      const response = await authService.api.get(`/books/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur bookService.getBookById:', error);
      throw error;
    }
  },

  createBook: async (bookData) => {
    try {
      const response = await authService.api.post('/books', bookData);
      console.log('✅ Livre créé:', response.data);
      
      // Invalider le cache après création
      booksCache = null;
      lastFetchTime = null;
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur bookService.createBook:', error);
      throw error;
    }
  },

  updateBook: async (id, bookData) => {
    try {
      const response = await authService.api.put(`/books/${id}`, bookData);
      console.log('✅ Livre modifié:', response.data);
      
      // Invalider le cache après modification
      booksCache = null;
      lastFetchTime = null;
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur bookService.updateBook:', error);
      throw error;
    }
  },

  deleteBook: async (id) => {
    try {
      await authService.api.delete(`/books/${id}`);
      console.log('✅ Livre supprimé:', id);
      
      // Invalider le cache après suppression
      booksCache = null;
      lastFetchTime = null;
      
    } catch (error) {
      console.error('❌ Erreur bookService.deleteBook:', error);
      throw error;
    }
  },

  // Méthode pour forcer le nettoyage du cache
  clearCache: () => {
    booksCache = null;
    lastFetchTime = null;
  }
};