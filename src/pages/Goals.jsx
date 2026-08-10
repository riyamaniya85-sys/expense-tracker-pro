import React, { useState } from 'react';
import { Target, Plus, PiggyBank, Calendar, Trash2, ArrowUpRight, ArrowDownRight, CheckCircle2, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, CURRENCIES } from '../utils/currency';

/**
 * Savings Goals Component
 * Manages financial target goals (emergency funds, vacations, tech upgrades) with progress tracking,
 * overall saved banners, goal creation modal, and quick Deposit/Withdraw modal.
 */
export default function Goals() {
  // Destructure central state & handlers
  const { goals, addGoal, deleteGoal, updateGoal, currency } = useFinance();

  // Modal open states
  const [showAddModal, setShowAddModal] = useState(false);
  const [activeDepositModal, setActiveDepositModal] = useState(null);
  const [depositAmount, setDepositAmount] = useState('');
  const [depositType, setDepositType] = useState('add'); // 'add' (deposit) or 'subtract' (withdraw)

  // New Goal creation form state
  const [title, setTitle] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('0');
  const [category, setCategory] = useState('Shopping');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [color, setColor] = useState('#8b5cf6');

  // Form submission handler for creating a new goal
  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!title.trim() || !targetAmount || parseFloat(targetAmount) <= 0) return;

    addGoal({
      title: title.trim(),
      targetAmount: parseFloat(targetAmount),
      currentAmount: parseFloat(currentAmount) || 0,
      category,
      targetDate,
      color,
    });

    setTitle('');
    setTargetAmount('');
    setCurrentAmount('0');
    setShowAddModal(false);
  };

  // Form submission handler for depositing or withdrawing funds from a goal
  const handleDepositSubmit = (e) => {
    e.preventDefault();
    if (!activeDepositModal || !depositAmount || parseFloat(depositAmount) <= 0) return;

    const val = parseFloat(depositAmount);
    const newCurrent = depositType === 'add'
      ? activeDepositModal.currentAmount + val
      : Math.max(0, activeDepositModal.currentAmount - val);

    updateGoal(activeDepositModal.id, {
      currentAmount: newCurrent,
    });

    setActiveDepositModal(null);
    setDepositAmount('');
  };

  // Compute aggregate statistics across all goals
  const totalSaved = goals.reduce((acc, g) => acc + (g.currentAmount || 0), 0);
  const totalTarget = goals.reduce((acc, g) => acc + (g.targetAmount || 0), 0);
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Top Header & Create Goal Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Savings Goals</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Set dedicated targets for emergency funds, vacations, tech upgrades, or big purchases.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Create Goal
        </button>
      </div>

      {/* Global Savings Overview Progress Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider block">Total Saved</span>
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1 block">{formatCurrency(totalSaved, currency)}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider block">Combined Target</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 block">{formatCurrency(totalTarget, currency)}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider block">Overall Progress</span>
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-emerald-400 transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(overallProgress, 100)}%` }}
                ></div>
              </div>
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {overallProgress.toFixed(0)}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Individual Goal Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {goals.map((goal) => {
          const percent = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
          const isCompleted = percent >= 100;
          const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

          return (
            <div
              key={goal.id}
              className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700/80 transition-all duration-300 relative group shadow-sm"
            >
              <div>
                {/* Goal Header (Title, Target Date & Delete Button) */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div
                      className="p-3 rounded-xl text-white shadow-md shrink-0 flex items-center justify-center"
                      style={{ backgroundColor: goal.color || '#8b5cf6' }}
                    >
                      <Target className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                        {goal.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Target: {goal.targetDate}
                      </div>
                    </div>
                  </div>

                  {/* Delete Goal Button */}
                  <button
                    onClick={() => deleteGoal(goal.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                    title="Delete Goal"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Saved vs Target Amount & Progress Bar */}
                <div className="space-y-2 my-4">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black text-slate-900 dark:text-slate-50">
                      {formatCurrency(goal.currentAmount, currency)}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      of {formatCurrency(goal.targetAmount, currency)}
                    </span>
                  </div>

                  {/* Individual Goal Progress Bar */}
                  <div className="w-full h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCompleted ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-indigo-600 dark:bg-indigo-500'
                      }`}
                      style={{ width: `${Math.min(percent, 100)}%` }}
                    ></div>
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-slate-500 dark:text-slate-400">
                      {isCompleted ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Goal Reached!
                        </span>
                      ) : (
                        `Needed: ${formatCurrency(remaining, currency)}`
                      )}
                    </span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {percent.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Deposit and Withdraw Action Buttons */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex gap-2">
                <button
                  onClick={() => {
                    setActiveDepositModal(goal);
                    setDepositType('add');
                  }}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold rounded-xl text-xs transition-all cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Deposit
                </button>
                <button
                  onClick={() => {
                    setActiveDepositModal(goal);
                    setDepositType('subtract');
                  }}
                  className="py-2 px-3.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold rounded-xl text-xs transition-all cursor-pointer"
                  title="Withdraw Funds"
                >
                  <ArrowDownRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE NEW GOAL MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Create New Savings Goal
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Goal Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. New Car Downpayment"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Target Amount ({CURRENCIES[currency]?.symbol || '$'})
                  </label>
                  <input
                    type="number"
                    placeholder="5000"
                    min="1"
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Already Saved ({CURRENCIES[currency]?.symbol || '$'})
                  </label>
                  <input
                    type="number"
                    placeholder="0"
                    min="0"
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Target Deadline
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Accent Color
                </label>
                <div className="flex items-center gap-2">
                  {['#10b981', '#ec4899', '#8b5cf6', '#3b82f6', '#f59e0b', '#06b6d4'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setColor(c)}
                      className={`w-7 h-7 rounded-full transition-all cursor-pointer ${
                        color === c ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900 ring-indigo-500 scale-110' : 'opacity-70 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/25 cursor-pointer"
              >
                Create Goal
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QUICK DEPOSIT / WITHDRAW MODAL */}
      {activeDepositModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <PiggyBank className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                {depositType === 'add' ? 'Deposit into Goal' : 'Withdraw from Goal'}
              </h3>
              <button
                onClick={() => setActiveDepositModal(null)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {activeDepositModal.title} (Current: {formatCurrency(activeDepositModal.currentAmount, currency)})
            </p>

            <form onSubmit={handleDepositSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Amount ({CURRENCIES[currency]?.symbol || '$'})
                </label>
                <input
                  type="number"
                  placeholder="e.g. 200"
                  step="0.01"
                  min="0.01"
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  autoFocus
                  required
                />
              </div>

              <button
                type="submit"
                className={`w-full py-2.5 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer ${
                  depositType === 'add'
                    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20'
                    : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/20'
                }`}
              >
                Confirm {depositType === 'add' ? 'Deposit' : 'Withdrawal'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
