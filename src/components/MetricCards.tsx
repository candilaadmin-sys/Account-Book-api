import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Landmark,
  Users,
  Building2,
  Receipt,
  Wallet,
  AlertCircle,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency } from '../utils/formatters';

interface MetricCardsProps {
  onNavigateTab: (tab: 'overview' | 'vendors' | 'customers' | 'salaries' | 'investments' | 'ledger') => void;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ onNavigateTab }) => {
  const { financialSummary, currency, vendorInvoices, customerPayments } = useAccountBook();

  // Count overdues
  const overdueVendorsCount = vendorInvoices.filter((i) => i.status === 'overdue').length;
  const overdueCustomersCount = customerPayments.filter((c) => c.status === 'overdue').length;

  const isProfitPositive = financialSummary.totalProfit >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {/* 1. TOTAL PROFIT */}
      <div
        id="card-metric-total-profit"
        onClick={() => onNavigateTab('overview')}
        className="cursor-pointer bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-emerald-300 hover:shadow-md transition-all group relative overflow-hidden"
      >
        <div className={`absolute top-0 left-0 right-0 h-1 ${isProfitPositive ? 'bg-emerald-500' : 'bg-rose-500'}`} />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Profit</span>
          <div className={`p-2 rounded-lg ${isProfitPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {isProfitPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
          </div>
        </div>
        <div className={`text-2xl font-bold tracking-tight ${isProfitPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
          {formatCurrency(financialSummary.totalProfit, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>Margin: <strong className={isProfitPositive ? 'text-emerald-600' : 'text-rose-600'}>{financialSummary.profitMarginPercent.toFixed(1)}%</strong></span>
          <span className="text-slate-400">Rev: {formatCurrency(financialSummary.totalRevenue, currency)}</span>
        </div>
      </div>

      {/* 2. TOTAL INVEST */}
      <div
        id="card-metric-total-invest"
        onClick={() => onNavigateTab('investments')}
        className="cursor-pointer bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-indigo-300 hover:shadow-md transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-indigo-500" />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Invest</span>
          <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
            <Landmark className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold tracking-tight text-slate-900">
          {formatCurrency(financialSummary.totalInvest, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>Capital Infusion</span>
          <span className="text-indigo-600 font-medium group-hover:underline">View Portfolio →</span>
        </div>
      </div>

      {/* 3. TOTAL SALARY */}
      <div
        id="card-metric-total-salary"
        onClick={() => onNavigateTab('salaries')}
        className="cursor-pointer bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-violet-300 hover:shadow-md transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-violet-500" />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Salary</span>
          <div className="p-2 rounded-lg bg-violet-50 text-violet-600">
            <Users className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold tracking-tight text-slate-900">
          {formatCurrency(financialSummary.totalSalary, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>Disbursed Payroll</span>
          <span className="text-violet-600 font-medium group-hover:underline">Payroll Ledger →</span>
        </div>
      </div>

      {/* 4. NET VENDOR DUE */}
      <div
        id="card-metric-net-vendor"
        onClick={() => onNavigateTab('vendors')}
        className="cursor-pointer bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-amber-300 hover:shadow-md transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-amber-500" />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Net Vendor Due</span>
          <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
            <Building2 className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold tracking-tight text-amber-900">
          {formatCurrency(financialSummary.totalVendorDue, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span className="text-slate-500">Paid: {formatCurrency(financialSummary.totalVendorPaid, currency)}</span>
          {overdueVendorsCount > 0 && (
            <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
              <AlertCircle className="w-3 h-3" /> {overdueVendorsCount} overdue
            </span>
          )}
        </div>
      </div>

      {/* 5. CUSTOMER RECEIVABLES */}
      <div
        id="card-metric-customer-receivables"
        onClick={() => onNavigateTab('customers')}
        className="cursor-pointer bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-blue-300 hover:shadow-md transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cust. Receivables</span>
          <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
            <Receipt className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold tracking-tight text-blue-900">
          {formatCurrency(financialSummary.totalCustomerReceivable, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>Collected: {formatCurrency(financialSummary.totalRevenue, currency)}</span>
          {overdueCustomersCount > 0 && (
            <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
              <AlertCircle className="w-3 h-3" /> {overdueCustomersCount} late
            </span>
          )}
        </div>
      </div>

      {/* 6. NET CASH BALANCE */}
      <div
        id="card-metric-cash-balance"
        onClick={() => onNavigateTab('ledger')}
        className="cursor-pointer bg-white rounded-xl border border-slate-200/90 p-4 shadow-xs hover:border-teal-300 hover:shadow-md transition-all group relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-teal-500" />
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cash in Hand</span>
          <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div className="text-2xl font-bold tracking-tight text-teal-900">
          {formatCurrency(financialSummary.netCashFlow, currency)}
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-slate-500">
          <span>Net Liquid Funds</span>
          <span className="text-teal-600 font-medium group-hover:underline">Ledger →</span>
        </div>
      </div>
    </div>
  );
};
