import React from 'react';
import { X, Printer, Building2, CheckCircle2, Cloud } from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { formatCurrency, formatDate } from '../utils/formatters';

interface PrintReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenGoogleDrive?: () => void;
}

export const PrintReportModal: React.FC<PrintReportModalProps> = ({
  isOpen,
  onClose,
  onOpenGoogleDrive,
}) => {
  const {
    activeCompany,
    financialSummary,
    currency,
    vendorSummaries,
    customerPayments,
    salaries,
    investments,
  } = useAccountBook();

  if (!isOpen) return null;

  const handleTriggerPrint = () => {
    window.print();
  };

  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-2xl max-w-3xl w-full p-8 shadow-2xl border border-slate-200 my-8 print:border-none print:shadow-none print:m-0 print:p-0 print:max-w-none">
        {/* Modal Controls (Hidden in print) */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 print:hidden mb-6">
          <h3 className="text-base font-bold text-slate-900">Official Account Statement & Ledger Report</h3>
          <div className="flex items-center gap-2">
            {onOpenGoogleDrive && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenGoogleDrive();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors"
                title="Save Report to Google Drive"
              >
                <Cloud className="w-3.5 h-3.5 text-blue-600" />
                Save to Drive
              </button>
            )}
            <button
              type="button"
              onClick={handleTriggerPrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-400" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="space-y-6 text-slate-900">
          {/* Header */}
          <div className="flex justify-between items-start border-b pb-6 border-slate-200">
            <div>
              <h1 className="text-2xl font-black tracking-tight text-slate-900 uppercase">
                {activeCompany.name}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Tax/Reg ID: {activeCompany.taxNumber || 'N/A'} • Sector: {activeCompany.industry || 'Commercial Enterprise'}
              </p>
              <p className="text-xs text-slate-400">Statement Generated on: {currentDate}</p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-slate-100 font-mono font-bold text-xs rounded text-slate-800">
                AUDIT STATEMENT
              </span>
              <div className="text-xs text-slate-500 mt-1">Base Currency: {currency}</div>
            </div>
          </div>

          {/* Core Balance Sheet Matrix */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Executive Summary</h4>
            <div className="grid grid-cols-3 gap-4 text-xs border border-slate-200 rounded-lg p-4 bg-slate-50/50">
              <div>
                <span className="text-slate-500">Total Profit (Net)</span>
                <div className={`text-lg font-bold ${financialSummary.totalProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {formatCurrency(financialSummary.totalProfit, currency)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">Margin: {financialSummary.profitMarginPercent.toFixed(1)}%</div>
              </div>

              <div>
                <span className="text-slate-500">Total Capital Injected</span>
                <div className="text-lg font-bold text-indigo-900">
                  {formatCurrency(financialSummary.totalInvest, currency)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{investments.length} Investor Tranches</div>
              </div>

              <div>
                <span className="text-slate-500">Total Payroll Disbursed</span>
                <div className="text-lg font-bold text-violet-900">
                  {formatCurrency(financialSummary.totalSalary, currency)}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">{salaries.length} Employee Records</div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <span className="text-slate-500">Customer Revenue Collected</span>
                <div className="text-base font-bold text-slate-900">
                  {formatCurrency(financialSummary.totalRevenue, currency)}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <span className="text-slate-500">Net Vendor Due (Payable)</span>
                <div className="text-base font-bold text-amber-700">
                  {formatCurrency(financialSummary.totalVendorDue, currency)}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200">
                <span className="text-slate-500">Outstanding Customer Receivables</span>
                <div className="text-base font-bold text-blue-800">
                  {formatCurrency(financialSummary.totalCustomerReceivable, currency)}
                </div>
              </div>
            </div>
          </div>

          {/* Net Vendor Status */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Vendor Accounts Payable (Net List)</h4>
            <table className="w-full text-left text-xs border border-slate-200 rounded">
              <thead className="bg-slate-100 text-slate-700 font-semibold">
                <tr>
                  <th className="p-2">Vendor Name</th>
                  <th className="p-2">Category</th>
                  <th className="p-2 text-right">Total Billed</th>
                  <th className="p-2 text-right">Total Paid</th>
                  <th className="p-2 text-right">Net Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {vendorSummaries.map((v) => (
                  <tr key={v.id}>
                    <td className="p-2 font-medium">{v.name}</td>
                    <td className="p-2 text-slate-500">{v.category}</td>
                    <td className="p-2 text-right">{formatCurrency(v.totalBilled, currency)}</td>
                    <td className="p-2 text-right text-emerald-700">{formatCurrency(v.totalPaid, currency)}</td>
                    <td className="p-2 text-right font-bold text-amber-800">{formatCurrency(v.netDue, currency)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Customer Receivables */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Customer Receivables & Collection Schedule</h4>
            <table className="w-full text-left text-xs border border-slate-200 rounded">
              <thead className="bg-slate-100 text-slate-700 font-semibold">
                <tr>
                  <th className="p-2">Customer</th>
                  <th className="p-2">Invoice #</th>
                  <th className="p-2">Payment Date</th>
                  <th className="p-2 text-right">Amount</th>
                  <th className="p-2 text-right">Received</th>
                  <th className="p-2 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customerPayments.map((c) => (
                  <tr key={c.id}>
                    <td className="p-2 font-medium">{c.customerName}</td>
                    <td className="p-2 font-mono text-[11px]">{c.invoiceNumber}</td>
                    <td className="p-2">{formatDate(c.paymentDate)}</td>
                    <td className="p-2 text-right">{formatCurrency(c.totalAmount, currency)}</td>
                    <td className="p-2 text-right text-emerald-700">{formatCurrency(c.amountReceived, currency)}</td>
                    <td className="p-2 text-center capitalize">{c.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer certification */}
          <div className="pt-6 border-t border-slate-200 text-[11px] text-slate-400 flex justify-between items-center">
            <span>Prepared and verified from Company Account Book ledger.</span>
            <span>Authorized Signatory: _________________________</span>
          </div>
        </div>
      </div>
    </div>
  );
};
