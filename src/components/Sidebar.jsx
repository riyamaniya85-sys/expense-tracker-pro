import React from 'react';
import { LayoutDashboard, CreditCard, PiggyBank, Target, RefreshCw, Settings, Sun, Moon, Globe } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { CURRENCIES } from '../utils/currency';

/**
 * Sidebar Component
 * Provides main navigation routing tabs (Dashboard, Transactions, Budgets, Goals, Subscriptions, Reports)
 * along with footer controls for Currency Selector and Dark/Light Mode Theme Toggle.
 */
export default function Sidebar({ activeTab, setActiveTab }) {
  // Consume dark mode and currency state from FinanceContext
  const { darkMode, setDarkMode, currency, setCurrency } = useFinance();

  // Navigation tabs configuration
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'transactions', label: 'Transactions', icon: CreditCard },
    { id: 'budgets', label: 'Budgets', icon: PiggyBank },
    { id: 'goals', label: 'Savings Goals', icon: Target },
    { id: 'subscriptions', label: 'Subscriptions', icon: RefreshCw },
    { id: 'reports', label: 'Reports & Config', icon: Settings },
  ];

  return (
    <aside className="fixed bottom-0 left-0 z-30 w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 md:sticky md:top-0 md:h-screen md:w-64 md:border-t-0 md:border-r flex md:flex-col justify-between p-4 transition-colors duration-300">
      <div className="flex md:flex-col w-full items-center md:items-stretch justify-around md:justify-start gap-4">
        {/* App Title Header */}
        <div className="hidden md:flex items-center gap-2 px-3 py-4 mb-6">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30">
            E
          </div>
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-indigo-500 to-violet-500 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
            ExpensePro
          </span>
        </div>

        {/* Navigation Tab Links */}
        <nav className="flex md:flex-col w-full md:gap-1 justify-around md:justify-start">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25 scale-[1.02]'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="hidden md:inline">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer controls: Currency Selector, Light/Dark Mode & User Profile */}
      <div className="hidden md:flex flex-col gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
        {/* Currency Selector Dropdown */}
        <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700/50">
          <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-slate-800 dark:text-slate-200 focus:outline-none cursor-pointer"
          >
            {Object.entries(CURRENCIES).map(([code, cur]) => (
              <option key={code} value={code} className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                {cur.label}
              </option>
            ))}
          </select>
        </div>

        {/* Dark / Light Mode Toggle Button */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50 transition-all duration-200 cursor-pointer"
        >
          {darkMode ? (
            <>
              <Sun className="w-5 h-5 text-amber-400" />
              <span>Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-5 h-5 text-indigo-600" />
              <span>Dark Mode</span>
            </>
          )}
        </button>

        {/* User Profile Card */}
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 flex items-center justify-center font-bold text-white shadow-md">
            JD
          </div>
          <div>
            <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">John Doe</h4>
            <p className="text-xs text-slate-500">Premium Account</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
