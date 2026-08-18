export interface Expense {
  id: number;
  title?: string;
  category: string;
  amount: number;
  date: string; // ISO string
}

export interface BudgetState {
  budget: number;
  expenses: Expense[];
  currency: string;
  currencyName: string;
  theme: 'dark' | 'light';
}

export type ViewType = 'dashboard' | 'calendar' | 'analytics' | 'settings';

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

export interface CategoryTotal {
  category: string;
  name: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface DailySpending {
  day: number;
  dateStr: string;
  amount: number;
  count: number;
  dayOfWeek: string;
  formattedDate: string;
}
