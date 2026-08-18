'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { BudgetState } from '@/lib/types';

interface ThemeContextType {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // Read from localStorage to initialize
    try {
      const stored = localStorage.getItem('royalPayData');
      if (stored) {
        const parsed = JSON.parse(stored) as BudgetState;
        if (parsed.theme) {
          setTheme(parsed.theme);
        }
      }
    } catch (e) {
      console.error('Failed to parse theme', e);
    }
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      const root = document.documentElement;
      root.classList.remove('light', 'dark');
      root.classList.add(theme);
      root.setAttribute('data-theme', theme);
    }
  }, [theme, mounted]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const newTheme = prev === 'dark' ? 'light' : 'dark';
      // Also update localStorage so it stays in sync
      try {
        const stored = localStorage.getItem('royalPayData');
        const parsed = stored ? JSON.parse(stored) : {};
        parsed.theme = newTheme;
        localStorage.setItem('royalPayData', JSON.stringify(parsed));
      } catch (e) {
        // Ignore
      }
      return newTheme;
    });
  };

  // Note: We always need to provide the context so children don't throw during SSR/initial render
  // No need to early return empty fragment here.

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
