import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from 'primereact/card';
import { Chart } from 'primereact/chart';
import Layout from './Layout';
import { bookService } from '../services/bookService';
import { userService } from '../services/userService';
import { loanService } from '../services/loanService';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalBooks: 0,
    totalUsers: 0,
    activeLoans: 0,
    availableBooks: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [chartData, setChartData] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [books, users, loans] = await Promise.all([
        bookService.getAllBooks(),
        userService.getAllUsers(),
        loanService.getAllLoans()
      ]);

      const availableBooks = books.filter(book => book.disponible).length;
      const activeLoans = loans.filter(loan => {
        const returnDate = new Date(loan.dateRetour);
        return returnDate > new Date();
      }).length;

      setStats({
        totalBooks: books.length,
        totalUsers: users.length,
        activeLoans: activeLoans,
        availableBooks: availableBooks
      });

      generateRecentActivities(books, users, loans);
      setupChart(books, loans);

    } catch (error) {
      console.error('Erreur chargement dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateRecentActivities = (books, users, loans) => {
    const activities = [];
    
    const recentBooks = books.slice(-3).reverse();
    recentBooks.forEach(book => {
      activities.push({
        type: 'book',
        message: `Nouveau livre`,
        details: `"${book.titre}"`,
        icon: 'pi pi-book',
        color: 'green',
        time: 'Récent'
      });
    });

    const recentUsers = users.slice(-2).reverse();
    recentUsers.forEach(user => {
      activities.push({
        type: 'user',
        message: `Nouvel utilisateur`,
        details: `${user.username}`,
        icon: 'pi pi-user',
        color: 'blue',
        time: 'Récent'
      });
    });

    const recentLoans = loans.slice(-2).reverse();
    recentLoans.forEach(loan => {
      const book = books.find(b => b.id === loan.book?.id);
      const user = users.find(u => u.id === loan.user?.id);
      if (book && user) {
        activities.push({
          type: 'loan',
          message: `Emprunt`,
          details: `${user.username} - "${book.titre}"`,
          icon: 'pi pi-calendar',
          color: 'purple',
          time: 'Récent'
        });
      }
    });

    setRecentActivities(activities.slice(0, 4));
  };

  const setupChart = (books, loans) => {
    const authors = {};
    books.forEach(book => {
      authors[book.auteur] = (authors[book.auteur] || 0) + 1;
    });

    const documentStyle = getComputedStyle(document.documentElement);
    
    setChartData({
      labels: Object.keys(authors).slice(0, 4),
      datasets: [
        {
          data: Object.values(authors).slice(0, 4),
          backgroundColor: [
            documentStyle.getPropertyValue('--blue-500'),
            documentStyle.getPropertyValue('--green-500'),
            documentStyle.getPropertyValue('--yellow-500'),
            documentStyle.getPropertyValue('--purple-500')
          ],
          hoverBackgroundColor: [
            documentStyle.getPropertyValue('--blue-400'),
            documentStyle.getPropertyValue('--green-400'),
            documentStyle.getPropertyValue('--yellow-400'),
            documentStyle.getPropertyValue('--purple-400')
          ]
        }
      ]
    });
  };

  const statsCards = [
    {
      title: 'Livres',
      count: stats.totalBooks,
      icon: 'pi pi-book',
      color: 'blue',
      route: '/books',
      description: `${stats.availableBooks} dispo.`
    },
    {
      title: 'Utilisateurs',
      count: stats.totalUsers,
      icon: 'pi pi-users',
      color: 'green',
      route: '/users',
      description: 'Inscrits'
    },
    {
      title: 'Emprunts',
      count: stats.activeLoans,
      icon: 'pi pi-calendar',
      color: 'purple',
      route: '/loans',
      description: 'Actifs'
    }
  ];

  const chartOptions = {
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          font: {
            size: 11
          }
        }
      }
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="min-h-40 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
            <p className="text-gray-600 text-sm">Chargement...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-4">
        {/* Welcome Banner compact */}
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow p-4 text-white">
          <h1 className="text-xl font-bold mb-1">
            Tableau de bord
          </h1>
          <p className="text-blue-100 text-sm">
            Vue d'ensemble de votre bibliothèque
          </p>
        </div>

        {/* Stats Cards compactes */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statsCards.map((card, index) => (
            <Card 
              key={index}
              className="cursor-pointer transition-all duration-200 hover:shadow border-0 bg-white shadow-sm"
              onClick={() => navigate(card.route)}
            >
              <div className="text-center p-3">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full bg-${card.color}-100 mb-3`}>
                  <i className={`${card.icon} text-lg text-${card.color}-600`}></i>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-1">
                  {card.title}
                </h3>
                <div className="text-2xl font-bold text-gray-900 mb-1">
                  {card.count}
                </div>
                <p className="text-gray-600 text-xs">
                  {card.description}
                </p>
              </div>
            </Card>
          ))}
        </div>

        {/* Chart et Activités compacts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Chart compact */}
          <Card className="border-0 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-gray-800">
                Livres par Auteur
              </h3>
              <i className="pi pi-chart-pie text-gray-400 text-sm"></i>
            </div>
            <div className="h-48">
              <Chart 
                type="pie" 
                data={chartData} 
                options={chartOptions}
                className="w-full h-full"
              />
            </div>
          </Card>

          {/* Activités récentes compactes */}
          <Card className="border-0 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-semibold text-gray-800">
                Activités récentes
              </h3>
              <i className="pi pi-history text-gray-400 text-sm"></i>
            </div>
            <div className="space-y-2">
              {recentActivities.length > 0 ? (
                recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 bg-gray-50 rounded">
                    <div className={`w-6 h-6 rounded-full bg-${activity.color}-100 flex items-center justify-center flex-shrink-0`}>
                      <i className={`${activity.icon} text-${activity.color}-600 text-xs`}></i>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{activity.message}</p>
                      <p className="text-xs text-gray-500 truncate">{activity.details}</p>
                    </div>
                    <span className="text-xs text-gray-400 flex-shrink-0">{activity.time}</span>
                  </div>
                ))
              ) : (
                <div className="text-center py-3 text-gray-500">
                  <i className="pi pi-inbox text-lg mb-1"></i>
                  <p className="text-sm">Aucune activité</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Mini Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="border-0 shadow-sm bg-green-50">
            <div className="text-center p-2">
              <i className="pi pi-check-circle text-green-600 text-lg mb-1"></i>
              <p className="text-xs font-medium text-gray-600">Disponibles</p>
              <p className="text-lg font-bold text-gray-800">{stats.availableBooks}</p>
            </div>
          </Card>
          
          <Card className="border-0 shadow-sm bg-blue-50">
            <div className="text-center p-2">
              <i className="pi pi-sync text-blue-600 text-lg mb-1"></i>
              <p className="text-xs font-medium text-gray-600">Taux emprunt</p>
              <p className="text-lg font-bold text-gray-800">
                {stats.totalBooks > 0 ? Math.round((stats.activeLoans / stats.totalBooks) * 100) : 0}%
              </p>
            </div>
          </Card>
          
          <Card className="border-0 shadow-sm bg-purple-50">
            <div className="text-center p-2">
              <i className="pi pi-user-plus text-purple-600 text-lg mb-1"></i>
              <p className="text-xs font-medium text-gray-600">Nouveaux</p>
              <p className="text-lg font-bold text-gray-800">
                {recentActivities.filter(a => a.type === 'user').length}
              </p>
            </div>
          </Card>
          
          <Card className="border-0 shadow-sm bg-orange-50">
            <div className="text-center p-2">
              <i className="pi pi-star text-orange-600 text-lg mb-1"></i>
              <p className="text-xs font-medium text-gray-600">Auteurs</p>
              <p className="text-lg font-bold text-gray-800">
                {Object.keys(chartData.labels || {}).length}
              </p>
            </div>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;