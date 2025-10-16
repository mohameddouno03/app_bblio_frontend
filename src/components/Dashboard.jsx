import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import Layout from './Layout';

const Dashboard = () => {
  const navigate = useNavigate();

  const statsCards = [
    {
      title: 'Livres',
      count: 'Gérer',
      icon: 'pi pi-book',
      color: 'blue',
      route: '/books',
      description: 'Ajouter, modifier et supprimer des livres'
    },
    {
      title: 'Utilisateurs',
      count: 'Gérer',
      icon: 'pi pi-users',
      color: 'green',
      route: '/users',
      description: 'Voir et gérer les utilisateurs'
    },
    {
      title: 'Emprunts',
      count: 'Gérer',
      icon: 'pi pi-calendar',
      color: 'purple',
      route: '/loans',
      description: 'Gérer les emprunts et retours'
    }
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
          <h1 className="text-3xl font-bold mb-2">
            Bienvenue dans votre bibliothèque
          </h1>
          <p className="text-blue-100 text-lg">
            Gérez facilement vos livres, utilisateurs et emprunts
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statsCards.map((card, index) => (
            <Card 
              key={index}
              className="cursor-pointer transition-all duration-200 hover:shadow-lg border-0 bg-white shadow-sm"
              onClick={() => navigate(card.route)}
            >
              <div className="text-center p-4">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-${card.color}-100 mb-4`}>
                  <i className={`${card.icon} text-2xl text-${card.color}-600`}></i>
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {card.title}
                </h3>
                <p className="text-gray-600 mb-3">
                  {card.description}
                </p>
                <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-${card.color}-100 text-${card.color}-700`}>
                  {card.count}
                  <i className="pi pi-arrow-right ml-2"></i>
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Statistics and Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <Card className="border-0 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Activités récentes
              </h3>
              <i className="pi pi-history text-gray-400"></i>
            </div>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <i className="pi pi-book text-green-600 text-sm"></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Nouveau livre ajouté</p>
                  <p className="text-xs text-gray-500">"Le Petit Prince" a été ajouté à la bibliothèque</p>
                </div>
                <span className="text-xs text-gray-400">Il y a 2h</span>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                  <i className="pi pi-user text-blue-600 text-sm"></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Nouvel utilisateur</p>
                  <p className="text-xs text-gray-500">Marie s'est inscrite sur la plateforme</p>
                </div>
                <span className="text-xs text-gray-400">Il y a 1j</span>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                  <i className="pi pi-calendar text-purple-600 text-sm"></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Emprunt effectué</p>
                  <p className="text-xs text-gray-500">Jean a emprunté "1984"</p>
                </div>
                <span className="text-xs text-gray-400">Il y a 2j</span>
              </div>
            </div>
          </Card>

          {/* Quick Stats */}
          <Card className="border-0 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">
                Statistiques
              </h3>
              <i className="pi pi-chart-bar text-gray-400"></i>
            </div>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                    <i className="pi pi-book text-blue-600"></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Livres total</p>
                    <p className="text-lg font-bold text-gray-800">--</p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                    <i className="pi pi-users text-green-600"></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Utilisateurs</p>
                    <p className="text-lg font-bold text-gray-800">--</p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                    <i className="pi pi-calendar text-purple-600"></i>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-600">Emprunts actifs</p>
                    <p className="text-lg font-bold text-gray-800">--</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;