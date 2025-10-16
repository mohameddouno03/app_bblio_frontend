import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Import PrimeReact configuration
import { PrimeReactProvider } from 'primereact/api';
import { addLocale, locale } from 'primereact/api';

// Import des composants
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import Dashboard from './components/Dashboard';
import BookList from './components/books/BookList';
import UserList from './components/users/UserList';
import LoanList from './components/loans/LoanList';

// Configuration du locale français
addLocale('fr', {
  firstDayOfWeek: 1,
  dayNames: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  dayNamesShort: ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'],
  dayNamesMin: ['Di', 'Lu', 'Ma', 'Me', 'Je', 'Ve', 'Sa'],
  monthNames: [
    'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
    'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'
  ],
  monthNamesShort: [
    'jan', 'fév', 'mar', 'avr', 'mai', 'jun',
    'jul', 'aoû', 'sep', 'oct', 'nov', 'déc'
  ],
  today: 'Aujourd\'hui',
  clear: 'Effacer',
  weekHeader: 'Sem',
  chooseDate: 'Choisir la date',
  chooseMonth: 'Choisir le mois',
  chooseYear: 'Choisir l\'année',
  prevYear: 'Année précédente',
  nextYear: 'Année suivante',
  prevMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  prevDecade: 'Décennie précédente',
  nextDecade: 'Décennie suivante',
  chooseDecade: 'Choisir la décennie',
  chooseTime: 'Choisir l\'heure',
  selectTime: 'Sélectionner l\'heure',
  am: 'AM',
  pm: 'PM',
  dateFormat: 'dd/mm/yy',
  month: 'Mois',
  day: 'Jour',
  year: 'Année',
  hour: 'Heure',
  minute: 'Minute',
  second: 'Seconde',
  aria: {
    chooseDate: 'Choisir la date',
    chooseMonth: 'Choisir le mois',
    chooseYear: 'Choisir l\'année',
    chooseDecade: 'Choisir la décennie',
    chooseTime: 'Choisir l\'heure',
    prevMonth: 'Mois précédent',
    nextMonth: 'Mois suivant',
    prevYear: 'Année précédente',
    nextYear: 'Année suivante',
    prevDecade: 'Décennie précédente',
    nextDecade: 'Décennie suivante',
    switchToMonthView: 'Passer à la vue mois',
    switchToYearView: 'Passer à la vue année',
    switchToDecadeView: 'Passer à la vue décennie',
    incrementHour: 'Augmenter l\'heure',
    decrementHour: 'Diminuer l\'heure',
    incrementMinute: 'Augmenter la minute',
    decrementMinute: 'Diminuer la minute',
    incrementSecond: 'Augmenter la seconde',
    decrementSecond: 'Diminuer la seconde',
    close: 'Fermer',
    previous: 'Précédent',
    next: 'Suivant'
  }
});

// Définir le locale par défaut
locale('fr');

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <PrimeReactProvider>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/books" 
                element={
                  <ProtectedRoute>
                    <BookList />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/users" 
                element={
                  <ProtectedRoute>
                    <UserList />
                  </ProtectedRoute>
                } 
              />
              <Route 
                path="/loans" 
                element={
                  <ProtectedRoute>
                    <LoanList />
                  </ProtectedRoute>
                } 
              />
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </PrimeReactProvider>
  );
}

export default App;