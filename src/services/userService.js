import { authService } from './authService';

// Cache pour les utilisateurs
let usersCache = null;
let usersLastFetchTime = null;
const CACHE_DURATION = 1000; // 1 seconde de cache

export const userService = {
  getAllUsers: async (forceRefresh = false) => {
    try {
      // Utiliser le cache si disponible et pas trop vieux
      const now = Date.now();
      if (!forceRefresh && usersCache && usersLastFetchTime && (now - usersLastFetchTime) < CACHE_DURATION) {
        console.log('👥 Retour des utilisateurs depuis le cache');
        return usersCache;
      }

      const response = await authService.api.get('/api/auth/users');
      const usersData = response.data || [];
      
      // Mettre à jour le cache
      usersCache = usersData;
      usersLastFetchTime = Date.now();
      
      console.log('✅ Utilisateurs reçus depuis API:', usersData);
      return usersData;
    } catch (error) {
      console.error('❌ Erreur userService.getAllUsers:', error);
      // Retourner le cache en cas d'erreur, ou un tableau vide
      return usersCache || [];
    }
  },

  createUser: async (userData) => {
    try {
      const response = await authService.api.post('/api/auth/register', userData);
      console.log('✅ Utilisateur créé:', response.data);
      
      // Invalider le cache après création
      usersCache = null;
      usersLastFetchTime = null;
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur userService.createUser:', error);
      throw error;
    }
  },

  updateUser: async (id, userData) => {
    try {
      const response = await authService.api.put(`/api/auth/users/${id}`, userData);
      console.log('✅ Utilisateur modifié:', response.data);
      
      // Invalider le cache après modification
      usersCache = null;
      usersLastFetchTime = null;
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur userService.updateUser:', error);
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      await authService.api.delete(`/api/auth/users/${id}`);
      console.log('✅ Utilisateur supprimé:', id);
      
      // Invalider le cache après suppression
      usersCache = null;
      usersLastFetchTime = null;
      
    } catch (error) {
      console.error('❌ Erreur userService.deleteUser:', error);
      throw error;
    }
  },

  // Méthode pour forcer le nettoyage du cache
  clearCache: () => {
    usersCache = null;
    usersLastFetchTime = null;
  }
};