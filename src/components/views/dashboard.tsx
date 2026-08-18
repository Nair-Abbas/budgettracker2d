'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trash2,
  Edit3,
  Search,
  SlidersHorizontal,
  X,
  PlusCircle,
  Receipt,
  Utensils,
  Car,
  ShoppingBag,
  Film,
  Heart,
  GraduationCap,
  MoreHorizontal,
  ArrowUpDown,
  Tag,
} from 'lucide-react';
import { Expense, SortOption } from '@/lib/types';
import { CATEGORIES, MONTHS_SHORT, CategoryKey } from '@/lib/constants';

interface DashboardProps {
  expenses: Expense[];
  currentMonth: number;
  currentYear: number;
  formatCurrency: (amount: number) => string;
  deleteExpense: (id: number) => void;
  onEditExpense: (expense: Expense) => void;
  onAddNewExpense: () => void;
}

const CATEGORY_ICON_COMPONENTS: Record<string, React.ComponentType<{ className?: string }>> = {
  Utensils: Utensils,
  Car: Car,
  ShoppingBag: ShoppingBag,
  Receipt: Receipt,
  Film: Film,
  Heart: Heart,
  GraduationCap: GraduationCap,
  MoreHorizontal: MoreHorizontal,
};

export function Dashboard({
  expenses,
  currentMonth,
  currentYear,
  formatCurrency,
  deleteExpense,
  onEditExpense,
  onAddNewExpense,
}: DashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  // Filter current month expenses
  const currentMonthExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const date = new Date(expense.date);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    });
  }, [expenses, currentMonth, currentYear]);

  // Apply search, category filter, and sorting
  const filteredExpenses = useMemo(() => {
    let result = [...currentMonthExpenses];

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter((exp) => {
        const catInfo = CATEGORIES[exp.category as CategoryKey] || CATEGORIES.other;
        const matchTitle = (exp.title || '').toLowerCase().includes(query);
        const matchCategory = catInfo.name.toLowerCase().includes(query);
        return matchTitle || matchCategory;
      });
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      result = result.filter((exp) => exp.category === selectedCategory);
    }

    // Sort
    result.sort((a, b) => {
      if (sortOption === 'newest') {
        return new Date(b.date).getTime() - new Date(a.date).getTime() || b.id - a.id;
      }
      if (sortOption === 'oldest') {
        return new Date(a.date).getTime() - new Date(b.date).getTime() || a.id - b.id;
      }
      if (sortOption === 'highest') {
        return b.amount - a.amount;
      }
      if (sortOption === 'lowest') {
        return a.amount - b.amount;
      }
      return 0;
    });

    return result;
  }, [currentMonthExpenses, searchQuery, selectedCategory, sortOption]);

  const totalFilteredAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [filteredExpenses]);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDate().toString().padStart(2, '0');
    const month = MONTHS_SHORT[d.getMonth()];
    const year = d.getFullYear();
    return `${day} ${month} ${year}`;
  };

  return (
    <div className="w-full space-y-4">
      {/* Controls & Search Bar */}
      <div className="boundary-card p-4 space-y-3">
        {/* Search & Sort Row */}
        <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search description or category..."
              className="w-full pl-10 pr-9 py-2.5 text-sm rounded-xl boundary-input"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Sort Dropdown */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl boundary-box text-xs font-semibold text-[var(--text-muted)] shrink-0">
              <ArrowUpDown className="w-3.5 h-3.5 text-[var(--primary)]" />
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
                className="bg-transparent text-[var(--text-main)] outline-none font-medium cursor-pointer"
              >
                <option value="newest" className="bg-[var(--bg-surface)]">Newest First</option>
                <option value="oldest" className="bg-[var(--bg-surface)]">Oldest First</option>
                <option value="highest" className="bg-[var(--bg-surface)]">Highest Amount</option>
                <option value="lowest" className="bg-[var(--bg-surface)]">Lowest Amount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar text-xs">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer border ${
              selectedCategory === 'all'
                ? 'bg-[var(--primary)] text-[var(--text-inverse)] border-[var(--primary)] font-bold shadow-sm'
                : 'bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-main)] hover:border-[var(--border-default)]'
            }`}
          >
            All ({currentMonthExpenses.length})
          </button>
          {Object.entries(CATEGORIES).map(([catKey, cat]) => {
            const count = currentMonthExpenses.filter((e) => e.category === catKey).length;
            const isSelected = selectedCategory === catKey;
            return (
              <button
                key={catKey}
                onClick={() => setSelectedCategory(catKey)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-[var(--border-accent)] font-bold shadow-sm'
                    : 'bg-[var(--bg-inset)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-main)] hover:border-[var(--border-default)]'
                }`}
                style={{
                  backgroundColor: isSelected ? cat.bg : undefined,
                  color: isSelected ? cat.color : undefined,
                  borderColor: isSelected ? cat.border : undefined,
                }}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.color }} />
                <span>{cat.name}</span>
                {count > 0 && <span className="opacity-80 text-[10px]">({count})</span>}
              </button>
            );
          })}
        </div>
      </div>

      {/* Summary Filter Banner */}
      <div className="flex items-center justify-between px-2 text-xs font-medium text-[var(--text-muted)]">
        <span>
          Showing <strong className="text-[var(--text-main)]">{filteredExpenses.length}</strong> of{' '}
          {currentMonthExpenses.length} records
        </span>
        <span>
          Sum: <strong className="text-[var(--danger)]">-{formatCurrency(totalFilteredAmount)}</strong>
        </span>
      </div>

      {/* Transactions List */}
      <div className="space-y-2.5">
        <AnimatePresence mode="popLayout">
          {filteredExpenses.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="boundary-card p-10 flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="w-16 h-16 rounded-2xl bg-[var(--bg-elevated)] border border-[var(--border-default)] flex items-center justify-center text-[var(--text-muted)] shadow-inner">
                <Receipt className="w-8 h-8 opacity-60 text-[var(--primary)]" />
              </div>
              <div className="space-y-1 max-w-sm">
                <h3 className="font-bold text-base text-[var(--text-main)]">
                  {searchQuery || selectedCategory !== 'all'
                    ? 'No matching transactions'
                    : 'No expenses logged this month'}
                </h3>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {searchQuery || selectedCategory !== 'all'
                    ? 'Try adjusting your search terms or clearing category filters.'
                    : 'Track your spending seamlessly by recording your first transaction.'}
                </p>
              </div>
              {searchQuery || selectedCategory !== 'all' ? (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-semibold boundary-box hover:border-[var(--border-strong)] transition-all cursor-pointer"
                >
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={onAddNewExpense}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--text-inverse)] hover:brightness-110 shadow-md transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4" />
                  Log First Expense
                </button>
              )}
            </motion.div>
          ) : (
            filteredExpenses.map((expense) => {
              const categoryInfo =
                CATEGORIES[expense.category as keyof typeof CATEGORIES] || CATEGORIES.other;
              const IconComponent =
                CATEGORY_ICON_COMPONENTS[categoryInfo.icon] || MoreHorizontal;

              return (
                <motion.div
                  key={expense.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
                  className="boundary-card-hover p-4 flex items-center justify-between gap-3 group transition-all"
                >
                  {/* Left: Category Icon & Details */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border shadow-sm"
                      style={{
                        backgroundColor: categoryInfo.bg,
                        borderColor: categoryInfo.border,
                        color: categoryInfo.color,
                      }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-sm text-[var(--text-main)] truncate">
                          {expense.title || categoryInfo.name}
                        </h4>
                        {expense.title && (
                          <span
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-md border shrink-0"
                            style={{
                              backgroundColor: categoryInfo.bg,
                              borderColor: categoryInfo.border,
                              color: categoryInfo.color,
                            }}
                          >
                            {categoryInfo.name}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {formatDate(expense.date)}
                      </p>
                    </div>
                  </div>

                  {/* Right: Amount & Action Buttons */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-bold text-base text-[var(--danger)] whitespace-nowrap tracking-tight">
                      -{formatCurrency(expense.amount)}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onEditExpense(expense)}
                        className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary-dim)] transition-all border border-transparent hover:border-[var(--border-accent)] cursor-pointer"
                        title="Edit transaction"
                        aria-label="Edit expense"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteExpense(expense.id)}
                        className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-dim)] transition-all border border-transparent hover:border-[var(--border-danger)] cursor-pointer"
                        title="Delete transaction"
                        aria-label="Delete expense"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
