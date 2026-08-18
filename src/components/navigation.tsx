'use client';

import React from 'react';
import { LayoutDashboard, CalendarDays, PieChart, Sliders, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';
import { ViewType } from '@/lib/types';

interface NavigationProps {
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  monthlySpentCount?: number;
}

const NAV_ITEMS = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Transactions' },
  { id: 'calendar', icon: CalendarDays, label: 'Calendar' },
  { id: 'analytics', icon: PieChart, label: 'Analytics' },
  { id: 'settings', icon: Sliders, label: 'Settings' },
] as const;

export default function Navigation({ activeView, onViewChange, monthlySpentCount }: NavigationProps) {
  return (
    <>
      {/* Desktop Left Sidebar */}
      <nav className="hidden md:flex flex-col fixed top-0 left-0 h-full w-[80px] bg-[var(--bg-surface)] border-r border-[var(--border-default)] z-40 py-6 items-center shadow-lg">
        {/* Brand Icon */}
        <div className="mb-8 p-3 rounded-2xl bg-[var(--primary-dim)] border border-[var(--border-accent)] text-[var(--primary)] shadow-sm">
          <Wallet className="w-6 h-6" />
        </div>

        {/* Nav Items */}
        <div className="flex flex-col gap-3 w-full px-2.5">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id as ViewType)}
                className={`relative flex flex-col items-center justify-center py-3 rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[var(--primary)] font-semibold border border-[var(--border-accent)] bg-[var(--primary-dim)] shadow-[0_0_12px_var(--primary-dim)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] border border-transparent'
                }`}
                title={item.label}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-desktop-indicator"
                    className="absolute -left-2.5 top-1/2 -translate-y-1/2 w-1.5 h-6 bg-[var(--primary)] rounded-r-full shadow-[0_0_8px_var(--primary)]"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 mb-1 z-10" />
                <span className="text-[10px] font-medium tracking-tight z-10 text-center leading-none">
                  {item.label}
                </span>
                {item.id === 'dashboard' && monthlySpentCount !== undefined && monthlySpentCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--primary)]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Dock */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full bg-[var(--bg-surface)] backdrop-blur-2xl border-t border-[var(--border-default)] z-40 pb-safe shadow-2xl">
        <div className="flex justify-around items-center h-16 px-2">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id as ViewType)}
                className={`relative flex flex-col items-center justify-center w-16 h-12 rounded-xl transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'text-[var(--primary)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-mobile-dock"
                    className="absolute inset-0 bg-[var(--primary-dim)] border border-[var(--border-accent)] rounded-xl"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 mb-0.5 z-10" />
                <span className="text-[10px] font-medium z-10 leading-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
