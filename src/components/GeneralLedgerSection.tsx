import React, { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  Filter,
  Download,
  Trash2,
  Plus,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { TransactionType } from '../types';

interface GeneralLedgerSectionProps {
  onOpenAddTransaction: () => void;
}

export const GeneralLedgerSection: React.FC<GeneralLedgerSectionProps> = ({
  onOpenAddTransaction,
}) => {
  const { ledgerEntries, deleteLedgerEntry, currency, activeCompany } = useAccountBook();

  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Sort chronological
  const sortedEntries = useMemo(() => {
    return [...ledgerEntries].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
  }, [ledgerEntries]);

  // Filtered
  const filteredEntries = useMemo(() => {
    return sortedEntries.filter((entry) => {
      const matchesType = typeFilter === 'all' || entry.type === typeFilter;
      const matchesSearch =
        entry.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (entry.notes?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      return matchesType && matchesSearch;
    });
  }, [sortedEntries, typeFilter, searchQuery]);

  // Totals
  const totalInflows = ledgerEntries.reduce((acc, curr) => acc + curr.inflow, 0);
  const totalOutflows = ledgerEntries.reduce((acc, curr) => acc + curr.outflow, 0);
  const netLedgerBalance = totalInflows - totalOutflows;

  // Export CSV
  const handleExportCSV = () => {
    const headers = ['Date', 'Title', 'Category', 'Type', 'Inflow', 'Outflow', 'Notes'];
    const rows = sortedEntries.map((e) => [
      e.date,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.category}"`,
      e.type,
      e.inflow,
      e.outflow,
      `"${(e.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeCompany.name.replace(/\s+/g, '_')}_Account_Book_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-teal-50 text-teal-600">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">General Ledger & Cash Book</h2>
                <p className="text-xs text-slate-500">Comprehensive chronological transaction ledger with double-entry tracking</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={onOpenAddTransaction}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Custom Entry
            </button>
          </div>
        </div>

        {/* 3 Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="bg-emerald-50/60 rounded-lg p-3 border border-emerald-100">
            <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
              <ArrowDownLeft className="w-3.5 h-3.5" /> Total Cash Inflow
            </span>
            <div className="text-lg font-bold text-emerald-900 mt-0.5">{formatCurrency(totalInflows, currency)}</div>
          </div>
          <div className="bg-rose-50/60 rounded-lg p-3 border border-rose-100">
            <span className="text-xs text-rose-700 font-semibold flex items-center gap-1">
              <ArrowUpRight className="w-3.5 h-3.5" /> Total Cash Outflow
            </span>
            <div className="text-lg font-bold text-rose-900 mt-0.5">{formatCurrency(totalOutflows, currency)}</div>
          </div>
          <div className="bg-teal-50/60 rounded-lg p-3 border border-teal-200">
            <span className="text-xs text-teal-800 font-semibold">Net Cashbook Balance</span>
            <div className="text-lg font-bold text-teal-950 mt-0.5">{formatCurrency(netLedgerBalance, currency)}</div>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Chronological Account Book Entries</h3>
            <p className="text-xs text-slate-500">Inflows, outflows, and verified references</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ledger entries..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-500 w-48 sm:w-56"
              />
            </div>

            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
            >
              <option value="all">All Transaction Types</option>
              <option value="customer_payment">Customer Receipts (Inflow)</option>
              <option value="vendor_payment">Vendor Payments (Outflow)</option>
              <option value="salary">Staff Salary (Outflow)</option>
              <option value="investment">Capital Investment (Inflow)</option>
              <option value="operating_expense">Operating Expense (Outflow)</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Transaction Details</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">Cash Inflow (+)</th>
                <th className="py-3 px-4 text-right">Cash Outflow (-)</th>
                <th className="py-3 px-4">Notes</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1 font-medium text-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(entry.date)}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900">
                    {entry.title}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                      {entry.category}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[11px] capitalize text-slate-500 font-medium">
                      {entry.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-700 whitespace-nowrap">
                    {entry.inflow > 0 ? `+${formatCurrency(entry.inflow, currency)}` : '-'}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-rose-600 whitespace-nowrap">
                    {entry.outflow > 0 ? `-${formatCurrency(entry.outflow, currency)}` : '-'}
                  </td>
                  <td className="py-3 px-4 max-w-xs truncate text-slate-500">
                    {entry.notes || '-'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteLedgerEntry(entry.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete entry"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredEntries.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No transactions found in this ledger view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
