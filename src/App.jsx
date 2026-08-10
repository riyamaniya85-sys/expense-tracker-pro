import React, { useState } from 'react';
import { FinanceProvider } from './context/FinanceContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Goals from './pages/Goals';
import Subscriptions from './pages/Subscriptions';
import Reports from './pages/Reports';

/**
 * Inner Application Layout Component
 * Manages active navigation tab state ('dashboard', 'transactions', 'budgets', 'goals', 'subscriptions', 'reports')
 * and conditionally renders page views inside a responsive container.
 */
function AppContent() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Render view matching currently selected tab
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'transactions':
        return <Transactions />;
      case 'budgets':
        return <Budgets />;
      case 'goals':
        return <Goals />;
      case 'subscriptions':
        return <Subscriptions />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 dark:bg-slate-950 dark:text-slate-100 flex flex-col md:flex-row pb-24 md:pb-0 transition-colors duration-300">
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content View Container */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-y-auto">
        <div className="animate-fade-in duration-300">
          {renderActiveTab()}
        </div>
      </main>
    </div>
  );
}

/**
 * Root Application Wrapper
 * Wraps the application with FinanceProvider to make global state available app-wide.
 */
export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}
