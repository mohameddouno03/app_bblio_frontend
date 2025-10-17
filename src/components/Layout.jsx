import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Sidebar } from 'primereact/sidebar';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';
import { InputText } from 'primereact/inputtext';

const Layout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [sidebarVisible, setSidebarVisible] = useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const menuItems = [
    {
      label: 'Tableau de bord',
      icon: 'pi pi-home',
      path: '/dashboard',
      active: location.pathname === '/dashboard'
    },
    {
      label: 'Livres',
      icon: 'pi pi-book',
      path: '/books',
      active: location.pathname === '/books'
    },
    {
      label: 'Utilisateurs',
      icon: 'pi pi-users',
      path: '/users',
      active: location.pathname === '/users'
    },
    {
      label: 'Emprunts',
      icon: 'pi pi-calendar',
      path: '/loans',
      active: location.pathname === '/loans'
    }
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNavigation = (path) => {
    navigate(path);
    setSidebarVisible(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      // Rediriger vers la page des livres avec le terme de recherche
      navigate(`/books?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchTerm('');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 bg-white shadow-lg">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <i className="pi pi-book text-2xl text-blue-600"></i>
            <div>
              <h1 className="text-lg font-bold text-gray-800">Bibliothèque</h1>
              <p className="text-xs text-gray-500">Gestion</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex-1 py-4">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => handleNavigation(item.path)}
              className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                item.active
                  ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <i className={`${item.icon} ${item.active ? 'text-blue-600' : 'text-gray-400'}`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </div>

        {/* Paramètres et Déconnexion */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          {/* Paramètres */}
          <button
            onClick={() => setSettingsVisible(true)}
            className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <i className="pi pi-cog text-gray-400"></i>
            <span className="font-medium">Paramètres</span>
          </button>

          {/* Déconnexion */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <i className="pi pi-sign-out text-red-400"></i>
            <span className="font-medium">Déconnexion</span>
          </button>

          {/* User Info */}
          <div className="pt-2 border-t border-gray-100">
            <div className="flex items-center space-x-3 px-2 py-2">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <i className="pi pi-user text-blue-600 text-sm"></i>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">
                  {user?.username || 'Utilisateur'}
                </p>
                <p className="text-xs text-gray-500 capitalize">
                  {user?.role?.toLowerCase() || 'user'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header avec Search Bar et User Info */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="flex items-center justify-between p-4">
            {/* Menu Burger Mobile */}
            <button
              onClick={() => setSidebarVisible(true)}
              className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
            >
              <i className="pi pi-bars text-lg"></i>
            </button>

            {/* Search Bar - Centrée sur desktop */}
            <div className="flex-1 max-w-2xl mx-4">
              <form onSubmit={handleSearch} className="relative">
                <InputText
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Rechercher un livre, auteur..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                />
                <i className="pi pi-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-blue-600 hover:text-blue-800"
                >
                  <i className="pi pi-arrow-right text-sm"></i>
                </button>
              </form>
            </div>

            {/* User Info et Logo Mobile */}
            <div className="flex items-center space-x-4">
              {/* Logo Mobile */}
              <div className="md:hidden flex items-center space-x-2">
                <i className="pi pi-book text-blue-600"></i>
                <span className="font-semibold text-gray-800 text-sm">Biblio</span>
              </div>

              {/* User Info */}
              <div className="flex items-center space-x-3 bg-gray-50 rounded-lg px-3 py-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <i className="pi pi-user text-blue-600 text-sm"></i>
                </div>
                <div className="hidden sm:block text-right">
                  <p className="text-sm font-medium text-gray-800">
                    {user?.username || 'Utilisateur'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {user?.role?.toLowerCase() || 'user'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Search Bar Mobile - Alternative pour très petits écrans */}
          <div className="md:hidden px-4 pb-4 border-t border-gray-100 pt-3">
            <form onSubmit={handleSearch} className="relative">
              <InputText
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher un livre..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              />
              <i className="pi pi-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
            </form>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 overflow-auto">
          {children}
        </main>
      </div>

      {/* Mobile Sidebar */}
      <Sidebar
        visible={sidebarVisible}
        onHide={() => setSidebarVisible(false)}
        className="w-64"
      >
        <div className="flex flex-col h-full">
          {/* Header Mobile */}
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <i className="pi pi-book text-2xl text-blue-600"></i>
              <div>
                <h1 className="text-lg font-bold text-gray-800">Bibliothèque</h1>
                <p className="text-xs text-gray-500">Gestion</p>
              </div>
            </div>
          </div>

          {/* Navigation Mobile */}
          <div className="flex-1 py-4">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={() => handleNavigation(item.path)}
                className={`w-full flex items-center space-x-3 px-4 py-3 text-left transition-colors ${
                  item.active
                    ? 'bg-blue-50 text-blue-600 border-r-2 border-blue-600'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <i className={`${item.icon} ${item.active ? 'text-blue-600' : 'text-gray-400'}`}></i>
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </div>

          {/* Paramètres et Déconnexion Mobile */}
          <div className="p-4 border-t border-gray-200 space-y-2">
            <button
              onClick={() => {
                setSettingsVisible(true);
                setSidebarVisible(false);
              }}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <i className="pi pi-cog text-gray-400"></i>
              <span className="font-medium">Paramètres</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <i className="pi pi-sign-out text-red-400"></i>
              <span className="font-medium">Déconnexion</span>
            </button>

            <div className="pt-2 border-t border-gray-100">
              <div className="flex items-center space-x-3 px-2 py-2">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <i className="pi pi-user text-blue-600 text-sm"></i>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {user?.username || 'Utilisateur'}
                  </p>
                  <p className="text-xs text-gray-500 capitalize">
                    {user?.role?.toLowerCase() || 'user'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Sidebar>

      {/* Modal Paramètres */}
      <Sidebar
        visible={settingsVisible}
        onHide={() => setSettingsVisible(false)}
        position="right"
        className="w-80"
      >
        <div className="h-full flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-800">Paramètres</h2>
            <p className="text-sm text-gray-600">Gérer vos préférences</p>
          </div>

          <div className="flex-1 py-4 space-y-4">
            {/* Thème */}
            <div className="px-4">
              <h3 className="font-semibold text-gray-800 mb-3">Apparence</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Mode sombre</span>
                  <i className="pi pi-moon text-gray-400"></i>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Taille du texte</span>
                  <i className="pi pi-text-height text-gray-400"></i>
                </div>
              </div>
            </div>

            <Divider />

            {/* Notifications */}
            <div className="px-4">
              <h3 className="font-semibold text-gray-800 mb-3">Notifications</h3>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Emprunts</span>
                  <i className="pi pi-bell text-gray-400"></i>
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium">Retours</span>
                  <i className="pi pi-clock text-gray-400"></i>
                </div>
              </div>
            </div>

            <Divider />

            {/* Compte */}
            <div className="px-4">
              <h3 className="font-semibold text-gray-800 mb-3">Compte</h3>
              <div className="space-y-2">
                <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="text-sm font-medium">Profil</span>
                  <i className="pi pi-user-edit text-gray-400"></i>
                </button>
                <button className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                  <span className="text-sm font-medium">Sécurité</span>
                  <i className="pi pi-shield text-gray-400"></i>
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 border-t border-gray-200">
            <Button
              label="Fermer"
              icon="pi pi-times"
              className="w-full"
              onClick={() => setSettingsVisible(false)}
            />
          </div>
        </div>
      </Sidebar>
    </div>
  );
};

export default Layout;