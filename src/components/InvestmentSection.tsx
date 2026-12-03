import React, { useState, useMemo } from 'react';
import {
  Landmark,
  Plus,
  Search,
  Calendar,
  DollarSign,
  PieChart as PieIcon,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate } from '../utils/formatters';

interface InvestmentSectionProps {
  onOpenAddInvestment: () => void;
}

export const InvestmentSection: React.FC<InvestmentSectionProps> = ({
  onOpenAddInvestment,
}) => {
  const { investments, deleteInvestmentRecord, currency } = useAccountBook();
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  const filteredInvestments = useMemo(() => {
    return investments.filter((inv) => {
      const matchesType = typeFilter === 'all' || inv.investmentType === typeFilter;
      const matchesSearch =
        inv.investorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (inv.termsOrNotes?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);
      return matchesType && matchesSearch;
    });
  }, [investments, typeFilter, searchQuery]);

  const totalInvested = investments.reduce((acc, i) => acc + i.amount, 0);

  // Group by type
  const typeBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    investments.forEach((i) => {
      map[i.investmentType] = (map[i.investmentType] || 0) + i.amount;
    });
    return Object.entries(map).map(([type, amount]) => ({
      type,
      amount,
      percentage: totalInvested > 0 ? (amount / totalInvested) * 100 : 0,
    }));
  }, [investments, totalInvested]);

  return (
    <div className="space-y-6">
      {/* Top Banner with Stats & Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Total Invest & Capital Portfolio</h2>
                <p className="text-xs text-slate-500">Track founder equity, angel rounds, venture capital, and financing lines</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-add-investment"
              type="button"
              onClick={onOpenAddInvestment}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Record Capital Investment
            </button>
          </div>
        </div>

        {/* Total & Distribution Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="bg-indigo-50/60 rounded-lg p-3 border border-indigo-100 md:col-span-1">
            <span className="text-xs text-indigo-800 font-semibold">Total Capital Injected</span>
            <div className="text-2xl font-black text-indigo-950 mt-1">{formatCurrency(totalInvested, currency)}</div>
            <div className="text-[11px] text-indigo-700 mt-1">{investments.length} Funding Tranches</div>
          </div>

          <div className="md:col-span-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {typeBreakdown.map((item) => (
              <div key={item.type} className="bg-slate-50 rounded-lg p-2.5 border border-slate-100">
                <div className="text-[11px] font-medium text-slate-500 truncate">{item.type}</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">{formatCurrency(item.amount, currency)}</div>
                <div className="text-[10px] text-indigo-600 font-semibold">{item.percentage.toFixed(1)}% of total</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Capital Contributions & Agreements</h3>
            <p className="text-xs text-slate-500">Record of equity stakes, lender terms, and capital deposit dates</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search investor, notes..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 w-48"
              />
            </div>

            {/* Type Filter */}
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
            >
              <option value="all">All Funding Types</option>
              <option value="Founder Equity">Founder Equity</option>
              <option value="Angel Investor">Angel Investor</option>
              <option value="Venture Capital">Venture Capital</option>
              <option value="Bank Loan">Bank Loan</option>
              <option value="Retained Earnings">Retained Earnings</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Investor / Source</th>
                <th className="py-3 px-4">Funding Type</th>
                <th className="py-3 px-4">Deposit Date</th>
                <th className="py-3 px-4 text-right">Capital Amount</th>
                <th className="py-3 px-4 text-center">Equity %</th>
                <th className="py-3 px-4">Terms & Purpose</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvestments.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-semibold text-slate-900">{inv.investorName}</div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {inv.investmentType}
                    </span>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-1 font-medium text-slate-800">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{formatDate(inv.investmentDate)}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap text-sm">
                    {formatCurrency(inv.amount, currency)}
                  </td>
                  <td className="py-3 px-4 text-center">
                    {inv.equityPercentage ? (
                      <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                        {inv.equityPercentage}%
                      </span>
                    ) : (
                      <span className="text-slate-400">-</span>
                    )}
                  </td>
                  <td className="py-3 px-4 max-w-sm text-slate-600">
                    {inv.termsOrNotes || '-'}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => deleteInvestmentRecord(inv.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                      title="Delete investment record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredInvestments.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No investment capital records logged yet.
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
