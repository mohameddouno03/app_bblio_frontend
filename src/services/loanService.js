import { authService } from './authService';

// Cache pour les emprunts
let loansCache = null;
let loansLastFetchTime = null;
const CACHE_DURATION = 1000; // 1 seconde de cache

export const loanService = {
  getAllLoans: async (forceRefresh = false) => {
    try {
      // Utiliser le cache si disponible et pas trop vieux
      const now = Date.now();
      if (!forceRefresh && loansCache && loansLastFetchTime && (now - loansLastFetchTime) < CACHE_DURATION) {
        console.log('📊 Retour des emprunts depuis le cache');
        return loansCache;
      }

      const response = await authService.api.get('/loans');
      const loansData = response.data || [];
      
      // Mettre à jour le cache
      loansCache = loansData;
      loansLastFetchTime = Date.now();
      
      console.log('✅ Emprunts reçus depuis API:', loansData);
      return loansData;
    } catch (error) {
      console.error('❌ Erreur loanService.getAllLoans:', error);
      // Retourner le cache en cas d'erreur, ou un tableau vide
      return loansCache || [];
    }
  },

  getLoanById: async (id) => {
    try {
      const response = await authService.api.get(`/loans/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur loanService.getLoanById:', error);
      throw error;
    }
  },

  createLoan: async (loanData) => {
    try {
      const response = await authService.api.post('/loans', loanData);
      console.log('✅ Emprunt créé:', response.data);
      
      // Invalider le cache après création
      loansCache = null;
      loansLastFetchTime = null;
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur loanService.createLoan:', error);
      throw error;
    }
  },

  updateLoan: async (id, loanData) => {
    try {
      const response = await authService.api.put(`/loans/${id}`, loanData);
      console.log('✅ Emprunt modifié:', response.data);
      
      // Invalider le cache après modification
      loansCache = null;
      loansLastFetchTime = null;
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur loanService.updateLoan:', error);
      throw error;
    }
  },

  deleteLoan: async (id) => {
    try {
      await authService.api.delete(`/loans/${id}`);
      console.log('✅ Emprunt supprimé:', id);
      
      // Invalider le cache après suppression
      loansCache = null;
      loansLastFetchTime = null;
      
    } catch (error) {
      console.error('❌ Erreur loanService.deleteLoan:', error);
      throw error;
    }
  },

  // Méthode pour forcer le nettoyage du cache
  clearCache: () => {
    loansCache = null;
    loansLastFetchTime = null;
  }
};