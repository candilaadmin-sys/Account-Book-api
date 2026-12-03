import React, { useState, useMemo } from 'react';
import {
  Receipt,
  Plus,
  Search,
  CheckCircle2,
  Calendar,
  DollarSign,
  AlertTriangle,
  CreditCard,
  Trash2,
  ArrowDownLeft,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate, getStatusBadge } from '../utils/formatters';

interface CustomerPaymentSectionProps {
  onOpenAddCustomerPayment: () => void;
}

export const CustomerPaymentSection: React.FC<CustomerPaymentSectionProps> = ({
  onOpenAddCustomerPayment,
}) => {
  const {
    customerPayments,
    recordCustomerReceipt,
    deleteCustomerPayment,
    currency,
  } = useAccountBook();

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Settle / collect receipt modal
  const [receivingPaymentId, setReceivingPaymentId] = useState<string | null>(null);
  const [receivedAmount, setReceivedAmount] = useState<string>('');
  const [receiptDate, setReceiptDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  // Filtered customer payments
  const filteredPayments = useMemo(() => {
    return customerPayments.filter((cp) => {
      const matchesStatus =
        statusFilter === 'all' ||
        cp.status === statusFilter ||
        (statusFilter === 'uncollected' && cp.status !== 'paid');

      const matchesSearch =
        cp.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cp.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cp.serviceOrProduct.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [customerPayments, statusFilter, searchQuery]);

  // Aggregate customer metrics
  const totalBilled = customerPayments.reduce((acc, c) => acc + c.totalAmount, 0);
  const totalCollected = customerPayments.reduce((acc, c) => acc + c.amountReceived, 0);
  const totalOutstanding = Math.max(0, totalBilled - totalCollected);

  const selectedForReceipt = customerPayments.find((c) => c.id === receivingPaymentId);

  const handleOpenReceiptModal = (paymentId: string) => {
    const item = customerPayments.find((c) => c.id === paymentId);
    if (!item) return;
    const remaining = item.totalAmount - (item.amountReceived || 0);
    setReceivingPaymentId(paymentId);
    setReceivedAmount(remaining.toString());
    setReceiptDate(new Date().toISOString().split('T')[0]);
  };

  const handleConfirmReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingPaymentId) return;
    const parsedAmount = parseFloat(receivedAmount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    recordCustomerReceipt(receivingPaymentId, parsedAmount, receiptDate);
    setReceivingPaymentId(null);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner with Stats & Actions */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-blue-50 text-blue-600">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Customer Payment List & Receivables</h2>
                <p className="text-xs text-slate-500">Track client billings, expected payment dates, and earned revenue</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-add-customer-payment"
              type="button"
              onClick={onOpenAddCustomerPayment}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Customer Invoice / Payment
            </button>
          </div>
        </div>

        {/* 3 Summary Badges */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
            <span className="text-xs text-slate-500">Total Billed to Clients</span>
            <div className="text-lg font-bold text-slate-900 mt-0.5">{formatCurrency(totalBilled, currency)}</div>
          </div>
          <div className="bg-emerald-50/60 rounded-lg p-3 border border-emerald-100">
            <span className="text-xs text-emerald-700 font-semibold">Total Revenue Collected</span>
            <div className="text-lg font-bold text-emerald-800 mt-0.5">{formatCurrency(totalCollected, currency)}</div>
          </div>
          <div className="bg-blue-50/60 rounded-lg p-3 border border-blue-200">
            <span className="text-xs text-blue-800 font-semibold">Outstanding Receivables</span>
            <div className="text-lg font-bold text-blue-900 mt-0.5">{formatCurrency(totalOutstanding, currency)}</div>
          </div>
        </div>
      </div>

      {/* Customer Payment List Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Customer Invoices & Payment Registry</h3>
            <p className="text-xs text-slate-500">View payment schedules, payment channels, and receipt verification</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search customer, invoice..."
                className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 w-48 sm:w-56"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none"
            >
              <option value="all">All Payment Statuses</option>
              <option value="uncollected">Uncollected / Pending</option>
              <option value="overdue">Overdue</option>
              <option value="partial">Partial Received</option>
              <option value="paid">Paid in Full</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Invoice #</th>
                <th className="py-3 px-4">Customer Name</th>
                <th className="py-3 px-4">Service / Product</th>
                <th className="py-3 px-4">Payment Date</th>
                <th className="py-3 px-4">Method</th>
                <th className="py-3 px-4 text-right">Total Invoiced</th>
                <th className="py-3 px-4 text-right">Collected / Due</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPayments.map((cp) => {
                const badge = getStatusBadge(cp.status);
                const pending = cp.totalAmount - (cp.amountReceived || 0);

                return (
                  <tr key={cp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-800">
                      {cp.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 font-medium text-slate-900">
                      {cp.customerName}
                    </td>
                    <td className="py-3 px-4 max-w-xs truncate text-slate-600">
                      {cp.serviceOrProduct}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-1 font-medium text-slate-800">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span className={cp.status === 'overdue' ? 'text-rose-600 font-semibold' : ''}>
                          {formatDate(cp.paymentDate)}
                        </span>
                      </div>
                      {cp.status === 'overdue' && (
                        <span className="text-[10px] text-rose-500 font-semibold">Payment Past Due</span>
                      )}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px]">
                        <CreditCard className="w-3 h-3 text-slate-500" />
                        {cp.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 whitespace-nowrap">
                      {formatCurrency(cp.totalAmount, currency)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="text-emerald-700 font-bold">
                        {formatCurrency(cp.amountReceived, currency)}
                      </div>
                      {pending > 0 && (
                        <div className="text-blue-700 font-medium text-[11px]">
                          Due: {formatCurrency(pending, currency)}
                        </div>
                      )}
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
                        {cp.status !== 'paid' && (
                          <button
                            type="button"
                            onClick={() => handleOpenReceiptModal(cp.id)}
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium transition-colors"
                          >
                            <ArrowDownLeft className="w-3 h-3" /> Record Receipt
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteCustomerPayment(cp.id)}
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
              {filteredPayments.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-400">
                    No customer payments found. Click &quot;Add Customer Invoice / Payment&quot; to log a client sale.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Customer Receipt */}
      {receivingPaymentId && selectedForReceipt && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleConfirmReceipt}
            className="bg-white rounded-xl max-w-sm w-full p-5 shadow-xl border border-slate-200"
          >
            <h4 className="text-sm font-bold text-slate-900 mb-1">Record Customer Payment Receipt</h4>
            <p className="text-xs text-slate-500 mb-4">
              Collecting payment for <strong className="text-slate-800">{selectedForReceipt.customerName}</strong> ({selectedForReceipt.invoiceNumber}).
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount Collected ({currency})</label>
                <div className="relative">
                  <DollarSign className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    step="0.01"
                    required
                    min="0.01"
                    max={selectedForReceipt.totalAmount - selectedForReceipt.amountReceived}
                    value={receivedAmount}
                    onChange={(e) => setReceivedAmount(e.target.value)}
                    className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
                <div className="text-[11px] text-slate-500 mt-1">
                  Remaining unpaid: {formatCurrency(selectedForReceipt.totalAmount - selectedForReceipt.amountReceived, currency)}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Receipt Date</label>
                <input
                  type="date"
                  required
                  value={receiptDate}
                  onChange={(e) => setReceiptDate(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReceivingPaymentId(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Receipt & Update Ledger
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
