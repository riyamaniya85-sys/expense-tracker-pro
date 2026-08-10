import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatCurrency } from './currency';

/**
 * Client-side PDF Statement Exporter for ExpensePro.
 * Builds a multi-section PDF containing Executive Summary, Transactions,
 * Category Budgets, Savings Goals, and Subscriptions.
 * 
 * @param {Object} params - Financial state containing transactions, budgets, goals, subscriptions, currency.
 */
export const exportToPDF = ({ transactions = [], budgets = {}, goals = [], subscriptions = [], currency = 'USD' }) => {
  // Initialize jsPDF document instance in Portrait mode
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();

  // Define brand palette (RGB tuples)
  const primaryColor = [79, 70, 229]; // Indigo-600
  const darkTextColor = [30, 41, 59];  // Slate-800
  const lightBgColor = [248, 250, 252]; // Slate-50

  // ----------------------------------------------------
  // 1. TOP HEADER BANNER
  // ----------------------------------------------------
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 28, 'F');

  // App Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('ExpensePro - Financial Statement Report', 14, 18);

  // Generation Timestamp
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { dateStyle: 'full' })}`, pageWidth - 14, 18, { align: 'right' });

  // ----------------------------------------------------
  // 2. EXECUTIVE FINANCIAL SUMMARY METRICS BOX
  // ----------------------------------------------------
  // Calculate summary totals
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const netBalance = totalIncome - totalExpense;
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;
  const activeSubs = subscriptions.filter(s => s.status === 'active');
  const monthlySubOverhead = activeSubs.reduce((sum, s) => {
    const cost = parseFloat(s.amount) || 0;
    return sum + (s.billingCycle === 'yearly' ? cost / 12 : cost);
  }, 0);

  let currentY = 36;

  // Background card for summary metrics
  doc.setFillColor(...lightBgColor);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(14, currentY, pageWidth - 28, 28, 3, 3, 'FD');

  doc.setTextColor(...darkTextColor);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('EXECUTIVE FINANCIAL SUMMARY', 18, currentY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  const colWidth = (pageWidth - 36) / 5;

  // Metric 1: Net Balance
  doc.text(`Net Balance:`, 18, currentY + 16);
  doc.setFont('helvetica', 'bold');
  doc.text(formatCurrency(netBalance, currency), 18, currentY + 22);

  // Metric 2: Total Income
  doc.setFont('helvetica', 'normal');
  doc.text(`Total Income:`, 18 + colWidth, currentY + 16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(16, 185, 129); // Emerald
  doc.text(formatCurrency(totalIncome, currency), 18 + colWidth, currentY + 22);

  // Metric 3: Total Outflow
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...darkTextColor);
  doc.text(`Total Outflow:`, 18 + colWidth * 2, currentY + 16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(225, 29, 72); // Rose
  doc.text(formatCurrency(totalExpense, currency), 18 + colWidth * 2, currentY + 22);

  // Metric 4: Monthly Subscriptions Overhead
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...darkTextColor);
  doc.text(`Monthly Subs:`, 18 + colWidth * 3, currentY + 16);
  doc.setFont('helvetica', 'bold');
  doc.text(`${formatCurrency(monthlySubOverhead, currency)}/mo`, 18 + colWidth * 3, currentY + 22);

  // Metric 5: Savings Rate Percentage
  doc.setFont('helvetica', 'normal');
  doc.text(`Savings Rate:`, 18 + colWidth * 4, currentY + 16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(14, 165, 233); // Sky/Cyan
  doc.text(`${savingsRate.toFixed(1)}%`, 18 + colWidth * 4, currentY + 22);

  currentY += 36;

  // Helper to render section title headings
  const addSectionHeader = (title) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...primaryColor);
    doc.text(title, 14, currentY);
    currentY += 4;
  };

  // ----------------------------------------------------
  // 3. TRANSACTIONS LEDGER TABLE
  // ----------------------------------------------------
  addSectionHeader('1. Recent Transactions Ledger');

  const transactionRows = transactions.map(t => [
    t.date,
    t.description,
    t.category,
    t.type.toUpperCase(),
    `${t.type === 'income' ? '+' : '-'}${formatCurrency(t.amount, currency)}`
  ]);

  autoTable(doc, {
    startY: currentY,
    head: [['Date', 'Description', 'Category', 'Type', 'Amount']],
    body: transactionRows,
    theme: 'grid',
    headStyles: { fillColor: primaryColor, textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    columnStyles: {
      0: { cellWidth: 26 },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 35 },
      3: { cellWidth: 22, fontStyle: 'bold' },
      4: { cellWidth: 32, halign: 'right', fontStyle: 'bold' }
    },
    didParseCell: (data) => {
      // Highlight Income vs Expense in green/red
      if (data.section === 'body' && data.column.index === 3) {
        if (data.cell.raw === 'INCOME') data.cell.styles.textColor = [16, 185, 129];
        if (data.cell.raw === 'EXPENSE') data.cell.styles.textColor = [225, 29, 72];
      }
    }
  });

  currentY = doc.lastAutoTable.finalY + 10;

  // ----------------------------------------------------
  // 4. CATEGORY BUDGETS TABLE
  // ----------------------------------------------------
  if (currentY > doc.internal.pageSize.getHeight() - 60) {
    doc.addPage();
    currentY = 20;
  }

  addSectionHeader('2. Category Budgets Overview');

  const budgetRows = Object.keys(budgets).map(cat => {
    const limit = budgets[cat] || 0;
    const spent = transactions
      .filter(t => t.type === 'expense' && t.category === cat)
      .reduce((sum, t) => sum + t.amount, 0);
    const pct = limit > 0 ? (spent / limit) * 100 : 0;
    const remaining = limit - spent;
    return [
      cat,
      formatCurrency(limit, currency),
      formatCurrency(spent, currency),
      `${remaining < 0 ? '-' : ''}${formatCurrency(Math.abs(remaining), currency)}`,
      `${pct.toFixed(0)}%`
    ];
  });

  autoTable(doc, {
    startY: currentY,
    head: [['Category', 'Monthly Limit', 'Spent', 'Remaining', 'Usage %']],
    body: budgetRows,
    theme: 'grid',
    headStyles: { fillColor: [71, 85, 105], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 8.5, cellPadding: 2.5 },
    columnStyles: {
      1: { halign: 'right' },
      2: { halign: 'right' },
      3: { halign: 'right' },
      4: { halign: 'center', fontStyle: 'bold' }
    }
  });

  currentY = doc.lastAutoTable.finalY + 10;

  // ----------------------------------------------------
  // 5. SAVINGS GOALS TABLE
  // ----------------------------------------------------
  if (goals.length > 0) {
    if (currentY > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      currentY = 20;
    }

    addSectionHeader('3. Savings Goals Progress');

    const goalRows = goals.map(g => {
      const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
      return [
        g.title,
        g.targetDate || 'N/A',
        formatCurrency(g.currentAmount, currency),
        formatCurrency(g.targetAmount, currency),
        `${pct.toFixed(0)}%`
      ];
    });

    autoTable(doc, {
      startY: currentY,
      head: [['Goal Name', 'Deadline', 'Saved', 'Target', 'Progress %']],
      body: goalRows,
      theme: 'grid',
      headStyles: { fillColor: [16, 185, 129], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      columnStyles: {
        2: { halign: 'right' },
        3: { halign: 'right' },
        4: { halign: 'center', fontStyle: 'bold' }
      }
    });

    currentY = doc.lastAutoTable.finalY + 10;
  }

  // ----------------------------------------------------
  // 6. RECURRING SUBSCRIPTIONS TABLE
  // ----------------------------------------------------
  if (subscriptions.length > 0) {
    if (currentY > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      currentY = 20;
    }

    addSectionHeader('4. Recurring Subscriptions');

    const subRows = subscriptions.map(s => [
      s.name,
      s.category,
      formatCurrency(s.amount, currency),
      s.billingCycle,
      s.account,
      s.status.toUpperCase()
    ]);

    autoTable(doc, {
      startY: currentY,
      head: [['Service Name', 'Category', 'Amount', 'Cycle', 'Account', 'Status']],
      body: subRows,
      theme: 'grid',
      headStyles: { fillColor: [139, 92, 246], textColor: 255, fontStyle: 'bold' },
      styles: { fontSize: 8.5, cellPadding: 2.5 },
      columnStyles: {
        2: { halign: 'right', fontStyle: 'bold' },
        5: { halign: 'center', fontStyle: 'bold' }
      }
    });
  }

  // ----------------------------------------------------
  // 7. PAGE NUMBERS AND CONFIDENTIALITY FOOTER
  // ----------------------------------------------------
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184); // Slate-400
    doc.text(
      `ExpensePro Statement • Page ${i} of ${totalPages} • Confidential & Personal Record`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: 'center' }
    );
  }

  // Trigger PDF file download in browser
  doc.save(`ExpensePro_Financial_Report_${new Date().toISOString().split('T')[0]}.pdf`);
};
