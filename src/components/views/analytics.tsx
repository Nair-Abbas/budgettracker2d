'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart as PieChartIcon,
  BarChart3,
  TrendingDown,
  TrendingUp,
  Flame,
  ShieldCheck,
  Compass,
  AlertCircle,
  CalendarCheck,
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { CategoryTotal, DailySpending } from '@/lib/types';

interface AnalyticsProps {
  budget: number;
  totalSpent: number;
  spentPercentage: number;
  categoryTotals: CategoryTotal[];
  dailySpending: DailySpending[];
  dailyAverageSpent: number;
  dailyRemainingAllowance: number;
  projectedMonthlySpent: number;
  remainingDays: number;
  formatCurrency: (amount: number) => string;
}

export function Analytics({
  budget,
  totalSpent,
  spentPercentage,
  categoryTotals,
  dailySpending,
  dailyAverageSpent,
  dailyRemainingAllowance,
  projectedMonthlySpent,
  remainingDays,
  formatCurrency,
}: AnalyticsProps) {
  const [activeChartTab, setActiveChartTab] = useState<'categories' | 'daily'>('categories');
  const hasData = totalSpent > 0;
  const isOverBudget = spentPercentage > 100;
  const isNearBudget = spentPercentage > 85 && spentPercentage <= 100;

  const chartData = hasData
    ? categoryTotals.filter((c) => c.amount > 0)
    : [{ name: 'No Expenses', amount: 1, color: '#64748B' }];

  const topCategory = categoryTotals.length > 0 && categoryTotals[0].amount > 0 ? categoryTotals[0] : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-4"
    >
      {/* Financial Health & Pace KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {/* Daily Burn Rate */}
        <div className="boundary-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
            <Flame className="w-3.5 h-3.5 text-[var(--warning)]" />
            <span>Daily Burn</span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-[var(--text-main)]">
            {formatCurrency(dailyAverageSpent)}
            <span className="text-[10px] font-normal text-[var(--text-muted)]">/day</span>
          </p>
          <p className="text-[10px] text-[var(--text-muted)]">Average daily spending</p>
        </div>

        {/* Daily Safe Allowance */}
        <div className="boundary-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>Safe Daily Pace</span>
          </div>
          <p className={`text-lg sm:text-xl font-bold ${isOverBudget ? 'text-[var(--danger)]' : 'text-[var(--primary)]'}`}>
            {isOverBudget ? 'Rs 0' : formatCurrency(dailyRemainingAllowance)}
            <span className="text-[10px] font-normal text-[var(--text-muted)]">/day</span>
          </p>
          <p className="text-[10px] text-[var(--text-muted)]">
            For remaining {remainingDays} {remainingDays === 1 ? 'day' : 'days'}
          </p>
        </div>

        {/* Projected Monthly Spend */}
        <div className="boundary-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5 text-[var(--info)]" />
            <span>Projected Total</span>
          </div>
          <p className={`text-lg sm:text-xl font-bold ${projectedMonthlySpent > budget && budget > 0 ? 'text-[var(--danger)]' : 'text-[var(--text-main)]'}`}>
            {formatCurrency(projectedMonthlySpent)}
          </p>
          <p className="text-[10px] text-[var(--text-muted)]">Based on current pace</p>
        </div>

        {/* Top Category */}
        <div className="boundary-card p-4 space-y-1">
          <div className="flex items-center gap-1.5 text-[var(--text-muted)] text-[11px] font-bold uppercase tracking-wider">
            <TrendingUp className="w-3.5 h-3.5 text-[#A855F7]" />
            <span>Top Category</span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-[var(--text-main)] truncate">
            {topCategory ? topCategory.name.split(' ')[0] : 'None'}
          </p>
          <p className="text-[10px] text-[var(--text-muted)] truncate">
            {topCategory ? `${topCategory.percentage.toFixed(0)}% of expenses` : 'No data yet'}
          </p>
        </div>
      </div>

      {/* Budget Health Card */}
      <div className="boundary-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-[var(--text-main)]">Monthly Budget Status</h3>
            <p className="text-xs text-[var(--text-muted)]">Allocated vs utilized funds</p>
          </div>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${
              isOverBudget
                ? 'bg-[var(--danger-dim)] text-[var(--danger)] border-[var(--border-danger)]'
                : isNearBudget
                ? 'bg-[var(--warning-dim)] text-[var(--warning)] border-[var(--border-default)]'
                : 'bg-[var(--primary-dim)] text-[var(--primary)] border-[var(--border-accent)]'
            }`}
          >
            {isOverBudget ? 'Over Budget' : isNearBudget ? 'Near Limit' : 'On Track'}
          </span>
        </div>

        {/* Progress bar with clear boundaries */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-[var(--text-muted)]">
              Spent: <strong className="text-[var(--text-main)]">{formatCurrency(totalSpent)}</strong>
            </span>
            <span className="text-[var(--text-muted)]">
              Budget: <strong className="text-[var(--primary)]">{formatCurrency(budget)}</strong>
            </span>
          </div>

          <div className="h-3 w-full bg-[var(--bg-inset)] rounded-full overflow-hidden border border-[var(--border-subtle)] p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(spentPercentage, 100)}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className={`h-full rounded-full ${
                isOverBudget
                  ? 'bg-[var(--danger)] shadow-[0_0_8px_var(--danger)]'
                  : isNearBudget
                  ? 'bg-[var(--warning)] shadow-[0_0_8px_var(--warning)]'
                  : 'bg-[var(--primary)] shadow-[0_0_8px_var(--primary)]'
              }`}
            />
          </div>

          <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
            <span>{spentPercentage.toFixed(1)}% consumed</span>
            <span>
              {budget > totalSpent
                ? `${formatCurrency(budget - totalSpent)} remaining`
                : `${formatCurrency(totalSpent - budget)} overspent`}
            </span>
          </div>
        </div>
      </div>

      {/* Visual Charts Container with Tabs */}
      <div className="boundary-card p-5 space-y-4">
        {/* Tab Controls */}
        <div className="flex items-center justify-between border-b border-[var(--border-default)] pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveChartTab('categories')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                activeChartTab === 'categories'
                  ? 'bg-[var(--primary-dim)] text-[var(--primary)] border-[var(--border-accent)]'
                  : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)]'
              }`}
            >
              <PieChartIcon className="w-3.5 h-3.5" />
              Category Share
            </button>
            <button
              type="button"
              onClick={() => setActiveChartTab('daily')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                activeChartTab === 'daily'
                  ? 'bg-[var(--primary-dim)] text-[var(--primary)] border-[var(--border-accent)]'
                  : 'text-[var(--text-muted)] border-transparent hover:text-[var(--text-main)]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Daily Spending Trend
            </button>
          </div>
        </div>

        {/* Category Share Donut Chart */}
        {activeChartTab === 'categories' && (
          <div className="space-y-5">
            <div className="h-64 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius="60%"
                    outerRadius="88%"
                    paddingAngle={3}
                    dataKey="amount"
                    stroke="var(--bg-card)"
                    strokeWidth={2}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  {hasData && (
                    <Tooltip
                      formatter={(value) => [formatCurrency(Number(value)), 'Spent']}
                      contentStyle={{
                        backgroundColor: 'var(--bg-card)',
                        borderColor: 'var(--border-strong)',
                        borderRadius: '0.875rem',
                        color: 'var(--text-main)',
                        boxShadow: 'var(--card-shadow)',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </PieChart>
              </ResponsiveContainer>

              {!hasData && (
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-[var(--text-muted)]">
                  <PieChartIcon className="w-8 h-8 opacity-40 mb-1" />
                  <span className="text-xs font-semibold">No expense records yet</span>
                </div>
              )}
            </div>

            {/* Category Breakdown Progress List */}
            {hasData && (
              <div className="space-y-2.5 pt-2 border-t border-[var(--border-subtle)]">
                {categoryTotals
                  .filter((c) => c.amount > 0)
                  .map((category) => (
                    <div
                      key={category.category}
                      className="boundary-box p-3 space-y-1.5 hover:border-[var(--border-accent)] transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-md shrink-0 shadow-sm"
                            style={{ backgroundColor: category.color }}
                          />
                          <span className="font-bold text-[var(--text-main)]">
                            {category.name}
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)]">
                            ({category.count} {category.count === 1 ? 'item' : 'items'})
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="font-bold text-[var(--text-main)]">
                            {formatCurrency(category.amount)}
                          </span>
                          <span className="text-[10px] font-semibold text-[var(--text-muted)] ml-2">
                            {category.percentage.toFixed(1)}%
                          </span>
                        </div>
                      </div>

                      {/* Bar indicator */}
                      <div className="h-1.5 w-full bg-[var(--bg-card)] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(category.percentage, 100)}%`,
                            backgroundColor: category.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Daily Spending Bar Chart */}
        {activeChartTab === 'daily' && (
          <div className="space-y-3">
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailySpending} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                  <XAxis
                    dataKey="day"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={10}
                    tickLine={false}
                    axisLine={{ stroke: 'var(--border-subtle)' }}
                    tickFormatter={(val) => (val >= 1000 ? `${(val / 1000).toFixed(0)}k` : `${val}`)}
                  />
                  <Tooltip
                    cursor={{ fill: 'var(--primary-dim)' }}
                    formatter={(val) => [formatCurrency(Number(val)), 'Spent']}
                    labelFormatter={(label) => `Day ${label}`}
                    contentStyle={{
                      backgroundColor: 'var(--bg-card)',
                      borderColor: 'var(--border-strong)',
                      borderRadius: '0.875rem',
                      color: 'var(--text-main)',
                      boxShadow: 'var(--card-shadow)',
                      fontSize: '12px',
                      fontWeight: 600,
                    }}
                  />
                  <Bar
                    dataKey="amount"
                    fill="var(--primary)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-center text-[11px] text-[var(--text-muted)]">
              Daily expenditure throughout the selected month
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
