import React, { useRef, useState } from 'react';
import { Download, Upload, RotateCcw, ShieldAlert, BarChart3, Database, FileText, CheckCircle2, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';

/**
 * Reports & System Settings Component
 * Displays system metrics, enables PDF and CSV exports/imports, and provides
 * data management controls (Wipe Data / Restore Sample Defaults).
 */
export default function Reports() {
  // Destructure central state & data management handlers
  const { transactions, exportToCSV, exportPDF, importFromCSV, resetAllData, clearAllData } = useFinance();
  const fileInputRef = useRef(null);
  
  // Status indicator state for CSV import feedback
  const [importStatus, setImportStatus] = useState(null); // 'success' | 'error' | null

  // File change handler for CSV imports
  const handleImportChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      const success = importFromCSV(text);
      if (success) {
        setImportStatus('success');
        setTimeout(() => setImportStatus(null), 4000);
      } else {
        setImportStatus('error');
        setTimeout(() => setImportStatus(null), 4000);
      }
    };
    reader.readAsText(file);
    e.target.value = null; // Clear file input
  };

  // Compute ledger metrics
  const txCount = transactions.length;
  const expenseCount = transactions.filter(t => t.type === 'expense').length;
  const incomeCount = transactions.filter(t => t.type === 'income').length;
  const sortedTransactions = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  const oldestDate = sortedTransactions.length > 0 ? sortedTransactions[0].date : 'N/A';
  const newestDate = sortedTransactions.length > 0 ? sortedTransactions[sortedTransactions.length - 1].date : 'N/A';

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">Reports & System Settings</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Export PDF financial statements, backup CSV ledgers, and inspect system metrics.</p>
      </div>

      {/* Grid of Panels */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Panel 1: Ledger Metrics & Quick Analytics */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
            <BarChart3 className="w-5 h-5" />
            <h3 className="font-bold text-lg text-slate-900 dark:text-slate-200">Ledger Metrics</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-500 font-semibold block">Total Transactions</span>
              <span className="text-2xl font-extrabold text-slate-900 dark:text-slate-200 mt-1 block">{txCount}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-500 font-semibold block">Inflows / Outflows</span>
              <span className="text-sm font-bold text-slate-900 dark:text-slate-200 mt-1 block">
                <span className="text-emerald-600 dark:text-emerald-400">{incomeCount}</span> / <span className="text-rose-600 dark:text-rose-400">{expenseCount}</span>
              </span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-500 font-semibold block">Ledger Age Start</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-350 mt-1 block">{oldestDate}</span>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5">
              <span className="text-xs text-slate-500 font-semibold block">Latest Ingress</span>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-350 mt-1 block">{newestDate}</span>
            </div>
          </div>
        </div>

        {/* Panel 2: Export & Backups */}
        <div className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-sm">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <Database className="w-5 h-5" />
              <h3 className="font-bold text-lg text-slate-900 dark:text-slate-200">Export & Backups</h3>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Export full financial statement PDFs, backup raw CSV ledgers, or import external CSV spreadsheets.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mt-4">
            {/* Export PDF Button */}
            <button
              onClick={exportPDF}
              className="flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-md shadow-indigo-600/20 transition-all cursor-pointer text-xs"
            >
              <FileText className="w-4 h-4" />
              <span>Export PDF</span>
            </button>

            {/* Export CSV Button */}
            <button
              onClick={exportToCSV}
              className="flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-slate-100 font-semibold transition-all cursor-pointer text-xs"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>

            {/* Import CSV Button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 px-3.5 py-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-500 text-slate-800 dark:text-slate-200 hover:text-slate-900 dark:hover:text-slate-100 font-semibold transition-all cursor-pointer text-xs"
            >
              <Upload className="w-4 h-4" />
              <span>Import CSV</span>
            </button>
            <input
              type="file"
              accept=".csv"
              ref={fileInputRef}
              onChange={handleImportChange}
              className="hidden"
            />
          </div>

          {/* Import Status Feedback Banners */}
          {importStatus === 'success' && (
            <div className="mt-3 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Transactions imported successfully!</span>
            </div>
          )}
          {importStatus === 'error' && (
            <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl text-xs flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Invalid CSV format. Please ensure correct headers exist.</span>
            </div>
          )}
        </div>

        {/* Panel 3: Workspace Data Control (Wipe vs Restore Defaults) */}
        <div className="md:col-span-2 bg-rose-500/5 border border-rose-500/20 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              Workspace Data Control
            </span>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xl">
              Start fresh by clearing all data to add your own new records, or restore default sample data anytime.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-3">
            {/* Clear All Data Button */}
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to clear ALL data and start with a completely empty workspace?')) {
                  clearAllData();
                }
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold shadow-md shadow-rose-600/20 transition-all cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All Data (Start Fresh)</span>
            </button>

            {/* Restore Sample Defaults Button */}
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to restore all default sample data?')) {
                  resetAllData();
                }
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-semibold transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Sample Data</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
