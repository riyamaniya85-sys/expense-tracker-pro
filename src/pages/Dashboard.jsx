import React from 'react';
import { 
  TrendingUp, TrendingDown, Wallet, Percent, 
  ArrowUpRight, ArrowDownRight, AlertTriangle, RefreshCw, FileText,
  Plus, Target, ShieldCheck, Sparkles, Activity
} from 'lucide-react';
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, 
  CartesianGrid, Tooltip, PieChart, Pie, Cell 
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';

// Vibrant HSL color palette for Category Pie Chart visualization
const CATEGORY_COLORS = {
  'Food & Dining': '#f59e0b',  // Amber
  'Rent & Housing': '#3b82f6', // Blue
  'Utilities': '#14b8a6',      // Teal
  'Entertainment': '#ec4899',  // Pink
  'Transportation': '#8b5cf6', // Purple
  'Shopping': '#e11d48',      // Rose
  'Health': '#10b981',         // Emerald
  'Travel': '#06b6d4',         // Cyan
  'Others': '#64748b',         // Slate
};

/**
 * Ultra-Stylish Overview Dashboard Component
 * Features glassmorphic hero banners, metallic KPI cards with glowing gradient overlays,
 * real-time Financial Health Score meter, interactive area/pie charts, and quick shortcut actions.
 */
