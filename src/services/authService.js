import axios from 'axios';

const API_URL = 'http://localhost:8081/api/auth';

// Configuration axios globale
const api = axios.create({
  baseURL: 'http://localhost:8081',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// Intercepteur pour ajouter le token automatiquement
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercepteur pour gérer les réponses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Token invalide ou expiré
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  login: async (username, password) => {
    try {
      console.log('🔐 Tentative de connexion:', username);
      
      const response = await axios.post(`${API_URL}/login`, {
        username,
        password
      });
      
      console.log('✅ Réponse login:', response.data);
      
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify({ 
          username, 
          role: response.data.role || 'USER' 
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ Erreur login:', error.response?.data || error.message);
      const errorMessage = error.response?.data?.error || error.response?.data || error.message || 'Erreur de connexion';
      throw new Error(errorMessage);
    }
  },

  register: async (userData) => {
    try {
      console.log('📤 Données envoyées à /register:', JSON.stringify(userData, null, 2));
      
      const response = await axios.post(`${API_URL}/register`, userData, {
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      console.log('✅ Réponse register:', response.data);
      return { success: true, data: response.data };
      
    } catch (error) {
      console.error('❌ Erreur register détaillée:');
      console.error('Status:', error.response?.status);
      console.error('Data:', error.response?.data);
      console.error('Message:', error.message);
      
      // ✅ Extraction correcte du message d'erreur
      const errorData = error.response?.data;
      let errorMessage;
      
      if (typeof errorData === 'string') {
        errorMessage = errorData;
      } else if (errorData?.error) {
        errorMessage = errorData.error;
      } else if (errorData?.message) {
        errorMessage = errorData.message;
      } else {
        errorMessage = error.message || "Erreur d'inscription";
      }
      
      return { success: false, error: errorMessage };
    }
  },

  logout: () => {
    console.log('🚪 Déconnexion utilisateur');
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  getCurrentUser: () => {
    try {
      const user = localStorage.getItem('user');
      return user ? JSON.parse(user) : null;
    } catch {
      return null;
    }
  },

  getToken: () => {
    return localStorage.getItem('token');
  },

  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    return !!(token && user);
  },

  // API instance pour les requêtes authentifiées
  api: api
};