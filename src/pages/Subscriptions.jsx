import React, { useState } from 'react';
import { RefreshCw, Plus, Calendar, CreditCard, CheckCircle2, PauseCircle, Trash2, ArrowUpRight, X } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, CURRENCIES } from '../utils/currency';

// Preset category options for recurring subscriptions
const EXPENSE_CATEGORIES = [
  'Food & Dining', 'Rent & Housing', 'Utilities', 
  'Entertainment', 'Transportation', 'Shopping', 
  'Health', 'Travel', 'Others'
];

// Preset payment account options
const PAYMENT_ACCOUNTS = ['Credit Card', 'Debit Card', 'Checking', 'PayPal', 'Cash'];

/**
 * Recurring Subscriptions Component
 * Tracks monthly & yearly recurring services (Netflix, Spotify, Gym, ChatGPT),
 * calculates monthly overhead & annual projections, allows pausing/resuming services,
 * and provides a 1-click "Log Payment as Expense" action.
 */
export default function Subscriptions() {
  // Destructure context handlers & state
  const { subscriptions, addSubscription, deleteSubscription, toggleSubscription, logSubscriptionAsExpense, currency } = useFinance();

  // Modal open & notification toast state
  const [showAddModal, setShowAddModal] = useState(false);
  const [loggedToast, setLoggedToast] = useState('');

  // Form input field state for subscription creation
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [category, setCategory] = useState('Entertainment');
  const [nextBillingDate, setNextBillingDate] = useState(new Date().toISOString().split('T')[0]);
  const [account, setAccount] = useState('Credit Card');

  // Submit handler for adding a new subscription service
  const handleCreateSubscription = (e) => {
    e.preventDefault();
    if (!name.trim() || !amount || parseFloat(amount) <= 0) return;

    addSubscription({
      name: name.trim(),
      amount: parseFloat(amount),
      billingCycle,
      category,
      nextBillingDate,
      account,
    });

    setName('');
    setAmount('');
    setShowAddModal(false);
  };

  // Quick action handler to log subscription payment into transactions ledger
  const handleLogExpense = (sub) => {
    logSubscriptionAsExpense(sub);
    setLoggedToast(`Logged ${formatCurrency(sub.amount, currency)} for "${sub.name}" as Expense!`);
    setTimeout(() => setLoggedToast(''), 3000);
  };

  // Compute monthly overhead and annual cost projections across active subscriptions
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const totalMonthlyCost = activeSubs.reduce((sum, s) => {
    const cost = parseFloat(s.amount) || 0;
    return sum + (s.billingCycle === 'yearly' ? cost / 12 : cost);
  }, 0);
  const totalYearlyCost = totalMonthlyCost * 12;

  return (
    <div className="space-y-6">
      {/* Temporary Toast feedback banner when logged as expense */}
      {loggedToast && (
        <div className="fixed top-5 right-5 z-50 bg-emerald-600 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm font-semibold animate-fade-in">
          <CheckCircle2 className="w-5 h-5" />
          {loggedToast}
        </div>
      )}

      {/* Top Banner & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Recurring Subscriptions</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Track recurring monthly & yearly services, audit overheads, and log upcoming payments.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          Add Subscription
        </button>
      </div>

      {/* Global Cost Overview Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm relative overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider block">Monthly Overhead</span>
            <span className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1 block">{formatCurrency(totalMonthlyCost, currency)}/mo</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider block">Annual Cost Projection</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1 block">{formatCurrency(totalYearlyCost, currency)}/yr</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider block">Active Subscriptions</span>
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1 block">{activeSubs.length} Active Services</span>
          </div>
        </div>
      </div>

      {/* Subscriptions Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subscriptions.map((sub) => {
          const isActive = sub.status === 'active';

          return (
            <div
              key={sub.id}
              className={`bg-white dark:bg-slate-900/60 border rounded-2xl p-6 flex flex-col justify-between transition-all duration-300 relative group shadow-sm ${
                isActive
                  ? 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700/80'
                  : 'border-slate-200/60 dark:border-slate-800/40 opacity-50'
              }`}
            >
              <div>
                {/* Subscription Card Header (Title, Billing Cycle, Account & Pause/Delete icons) */}
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 border border-indigo-500/20">
                      <RefreshCw className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">
                        {sub.name}
                      </h3>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span className="capitalize">{sub.billingCycle}</span>
                        <span className="w-1 h-1 rounded-full bg-slate-400 dark:bg-slate-600"></span>
                        <span>{sub.account}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    {/* Toggle Active / Paused Status */}
                    <button
                      onClick={() => toggleSubscription(sub.id)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-lg transition-all cursor-pointer"
                      title={isActive ? 'Pause Subscription' : 'Activate Subscription'}
                    >
                      {isActive ? <PauseCircle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />}
                    </button>

                    {/* Delete Subscription */}
                    <button
                      onClick={() => deleteSubscription(sub.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Delete Subscription"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Amount & Next Billing Due Date */}
                <div className="my-4 space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black text-slate-900 dark:text-slate-50">
                      {formatCurrency(sub.amount, currency)}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">
                      /{sub.billingCycle === 'yearly' ? 'yr' : 'mo'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 bg-slate-100 dark:bg-slate-800/50 rounded-xl text-xs text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      Next Due:
                    </span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {sub.nextBillingDate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action: 1-Click Log Payment as Expense Button */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => handleLogExpense(sub)}
                  disabled={!isActive}
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 font-bold rounded-xl text-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  Log Payment as Expense
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* CREATE SUBSCRIPTION MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                Add Recurring Subscription
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubscription} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Service / Subscription Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Netflix, Spotify, ChatGPT Plus"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Amount ({CURRENCIES[currency]?.symbol || '$'})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="19.99"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Billing Cycle
                  </label>
                  <select
                    value={billingCycle}
                    onChange={(e) => setBillingCycle(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {EXPENSE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {PAYMENT_ACCOUNTS.map((acc) => (
                      <option key={acc} value={acc}>
                        {acc}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  Next Due Date
                </label>
                <input
                  type="date"
                  value={nextBillingDate}
                  onChange={(e) => setNextBillingDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-600/25 cursor-pointer"
              >
                Save Subscription
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
