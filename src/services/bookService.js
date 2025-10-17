import { authService } from './authService';

export const bookService = {
  getAllBooks: async () => {
    try {
      console.log('🔄 Chargement des livres depuis le serveur...');
      const response = await authService.api.get('/books');
      console.log('✅ Livres chargés:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors du chargement des livres:', error);
      if (error.response?.status === 401) {
        authService.logout();
      }
      throw new Error('Impossible de charger les livres');
    }
  },

  getBookById: async (id) => {
    try {
      const response = await authService.api.get(`/books/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération du livre:', error);
      throw new Error('Livre non trouvé');
    }
  },

  createBook: async (bookData) => {
    try {
      console.log('➕ Création d\'un nouveau livre:', bookData);
      const response = await authService.api.post('/books', bookData);
      console.log('✅ Livre créé avec succès:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la création du livre:', error);
      throw new Error('Impossible de créer le livre');
    }
  },

  updateBook: async (id, bookData) => {
    try {
      console.log('✏️ Mise à jour du livre:', id, bookData);
      const response = await authService.api.put(`/books/${id}`, bookData);
      console.log('✅ Livre mis à jour avec succès:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la mise à jour du livre:', error);
      throw new Error('Impossible de mettre à jour le livre');
    }
  },

  deleteBook: async (id) => {
    try {
      console.log('🗑️ Suppression du livre:', id);
      await authService.api.delete(`/books/${id}`);
      console.log('✅ Livre supprimé avec succès');
    } catch (error) {
      console.error('❌ Erreur lors de la suppression du livre:', error);
      throw new Error('Impossible de supprimer le livre');
    }
  }
};