export default function Dashboard({ setActiveTab }) {
  // Destructure central state & action handlers from FinanceContext
  const { transactions, budgets, subscriptions, totalMonthlySubscriptionCost, currency, darkMode, exportPDF } = useFinance();

  // Helper calculations for summary metrics
  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  const activeSubsCount = subscriptions ? subscriptions.filter(s => s.status === 'active').length : 0;

  // Retrieve 5 most recent transactions
  const recentTransactions = transactions.slice(0, 5);

  // Group daily transactions for the 7-day Cash Flow Trend Area Chart
  const getChartData = () => {
    const dataMap = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dataMap[dateStr] = { date: label, Income: 0, Expenses: 0 };
    }

    transactions.forEach(t => {
      if (dataMap[t.date]) {
        if (t.type === 'income') {
          dataMap[t.date].Income += t.amount;
        } else {
          dataMap[t.date].Expenses += t.amount;
        }
      }
    });

    return Object.values(dataMap);
  };

  // Group total expense amounts by category for Pie Chart visualization
  const getCategoryData = () => {
    const categoryTotals = {};
    transactions
      .filter(t => t.type === 'expense')
      .forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      });

    return Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: Math.round(value),
    }));
  };

  const chartData = getChartData();
  const categoryData = getCategoryData();

  // Identify categories approaching or exceeding 85% budget consumption
  const budgetAlerts = Object.keys(budgets).map(cat => {
    const spent = transactions
      .filter(t => t.type === 'expense' && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0);
    const limit = budgets[cat];
    const pct = limit > 0 ? (spent / limit) * 100 : 0;
    return { category: cat, spent, limit, pct };
  }).filter(b => b.pct >= 85);

  // Compute a dynamic Financial Health Score (0 - 100)
  const computeHealthScore = () => {
    let score = 50;
    if (savingsRate >= 30) score += 30;
    else if (savingsRate >= 15) score += 20;
    else if (savingsRate > 0) score += 10;

    if (budgetAlerts.length === 0) score += 20;
    else if (budgetAlerts.length <= 2) score += 10;
    else score -= 10;

    return Math.max(10, Math.min(100, score));
  };

  const healthScore = computeHealthScore();

  return (
    <div className="space-y-6">
      
      {/* 🚀 Glassmorphic Hero Banner & Quick Actions */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-900/90 via-indigo-800/80 to-purple-900/90 border border-indigo-500/20 p-6 md:p-8 text-white shadow-xl shadow-indigo-950/20 backdrop-blur-md">
        {/* Glow backdrop blur circles */}
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-1/3 -bottom-10 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-indigo-200 text-xs font-semibold backdrop-blur-sm border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Real-time Financial Intelligence</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">
              Welcome back, <span className="bg-gradient-to-r from-white via-indigo-100 to-amber-200 bg-clip-text text-transparent">John Doe</span> 👋
            </h1>
            <p className="text-indigo-200/90 text-sm max-w-xl">
              Your overall net surplus is <strong className="text-white font-bold">{formatCurrency(netBalance, currency)}</strong>. You're maintaining a <strong className="text-emerald-300 font-bold">{savingsRate.toFixed(1)}% savings rate</strong>.
            </p>
          </div>

          {/* Quick Action Shortcuts */}
          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            <button
              onClick={() => setActiveTab('transactions')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 font-bold text-xs shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 text-indigo-600" />
              <span>Transactions</span>
            </button>

            <button
              onClick={() => setActiveTab('goals')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600/80 hover:bg-indigo-600 text-white font-semibold text-xs border border-indigo-400/30 backdrop-blur-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <Target className="w-4 h-4 text-indigo-200" />
              <span>Savings Goals</span>
            </button>

            <button
              onClick={exportPDF}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/80 hover:bg-purple-600 text-white font-semibold text-xs border border-purple-400/30 backdrop-blur-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-purple-200" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* 💎 5 Metallic Glassmorphic KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* Card 1: Net Wallet Balance */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-indigo-500/50 hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300 relative overflow-hidden group shadow-sm">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-indigo-500/10 rounded-full blur-xl group-hover:bg-indigo-500/20 transition-colors"></div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Net Balance</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(netBalance, currency)}</h3>
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-md mt-2">
              <ShieldCheck className="w-3 h-3" /> Surplus Lifetime
            </span>
          </div>
        </div>

        {/* Card 2: Total Income */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 relative overflow-hidden group shadow-sm">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-colors"></div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Inflow</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(totalIncome, currency)}</h3>
            <div className="flex items-center gap-1 mt-2 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Active Revenue</span>
            </div>
          </div>
        </div>

        {/* Card 3: Total Outflow */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-rose-500/50 hover:shadow-xl hover:shadow-rose-500/10 transition-all duration-300 relative overflow-hidden group shadow-sm">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-rose-500/10 rounded-full blur-xl group-hover:bg-rose-500/20 transition-colors"></div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Outflow</span>
            <div className="p-2.5 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
              <TrendingDown className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">{formatCurrency(totalExpense, currency)}</h3>
            <div className="flex items-center gap-1 mt-2 text-rose-600 dark:text-rose-400 text-xs font-bold">
              <ArrowDownRight className="w-3.5 h-3.5" />
              <span>Active Expenses</span>
            </div>
          </div>
        </div>

        {/* Card 4: Monthly Subscriptions Cost */}
        <div 
          onClick={() => setActiveTab && setActiveTab('subscriptions')}
          className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-purple-500/50 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 relative overflow-hidden group shadow-sm cursor-pointer"
        >
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-colors"></div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Monthly Bills</span>
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
              <RefreshCw className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
              {formatCurrency(totalMonthlySubscriptionCost || 0, currency)}
              <span className="text-xs text-slate-400 font-semibold">/mo</span>
            </h3>
            <span className="text-xs text-purple-600 dark:text-purple-400 font-bold mt-2 inline-flex items-center gap-1">
              {activeSubsCount} Active Services &rarr;
            </span>
          </div>
        </div>

        {/* Card 5: Savings Rate */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-cyan-500/10 transition-all duration-300 relative overflow-hidden group shadow-sm">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-cyan-500/10 rounded-full blur-xl group-hover:bg-cyan-500/20 transition-colors"></div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Savings Rate</span>
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">{savingsRate.toFixed(1)}%</h3>
            <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full mt-2 overflow-hidden border border-slate-200 dark:border-slate-700">
              <div 
                className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full rounded-full transition-all duration-500" 
                style={{ width: `${Math.max(0, Math.min(100, savingsRate))}%` }}
              ></div>
            </div>
          </div>
        </div>

      </div>

      {/* 📊 Health Score & Dynamic Metrics Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-5 text-white flex flex-col md:flex-row items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
            <Activity className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-100">Financial Health Index Score</h4>
            <p className="text-xs text-slate-400">Automated audit based on savings retention, budget limits & recurring overheads.</p>
          </div>
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
          <div className="flex items-center gap-3">
            <span className="text-3xl font-black bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              {healthScore}/100
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-bold ${
              healthScore >= 80 ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              {healthScore >= 80 ? 'Excellent Health' : 'Fair Standing'}
            </span>
          </div>
        </div>
      </div>

      {/* 📈 Interactive Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend Area Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Cash Flow Trend</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Comparing Inflows vs Outflows over the last 7 days</p>
            </div>
            <div className="flex items-center gap-3 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Income
              </span>
              <span className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Expenses
              </span>
            </div>
          </div>

          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#334155" : "#e2e8f0"} opacity={0.4} />
                <XAxis dataKey="date" stroke={darkMode ? "#94a3b8" : "#64748b"} fontSize={12} tickLine={false} />
                <YAxis stroke={darkMode ? "#94a3b8" : "#64748b"} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: darkMode ? '#0f172a' : '#ffffff', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', borderRadius: '14px', color: darkMode ? '#f8fafc' : '#0f172a', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)' }}
                  labelStyle={{ color: darkMode ? '#f8fafc' : '#0f172a', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="Income" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="Expenses" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorExpenses)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses Allocation Pie Chart */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">Expenses Breakdown</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Proportional category distribution</p>
          
          <div className="h-60 w-full flex-grow flex items-center justify-center relative">
            {categoryData.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={85}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#64748b'} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: darkMode ? '#0f172a' : '#ffffff', border: darkMode ? '1px solid #334155' : '1px solid #e2e8f0', borderRadius: '12px' }}
                      itemStyle={{ color: darkMode ? '#f8fafc' : '#0f172a' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                
                {/* Donut Center Overlay Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[11px] text-slate-400 uppercase font-semibold">Total Spent</span>
                  <span className="text-lg font-extrabold text-slate-900 dark:text-slate-100">{formatCurrency(totalExpense, currency)}</span>
                </div>
              </>
            ) : (
              <div className="text-slate-500 text-sm text-center">No expense transactions recorded yet.</div>
            )}
          </div>

          {/* Custom Legends list */}
          <div className="grid grid-cols-2 gap-2 mt-4 text-xs max-h-24 overflow-y-auto pr-1">
            {categoryData.map((entry) => (
              <div key={entry.name} className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[entry.name] || '#64748b' }}></span>
                <span className="truncate">{entry.name}</span>
                <span className="text-slate-500 font-medium ml-auto">{formatCurrency(entry.value, currency)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 🧾 Two Columns: Recent Activity Feed & Budget Warnings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Transactions Feed */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Recent Transactions</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">Latest entry activity feed</p>
            </div>
            <button 
              onClick={() => setActiveTab('transactions')}
              className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-500 font-bold cursor-pointer"
            >
              View Full Ledger &rarr;
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 hover:bg-slate-50 dark:hover:bg-slate-800/30 px-2 rounded-xl transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-xl text-xs font-extrabold ${
                    tx.type === 'income' 
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                  }`}>
                    {tx.type === 'income' ? 'IN' : 'OUT'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800 dark:text-slate-200">{tx.description}</h4>
                    <span className="text-xs text-slate-500 font-medium">{tx.category} • {new Date(tx.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className={`font-black text-sm ${tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-900 dark:text-slate-100'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Budget Overruns / Alerts Panel */}
        <div className="bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-1">Budget Warnings</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Categories near threshold</p>

          {budgetAlerts.length > 0 ? (
            <div className="space-y-3.5">
              {budgetAlerts.map((alert) => (
                <div 
                  key={alert.category}
                  className={`p-3.5 rounded-xl border flex flex-col gap-2 ${
                    alert.pct >= 100 
                      ? 'bg-rose-500/5 border-rose-500/20 text-rose-700 dark:text-rose-300' 
                      : 'bg-amber-500/5 border-amber-500/20 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      {alert.category}
                    </span>
                    <span>{alert.pct.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-750 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${alert.pct >= 100 ? 'bg-rose-500' : 'bg-amber-500'}`}
                      style={{ width: `${Math.min(100, alert.pct)}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>Spent: {formatCurrency(alert.spent, currency)}</span>
                    <span>Budget: {formatCurrency(alert.limit, currency)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500 text-sm">
              All categories are safely within budget limits. Good job!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
