// src/services/userService.js
import { authService } from './authService';

export const userService = {
  getAllUsers: async (forceRefresh = false) => {
    try {
      const response = await authService.api.get('/api/auth/users');
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors du chargement des utilisateurs:', error);
      throw error;
    }
  },

  createUser: async (userData) => {
    try {
      const response = await authService.api.post('/api/auth/register', userData);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la création d\'utilisateur:', error);
      throw error;
    }
  },

  updateUser: async (id, userData) => {
    try {
      const response = await authService.api.put(`/api/users/${id}`, userData);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la modification d\'utilisateur:', error);
      throw error;
    }
  },

  deleteUser: async (id) => {
    try {
      const response = await authService.api.delete(`/api/users/${id}`);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la suppression d\'utilisateur:', error);
      throw error;
    }
  }
};