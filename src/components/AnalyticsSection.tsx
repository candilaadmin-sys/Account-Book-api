import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency } from '../utils/formatters';

export const AnalyticsSection: React.FC = () => {
  const { financialSummary, currency, activeCompany } = useAccountBook();

  // Financial Breakdown Data
  const comparisonData = [
    {
      name: 'Financial Overview',
      'Total Invest': financialSummary.totalInvest,
      'Customer Revenue': financialSummary.totalRevenue,
      'Total Salary': financialSummary.totalSalary,
      'Vendor Paid': financialSummary.totalVendorPaid,
      'Net Profit': Math.max(0, financialSummary.totalProfit),
    },
  ];

  // Expense Allocation Data
  const expenseData = [
    {
      name: 'Staff Salary',
      value: financialSummary.totalSalary,
      color: '#8b5cf6', // Violet
    },
    {
      name: 'Vendor Disbursements',
      value: financialSummary.totalVendorPaid,
      color: '#f59e0b', // Amber
    },
    {
      name: 'Operating Expenses',
      value: financialSummary.totalOperatingExpense || 0,
      color: '#64748b', // Slate
    },
  ].filter((item) => item.value > 0);

  const totalExpenses =
    financialSummary.totalSalary +
    financialSummary.totalVendorPaid +
    (financialSummary.totalOperatingExpense || 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Bar Chart: Capital, Revenue & Expenses */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Capital, Income & Profit Scale</h3>
            <p className="text-xs text-slate-500">Comparative view for {activeCompany.name}</p>
          </div>
          <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
            Profit: {formatCurrency(financialSummary.totalProfit, currency)}
          </span>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={comparisonData} margin={{ top: 20, right: 20, left: 0, bottom: 5 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 10 }}
                tickFormatter={(val) => `$${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any) => formatCurrency(Number(value) || 0, currency)}
                contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #e2e8f0' }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Bar dataKey="Total Invest" fill="#6366f1" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Customer Revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Total Salary" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Vendor Paid" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Net Profit" fill="#10b981" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Donut / Pie: Expense Breakdown */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Expense Allocation Breakdown</h3>
            <p className="text-xs text-slate-500">Distribution of company outflows</p>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Total Outflow: {formatCurrency(totalExpenses, currency)}
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="h-56 w-56 relative shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={expenseData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {expenseData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val) || 0, currency)}
                  contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] uppercase font-semibold text-slate-400">Total Outflow</span>
              <span className="text-sm font-bold text-slate-900">{formatCurrency(totalExpenses, currency)}</span>
            </div>
          </div>

          <div className="space-y-3 flex-1 w-full">
            {expenseData.map((item) => {
              const pct = totalExpenses > 0 ? (item.value / totalExpenses) * 100 : 0;
              return (
                <div key={item.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="font-medium text-slate-700">{item.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-slate-900">{formatCurrency(item.value, currency)}</span>
                    <span className="text-slate-400 ml-1.5 font-normal">({pct.toFixed(1)}%)</span>
                  </div>
                </div>
              );
            })}

            {expenseData.length === 0 && (
              <div className="text-xs text-slate-400 py-6 text-center">
                No expense records recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
