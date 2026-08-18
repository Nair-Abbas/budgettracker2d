'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  PlusCircle,
  Clock,
  Trash2,
  Edit3,
  Utensils,
  Car,
  ShoppingBag,
  Receipt,
  Film,
  Heart,
  GraduationCap,
  MoreHorizontal,
} from 'lucide-react';
import { Expense } from '@/lib/types';
import { MONTHS, MONTHS_SHORT, WEEKDAYS, CATEGORIES, CategoryKey } from '@/lib/constants';

interface CalendarProps {
  expenses: Expense[];
  currentMonth: number;
  currentYear: number;
  changeMonth: (delta: number) => void;
  jumpToCurrentMonth: () => void;
  formatCurrency: (amount: number) => string;
  deleteExpense: (id: number) => void;
  onEditExpense: (expense: Expense) => void;
  onAddExpenseForDate: (dateStr: string) => void;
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

export function Calendar({
  expenses,
  currentMonth,
  currentYear,
  changeMonth,
  jumpToCurrentMonth,
  formatCurrency,
  deleteExpense,
  onEditExpense,
  onAddExpenseForDate,
}: CalendarProps) {
  const today = new Date();
  const isViewingCurrentMonth = today.getMonth() === currentMonth && today.getFullYear() === currentYear;

  // Selected Day State (Defaults to today if current month, or 1st of viewed month)
  const [selectedDay, setSelectedDay] = useState<number>(() => {
    return isViewingCurrentMonth ? today.getDate() : 1;
  });

  // Calculate calendar grid metrics
  const firstDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Aggregate expenses for the active month mapped by day number
  const dailyExpensesMap = useMemo(() => {
    const map = new Map<number, Expense[]>();
    expenses.forEach((exp) => {
      const d = new Date(exp.date);
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        const dayNum = d.getDate();
        const list = map.get(dayNum) || [];
        list.push(exp);
        map.set(dayNum, list);
      }
    });
    return map;
  }, [expenses, currentMonth, currentYear]);

  // Selected Day Details
  const selectedDayExpenses = dailyExpensesMap.get(selectedDay) || [];
  const selectedDayTotal = selectedDayExpenses.reduce((sum, e) => sum + e.amount, 0);

  const selectedDateISO = useMemo(() => {
    const m = String(currentMonth + 1).padStart(2, '0');
    const d = String(selectedDay).padStart(2, '0');
    return `${currentYear}-${m}-${d}`;
  }, [currentYear, currentMonth, selectedDay]);

  const selectedDateFormatted = useMemo(() => {
    const dateObj = new Date(currentYear, currentMonth, selectedDay);
    return dateObj.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, [currentYear, currentMonth, selectedDay]);

  return (
    <div className="w-full space-y-4">
      {/* Calendar Card */}
      <div className="boundary-card overflow-hidden">
        {/* Calendar Navigation Bar */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[var(--border-default)] bg-[var(--bg-elevated)]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[var(--primary-dim)] border border-[var(--border-accent)] text-[var(--primary)]">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-[var(--text-main)] tracking-tight">
                {MONTHS[currentMonth]} {currentYear}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {dailyExpensesMap.size} active spending {dailyExpensesMap.size === 1 ? 'day' : 'days'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {!isViewingCurrentMonth && (
              <button
                type="button"
                onClick={jumpToCurrentMonth}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold boundary-box text-[var(--primary)] hover:border-[var(--border-accent)] transition-all cursor-pointer mr-1"
              >
                Today
              </button>
            )}
            <button
              onClick={() => {
                changeMonth(-1);
                setSelectedDay(1);
              }}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition-all cursor-pointer"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                changeMonth(1);
                setSelectedDay(1);
              }}
              className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] border border-[var(--border-subtle)] transition-all cursor-pointer"
              aria-label="Next month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="p-4 sm:p-5">
          <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2">
            {WEEKDAYS.map((day) => (
              <div
                key={day}
                className="text-center text-[11px] font-bold tracking-wider text-[var(--text-muted)] py-1.5 uppercase"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentYear}-${currentMonth}`}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-7 gap-1 sm:gap-2"
            >
              {/* Empty leading offset days */}
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="aspect-square rounded-xl opacity-0 pointer-events-none"
                />
              ))}

              {/* Day Cells */}
              {Array.from({ length: totalDaysInMonth }).map((_, i) => {
                const day = i + 1;
                const dayExpenses = dailyExpensesMap.get(day) || [];
                const dayTotal = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
                const hasExpenses = dayExpenses.length > 0;
                const isToday = isViewingCurrentMonth && today.getDate() === day;
                const isSelected = selectedDay === day;

                return (
                  <button
                    key={`day-${day}`}
                    type="button"
                    onClick={() => setSelectedDay(day)}
                    className={`relative aspect-square rounded-xl flex flex-col items-center justify-between p-1 sm:p-1.5 transition-all duration-150 cursor-pointer border text-left ${
                      isSelected
                        ? 'bg-[var(--primary-dim)] border-[var(--primary)] shadow-[0_0_15px_var(--primary-dim)] font-bold text-[var(--primary)]'
                        : isToday
                        ? 'bg-[var(--bg-elevated)] border-[var(--border-accent)] text-[var(--primary)] font-bold'
                        : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-main)] hover:border-[var(--border-default)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span
                        className={`text-xs sm:text-sm font-bold ${
                          isToday && !isSelected
                            ? 'px-1.5 py-0.2 rounded-md bg-[var(--primary)] text-[var(--text-inverse)]'
                            : ''
                        }`}
                      >
                        {day}
                      </span>
                      {hasExpenses && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--danger)] shrink-0 shadow-[0_0_6px_var(--danger)]" />
                      )}
                    </div>

