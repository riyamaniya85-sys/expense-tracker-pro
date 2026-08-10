import React, { useState } from 'react';
import { Save, Edit3, Check, AlertTriangle } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, CURRENCIES } from '../utils/currency';

// Available expense categories for budget threshold assignment
const EXPENSE_CATEGORIES = [
  'Food & Dining', 'Rent & Housing', 'Utilities', 
  'Entertainment', 'Transportation', 'Shopping', 
  'Health', 'Travel', 'Others'
];

/**
 * Category Budgets Component
 * Renders category cards displaying monthly limits, actual spent amounts, remaining balances,
 * usage progress bars, and over-limit badges. Allows inline editing of budget thresholds.
 */
export default function Budgets() {
  // Destructure context state & update handler
  const { transactions, budgets, updateBudget, currency } = useFinance();
  
  // Inline edit state for active category
  const [editingCategory, setEditingCategory] = useState(null);
  const [tempAmount, setTempAmount] = useState('');

  // Enable inline editing mode for selected category
  const handleEditClick = (category, currentLimit) => {
    setEditingCategory(category);
    setTempAmount(currentLimit.toString());
  };

  // Save updated budget limit
  const handleSaveClick = (category) => {
    if (!tempAmount || isNaN(tempAmount) || parseFloat(tempAmount) < 0) return;
    updateBudget(category, parseFloat(tempAmount));
    setEditingCategory(null);
  };

  // Calculate total expense amount incurred in a specific category
  const getSpentAmount = (category) => {
    return transactions
      .filter(t => t.type === 'expense' && t.category === category)
      .reduce((sum, t) => sum + t.amount, 0);
  };

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Category Budgets</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Set monthly spend thresholds and monitor your consumption.</p>
      </div>

      {/* Grid of Category Budget Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {EXPENSE_CATEGORIES.map((category) => {
          const limit = budgets[category] || 0;
          const spent = getSpentAmount(category);
          const percent = limit > 0 ? (spent / limit) * 100 : 0;
          const remaining = limit - spent;
          const isOver = spent > limit;
          const isEditing = editingCategory === category;

          return (
            <div 
              key={category}
              className={`bg-white dark:bg-slate-800/40 border rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 relative overflow-hidden group shadow-sm ${
                isOver 
                  ? 'border-rose-500/30 shadow-lg shadow-rose-950/10' 
                  : 'border-slate-200 dark:border-slate-700/50 hover:border-slate-300 dark:hover:border-slate-600/50'
              }`}
            >
              {/* Over-budget warning ribbon */}
              {isOver && (
                <div className="absolute right-0 top-0 bg-rose-500 text-white text-[10px] uppercase font-bold tracking-wider px-3.5 py-1 rounded-bl-xl flex items-center gap-1 shadow-md">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Over limit
                </div>
              )}

              <div>
                {/* Title & Edit Button */}
                <div className="flex items-center justify-between mb-4 pr-16">
                  <h3 className="font-bold text-slate-800 dark:text-slate-200 text-lg leading-tight truncate">{category}</h3>
                  {!isEditing ? (
                    <button
                      onClick={() => handleEditClick(category, limit)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors cursor-pointer"
                      title="Adjust Budget"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  ) : null}
                </div>

                {/* Limit Display or Inline Input Field */}
                <div className="mb-4">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                          {CURRENCIES[currency]?.symbol || '$'}
                        </span>
                        <input
                          type="number"
                          autoFocus
                          value={tempAmount}
                          onChange={(e) => setTempAmount(e.target.value)}
                          className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl py-2 pl-7 pr-3 text-sm text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                      <button
                        onClick={() => handleSaveClick(category)}
                        className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer shadow-lg shadow-indigo-600/25 transition-all"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">{formatCurrency(limit, currency)}</span>
                      <span className="text-xs text-slate-500 font-semibold">/ month</span>
                    </div>
                  )}
                </div>

                {/* Color-coded Usage Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <span>Usage</span>
                    <span>{percent.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-200 dark:border-slate-800">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        percent >= 100 
                          ? 'bg-rose-500' 
                          : percent >= 80 
                          ? 'bg-amber-500' 
                          : 'bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(100, percent)}%` }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Spent & Remaining Amounts Footer */}
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800 pt-4 mt-6 text-xs">
                <div className="flex flex-col">
                  <span className="text-slate-500 font-medium">Spent</span>
                  <span className="font-bold text-slate-700 dark:text-slate-300 text-sm mt-0.5">{formatCurrency(spent, currency)}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-slate-500 font-medium">Remaining</span>
                  <span className={`font-bold text-sm mt-0.5 ${remaining < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-700 dark:text-slate-300'}`}>
                    {remaining < 0 ? '-' : ''}{formatCurrency(Math.abs(remaining), currency)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
