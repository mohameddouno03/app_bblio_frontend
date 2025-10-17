import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';
import { Dropdown } from 'primereact/dropdown';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    role: 'USER' // Valeur par défaut
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const { register } = useAuth();
  const navigate = useNavigate();

  // Options pour le dropdown des rôles
  const roleOptions = [
    { label: '👤 Utilisateur', value: 'USER' },
    { label: '👑 Administrateur', value: 'ADMIN' }
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleRoleChange = (e) => {
    setFormData({
      ...formData,
      role: e.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validation des champs obligatoires
    if (!formData.username.trim()) {
      setError('Le nom d\'utilisateur est obligatoire');
      setLoading(false);
      return;
    }

    // Validation des mots de passe
    if (formData.password !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    // Validation de la longueur du mot de passe
    if (formData.password.length < 4) {
      setError('Le mot de passe doit contenir au moins 4 caractères');
      setLoading(false);
      return;
    }

    // ✅ Format correct pour le backend
    const userData = {
      username: formData.username.trim(),
      password: formData.password,
      role: formData.role || 'USER' // ✅ Garantir une valeur
    };

    console.log('📤 Données envoyées:', JSON.stringify(userData, null, 2));

    try {
      const result = await register(userData);
      
      if (result.success) {
        setSuccess(`Compte ${formData.role === 'ADMIN' ? 'administrateur' : 'utilisateur'} créé avec succès ! Redirection...`);
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        // ✅ Gestion améliorée des erreurs
        const errorMessage = typeof result.error === 'object' 
          ? JSON.stringify(result.error) 
          : result.error;
        setError(errorMessage || 'Erreur lors de la création du compte');
      }
    } catch (error) {
      console.error('❌ Erreur dans handleSubmit:', error);
      setError('Erreur technique lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-teal-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <div className="text-center mb-6">
          <i className="pi pi-user-plus text-6xl text-green-600 mb-4"></i>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Créer un compte
          </h1>
          <p className="text-gray-600">Rejoignez notre bibliothèque</p>
        </div>

        {error && (
          <Message 
            severity="error" 
            text={error}
            className="w-full mb-4"
          />
        )}

        {success && (
          <Message 
            severity="success" 
            text={success}
            className="w-full mb-4"
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
              Nom d'utilisateur *
            </label>
            <InputText
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full p-3 border"
              placeholder="Choisissez un nom d'utilisateur"
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="role" className="block text-sm font-medium text-gray-700">
              Type de compte *
            </label>
            <Dropdown
              id="role"
              value={formData.role}
              onChange={handleRoleChange}
              options={roleOptions}
              optionLabel="label"
              placeholder="Sélectionnez un rôle"
              className="w-full border"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.role === 'ADMIN' 
                ? '👑 Accès complet à toutes les fonctionnalités' 
                : '👤 Accès basique pour emprunter des livres'
              }
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Mot de passe *
            </label>
            <Password
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full border rounded-md"
              inputClassName="w-full p-3"
              placeholder="Créez un mot de passe (min. 4 caractères)"
              toggleMask
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
              Confirmer le mot de passe *
            </label>
            <Password
              id="confirmPassword"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full border rounded-md"
              inputClassName="w-full p-3"
              placeholder="Confirmez votre mot de passe"
              feedback={false}
              toggleMask
              required
            />
          </div>

          

          <Button
            type="submit"
            label="S'inscrire"
            icon="pi pi-user-plus"
            loading={loading}
            className="w-full text-white bg-green-600 hover:bg-green-700 border-green-600 py-3"
            disabled={loading}
          />
        </form>

        <div className="text-center mt-6 pt-6 border-t border-gray-200">
          <p className="text-gray-600">
            Déjà un compte ?{' '}
            <Link 
              to="/login" 
              className="text-green-600 hover:text-green-800 font-medium transition-colors"
            >
              Se connecter
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Register;