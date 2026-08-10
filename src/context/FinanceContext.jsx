import React, { createContext, useContext, useState, useEffect } from 'react';
import { exportToPDF } from '../utils/pdfExport';
import { convertCurrency } from '../utils/currency';

// Create React Context for central application state management
const FinanceContext = createContext();


// Pre-populated default budgets per category for initial app load
const INITIAL_BUDGETS = {
  'Food & Dining': 500,
  'Rent & Housing': 1500,
  'Utilities': 300,
  'Entertainment': 200,
  'Transportation': 150,
  'Shopping': 250,
  'Health': 100,
  'Travel': 400,
  'Others': 100,
};

// Pre-populated default savings goals
const INITIAL_GOALS = [
  {
    id: 'g-1',
    title: 'Emergency Fund',
    targetAmount: 5000,
    currentAmount: 3200,
    category: 'Health',
    targetDate: '2026-12-31',
    color: '#10b981', // emerald
  },
  {
    id: 'g-2',
    title: 'New Laptop Upgrade',
    targetAmount: 2000,
    currentAmount: 1400,
    category: 'Shopping',
    targetDate: '2026-10-15',
    color: '#8b5cf6', // purple
  },
  {
    id: 'g-3',
    title: 'Summer Vacation Trip',
    targetAmount: 1500,
    currentAmount: 450,
    category: 'Travel',
    targetDate: '2027-06-01',
    color: '#06b6d4', // cyan
  },
];

// Pre-populated default recurring subscriptions
const INITIAL_SUBSCRIPTIONS = [
  {
    id: 's-1',
    name: 'Netflix Premium 4K',
    amount: 19.99,
    billingCycle: 'monthly',
    category: 'Entertainment',
    nextBillingDate: '2026-08-15',
    account: 'Credit Card',
    status: 'active',
  },
  {
    id: 's-2',
    name: 'Spotify Family Plan',
    amount: 14.99,
    billingCycle: 'monthly',
    category: 'Entertainment',
    nextBillingDate: '2026-08-20',
    account: 'Debit Card',
    status: 'active',
  },
  {
    id: 's-3',
    name: 'Gym Membership',
    amount: 50.00,
    billingCycle: 'monthly',
    category: 'Health',
    nextBillingDate: '2026-09-01',
    account: 'Checking',
    status: 'active',
  },
  {
    id: 's-4',
    name: 'ChatGPT Plus Subscription',
    amount: 20.00,
    billingCycle: 'monthly',
    category: 'Utilities',
    nextBillingDate: '2026-08-28',
    account: 'Credit Card',
    status: 'active',
  },
];

// Function to generate sample transactions for demo visualization
const getSampleTransactions = () => {
  const txs = [];
  const now = new Date();
  
  // Helper to generate ISO date string relative to current date
  const getDateAgo = (days) => {
    const d = new Date();
    d.setDate(now.getDate() - days);
    return d.toISOString().split('T')[0];
  };

  // Pre-populate Income transactions
  txs.push({ id: 'in-1', type: 'income', amount: 5000, category: 'Salary', description: 'Monthly Salary', date: getDateAgo(25) });
  txs.push({ id: 'in-2', type: 'income', amount: 850, category: 'Freelance', description: 'UI Design Contract', date: getDateAgo(12) });
  txs.push({ id: 'in-3', type: 'income', amount: 150, category: 'Investments', description: 'Stock Dividend', date: getDateAgo(5) });
  txs.push({ id: 'in-4', type: 'income', amount: 5000, category: 'Salary', description: 'Monthly Salary', date: getDateAgo(0) });

  // Pre-populate Expense transactions
  txs.push({ id: 'ex-1', type: 'expense', amount: 1200, category: 'Rent & Housing', description: 'Apartment Rent', date: getDateAgo(24) });
  txs.push({ id: 'ex-2', type: 'expense', amount: 145.80, category: 'Food & Dining', description: 'Weekly Groceries', date: getDateAgo(22) });
  txs.push({ id: 'ex-3', type: 'expense', amount: 84.50, category: 'Utilities', description: 'Electric Bill', date: getDateAgo(20) });
  txs.push({ id: 'ex-4', type: 'expense', amount: 14.99, category: 'Entertainment', description: 'Netflix Subscription', date: getDateAgo(18) });
  txs.push({ id: 'ex-5', type: 'expense', amount: 45.00, category: 'Transportation', description: 'Gas refill', date: getDateAgo(15) });
  txs.push({ id: 'ex-6', type: 'expense', amount: 120.00, category: 'Shopping', description: 'Winter Jacket', date: getDateAgo(14) });
  txs.push({ id: 'ex-7', type: 'expense', amount: 65.50, category: 'Food & Dining', description: 'Sushi dinner with friends', date: getDateAgo(10) });
  txs.push({ id: 'ex-8', type: 'expense', amount: 50.00, category: 'Health', description: 'Gym Membership', date: getDateAgo(8) });
  txs.push({ id: 'ex-9', type: 'expense', amount: 350.00, category: 'Travel', description: 'Weekend Flight Ticket', date: getDateAgo(4) });
  txs.push({ id: 'ex-10', type: 'expense', amount: 85.00, category: 'Utilities', description: 'Water & Internet Bill', date: getDateAgo(3) });
  txs.push({ id: 'ex-11', type: 'expense', amount: 32.40, category: 'Food & Dining', description: 'Uber Eats delivery', date: getDateAgo(2) });
  txs.push({ id: 'ex-12', type: 'expense', amount: 55.00, category: 'Entertainment', description: 'Concert Tickets', date: getDateAgo(1) });

  return txs;
};

