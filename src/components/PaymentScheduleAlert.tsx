import React from 'react';
import { Calendar, AlertTriangle, ArrowUpRight, ArrowDownLeft, CheckCircle2 } from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate } from '../utils/formatters';

interface PaymentScheduleAlertProps {
  onOpenVendorPayModal?: (invoiceId: string) => void;
  onOpenCustomerReceiptModal?: (paymentId: string) => void;
}

export const PaymentScheduleAlert: React.FC<PaymentScheduleAlertProps> = ({
  onOpenVendorPayModal,
  onOpenCustomerReceiptModal,
}) => {
  const { vendorInvoices, customerPayments, vendors, currency } = useAccountBook();

  // Find upcoming or overdue vendor invoices
  const pendingVendorInvoices = vendorInvoices
    .filter((inv) => inv.status !== 'paid')
    .sort((a, b) => new Date(a.paymentDueDate).getTime() - new Date(b.paymentDueDate).getTime())
    .slice(0, 3);

  // Find pending or overdue customer receipts
  const pendingCustomerReceipts = customerPayments
    .filter((cp) => cp.status !== 'paid')
    .sort((a, b) => new Date(a.paymentDate).getTime() - new Date(b.paymentDate).getTime())
    .slice(0, 3);

  if (pendingVendorInvoices.length === 0 && pendingCustomerReceipts.length === 0) {
    return null;
  }

  return (
    <div id="payment-schedule-alert" className="bg-slate-900 text-white rounded-xl p-4 shadow-sm border border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-slate-100">Critical Payment Dates & Action Queue</h2>
            <p className="text-xs text-slate-400">Manage upcoming vendor disbursements & customer collection targets</p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-xs text-slate-400">
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-rose-500"></span> Overdue</span>
          <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400"></span> Upcoming</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-3">
        {/* Left: Vendor Bills Due */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ArrowUpRight className="w-3.5 h-3.5 text-rose-400" />
              Vendor Bills Due for Payment
            </span>
            <span className="text-xs text-slate-400">{pendingVendorInvoices.length} pending</span>
          </div>

          <div className="space-y-2">
            {pendingVendorInvoices.map((inv) => {
              const vendor = vendors.find((v) => v.id === inv.vendorId);
              const due = inv.amount - (inv.paidAmount || 0);
              const isOverdue = inv.status === 'overdue' || new Date(inv.paymentDueDate) < new Date();

              return (
                <div
                  key={inv.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs hover:border-slate-600 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100 truncate">{vendor?.name || 'Vendor'}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-700 text-slate-300">
                        {inv.invoiceNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-slate-400 text-[11px]">
                      <span className={isOverdue ? 'text-rose-400 font-medium' : 'text-slate-300'}>
                        Due Date: {formatDate(inv.paymentDueDate)}
                      </span>
                      {isOverdue && (
                        <span className="inline-flex items-center gap-0.5 text-rose-400">
                          <AlertTriangle className="w-3 h-3" /> Overdue
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-bold text-slate-100">{formatCurrency(due, currency)}</div>
                      {inv.paidAmount > 0 && (
                        <div className="text-[10px] text-emerald-400">Paid: {formatCurrency(inv.paidAmount, currency)}</div>
                      )}
                    </div>
                    {onOpenVendorPayModal && (
                      <button
                        type="button"
                        onClick={() => onOpenVendorPayModal(inv.id)}
                        className="px-2.5 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-medium transition-colors text-xs"
                      >
                        Pay
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Customer Payments Expected */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
              Customer Receipts Expected / Overdue
            </span>
            <span className="text-xs text-slate-400">{pendingCustomerReceipts.length} pending</span>
          </div>

          <div className="space-y-2">
            {pendingCustomerReceipts.map((cp) => {
              const pendingAmount = cp.totalAmount - (cp.amountReceived || 0);
              const isOverdue = cp.status === 'overdue' || new Date(cp.paymentDate) < new Date();

              return (
                <div
                  key={cp.id}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-800/80 border border-slate-700/60 text-xs hover:border-slate-600 transition-colors"
                >
                  <div className="min-w-0 flex-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-100 truncate">{cp.customerName}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-700 text-slate-300">
                        {cp.invoiceNumber}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 text-slate-400 text-[11px]">
                      <span className={isOverdue ? 'text-amber-400 font-medium' : 'text-slate-300'}>
                        Payment Date: {formatDate(cp.paymentDate)}
                      </span>
                      {cp.status === 'partial' && (
                        <span className="px-1 rounded bg-blue-900/60 text-blue-300 text-[10px]">Partial</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="font-bold text-emerald-400">{formatCurrency(pendingAmount, currency)}</div>
                      <div className="text-[10px] text-slate-400">Total: {formatCurrency(cp.totalAmount, currency)}</div>
                    </div>
                    {onOpenCustomerReceiptModal && (
                      <button
                        type="button"
                        onClick={() => onOpenCustomerReceiptModal(cp.id)}
                        className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition-colors text-xs flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3 h-3" /> Settle
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
