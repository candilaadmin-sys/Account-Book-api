export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'INR' | 'BDT' | 'JPY' | 'CAD' | 'AUD' | 'AED';

export interface Company {
  id: string;
  name: string;
  currency: CurrencyCode;
  taxNumber?: string;
  industry?: string;
  fiscalYearStart?: string;
  createdAt: string;
}

export type PaymentStatus = 'paid' | 'pending' | 'overdue' | 'partial';

export interface VendorInvoice {
  id: string;
  companyId: string;
  vendorId: string;
  invoiceNumber: string;
  description: string;
  amount: number;
  paidAmount: number;
  issueDate: string;
  paymentDueDate: string;
  paidDate?: string;
  status: PaymentStatus;
  category: string;
}

export interface Vendor {
  id: string;
  companyId: string;
  name: string;
  category: string;
  contactPerson?: string;
  email?: string;
  phone?: string;
  // Computed or aggregated
  totalBilled?: number;
  totalPaid?: number;
  netDue?: number;
}

export interface CustomerPayment {
  id: string;
  companyId: string;
  customerName: string;
  invoiceNumber: string;
  serviceOrProduct: string;
  totalAmount: number;
  amountReceived: number;
  paymentDate: string; // Expected or actual receipt date
  paymentMethod: 'Bank Transfer' | 'Credit Card' | 'Cash' | 'Cheque' | 'Stripe' | 'PayPal';
  status: PaymentStatus;
  notes?: string;
}

export interface SalaryRecord {
  id: string;
  companyId: string;
  employeeName: string;
  designation: string;
  department: string;
  monthYear: string; // e.g., "September 2026"
  baseSalary: number;
  bonus: number;
  deductions: number;
  netSalary: number;
  paymentDate: string;
  paymentMethod: 'Direct Deposit' | 'Bank Transfer' | 'Cheque' | 'Cash';
  status: PaymentStatus;
}

export interface InvestmentRecord {
  id: string;
  companyId: string;
  investorName: string;
  investmentType: 'Founder Equity' | 'Angel Investor' | 'Venture Capital' | 'Bank Loan' | 'Retained Earnings';
  amount: number;
  investmentDate: string;
  equityPercentage?: number;
  termsOrNotes?: string;
}

export type TransactionType = 'customer_payment' | 'vendor_payment' | 'salary' | 'investment' | 'operating_expense';

export interface GeneralLedgerEntry {
  id: string;
  companyId: string;
  date: string;
  title: string;
  category: string;
  type: TransactionType;
  inflow: number;  // Cash coming in (Revenue, Investment)
  outflow: number; // Cash going out (Vendor, Salary, Expense)
  referenceId?: string;
  referenceType?: 'customer' | 'vendor' | 'salary' | 'investment' | 'other';
  notes?: string;
}

export interface CompanyFinancialSummary {
  totalRevenue: number;
  totalInvest: number;
  totalSalary: number;
  totalVendorPaid: number;
  totalVendorDue: number;
  totalOperatingExpense: number;
  totalCustomerReceivable: number;
  totalProfit: number;
  netCashFlow: number;
  profitMarginPercent: number;
}

export interface AccountBookBackup {
  version: string;
  exportedAt: string;
  companyName: string;
  companyId: string;
  currency: CurrencyCode;
  companies: Company[];
  investments: InvestmentRecord[];
  salaries: SalaryRecord[];
  vendors: Vendor[];
  vendorInvoices: VendorInvoice[];
  customerPayments: CustomerPayment[];
  ledgerEntries: GeneralLedgerEntry[];
  summary?: CompanyFinancialSummary;
}
