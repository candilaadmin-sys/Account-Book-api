import React, { useState } from 'react';
import {
  X,
  Receipt,
  Building2,
  Users,
  Landmark,
  FileText,
  DollarSign,
  Calendar,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { CurrencyCode, PaymentStatus } from '../types';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'customer' | 'vendor' | 'salary' | 'investment' | 'expense';
  defaultVendorId?: string;
}

export const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'customer',
  defaultVendorId,
}) => {
  const {
    vendors,
    addCustomerPayment,
    addVendorInvoice,
    addSalaryRecord,
    addInvestmentRecord,
    addLedgerEntry,
    currency,
  } = useAccountBook();

  const [activeTab, setActiveTab] = useState<'customer' | 'vendor' | 'salary' | 'investment' | 'expense'>(
    initialTab
  );

  const today = new Date().toISOString().split('T')[0];

  // Customer Form State
  const [customerName, setCustomerName] = useState('');
  const [customerInvoiceNum, setCustomerInvoiceNum] = useState(`INV-${Date.now().toString().slice(-4)}`);
  const [serviceOrProduct, setServiceOrProduct] = useState('');
  const [customerTotalAmount, setCustomerTotalAmount] = useState('');
  const [customerReceivedAmount, setCustomerReceivedAmount] = useState('');
  const [customerPaymentDate, setCustomerPaymentDate] = useState(today);
  const [customerMethod, setCustomerMethod] = useState<any>('Bank Transfer');
  const [customerNotes, setCustomerNotes] = useState('');

  // Vendor Bill Form State
  const [vendorId, setVendorId] = useState(defaultVendorId || (vendors[0]?.id || ''));
  const [vendorInvoiceNum, setVendorInvoiceNum] = useState(`BILL-${Date.now().toString().slice(-4)}`);
  const [vendorDescription, setVendorDescription] = useState('');
  const [vendorCategory, setVendorCategory] = useState('Operations & Supplies');
  const [vendorAmount, setVendorAmount] = useState('');
  const [vendorPaidAmount, setVendorPaidAmount] = useState('');
  const [vendorDueDate, setVendorDueDate] = useState(today);
  const [vendorPaidDate, setVendorPaidDate] = useState(today);

  // Salary Form State
  const [empName, setEmpName] = useState('');
  const [empDesignation, setEmpDesignation] = useState('');
  const [empDept, setEmpDept] = useState('Operations');
  const [empPeriod, setEmpPeriod] = useState(
    new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })
  );
  const [baseSalary, setBaseSalary] = useState('');
  const [bonus, setBonus] = useState('0');
  const [deductions, setDeductions] = useState('0');
  const [salaryPaymentDate, setSalaryPaymentDate] = useState(today);
  const [salaryMethod, setSalaryMethod] = useState<any>('Direct Deposit');
  const [salaryStatus, setSalaryStatus] = useState<PaymentStatus>('paid');

  // Investment Form State
  const [investorName, setInvestorName] = useState('');
  const [investmentType, setInvestmentType] = useState<any>('Founder Equity');
  const [investAmount, setInvestAmount] = useState('');
  const [investDate, setInvestDate] = useState(today);
  const [equityPercentage, setEquityPercentage] = useState('');
  const [investNotes, setInvestNotes] = useState('');

  // General Expense State
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Office & Utilities');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDate, setExpenseDate] = useState(today);
  const [expenseNotes, setExpenseNotes] = useState('');

  if (!isOpen) return null;

  const handleSubmitCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    const total = parseFloat(customerTotalAmount) || 0;
    const received = parseFloat(customerReceivedAmount) || 0;
    let status: PaymentStatus = 'pending';
    if (received >= total && total > 0) status = 'paid';
    else if (received > 0) status = 'partial';

    addCustomerPayment({
      customerName,
      invoiceNumber: customerInvoiceNum,
      serviceOrProduct,
      totalAmount: total,
      amountReceived: received,
      paymentDate: customerPaymentDate,
      paymentMethod: customerMethod,
      status,
      notes: customerNotes,
    });
    onClose();
  };

  const handleSubmitVendor = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(vendorAmount) || 0;
    const paid = parseFloat(vendorPaidAmount) || 0;
    let status: PaymentStatus = 'pending';
    if (paid >= amount && amount > 0) status = 'paid';
    else if (paid > 0) status = 'partial';
    else if (new Date(vendorDueDate) < new Date()) status = 'overdue';

    addVendorInvoice({
      vendorId,
      invoiceNumber: vendorInvoiceNum,
      description: vendorDescription,
      amount,
      paidAmount: paid,
      issueDate: today,
      paymentDueDate: vendorDueDate,
      paidDate: paid > 0 ? vendorPaidDate : undefined,
      status,
      category: vendorCategory,
    });
    onClose();
  };

  const handleSubmitSalary = (e: React.FormEvent) => {
    e.preventDefault();
    const base = parseFloat(baseSalary) || 0;
    const b = parseFloat(bonus) || 0;
    const d = parseFloat(deductions) || 0;
    const net = Math.max(0, base + b - d);

    addSalaryRecord({
      employeeName: empName,
      designation: empDesignation,
      department: empDept,
      monthYear: empPeriod,
      baseSalary: base,
      bonus: b,
      deductions: d,
      netSalary: net,
      paymentDate: salaryPaymentDate,
      paymentMethod: salaryMethod,
      status: salaryStatus,
    });
    onClose();
  };

  const handleSubmitInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(investAmount) || 0;
    const eq = equityPercentage ? parseFloat(equityPercentage) : undefined;

    addInvestmentRecord({
      investorName,
      investmentType,
      amount,
      investmentDate: investDate,
      equityPercentage: eq,
      termsOrNotes: investNotes,
    });
    onClose();
  };

  const handleSubmitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseFloat(expenseAmount) || 0;

    addLedgerEntry({
      date: expenseDate,
      title: expenseTitle,
      category: expenseCategory,
      type: 'operating_expense',
      inflow: 0,
      outflow: amount,
      notes: expenseNotes,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 my-8">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Record Account Book Entry</h3>
            <p className="text-xs text-slate-500">Add client payment, vendor bill, payroll salary, or investment</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl my-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('customer')}
            className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'customer' ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" /> Customer
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('vendor')}
            className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'vendor' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" /> Vendor
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('salary')}
            className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'salary' ? 'bg-white text-violet-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Salary
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('investment')}
            className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'investment' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" /> Invest
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('expense')}
            className={`flex-1 py-1.5 rounded-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'expense' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> OpEx
          </button>
        </div>

        {/* 1. Customer Form */}
        {activeTab === 'customer' && (
          <form onSubmit={handleSubmitCustomer} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Customer / Client Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g., Acme Global Ltd"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Reference #</label>
                <input
                  type="text"
                  required
                  value={customerInvoiceNum}
                  onChange={(e) => setCustomerInvoiceNum(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Service / Goods Description</label>
              <input
                type="text"
                required
                value={serviceOrProduct}
                onChange={(e) => setServiceOrProduct(e.target.value)}
                placeholder="e.g., Annual Consulting Retainer or Freight Dispatch"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Invoice ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  value={customerTotalAmount}
                  onChange={(e) => {
                    setCustomerTotalAmount(e.target.value);
                    if (!customerReceivedAmount) setCustomerReceivedAmount(e.target.value);
                  }}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount Received Today ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={customerReceivedAmount}
                  onChange={(e) => setCustomerReceivedAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none font-semibold text-emerald-700"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Date (Expected/Received)</label>
                <input
                  type="date"
                  required
                  value={customerPaymentDate}
                  onChange={(e) => setCustomerPaymentDate(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                <select
                  value={customerMethod}
                  onChange={(e) => setCustomerMethod(e.target.value as any)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="Bank Transfer">Bank Transfer (ACH/Wire)</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                  <option value="Stripe">Stripe</option>
                  <option value="PayPal">PayPal</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes</label>
              <input
                type="text"
                value={customerNotes}
                onChange={(e) => setCustomerNotes(e.target.value)}
                placeholder="Optional notes, PO number, milestones"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
              >
                Save Customer Payment Record
              </button>
            </div>
          </form>
        )}

        {/* 2. Vendor Bill Form */}
        {activeTab === 'vendor' && (
          <form onSubmit={handleSubmitVendor} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Vendor</label>
                <select
                  required
                  value={vendorId}
                  onChange={(e) => setVendorId(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                >
                  {vendors.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.category})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Vendor Bill / Ref #</label>
                <input
                  type="text"
                  required
                  value={vendorInvoiceNum}
                  onChange={(e) => setVendorInvoiceNum(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={vendorCategory}
                  onChange={(e) => setVendorCategory(e.target.value)}
                  placeholder="e.g. Fuel, Cloud Hosting, Rent"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Due Date</label>
                <input
                  type="date"
                  required
                  value={vendorDueDate}
                  onChange={(e) => setVendorDueDate(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
              <input
                type="text"
                required
                value={vendorDescription}
                onChange={(e) => setVendorDescription(e.target.value)}
                placeholder="e.g. Server hosting, bulk diesel, legal retainers"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Total Bill Amount ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  value={vendorAmount}
                  onChange={(e) => setVendorAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Disbursed / Paid Today ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={vendorPaidAmount}
                  onChange={(e) => setVendorPaidAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-amber-500 focus:outline-none font-semibold text-rose-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-lg shadow-xs"
              >
                Save Vendor Bill & Schedule Date
              </button>
            </div>
          </form>
        )}

        {/* 3. Salary Form */}
        {activeTab === 'salary' && (
          <form onSubmit={handleSubmitSalary} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Employee Name</label>
                <input
                  type="text"
                  required
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  placeholder="e.g., Jennifer Wu"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Designation</label>
                <input
                  type="text"
                  required
                  value={empDesignation}
                  onChange={(e) => setEmpDesignation(e.target.value)}
                  placeholder="e.g., Account Executive"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
                <input
                  type="text"
                  required
                  value={empDept}
                  onChange={(e) => setEmpDept(e.target.value)}
                  placeholder="Operations, Sales, Engineering"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Pay Period</label>
                <input
                  type="text"
                  required
                  value={empPeriod}
                  onChange={(e) => setEmpPeriod(e.target.value)}
                  placeholder="e.g., September 2026"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Base Salary</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0"
                  value={baseSalary}
                  onChange={(e) => setBaseSalary(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Bonus</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={bonus}
                  onChange={(e) => setBonus(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none text-emerald-600"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Deductions (Tax/Ins)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={deductions}
                  onChange={(e) => setDeductions(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none text-rose-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Payment Date</label>
                <input
                  type="date"
                  required
                  value={salaryPaymentDate}
                  onChange={(e) => setSalaryPaymentDate(e.target.value)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Method</label>
                <select
                  value={salaryMethod}
                  onChange={(e) => setSalaryMethod(e.target.value as any)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none"
                >
                  <option value="Direct Deposit">Direct Deposit</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cheque">Cheque</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Status</label>
                <select
                  value={salaryStatus}
                  onChange={(e) => setSalaryStatus(e.target.value as PaymentStatus)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-violet-500 focus:outline-none font-semibold"
                >
                  <option value="paid">Paid (Disbursed)</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 rounded-lg shadow-xs"
              >
                Save Salary Record
              </button>
            </div>
          </form>
        )}

        {/* 4. Investment Form */}
        {activeTab === 'investment' && (
          <form onSubmit={handleSubmitInvestment} className="space-y-3.5">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Investor / Contributor</label>
                <input
                  type="text"
                  required
                  value={investorName}
                  onChange={(e) => setInvestorName(e.target.value)}
                  placeholder="e.g., Summit Ventures LLC"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Funding Type</label>
                <select
                  value={investmentType}
                  onChange={(e) => setInvestmentType(e.target.value as any)}
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="Founder Equity">Founder Equity</option>
                  <option value="Angel Investor">Angel Investor</option>
                  <option value="Venture Capital">Venture Capital</option>
                  <option value="Bank Loan">Bank Loan / Credit Line</option>
                  <option value="Retained Earnings">Retained Earnings</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Capital Invested ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="1"
                  value={investAmount}
                  onChange={(e) => setInvestAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none font-bold text-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Equity % (if any)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={equityPercentage}
                  onChange={(e) => setEquityPercentage(e.target.value)}
                  placeholder="e.g., 10"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Deposit Date</label>
              <input
                type="date"
                required
                value={investDate}
                onChange={(e) => setInvestDate(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Terms / Purpose</label>
              <input
                type="text"
                value={investNotes}
                onChange={(e) => setInvestNotes(e.target.value)}
                placeholder="e.g., Series Seed Round for marketing and hiring"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
              >
                Record Capital Investment
              </button>
            </div>
          </form>
        )}

        {/* 5. General Expense Form */}
        {activeTab === 'expense' && (
          <form onSubmit={handleSubmitExpense} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Expense Title</label>
              <input
                type="text"
                required
                value={expenseTitle}
                onChange={(e) => setExpenseTitle(e.target.value)}
                placeholder="e.g., Electricity & Water Utility Bill"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-slate-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                <input
                  type="text"
                  required
                  value={expenseCategory}
                  onChange={(e) => setExpenseCategory(e.target.value)}
                  placeholder="Utilities, Legal, Marketing"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-slate-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Amount ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  min="0.01"
                  value={expenseAmount}
                  onChange={(e) => setExpenseAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-slate-500 focus:outline-none font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-slate-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Notes</label>
              <input
                type="text"
                value={expenseNotes}
                onChange={(e) => setExpenseNotes(e.target.value)}
                placeholder="Optional notes or receipt reference"
                className="w-full text-xs p-2 rounded-lg border border-slate-300 focus:ring-1 focus:ring-slate-500 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-lg shadow-xs"
              >
                Save Operating Outflow
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
