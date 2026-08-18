'use client';

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  Sun,
  Moon,
  Plus,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Sliders,
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  Heart,
  GraduationCap,
  MoreHorizontal,
  Search,
  Check,
  Calendar as CalendarIcon,
  Flame,
  ShieldCheck,
  Sparkles,
  Edit2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBudget } from '@/hooks/use-budget';
import { useTheme } from '@/components/theme-provider';
import { useToast } from '@/components/toast';
import Navigation from '@/components/navigation';
import { Dashboard } from '@/components/views/dashboard';
import { Calendar } from '@/components/views/calendar';
import { Analytics } from '@/components/views/analytics';
import { Settings } from '@/components/views/settings';
import { CATEGORIES, CURRENCIES, MONTHS, MONTHS_SHORT, CategoryKey } from '@/lib/constants';
import type { ViewType, Expense } from '@/lib/types';
import NumberTicker from '@/components/magicui/number-ticker';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog } from '@/components/ui/alert-dialog';

const CATEGORY_ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string }>> = {
  food: Utensils,
  transport: Car,
  shopping: ShoppingBag,
  bills: Receipt,
  entertainment: Film,
  health: Heart,
  education: GraduationCap,
  other: MoreHorizontal,
};

export default function BudgetApp() {
  const {
    state,
    isLoaded,
    currentMonth,
    currentYear,
    monthlyExpenses,
    totalSpent,
    balance,
    spentPercentage,
    passedDays,
    remainingDays,
    dailyAverageSpent,
    projectedMonthlySpent,
    dailyRemainingAllowance,
    categoryTotals,
    dailySpending,
    setBudget,
    addExpense,
    updateExpense,
    deleteExpense,
    setCurrency,
    resetData,
    changeMonth,
    jumpToCurrentMonth,
    formatCurrency,
    exportDataJSON,
    exportDataCSV,
    importDataJSON,
  } = useBudget();

  const { theme, toggleTheme } = useTheme();
  const { showToast } = useToast();

  const [activeView, setActiveView] = useState<ViewType>('dashboard');

  // Sticky Scroll State for Persistent Balance
  const [showStickyBalance, setShowStickyBalance] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 180) {
        setShowStickyBalance(true);
      } else {
        setShowStickyBalance(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Modal states
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [currencyModalOpen, setCurrencyModalOpen] = useState(false);
  const [alertDialogOpen, setAlertDialogOpen] = useState(false);

  // Edit Expense State (null if adding new)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Form states
  const [budgetAmount, setBudgetAmount] = useState('');
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseCategory, setExpenseCategory] = useState<string>('food');
  const [expenseDate, setExpenseDate] = useState(() => new Date().toISOString().split('T')[0]);

  // Currency search state
  const [currencySearch, setCurrencySearch] = useState('');

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[var(--bg-base)]">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-[var(--primary)] border-t-transparent" />
      </div>
    );
  }

  const isOverBudget = spentPercentage > 100;
  const isNearBudget = spentPercentage > 85 && spentPercentage <= 100;

  // Open Log Expense Modal
  const openNewExpenseModal = (prefilledDate?: string) => {
    setEditingExpense(null);
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseCategory('food');
    setExpenseDate(prefilledDate || new Date().toISOString().split('T')[0]);
    setExpenseModalOpen(true);
  };

  // Open Edit Expense Modal
  const openEditExpenseModal = (expense: Expense) => {
    setEditingExpense(expense);
    setExpenseTitle(expense.title || '');
    setExpenseAmount(expense.amount.toString());
    setExpenseCategory(expense.category);
    setExpenseDate(new Date(expense.date).toISOString().split('T')[0]);
    setExpenseModalOpen(true);
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(budgetAmount);
    if (isNaN(amount) || amount < 0) {
      showToast('Please enter a valid budget amount', 'error');
      return;
    }
    setBudget(amount);
    setBudgetModalOpen(false);
    setBudgetAmount('');
    showToast('Monthly budget updated successfully');
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount);
    if (isNaN(amount) || amount <= 0 || !expenseDate) {
      showToast('Please enter a valid amount and date', 'error');
      return;
    }

    if (editingExpense) {
      updateExpense(editingExpense.id, {
        title: expenseTitle.trim(),
        amount,
        category: expenseCategory,
        date: new Date(expenseDate).toISOString(),
      });
      showToast('Transaction updated successfully');
    } else {
      addExpense({
        title: expenseTitle.trim(),
        category: expenseCategory,
        amount,
        date: new Date(expenseDate).toISOString(),
      });
      showToast('Transaction recorded successfully');
    }

    setExpenseModalOpen(false);
    setEditingExpense(null);
    setExpenseTitle('');
    setExpenseAmount('');
    setExpenseCategory('food');
    setExpenseDate(new Date().toISOString().split('T')[0]);
  };

  const handleSetCurrency = (symbol: string, name: string) => {
    setCurrency(symbol, name);
    setCurrencyModalOpen(false);
    showToast(`Currency updated to ${name} (${symbol})`);
  };

  const handleResetData = () => {
    resetData();
    setAlertDialogOpen(false);
    showToast('All local data cleared');
  };

  const filteredCurrencies = CURRENCIES.filter(
    (c) =>
      c.name.toLowerCase().includes(currencySearch.toLowerCase()) ||
      c.label.toLowerCase().includes(currencySearch.toLowerCase()) ||
      c.symbol.toLowerCase().includes(currencySearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-main)] transition-colors duration-300">
      {/* Navigation Sidebar / Mobile Dock */}
      <Navigation
        activeView={activeView}
        onViewChange={setActiveView}
        monthlySpentCount={monthlyExpenses.length}
      />

      {/* ============================================================
          STICKY PERSISTENT BALANCE HEADER (Visible when scrolling down)
         ============================================================ */}
      <AnimatePresence>
        {showStickyBalance && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.2 }}
            className="fixed top-0 left-0 right-0 md:left-[80px] z-30 sticky-blur-header py-3 px-4 sm:px-8 shadow-md"
          >
            <div className="max-w-[760px] mx-auto flex items-center justify-between gap-3">
              {/* Month context & Balance */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg boundary-box text-xs font-bold text-[var(--text-muted)] shrink-0">
                  <CalendarIcon className="w-3.5 h-3.5 text-[var(--primary)]" />
                  <span>
                    {MONTHS_SHORT[currentMonth]} {currentYear}
                  </span>
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] uppercase font-bold text-[var(--text-muted)] leading-tight tracking-wider">
                    Balance
                  </p>
                  <p
                    className={`text-base sm:text-lg font-bold tracking-tight leading-none ${
                      balance < 0 ? 'text-[var(--danger)]' : 'text-[var(--primary)]'
                    }`}
                  >
                    {formatCurrency(balance, true)}
                  </p>
                </div>
              </div>

              {/* Progress Pill */}
              <div className="hidden md:flex items-center gap-3">
                <div className="w-28 h-2 bg-[var(--bg-inset)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
                  <div
                    className={`h-full rounded-full ${
                      isOverBudget ? 'bg-[var(--danger)]' : 'bg-[var(--primary)]'
                    }`}
                    style={{ width: `${Math.min(spentPercentage, 100)}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[var(--text-muted)]">
                  {spentPercentage.toFixed(0)}% used
                </span>
              </div>

              {/* Quick Actions in Sticky Header */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openNewExpenseModal()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--text-inverse)] hover:brightness-110 shadow-sm transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Add Expense</span>
                </button>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-1.5 rounded-xl boundary-box text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                  title="Toggle theme"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="md:ml-[80px] pb-28 md:pb-12 max-w-[760px] mx-auto px-4 sm:px-6 pt-4">
        {/* Top Header Bar */}
        <header className="flex justify-between items-center py-4 mb-2">
          {/* Logo & App Title */}
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[var(--primary-dim)] border border-[var(--border-accent)] text-[var(--primary)] md:hidden">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--text-main)]">
                Budget Tracker
              </h1>
              <p className="text-xs text-[var(--text-muted)]">Personal Financial Control</p>
            </div>
          </div>

          {/* Month Navigator & Theme Toggle */}
          <div className="flex items-center gap-2">
            {/* Month Switcher Pill */}
            <div className="flex items-center gap-1 px-2 py-1 rounded-xl boundary-box text-xs font-bold">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                title="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-1 text-[var(--text-main)] min-w-[75px] text-center font-semibold">
                {MONTHS_SHORT[currentMonth]} {currentYear}
              </span>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                className="p-1 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-colors cursor-pointer"
                title="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 rounded-xl boundary-box text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-strong)] transition-all cursor-pointer"
              title="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[var(--primary)]" />
              ) : (
                <Moon className="w-4 h-4 text-[var(--primary)]" />
              )}
            </button>
          </div>
        </header>

        {/* Hero Balance Card with High-Contrast Boundaries */}
        <div className="boundary-card p-6 mb-6 space-y-5 relative overflow-hidden">
          {/* Subtle Corner Ambient Glow */}
          <div
            className="absolute top-0 right-0 w-64 h-64 rounded-full pointer-events-none opacity-20"
            style={{
              background: 'radial-gradient(circle, var(--primary) 0%, transparent 70%)',
            }}
          />

          {/* Top Label & Status */}
          <div className="flex items-center justify-between relative z-10">
            <span className="text-xs uppercase font-bold tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
              Remaining Balance ({MONTHS_SHORT[currentMonth]})
            </span>
            <span
              className={`text-xs font-bold px-3 py-1 rounded-full border ${
                isOverBudget
                  ? 'bg-[var(--danger-dim)] text-[var(--danger)] border-[var(--border-danger)]'
                  : isNearBudget
                  ? 'bg-[var(--warning-dim)] text-[var(--warning)] border-[var(--border-default)]'
                  : 'bg-[var(--primary-dim)] text-[var(--primary)] border-[var(--border-accent)]'
              }`}
            >
              {isOverBudget ? 'Budget Exceeded' : isNearBudget ? 'Near Limit' : 'On Track'}
            </span>
          </div>

          {/* Big Balance Amount */}
          <div className="relative z-10">
            <div
              className={`text-4xl sm:text-5xl font-extrabold tracking-tight ${
                balance < 0 ? 'text-[var(--danger)]' : 'text-[var(--text-main)]'
              }`}
            >
              <NumberTicker
                value={Math.abs(balance)}
                prefix={balance < 0 ? `-${state.currency} ` : `${state.currency} `}
              />
            </div>
            {state.budget === 0 && (
              <p className="text-xs text-[var(--text-muted)] mt-1">
                No monthly budget set. Click "Set Budget" below to establish a target.
              </p>
            )}
          </div>

          {/* Key Metrics Partitioned Box */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 relative z-10 pt-1">
            {/* Allocated Budget Tile */}
            <div
              onClick={() => {
                setBudgetAmount(state.budget > 0 ? state.budget.toString() : '');
                setBudgetModalOpen(true);
              }}
              className="boundary-box p-3 hover:border-[var(--border-accent)] cursor-pointer group transition-all"
            >
              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] font-bold uppercase">
                <span>Allocated Target</span>
                <Edit2 className="w-3 h-3 group-hover:text-[var(--primary)] transition-colors" />
              </div>
              <p className="text-base sm:text-lg font-bold text-[var(--primary)] mt-0.5">
                <NumberTicker value={state.budget} prefix={`${state.currency} `} />
              </p>
            </div>

            {/* Total Spent Tile */}
            <div className="boundary-box p-3">
              <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase block">
                Total Spent
              </span>
              <p className="text-base sm:text-lg font-bold text-[var(--danger)] mt-0.5">
                <NumberTicker value={totalSpent} prefix={`-${state.currency} `} />
              </p>
            </div>

            {/* Daily Allowance Tile */}
            <div className="boundary-box p-3 col-span-2 sm:col-span-1">
              <span className="text-[11px] text-[var(--text-muted)] font-bold uppercase block">
                Safe Daily Pace
              </span>
              <p className="text-base sm:text-lg font-bold text-[var(--text-main)] mt-0.5">
                {isOverBudget ? 'Rs 0' : formatCurrency(dailyRemainingAllowance)}
                <span className="text-[10px] text-[var(--text-muted)] font-normal">/day</span>
              </p>
            </div>
          </div>

          {/* Progress Bar Container */}
          <div className="space-y-1.5 relative z-10">
            <div className="flex justify-between text-xs font-semibold text-[var(--text-muted)]">
              <span>{spentPercentage.toFixed(1)}% consumed</span>
              <span>{remainingDays} days left in {MONTHS_SHORT[currentMonth]}</span>
            </div>
            <div className="h-2.5 w-full bg-[var(--bg-inset)] rounded-full overflow-hidden border border-[var(--border-subtle)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(spentPercentage, 100)}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                className={`h-full rounded-full ${
                  isOverBudget ? 'bg-[var(--danger)]' : 'bg-[var(--primary)]'
                }`}
              />
            </div>
          </div>
        </div>

        {/* View Switcher Tabs / Current View Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeView === 'dashboard' && (
              <Dashboard
                expenses={state.expenses}
                currentMonth={currentMonth}
                currentYear={currentYear}
                formatCurrency={formatCurrency}
                deleteExpense={(id) => {
                  deleteExpense(id);
                  showToast('Expense removed', 'info');
                }}
                onEditExpense={openEditExpenseModal}
                onAddNewExpense={() => openNewExpenseModal()}
              />
            )}
            {activeView === 'calendar' && (
              <Calendar
                expenses={state.expenses}
                currentMonth={currentMonth}
                currentYear={currentYear}
                changeMonth={changeMonth}
                jumpToCurrentMonth={jumpToCurrentMonth}
                formatCurrency={formatCurrency}
                deleteExpense={(id) => {
                  deleteExpense(id);
                  showToast('Expense removed', 'info');
                }}
                onEditExpense={openEditExpenseModal}
                onAddExpenseForDate={(dateStr) => openNewExpenseModal(dateStr)}
              />
            )}
            {activeView === 'analytics' && (
              <Analytics
                budget={state.budget}
                totalSpent={totalSpent}
                spentPercentage={spentPercentage}
                categoryTotals={categoryTotals}
                dailySpending={dailySpending}
                dailyAverageSpent={dailyAverageSpent}
                dailyRemainingAllowance={dailyRemainingAllowance}
                projectedMonthlySpent={projectedMonthlySpent}
                remainingDays={remainingDays}
                formatCurrency={formatCurrency}
              />
            )}
            {activeView === 'settings' && (
              <Settings
                budget={state.budget}
                currency={state.currency}
                currencyName={state.currencyName}
                formatCurrency={formatCurrency}
                onOpenBudgetModal={() => {
                  setBudgetAmount(state.budget > 0 ? state.budget.toString() : '');
                  setBudgetModalOpen(true);
                }}
                onOpenCurrencyModal={() => {
                  setCurrencySearch('');
                  setCurrencyModalOpen(true);
                }}
                onResetData={() => setAlertDialogOpen(true)}
                onExportJSON={exportDataJSON}
                onExportCSV={exportDataCSV}
                onImportJSON={importDataJSON}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Floating Action Button (+ New Expense) */}
      <button
        onClick={() => openNewExpenseModal()}
        className="fixed bottom-20 md:bottom-8 right-6 w-14 h-14 rounded-2xl flex items-center justify-center z-30 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_20px_var(--primary-glow)] cursor-pointer bg-[var(--primary)] text-[var(--text-inverse)] shadow-xl"
        title="Add Expense"
      >
        <Plus className="w-7 h-7" strokeWidth={2.5} />
      </button>

      {/* ============================================================
          MODALS
         ============================================================ */}

      {/* 1. Log / Edit Expense Modal */}
      <Dialog open={expenseModalOpen} onOpenChange={setExpenseModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingExpense ? 'Edit Transaction' : 'Record Transaction'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveExpense} className="space-y-4 mt-2">
            {/* Title / Description */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Description / Note <span className="text-[10px] font-normal lowercase">(optional)</span>
              </label>
              <input
                type="text"
                value={expenseTitle}
                onChange={(e) => setExpenseTitle(e.target.value)}
                placeholder="e.g. Whole Foods, Subway lunch, Gasoline"
                className="w-full p-3 rounded-xl boundary-input text-sm font-medium"
              />
            </div>

            {/* Amount */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Amount <span className="text-[var(--danger)]">*</span>
              </label>
              <div className="flex items-center rounded-xl overflow-hidden boundary-input">
                <span className="px-4 py-3 font-bold text-sm bg-[var(--bg-elevated)] border-r border-[var(--border-subtle)] text-[var(--primary)] shrink-0">
                  {state.currency}
                </span>
                <input
                  type="number"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0.01"
                  required
                  className="flex-1 p-3 bg-transparent outline-none font-bold text-base text-[var(--text-main)]"
                />
              </div>
            </div>

            {/* Category Grid */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Category
              </label>
              <div className="grid grid-cols-4 gap-2">
                {Object.entries(CATEGORIES).map(([key, cat]) => {
                  const Icon = CATEGORY_ICON_COMPONENTS[key] || MoreHorizontal;
                  const isSelected = expenseCategory === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setExpenseCategory(key)}
                      className={`flex flex-col items-center justify-center p-2.5 rounded-xl cursor-pointer transition-all duration-150 border text-center ${
                        isSelected
                          ? 'border-[var(--border-accent)] font-bold shadow-sm'
                          : 'bg-[var(--bg-inset)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-default)]'
                      }`}
                      style={{
                        backgroundColor: isSelected ? cat.bg : undefined,
                        color: isSelected ? cat.color : undefined,
                        borderColor: isSelected ? cat.border : undefined,
                      }}
                    >
                      <Icon className="w-5 h-5 mb-1" />
                      <span className="text-[10px] leading-tight font-semibold line-clamp-1">
                        {cat.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Date Picker & Quick Date Shortcuts */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Transaction Date
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setExpenseDate(new Date().toISOString().split('T')[0])}
                    className="text-[11px] px-2 py-0.5 rounded-md boundary-box text-[var(--primary)] font-semibold hover:border-[var(--border-accent)]"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const y = new Date();
                      y.setDate(y.getDate() - 1);
                      setExpenseDate(y.toISOString().split('T')[0]);
                    }}
                    className="text-[11px] px-2 py-0.5 rounded-md boundary-box text-[var(--text-muted)] font-semibold hover:text-[var(--text-main)]"
                  >
                    Yesterday
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                required
                className="w-full p-3 rounded-xl boundary-input font-medium text-sm"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm uppercase tracking-wider bg-[var(--primary)] text-[var(--text-inverse)] hover:brightness-110 shadow-md transition-all cursor-pointer mt-2"
            >
              {editingExpense ? 'Save Changes' : 'Record Transaction'}
            </button>
          </form>
        </DialogContent>
      </Dialog>

      {/* 2. Set Budget Modal */}
      <Dialog open={budgetModalOpen} onOpenChange={setBudgetModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Monthly Budget Target</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveBudget} className="space-y-4 mt-2">
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Set your target spending ceiling for each calendar month.
            </p>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Allocation Amount
              </label>
              <div className="flex items-center rounded-xl overflow-hidden boundary-input">
                <span className="px-4 py-3 font-bold text-sm bg-[var(--bg-elevated)] border-r border-[var(--border-subtle)] text-[var(--primary)] shrink-0">
                  {state.currency}
                </span>
                <input
                  type="number"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(e.target.value)}
                  placeholder="0.00"
                  step="1"
                  min="0"
                  required
                  className="flex-1 p-3 bg-transparent outline-none font-bold text-lg text-[var(--text-main)]"
                />
              </div>
            </div>

            {/* Quick Add Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-bold text-[var(--text-muted)] uppercase">
                Quick Adjust Presets
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[1000, 5000, 10000, 25000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      const current = parseFloat(budgetAmount) || 0;
                      setBudgetAmount((current + preset).toString());
                    }}
                    className="p-2 rounded-lg boundary-box text-xs font-bold text-[var(--text-muted)] hover:text-[var(--primary)] hover:border-[var(--border-accent)] transition-all cursor-pointer text-center"
                  >
                    +{preset.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm uppercase tracking-wider bg-[var(--primary)] text-[var(--text-inverse)] hover:brightness-110 shadow-md transition-all cursor-pointer mt-2"
            >
              Update Budget Target
            </button>
          </form>
        </DialogContent>
      </Dialog>

      {/* 3. Searchable Currency Modal */}
      <Dialog open={currencyModalOpen} onOpenChange={setCurrencyModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Select Currency</DialogTitle>
          </DialogHeader>

          <div className="space-y-3 mt-2">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={currencySearch}
                onChange={(e) => setCurrencySearch(e.target.value)}
                placeholder="Search currency name or code..."
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl boundary-input"
              />
            </div>

            {/* Currency Grid */}
            <div className="grid grid-cols-2 gap-2 max-h-[300px] overflow-y-auto p-0.5">
              {filteredCurrencies.map((curr) => {
                const isActive = state.currency === curr.symbol;
                return (
                  <button
                    key={curr.name}
                    type="button"
                    onClick={() => handleSetCurrency(curr.symbol, curr.name)}
                    className={`p-3 rounded-xl flex items-center justify-between border cursor-pointer transition-all text-left ${
                      isActive
                        ? 'bg-[var(--primary-dim)] border-[var(--primary)] text-[var(--primary)] font-bold shadow-sm'
                        : 'boundary-box hover:border-[var(--border-default)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div>
                      <p className="font-bold text-sm text-[var(--text-main)]">
                        {curr.symbol} <span className="text-xs text-[var(--text-muted)]">({curr.name})</span>
                      </p>
                      <p className="text-[10px] text-[var(--text-muted)] truncate">{curr.label}</p>
                    </div>
                    {isActive && <Check className="w-4 h-4 text-[var(--primary)]" />}
                  </button>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 4. Purge Data Confirmation Modal */}
      <AlertDialog
        open={alertDialogOpen}
        onOpenChange={setAlertDialogOpen}
        title="Permanently Purge All Data?"
        description="This action will delete your budget setting and all logged expenses stored in this browser. This cannot be undone."
        onConfirm={handleResetData}
        cancelText="Cancel"
        confirmText="Confirm Purge"
      />
    </div>
  );
}
