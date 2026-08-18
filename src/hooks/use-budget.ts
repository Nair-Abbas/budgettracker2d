'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { BudgetState, Expense, CategoryTotal, DailySpending } from '@/lib/types';
import { CATEGORIES, CategoryKey, MONTHS_SHORT, WEEKDAYS } from '@/lib/constants';

const LOCAL_STORAGE_KEY = 'royalPayData';

const DEFAULT_STATE: BudgetState = {
  budget: 0,
  expenses: [],
  currency: 'Rs',
  currencyName: 'PKR',
  theme: 'dark',
};

export function useBudget() {
  const [state, setState] = useState<BudgetState>(DEFAULT_STATE);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(() => new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setState({ ...DEFAULT_STATE, ...parsed });
      }
    } catch (e) {
      console.error('Error reading from localStorage', e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const save = useCallback((newState: BudgetState) => {
    setState(newState);
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newState));
    }
  }, []);

  const setBudget = (amount: number) => {
    save({ ...state, budget: Math.max(0, amount) });
  };

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: Date.now() + Math.floor(Math.random() * 1000),
      title: expense.title?.trim() || '',
    };
    save({ ...state, expenses: [newExpense, ...state.expenses] });
  };

  const updateExpense = (id: number, updated: Partial<Omit<Expense, 'id'>>) => {
    const newExpenses = state.expenses.map((e) => {
      if (e.id === id) {
        return {
          ...e,
          ...updated,
          title: updated.title !== undefined ? updated.title.trim() : e.title,
        };
      }
      return e;
    });
    save({ ...state, expenses: newExpenses });
  };

  const deleteExpense = (id: number) => {
    save({ ...state, expenses: state.expenses.filter((e) => e.id !== id) });
  };

  const setCurrency = (symbol: string, name: string) => {
    save({ ...state, currency: symbol, currencyName: name });
  };

  const setTheme = (theme: 'dark' | 'light') => {
    save({ ...state, theme });
  };

  const resetData = () => {
    save(DEFAULT_STATE);
  };

  const changeMonth = (delta: number) => {
    let newMonth = currentMonth + delta;
    let newYear = currentYear;

    if (newMonth > 11) {
      newMonth = 0;
      newYear++;
    } else if (newMonth < 0) {
      newMonth = 11;
      newYear--;
    }

    setCurrentMonth(newMonth);
    setCurrentYear(newYear);
  };

  const jumpToCurrentMonth = () => {
    const now = new Date();
    setCurrentMonth(now.getMonth());
    setCurrentYear(now.getFullYear());
  };

  // Monthly Filtered Expenses
  const monthlyExpenses = useMemo(() => {
    return state.expenses.filter((expense) => {
      const date = new Date(expense.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
  }, [state.expenses, currentMonth, currentYear]);

  const totalSpent = useMemo(() => {
    return monthlyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [monthlyExpenses]);

  const balance = state.budget - totalSpent;
  const spentPercentage = state.budget > 0 ? (totalSpent / state.budget) * 100 : 0;

  // Time metrics for spending pace / burn rate
  const now = new Date();
  const isSelectedCurrentMonth = now.getMonth() === currentMonth && now.getFullYear() === currentYear;
  const daysInCurrentMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const passedDays = isSelectedCurrentMonth ? Math.max(1, now.getDate()) : daysInCurrentMonth;
  const remainingDays = isSelectedCurrentMonth ? Math.max(1, daysInCurrentMonth - now.getDate() + 1) : 1;

  const dailyAverageSpent = passedDays > 0 ? totalSpent / passedDays : 0;
  const projectedMonthlySpent = dailyAverageSpent * daysInCurrentMonth;
  const dailyRemainingAllowance = balance > 0 && remainingDays > 0 ? balance / remainingDays : 0;

  // Category Aggregates
  const categoryTotals: CategoryTotal[] = useMemo(() => {
    const totals: Record<string, { amount: number; count: number }> = {};
    monthlyExpenses.forEach((exp) => {
      if (!totals[exp.category]) {
        totals[exp.category] = { amount: 0, count: 0 };
      }
      totals[exp.category].amount += exp.amount;
      totals[exp.category].count += 1;
    });

    return Object.keys(totals)
      .map((catKey) => {
        const category = CATEGORIES[catKey as CategoryKey] || CATEGORIES.other;
        const data = totals[catKey];
        const percentage = totalSpent > 0 ? (data.amount / totalSpent) * 100 : 0;

        return {
          category: catKey,
          name: category.name,
          color: category.color,
          amount: data.amount,
          percentage,
          count: data.count,
        };
      })
      .sort((a, b) => b.amount - a.amount);
  }, [monthlyExpenses, totalSpent]);

  // Day-by-Day Aggregation for Charts
  const dailySpending: DailySpending[] = useMemo(() => {
    const result: DailySpending[] = [];
    const dayMap = new Map<number, { amount: number; count: number }>();

    monthlyExpenses.forEach((exp) => {
      const d = new Date(exp.date);
      const dayNum = d.getDate();
      const existing = dayMap.get(dayNum) || { amount: 0, count: 0 };
      dayMap.set(dayNum, {
        amount: existing.amount + exp.amount,
        count: existing.count + 1,
      });
    });

    for (let day = 1; day <= daysInCurrentMonth; day++) {
      const dateObj = new Date(currentYear, currentMonth, day);
      const dayOfWeek = WEEKDAYS[dateObj.getDay()];
      const data = dayMap.get(day) || { amount: 0, count: 0 };
      const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

      result.push({
        day,
        dateStr,
        amount: data.amount,
        count: data.count,
        dayOfWeek,
        formattedDate: `${MONTHS_SHORT[currentMonth]} ${day}`,
      });
    }

    return result;
  }, [monthlyExpenses, daysInCurrentMonth, currentMonth, currentYear]);

  const formatCurrency = useCallback(
    (amount: number, includeSign = false) => {
      const formatted = Math.abs(amount).toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      });
      const prefix = state.currency ? `${state.currency} ` : '';
      if (includeSign && amount < 0) {
        return `-${prefix}${formatted}`;
      }
      return `${prefix}${formatted}`;
    },
    [state.currency]
  );

  // Backup: Export JSON
  const exportDataJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(state, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `budget-tracker-backup-${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Backup: Export CSV
  const exportDataCSV = () => {
    const headers = ['ID', 'Date', 'Description / Title', 'Category', 'Amount', 'Currency'];
    const rows = state.expenses.map((e) => {
      const catName = CATEGORIES[e.category as CategoryKey]?.name || e.category;
      const cleanTitle = (e.title || '').replace(/"/g, '""');
      return [
        e.id,
        e.date ? new Date(e.date).toISOString().split('T')[0] : '',
        `"${cleanTitle}"`,
        `"${catName}"`,
        e.amount,
        state.currency,
      ].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent([headers.join(','), ...rows].join('\n'));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', csvContent);
    downloadAnchor.setAttribute('download', `expenses-export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Backup: Import JSON
  const importDataJSON = (jsonString: string): { success: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonString);
      if (typeof parsed !== 'object' || parsed === null) {
        return { success: false, message: 'Invalid JSON format' };
      }
      const newBudget = typeof parsed.budget === 'number' ? parsed.budget : state.budget;
      const newCurrency = typeof parsed.currency === 'string' ? parsed.currency : state.currency;
      const newCurrencyName = typeof parsed.currencyName === 'string' ? parsed.currencyName : state.currencyName;
      const newExpenses = Array.isArray(parsed.expenses)
        ? parsed.expenses.map((e: any) => ({
            id: typeof e.id === 'number' ? e.id : Date.now() + Math.random(),
            title: typeof e.title === 'string' ? e.title : '',
            category: typeof e.category === 'string' ? e.category : 'other',
            amount: typeof e.amount === 'number' ? e.amount : 0,
            date: typeof e.date === 'string' ? e.date : new Date().toISOString(),
          }))
        : state.expenses;

      const newState: BudgetState = {
        budget: newBudget,
        currency: newCurrency,
        currencyName: newCurrencyName,
        theme: parsed.theme === 'light' ? 'light' : 'dark',
        expenses: newExpenses,
      };

      save(newState);
      return { success: true, message: `Successfully restored ${newExpenses.length} transactions!` };
    } catch (err: any) {
      return { success: false, message: err?.message || 'Failed to parse JSON file' };
    }
  };

  return {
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
    daysInCurrentMonth,
    isSelectedCurrentMonth,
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
    setTheme,
    resetData,
    changeMonth,
    jumpToCurrentMonth,
    formatCurrency,
    exportDataJSON,
    exportDataCSV,
    importDataJSON,
  };
}
