export const CATEGORIES = {
  food: {
    name: 'Food & Dining',
    icon: 'Utensils',
    color: '#FF6B6B',
    bg: 'rgba(255, 107, 107, 0.12)',
    border: 'rgba(255, 107, 107, 0.35)',
  },
  transport: {
    name: 'Transport & Travel',
    icon: 'Car',
    color: '#4ECDC4',
    bg: 'rgba(78, 205, 196, 0.12)',
    border: 'rgba(78, 205, 196, 0.35)',
  },
  shopping: {
    name: 'Shopping & Retail',
    icon: 'ShoppingBag',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.12)',
    border: 'rgba(56, 189, 248, 0.35)',
  },
  bills: {
    name: 'Bills & Utilities',
    icon: 'Receipt',
    color: '#F59E0B',
    bg: 'rgba(245, 158, 11, 0.12)',
    border: 'rgba(245, 158, 11, 0.35)',
  },
  entertainment: {
    name: 'Entertainment & Fun',
    icon: 'Film',
    color: '#A855F7',
    bg: 'rgba(168, 85, 247, 0.12)',
    border: 'rgba(168, 85, 247, 0.35)',
  },
  health: {
    name: 'Health & Medical',
    icon: 'Heart',
    color: '#EC4899',
    bg: 'rgba(236, 72, 153, 0.12)',
    border: 'rgba(236, 72, 153, 0.35)',
  },
  education: {
    name: 'Education & Study',
    icon: 'GraduationCap',
    color: '#6366F1',
    bg: 'rgba(99, 102, 241, 0.12)',
    border: 'rgba(99, 102, 241, 0.35)',
  },
  other: {
    name: 'General & Other',
    icon: 'MoreHorizontal',
    color: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.12)',
    border: 'rgba(148, 163, 184, 0.35)',
  },
} as const;

export type CategoryKey = keyof typeof CATEGORIES;

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const MONTHS_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

export const CURRENCIES = [
  { symbol: 'Rs', name: 'PKR', label: 'Pakistani Rupee' },
  { symbol: '$', name: 'USD', label: 'US Dollar' },
  { symbol: '€', name: 'EUR', label: 'Euro' },
  { symbol: '£', name: 'GBP', label: 'British Pound' },
  { symbol: '₹', name: 'INR', label: 'Indian Rupee' },
  { symbol: 'AED', name: 'AED', label: 'UAE Dirham' },
  { symbol: 'SAR', name: 'SAR', label: 'Saudi Riyal' },
  { symbol: 'CA$', name: 'CAD', label: 'Canadian Dollar' },
  { symbol: 'AU$', name: 'AUD', label: 'Australian Dollar' },
  { symbol: '¥', name: 'JPY', label: 'Japanese Yen' },
  { symbol: 'CN¥', name: 'CNY', label: 'Chinese Yuan' },
  { symbol: 'S$', name: 'SGD', label: 'Singapore Dollar' },
  { symbol: 'CHF', name: 'CHF', label: 'Swiss Franc' },
  { symbol: 'RM', name: 'MYR', label: 'Malaysian Ringgit' },
  { symbol: 'R$', name: 'BRL', label: 'Brazilian Real' },
  { symbol: 'R', name: 'ZAR', label: 'South African Rand' },
] as const;
