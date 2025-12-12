import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'landing' | 'dashboard'>('landing');

  return (
    <div className="antialiased text-slate-900 bg-white">
      {currentPage === 'landing' ? (
        <LandingPage onNavigate={() => setCurrentPage('dashboard')} />
      ) : (
        <Dashboard onExit={() => setCurrentPage('landing')} />
      )}
    </div>
  );
};

export default App;