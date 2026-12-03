import React, { useState, useMemo } from 'react';
import {
  Building2,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  DollarSign,
  AlertTriangle,
  ReceiptText,
  Trash2,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate, getStatusBadge } from '../utils/formatters';

interface VendorSectionProps {
  onOpenAddVendor: () => void;
  onOpenAddInvoice: (vendorId?: string) => void;
}

export const VendorSection: React.FC<VendorSectionProps> = ({
  onOpenAddVendor,
  onOpenAddInvoice,
}) => {
  const {
    vendorSummaries,
    vendorInvoices,
    markVendorInvoicePaid,
    deleteVendorInvoice,
    currency,
  } = useAccountBook();

  const [selectedVendorFilter, setSelectedVendorFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Settle invoice modal state
  const [settlingInvoiceId, setSettlingInvoiceId] = useState<string | null>(null);
  const [settleDate, setSettleDate] = useState<string>(new Date().toISOString().split('T')[0]);

  // Filtered invoices
  const filteredInvoices = useMemo(() => {
    return vendorInvoices.filter((inv) => {
      const vendor = vendorSummaries.find((v) => v.id === inv.vendorId);
      const matchesVendor = selectedVendorFilter === 'all' || inv.vendorId === selectedVendorFilter;
      const matchesStatus =
        statusFilter === 'all' ||
        inv.status === statusFilter ||
        (statusFilter === 'due' && inv.status !== 'paid');

      const matchesSearch =
        inv.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (vendor?.name.toLowerCase().includes(searchQuery.toLowerCase()) ?? false);

      return matchesVendor && matchesStatus && matchesSearch;
    });
  }, [vendorInvoices, vendorSummaries, selectedVendorFilter, statusFilter, searchQuery]);

  // Aggregate totals
  const totalBilled = vendorSummaries.reduce((acc, v) => acc + v.totalBilled, 0);
  const totalPaid = vendorSummaries.reduce((acc, v) => acc + v.totalPaid, 0);
  const totalNetDue = vendorSummaries.reduce((acc, v) => acc + v.netDue, 0);

  const handleConfirmSettle = (invoiceId: string) => {
    markVendorInvoicePaid(invoiceId, settleDate);
    setSettlingInvoiceId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Stats & Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Net Vendor Accounts & Payment Dates</h2>
                <p className="text-xs text-slate-500">Track outstanding balances, payment deadlines, and vendor ledger</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-add-vendor"
              type="button"
              onClick={onOpenAddVendor}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Vendor
            </button>
            <button
              id="btn-add-vendor-bill"
              type="button"
              onClick={() => onOpenAddInvoice()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors shadow-xs"
            >
              <ReceiptText className="w-3.5 h-3.5" />
              Record Vendor Bill
            </button>
          </div>
        </div>

        {/* 3 Summary Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
            <span className="text-xs text-slate-500">Total Billed by Vendors</span>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{formatCurrency(totalBilled, currency)}</div>
          </div>
          <div className="bg-emerald-50/60 rounded-lg p-3 border border-emerald-100">
            <span className="text-xs text-emerald-700">Total Disbursed / Paid</span>
            <div className="text-lg font-bold text-emerald-800 mt-0.5">{formatCurrency(totalPaid, currency)}</div>
          </div>
          <div className="bg-amber-50/60 rounded-lg p-3 border border-amber-200">
            <span className="text-xs text-amber-800 font-semibold">Net Balance Due to Vendors</span>
            <div className="text-lg font-bold text-amber-900 mt-0.5">{formatCurrency(totalNetDue, currency)}</div>
          </div>
        </div>
      </div>

      {/* 1. NET VENDOR LIST (The primary summary requested) */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Net Vendor Directory</h3>
            <p className="text-xs text-slate-500">Aggregate breakdown of total billed, paid, and net balance per vendor</p>
          </div>
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            {vendorSummaries.length} Vendors Registered
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Vendor Name</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Contact Details</th>
                <th className="py-3 px-4 text-right">Total Billed</th>
                <th className="py-3 px-4 text-right">Total Paid</th>
                <th className="py-3 px-4 text-right">Net Due</th>
                <th className="py-3 px-4 text-center">Invoices</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {vendorSummaries.map((vendor) => {
                const hasDue = vendor.netDue > 0;
                return (
                  <tr key={vendor.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{vendor.name}</div>
                      {vendor.contactPerson && (
                        <div className="text-[11px] text-slate-400">Attn: {vendor.contactPerson}</div>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-slate-100 text-slate-700">
                        {vendor.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[11px] text-slate-500">
                      <div>{vendor.email || '-'}</div>
                      <div>{vendor.phone || ''}</div>
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-slate-800">
                      {formatCurrency(vendor.totalBilled, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-emerald-700">
                      {formatCurrency(vendor.totalPaid, currency)}
                    </td>
                    <td className="py-3 px-4 text-right font-bold">
                      {hasDue ? (
                        <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          {formatCurrency(vendor.netDue, currency)}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-normal">Settled ($0.00)</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedVendorFilter(vendor.id)}
                        className="text-xs text-indigo-600 hover:underline font-medium"
                      >
                        {vendor.invoicesCount} Bills
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenAddInvoice(vendor.id)}
                        className="inline-flex items-center gap-1 text-xs text-amber-700 hover:text-amber-800 font-medium px-2 py-1 bg-amber-50 hover:bg-amber-100 rounded border border-amber-200/60 transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Add Bill
                      </button>
                    </td>
                  </tr>
                );
              })}
              {vendorSummaries.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No vendors registered for this company yet. Click &quot;Add Vendor&quot; to begin.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. VENDOR INVOICES & PAYMENT DATES */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Vendor Invoices & Payment Schedule</h3>
            <p className="text-xs text-slate-500">Scheduled payment due dates and settlement records</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bill # or desc..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-amber-500 w-40 sm:w-48"
              />
            </div>

            {/* Vendor Filter */}
            <select
              value={selectedVendorFilter}
              onChange={(e) => setSelectedVendorFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
            >
              <option value="all">All Vendors</option>
              {vendorSummaries.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name}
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
              <option value="due">Unsettled / Due</option>
              <option value="overdue">Overdue Only</option>
              <option value="paid">Settled / Paid</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Vendor</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Issue Date</th>
                <th className="py-3 px-4">Payment Due Date</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4 text-right">Paid / Balance</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInvoices.map((inv) => {
                const vendor = vendorSummaries.find((v) => v.id === inv.vendorId);
                const badge = getStatusBadge(inv.status);
                const balance = inv.amount - (inv.paidAmount || 0);

                return (
                  <tr key={inv.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {vendor?.name || 'Unknown Vendor'}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-600">
                      {inv.description}
                    </td>
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {formatDate(inv.issueDate)}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 font-medium text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className={inv.status === 'overdue' ? 'text-rose-600 font-semibold' : ''}>
                          {formatDate(inv.paymentDueDate)}
                        </span>
                      </div>
                      {inv.paidDate && (
                        <div className="text-[10px] text-emerald-600">Paid on: {formatDate(inv.paidDate)}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(inv.amount, currency)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="text-emerald-700 font-medium">
                        Paid: {formatCurrency(inv.paidAmount || 0, currency)}
                      </div>
                      {balance > 0 && (
                        <div className="text-amber-700 font-bold text-[11px]">
                          Due: {formatCurrency(balance, currency)}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold border ${badge.bg} ${badge.textCol} ${badge.border}`}
                      >
                        {badge.text}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {inv.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => setSettlingInvoiceId(inv.id)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium transition-colors"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Mark Paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteVendorInvoice(inv.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete invoice"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No vendor invoices match your filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Confirm Payment & Date for Settle */}
      {settlingInvoiceId && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-sm w-full p-5 shadow-xl border border-slate-200">
            <h4 className="text-sm font-bold text-slate-900 mb-1">Confirm Vendor Payment</h4>
            <p className="text-xs text-slate-500 mb-4">
              Specify the date this vendor bill was settled to record in the general ledger.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Date</label>
                <input
                  type="date"
                  value={settleDate}
                  onChange={(e) => setSettleDate(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSettlingInvoiceId(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmSettle(settlingInvoiceId)}
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Confirm Full Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
