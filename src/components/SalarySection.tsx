import React, { useState, useMemo } from 'react';
import {
  Users,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  DollarSign,
  Trash2,
  Building,
  CreditCard,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate, getStatusBadge } from '../utils/formatters';

interface SalarySectionProps {
  onOpenAddSalary: () => void;
}

export const SalarySection: React.FC<SalarySectionProps> = ({ onOpenAddSalary }) => {
  const { salaries, markSalaryPaid, deleteSalaryRecord, currency } = useAccountBook();

  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Disburse modal
  const [disbursingSalaryId, setDisbursingSalaryId] = useState<string | null>(null);
  const [disburseDate, setDisburseDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Departments list
  const departments = useMemo(() => {
    const set = new Set<string>();
    salaries.forEach((s) => set.add(s.department));
    return Array.from(set);
  }, [salaries]);

  // Filtered salaries
  const filteredSalaries = useMemo(() => {
    return salaries.filter((s) => {
      const matchesDept = departmentFilter === 'all' || s.department === departmentFilter;
      const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchesSearch =
        s.employeeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.designation.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.monthYear.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesDept && matchesStatus && matchesSearch;
    });
  }, [salaries, departmentFilter, statusFilter, searchQuery]);

  // Aggregate stats
  const totalPaid = salaries
    .filter((s) => s.status === 'paid')
    .reduce((acc, s) => acc + s.netSalary, 0);

  const totalPending = salaries
    .filter((s) => s.status !== 'paid')
    .reduce((acc, s) => acc + s.netSalary, 0);

  const totalPayrollCommitment = totalPaid + totalPending;

  const handleConfirmDisburse = () => {
    if (!disbursingSalaryId) return;
    markSalaryPaid(disbursingSalaryId, disburseDate);
    setDisbursingSalaryId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Stats & Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-violet-50 text-violet-600">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Total Salary & Payroll Ledger</h2>
                <p className="text-xs text-slate-500">Employee payroll tracking, disbursement dates, and wage deductions</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-add-salary"
              type="button"
              onClick={onOpenAddSalary}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Salary Record
            </button>
          </div>
        </div>

        {/* 3 Summary Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="bg-emerald-50/60 rounded-lg p-3 border border-emerald-100">
            <span className="text-xs text-emerald-700 font-semibold">Total Salary Paid (Disbursed)</span>
            <div className="text-lg font-bold text-emerald-800 mt-0.5">{formatCurrency(totalPaid, currency)}</div>
          </div>
          <div className="bg-amber-50/60 rounded-lg p-3 border border-amber-200">
            <span className="text-xs text-amber-800 font-semibold">Pending Payroll Queue</span>
            <div className="text-lg font-bold text-amber-900 mt-0.5">{formatCurrency(totalPending, currency)}</div>
          </div>
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
            <span className="text-xs text-slate-500">Total Payroll Commitment</span>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{formatCurrency(totalPayrollCommitment, currency)}</div>
          </div>
        </div>
      </div>

      {/* Salary Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Staff Compensation Records</h3>
            <p className="text-xs text-slate-500">Employee breakdown with base salary, bonuses, and scheduled pay dates</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff, designation..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-violet-500 w-48 sm:w-56"
              />
            </div>

            {/* Department Filter */}
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
            >
              <option value="all">All Departments</option>
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Payroll</option>
              <option value="paid">Paid & Disbursed</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Employee Name</th>
                <th className="py-3 px-4">Designation & Dept</th>
                <th className="py-3 px-4">Pay Period</th>
                <th className="py-3 px-4 text-right">Base</th>
                <th className="py-3 px-4 text-right">Bonus / Add</th>
                <th className="py-3 px-4 text-right">Deductions</th>
                <th className="py-3 px-4 text-right">Net Salary</th>
                <th className="py-3 px-4">Payment Date</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSalaries.map((s) => {
                const badge = getStatusBadge(s.status);

                return (
                  <tr key={s.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{s.employeeName}</div>
                      <div className="text-[11px] text-slate-400">{s.paymentMethod}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{s.designation}</div>
                      <span className="inline-block text-[10px] px-1.5 py-0.2 bg-slate-100 text-slate-600 rounded">
                        {s.department}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-700 whitespace-nowrap">
                      {s.monthYear}
                    </td>
                    <td className="py-3 px-4 text-right text-slate-700">
                      {formatCurrency(s.baseSalary, currency)}
                    </td>
                    <td className="py-3 px-4 text-right text-emerald-600">
                      +{formatCurrency(s.bonus, currency)}
                    </td>
                    <td className="py-3 px-4 text-right text-rose-500">
                      -{formatCurrency(s.deductions, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(s.netSalary, currency)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 font-medium text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{formatDate(s.paymentDate)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${badge.bg} ${badge.textCol} ${badge.border}`}
                      >
                        {badge.text}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {s.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => {
                              setDisbursingSalaryId(s.id);
                              setDisburseDate(new Date().toISOString().split('T')[0]);
                            }}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-violet-600 hover:bg-violet-700 text-white rounded font-medium transition-colors"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Disburse
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteSalaryRecord(s.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete record"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredSalaries.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-slate-400">
                    No salary records found for this company. Click &quot;Add Salary Record&quot; to log payroll.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Confirm Salary Disbursement */}
      {disbursingSalaryId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-xl border border-slate-200">
            <h4 className="text-sm font-bold text-slate-900 mb-1">Confirm Payroll Disbursement</h4>
            <p className="text-xs text-slate-500 mb-4">
              Mark this salary as officially disbursed and record the outflow into the company account book.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Disbursement Date</label>
                <input
                  type="date"
                  value={disburseDate}
                  onChange={(e) => setDisburseDate(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDisbursingSalaryId(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDisburse}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg"
                >
                  Confirm Disbursement
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