/**
 * Primary State Provider Component
 * Holds transactions, budgets, goals, subscriptions, currency preference, and theme mode.
 * Persists all changes to localStorage automatically.
 */
export const FinanceProvider = ({ children }) => {
  // Transactions state with localStorage hydration
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('et_transactions');
    return saved ? JSON.parse(saved) : getSampleTransactions();
  });

  // Category budgets state with localStorage hydration
  const [budgets, setBudgets] = useState(() => {
    const saved = localStorage.getItem('et_budgets');
    return saved ? JSON.parse(saved) : INITIAL_BUDGETS;
  });

  // Savings goals state with localStorage hydration
  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('et_goals');
    return saved ? JSON.parse(saved) : INITIAL_GOALS;
  });

  // Subscriptions state with localStorage hydration
  const [subscriptions, setSubscriptions] = useState(() => {
    const saved = localStorage.getItem('et_subscriptions');
    return saved ? JSON.parse(saved) : INITIAL_SUBSCRIPTIONS;
  });

  // Currency preference state ('USD', 'EUR', 'INR', etc.)
  const [currency, setCurrencyState] = useState(() => {
    return localStorage.getItem('et_currency') || 'USD';
  });

  // Handler to change currency while dynamically converting all numerical amounts in state
  const setCurrency = (newCurrency) => {
    if (!newCurrency || newCurrency === currency) return;
    const oldCurrency = currency;

    setTransactions((prev) =>
      prev.map((t) => ({
        ...t,
        amount: Math.round(convertCurrency(t.amount, oldCurrency, newCurrency) * 100) / 100,
      }))
    );

    setBudgets((prev) => {
      const updated = {};
      Object.keys(prev).forEach((cat) => {
        updated[cat] = Math.round(convertCurrency(prev[cat], oldCurrency, newCurrency) * 100) / 100;
      });
      return updated;
    });

    setGoals((prev) =>
      prev.map((g) => ({
        ...g,
        targetAmount: Math.round(convertCurrency(g.targetAmount, oldCurrency, newCurrency) * 100) / 100,
        currentAmount: Math.round(convertCurrency(g.currentAmount, oldCurrency, newCurrency) * 100) / 100,
      }))
    );

    setSubscriptions((prev) =>
      prev.map((s) => ({
        ...s,
        amount: Math.round(convertCurrency(s.amount, oldCurrency, newCurrency) * 100) / 100,
      }))
    );

    setCurrencyState(newCurrency);
  };

  // Dark/Light mode theme state
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('et_dark_mode');
    return saved ? JSON.parse(saved) : true;
  });

  // Synchronize state changes to localStorage
  useEffect(() => {
    localStorage.setItem('et_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('et_budgets', JSON.stringify(budgets));
  }, [budgets]);

  useEffect(() => {
    localStorage.setItem('et_goals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('et_subscriptions', JSON.stringify(subscriptions));
  }, [subscriptions]);

  useEffect(() => {
    localStorage.setItem('et_currency', currency);
  }, [currency]);

  // Synchronize dark mode class to html element
  useEffect(() => {
    localStorage.setItem('et_dark_mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // CRUD Handlers for Transactions
  const addTransaction = (tx) => {
    setTransactions((prev) => [
      { id: Date.now().toString(), ...tx },
      ...prev,
    ]);
  };

  const editTransaction = (id, updatedTx) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...updatedTx } : tx))
    );
  };

  const deleteTransaction = (id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  };

  // CRUD Handlers for Category Budgets
  const updateBudget = (category, amount) => {
    setBudgets((prev) => ({
      ...prev,
      [category]: Number(amount),
    }));
  };

  // CRUD Handlers for Savings Goals
  const addGoal = (newGoal) => {
    setGoals((prev) => [
      { id: `g-${Date.now()}`, ...newGoal },
      ...prev,
    ]);
  };

  const deleteGoal = (id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  const updateGoal = (id, updatedGoal) => {
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, ...updatedGoal } : g)));
  };

  // CRUD Handlers for Subscriptions
  const addSubscription = (newSub) => {
    setSubscriptions((prev) => [
      { id: `s-${Date.now()}`, status: 'active', ...newSub },
      ...prev,
    ]);
  };

  const deleteSubscription = (id) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
  };

  const toggleSubscription = (id) => {
    setSubscriptions((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s
      )
    );
  };

  // Quick action: Log subscription fee directly as an expense transaction
  const logSubscriptionAsExpense = (sub) => {
    addTransaction({
      description: `${sub.name} Payment`,
      amount: sub.amount,
      type: 'expense',
      category: sub.category,
      date: new Date().toISOString().split('T')[0],
    });
  };

  // Reset workspace to pre-populated sample dummy data, formatted into current active currency
  const resetAllData = () => {
    const rawTxs = getSampleTransactions();
    const rawBudgets = INITIAL_BUDGETS;
    const rawGoals = INITIAL_GOALS;
    const rawSubs = INITIAL_SUBSCRIPTIONS;

    if (currency !== 'USD') {
      setTransactions(
        rawTxs.map((t) => ({
          ...t,
          amount: Math.round(convertCurrency(t.amount, 'USD', currency) * 100) / 100,
        }))
      );
      const convertedBudgets = {};
      Object.keys(rawBudgets).forEach((cat) => {
        convertedBudgets[cat] = Math.round(convertCurrency(rawBudgets[cat], 'USD', currency) * 100) / 100;
      });
      setBudgets(convertedBudgets);
      setGoals(
        rawGoals.map((g) => ({
          ...g,
          targetAmount: Math.round(convertCurrency(g.targetAmount, 'USD', currency) * 100) / 100,
          currentAmount: Math.round(convertCurrency(g.currentAmount, 'USD', currency) * 100) / 100,
        }))
      );
      setSubscriptions(
        rawSubs.map((s) => ({
          ...s,
          amount: Math.round(convertCurrency(s.amount, 'USD', currency) * 100) / 100,
        }))
      );
    } else {
      setTransactions(rawTxs);
      setBudgets(rawBudgets);
      setGoals(rawGoals);
      setSubscriptions(rawSubs);
    }
  };

  // Clear all workspace data to start completely fresh
  const clearAllData = () => {
    setTransactions([]);
    setBudgets({});
    setGoals([]);
    setSubscriptions([]);
  };

  // Export transactions table as a downloadable CSV file
  const exportToCSV = () => {
    const headers = ['Date', 'Type', 'Category', 'Description', 'Amount'];
    const rows = transactions.map((t) => [
      t.date,
      t.type,
      t.category,
      t.description.replace(/"/g, '""'),
      t.amount,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'expense_tracker_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Helper calculation for total active monthly subscriptions overhead
  const totalMonthlySubscriptionCost = subscriptions
    .filter((s) => s.status === 'active')
    .reduce((sum, s) => {
      const amt = parseFloat(s.amount) || 0;
      return sum + (s.billingCycle === 'yearly' ? amt / 12 : amt);
    }, 0);

  // Trigger PDF Statement generation
  const exportPDF = () => {
    exportToPDF({ transactions, budgets, goals, subscriptions, currency });
  };

  // Import transactions from an uploaded CSV file
  const importFromCSV = (fileText) => {
    try {
      const lines = fileText.split('\n');
      if (lines.length < 2) return false;

      const newTransactions = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;

        const matches = line.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || line.split(',');
        if (matches.length >= 5) {
          const date = matches[0].replace(/"/g, '').trim();
          const type = matches[1].replace(/"/g, '').trim().toLowerCase();
          const category = matches[2].replace(/"/g, '').trim();
          const description = matches[3].replace(/"/g, '').trim();
          const amount = parseFloat(matches[4].replace(/"/g, '').trim());

          if (date && (type === 'income' || type === 'expense') && category && !isNaN(amount)) {
            newTransactions.push({
              id: `imported-${Date.now()}-${i}`,
              date,
              type,
              category,
              description: description || 'Imported Transaction',
              amount,
            });
          }
        }
      }

      if (newTransactions.length > 0) {
        setTransactions((prev) => [...newTransactions, ...prev]);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to import CSV:', err);
      return false;
    }
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        budgets,
        goals,
        subscriptions,
        totalMonthlySubscriptionCost,
        currency,
        setCurrency,
        darkMode,
        setDarkMode,
        addTransaction,
        editTransaction,
        deleteTransaction,
        updateBudget,
        addGoal,
        deleteGoal,
        updateGoal,
        addSubscription,
        deleteSubscription,
        toggleSubscription,
        logSubscriptionAsExpense,
        resetAllData,
        clearAllData,
        exportToCSV,
        exportPDF,
        importFromCSV,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

// Custom Hook to easily consume FinanceContext
export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
