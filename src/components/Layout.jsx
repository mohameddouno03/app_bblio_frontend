import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from 'primereact/button';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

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

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <div className={`bg-white shadow-lg border-r transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
        {/* Header Sidebar */}
        <div className="p-4 border-b">
          <div className="flex items-center space-x-3">
            <i className="pi pi-book text-2xl text-blue-600"></i>
            {sidebarOpen && (
              <span className="text-xl font-bold text-gray-800">
                Bibliothèque
              </span>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                item.active
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <i className={`${item.icon} text-lg`}></i>
              {sidebarOpen && (
                <span className="font-medium">{item.label}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex justify-between items-center px-6 py-4">
            <div className="flex items-center space-x-4">
              <Button
                icon={`pi pi-${sidebarOpen ? 'chevron-left' : 'chevron-right'}`}
                className="p-button-text p-button-secondary"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              />
              <h1 className="text-xl font-semibold text-gray-800">
                {menuItems.find(item => item.active)?.label || 'Tableau de bord'}
              </h1>
            </div>

            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Connecté en tant que <strong>{user?.username}</strong>
              </span>
              <Button
                label="Déconnexion"
                icon="pi pi-sign-out"
                className="p-button-outlined p-button-danger p-button-sm"
                onClick={handleLogout}
              />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;