                    {hasExpenses && (
                      <span className="text-[9px] sm:text-[10px] font-bold text-[var(--danger)] truncate w-full text-center leading-none">
                        -{formatCurrency(dayTotal)}
                      </span>
                    )}
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Selected Day Inspector Panel */}
      <motion.div
        key={`inspector-${selectedDateISO}`}
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="boundary-card p-5 space-y-4"
      >
        {/* Day Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-default)]">
          <div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[var(--primary)]" />
              <h3 className="font-bold text-base text-[var(--text-main)]">
                {selectedDateFormatted}
              </h3>
            </div>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {selectedDayExpenses.length === 0
                ? 'No transactions logged on this date'
                : `${selectedDayExpenses.length} transactions · Total spent: `}
              {selectedDayExpenses.length > 0 && (
                <strong className="text-[var(--danger)] font-bold">
                  -{formatCurrency(selectedDayTotal)}
                </strong>
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onAddExpenseForDate(selectedDateISO)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[var(--primary)] text-[var(--text-inverse)] hover:brightness-110 shadow-sm transition-all cursor-pointer self-start sm:self-auto"
          >
            <PlusCircle className="w-4 h-4" />
            Add for {MONTHS_SHORT[currentMonth]} {selectedDay}
          </button>
        </div>

        {/* Day's Expenses List */}
        {selectedDayExpenses.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--text-muted)] boundary-box flex flex-col items-center justify-center gap-2">
            <p>No expenses recorded for this day.</p>
            <button
              onClick={() => onAddExpenseForDate(selectedDateISO)}
              className="text-[var(--primary)] font-semibold hover:underline"
            >
              + Log an expense for {MONTHS_SHORT[currentMonth]} {selectedDay}
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {selectedDayExpenses.map((expense) => {
              const categoryInfo =
                CATEGORIES[expense.category as keyof typeof CATEGORIES] || CATEGORIES.other;
              const IconComponent =
                CATEGORY_ICON_COMPONENTS[categoryInfo.icon] || MoreHorizontal;

              return (
                <div
                  key={expense.id}
                  className="boundary-box p-3 flex items-center justify-between gap-3 hover:border-[var(--border-accent)] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: categoryInfo.bg,
                        borderColor: categoryInfo.border,
                        color: categoryInfo.color,
                      }}
                    >
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs text-[var(--text-main)] truncate">
                        {expense.title || categoryInfo.name}
                      </h4>
                      <span className="text-[10px] text-[var(--text-muted)]">
                        {categoryInfo.name}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-bold text-sm text-[var(--danger)]">
                      -{formatCurrency(expense.amount)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onEditExpense(expense)}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--primary)] hover:bg-[var(--primary-dim)] transition-all cursor-pointer"
                      title="Edit"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteExpense(expense.id)}
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-dim)] transition-all cursor-pointer"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
