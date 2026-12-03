import { CurrencyCode, PaymentStatus } from '../types';

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  INR: '₹',
  BDT: '৳',
  JPY: '¥',
  CAD: 'CA$',
  AUD: 'A$',
  AED: 'AED ',
};

export function formatCurrency(amount: number, currency: CurrencyCode = 'USD'): string {
  const symbol = CURRENCY_SYMBOLS[currency] || '$';
  const formatted = Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  if (amount < 0) {
    return `-${symbol}${formatted}`;
  }
  return `${symbol}${formatted}`;
}

export function formatDate(dateString: string): string {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function getStatusBadge(status: PaymentStatus): { text: string; bg: string; textCol: string; border: string } {
  switch (status) {
    case 'paid':
      return {
        text: 'Paid',
        bg: 'bg-emerald-50',
        textCol: 'text-emerald-700',
        border: 'border-emerald-200',
      };
    case 'pending':
      return {
        text: 'Pending',
        bg: 'bg-amber-50',
        textCol: 'text-amber-700',
        border: 'border-amber-200',
      };
    case 'overdue':
      return {
        text: 'Overdue',
        bg: 'bg-rose-50',
        textCol: 'text-rose-700',
        border: 'border-rose-200',
      };
    case 'partial':
      return {
        text: 'Partial',
        bg: 'bg-blue-50',
        textCol: 'text-blue-700',
        border: 'border-blue-200',
      };
    default:
      return {
        text: status,
        bg: 'bg-slate-50',
        textCol: 'text-slate-700',
        border: 'border-slate-200',
      };
  }
}

export function isDateOverdue(dueDateStr: string, status: PaymentStatus): boolean {
  if (status === 'paid') return false;
  if (!dueDateStr) return false;
  const dueDate = new Date(dueDateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return dueDate < today;
}
