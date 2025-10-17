import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { Message } from 'primereact/message';

const Login = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = await login(formData.username, formData.password);
    
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-cyan-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-2xl border-0">
        <div className="text-center mb-6">
          <i className="pi pi-book text-6xl text-blue-600 mb-4"></i>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Bibliothèque
          </h1>
          <p className="text-gray-600">Connectez-vous à votre compte</p>
        </div>

        {error && (
          <Message 
            severity="error" 
            text={error}
            className="w-full mb-4"
          />
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
              Nom d'utilisateur
            </label>
            <InputText
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="w-full p-3 focus focus-ring-2 focus:ring-blue-500 border"
              placeholder="Entrez votre nom d'utilisateur"
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Mot de passe
            </label>
            <Password
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full"
              inputClassName="w-full p-3 w-full p-3 focus focus-ring-2 focus:ring-blue-500 border"
              placeholder="Entrez votre mot de passe"
              feedback={false}
              toggleMask
              required
            />
          </div>

          <Button
            type="submit"
            label="Se connecter"
            icon="pi pi-sign-in"
            loading={loading}
            className="w-full text-white bg-blue-600 hover:bg-blue-700 border-blue-600 py-3"
          />
        </form>

        <div className="text-center mt-6 pt-6 border-t border-gray-200">
          <p className="text-gray-600">
            Pas de compte ?{' '}
            <Link 
              to="/register" 
              className="text-blue-600 hover:text-blue-800 font-medium transition-colors"
            >
              S'inscrire
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default Login;