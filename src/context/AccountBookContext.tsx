import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import {
  Company,
  Vendor,
  VendorInvoice,
  CustomerPayment,
  SalaryRecord,
  InvestmentRecord,
  GeneralLedgerEntry,
  CompanyFinancialSummary,
  CurrencyCode,
  AccountBookBackup,
} from '../types';
import {
  INITIAL_COMPANIES,
  INITIAL_INVESTMENTS,
  INITIAL_SALARIES,
  INITIAL_VENDORS,
  INITIAL_VENDOR_INVOICES,
  INITIAL_CUSTOMER_PAYMENTS,
  INITIAL_LEDGER_ENTRIES,
} from '../data/mockData';

interface AccountBookContextType {
  companies: Company[];
  activeCompany: Company;
  setActiveCompanyId: (id: string) => void;
  addCompany: (company: Omit<Company, 'id' | 'createdAt'>) => void;
  updateCompany: (company: Company) => void;
  deleteCompany: (id: string) => void;

  vendors: Vendor[];
  vendorInvoices: VendorInvoice[];
  addVendor: (vendor: Omit<Vendor, 'id' | 'companyId'>) => void;
  addVendorInvoice: (invoice: Omit<VendorInvoice, 'id' | 'companyId'>) => void;
  markVendorInvoicePaid: (invoiceId: string, paymentDate?: string) => void;
  deleteVendorInvoice: (invoiceId: string) => void;

  customerPayments: CustomerPayment[];
  addCustomerPayment: (payment: Omit<CustomerPayment, 'id' | 'companyId'>) => void;
  recordCustomerReceipt: (paymentId: string, amount: number, receivedDate: string) => void;
  deleteCustomerPayment: (paymentId: string) => void;

  salaries: SalaryRecord[];
  addSalaryRecord: (record: Omit<SalaryRecord, 'id' | 'companyId'>) => void;
  markSalaryPaid: (salaryId: string, paymentDate?: string) => void;
  deleteSalaryRecord: (salaryId: string) => void;

  investments: InvestmentRecord[];
  addInvestmentRecord: (record: Omit<InvestmentRecord, 'id' | 'companyId'>) => void;
  deleteInvestmentRecord: (investmentId: string) => void;

  ledgerEntries: GeneralLedgerEntry[];
  addLedgerEntry: (entry: Omit<GeneralLedgerEntry, 'id' | 'companyId'>) => void;
  deleteLedgerEntry: (entryId: string) => void;

  financialSummary: CompanyFinancialSummary;
  vendorSummaries: (Vendor & { totalBilled: number; totalPaid: number; netDue: number; invoicesCount: number })[];

  getBackupSnapshot: () => AccountBookBackup;
  restoreBackupSnapshot: (backup: AccountBookBackup) => void;

  resetAllData: () => void;
  currency: CurrencyCode;
  setCompanyCurrency: (currency: CurrencyCode) => void;
}

const STORAGE_PREFIX = 'account_book_v2_';

const AccountBookContext = createContext<AccountBookContextType | null>(null);

export const AccountBookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Companies
  const [companies, setCompanies] = useState<Company[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}companies`);
    return saved ? JSON.parse(saved) : INITIAL_COMPANIES;
  });

  const [activeCompanyId, setActiveCompanyId] = useState<string>(() => {
    const savedId = localStorage.getItem(`${STORAGE_PREFIX}active_company_id`);
    if (savedId && companies.some((c) => c.id === savedId)) return savedId;
    return companies[0]?.id || 'comp_1';
  });

  // Investments
  const [investments, setInvestments] = useState<InvestmentRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}investments`);
    return saved ? JSON.parse(saved) : INITIAL_INVESTMENTS;
  });

  // Salaries
  const [salaries, setSalaries] = useState<SalaryRecord[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}salaries`);
    return saved ? JSON.parse(saved) : INITIAL_SALARIES;
  });

  // Vendors
  const [vendors, setVendors] = useState<Vendor[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}vendors`);
    return saved ? JSON.parse(saved) : INITIAL_VENDORS;
  });

  // Vendor Invoices
  const [vendorInvoices, setVendorInvoices] = useState<VendorInvoice[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}vendor_invoices`);
    return saved ? JSON.parse(saved) : INITIAL_VENDOR_INVOICES;
  });

  // Customer Payments
  const [customerPayments, setCustomerPayments] = useState<CustomerPayment[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}customer_payments`);
    return saved ? JSON.parse(saved) : INITIAL_CUSTOMER_PAYMENTS;
  });

  // Ledger Entries
  const [ledgerEntries, setLedgerEntries] = useState<GeneralLedgerEntry[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_PREFIX}ledger_entries`);
    return saved ? JSON.parse(saved) : INITIAL_LEDGER_ENTRIES;
  });

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}companies`, JSON.stringify(companies));
  }, [companies]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}active_company_id`, activeCompanyId);
  }, [activeCompanyId]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}investments`, JSON.stringify(investments));
  }, [investments]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}salaries`, JSON.stringify(salaries));
  }, [salaries]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}vendors`, JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}vendor_invoices`, JSON.stringify(vendorInvoices));
  }, [vendorInvoices]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}customer_payments`, JSON.stringify(customerPayments));
  }, [customerPayments]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_PREFIX}ledger_entries`, JSON.stringify(ledgerEntries));
  }, [ledgerEntries]);

  // Active Company Object
  const activeCompany = useMemo(() => {
    const found = companies.find((c) => c.id === activeCompanyId);
    return (
      found ||
      companies[0] || {
        id: 'comp_default',
        name: 'My Business Entity',
        currency: 'USD' as CurrencyCode,
        createdAt: new Date().toISOString(),
      }
    );
  }, [companies, activeCompanyId]);

  const currency = activeCompany.currency;

  // Active Company Filters
  const currentInvestments = useMemo(
    () => investments.filter((i) => i.companyId === activeCompany.id),
    [investments, activeCompany.id]
  );
  const currentSalaries = useMemo(
    () => salaries.filter((s) => s.companyId === activeCompany.id),
    [salaries, activeCompany.id]
  );
  const currentVendors = useMemo(
    () => vendors.filter((v) => v.companyId === activeCompany.id),
    [vendors, activeCompany.id]
  );
  const currentVendorInvoices = useMemo(
    () => vendorInvoices.filter((v) => v.companyId === activeCompany.id),
    [vendorInvoices, activeCompany.id]
  );
  const currentCustomerPayments = useMemo(
    () => customerPayments.filter((c) => c.companyId === activeCompany.id),
    [customerPayments, activeCompany.id]
  );
  const currentLedger = useMemo(
    () => ledgerEntries.filter((l) => l.companyId === activeCompany.id),
    [ledgerEntries, activeCompany.id]
  );

  // Computed Financial Summary for the Active Company
  const financialSummary: CompanyFinancialSummary = useMemo(() => {
    // Total Revenue = Received Customer Payments + other inflows marked revenue
    const totalRevenue = currentCustomerPayments.reduce((acc, curr) => acc + curr.amountReceived, 0);

    // Total Invest = Total capital invested
    const totalInvest = currentInvestments.reduce((acc, curr) => acc + curr.amount, 0);

    // Total Salary Paid
    const totalSalary = currentSalaries
      .filter((s) => s.status === 'paid')
      .reduce((acc, curr) => acc + curr.netSalary, 0);

    // Vendor amounts
    const totalVendorPaid = currentVendorInvoices.reduce((acc, curr) => acc + (curr.paidAmount || 0), 0);
    const totalVendorBilled = currentVendorInvoices.reduce((acc, curr) => acc + curr.amount, 0);
    const totalVendorDue = Math.max(0, totalVendorBilled - totalVendorPaid);

    // Operating expenses from ledger not covered by salary/vendor
    const totalOperatingExpense = currentLedger
      .filter((l) => l.type === 'operating_expense')
      .reduce((acc, curr) => acc + curr.outflow, 0);

    // Customer Pending Receivable
    const totalCustomerBilled = currentCustomerPayments.reduce((acc, curr) => acc + curr.totalAmount, 0);
    const totalCustomerReceivable = Math.max(0, totalCustomerBilled - totalRevenue);

    // Total Expenses = Total Salary (paid) + Total Vendor (paid) + Operating Expenses
    const totalExpenses = totalSalary + totalVendorPaid + totalOperatingExpense;

    // Total Profit = Total Earned Revenue - Total Operating Expenses
    const totalProfit = totalRevenue - totalExpenses;

    // Net Cash Flow = Total Inflows (Investments + Customer Received) - Total Outflows (Salaries Paid + Vendor Paid + OpEx)
    const totalInflow = totalInvest + totalRevenue;
    const totalOutflow = totalExpenses;
    const netCashFlow = totalInflow - totalOutflow;

    const profitMarginPercent = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;

    return {
      totalRevenue,
      totalInvest,
      totalSalary,
      totalVendorPaid,
      totalVendorDue,
      totalOperatingExpense,
      totalCustomerReceivable,
      totalProfit,
      netCashFlow,
      profitMarginPercent,
    };
  }, [
    currentCustomerPayments,
    currentInvestments,
    currentSalaries,
    currentVendorInvoices,
    currentLedger,
  ]);

  // Computed Vendor summaries (Net Vendor List: Total billed, total paid, net due)
  const vendorSummaries = useMemo(() => {
    return currentVendors.map((vendor) => {
      const invoices = currentVendorInvoices.filter((inv) => inv.vendorId === vendor.id);
      const totalBilled = invoices.reduce((sum, inv) => sum + inv.amount, 0);
      const totalPaid = invoices.reduce((sum, inv) => sum + (inv.paidAmount || 0), 0);
      const netDue = Math.max(0, totalBilled - totalPaid);

      return {
        ...vendor,
        totalBilled,
        totalPaid,
        netDue,
        invoicesCount: invoices.length,
      };
    });
  }, [currentVendors, currentVendorInvoices]);

  // Company management actions
  const addCompany = (companyData: Omit<Company, 'id' | 'createdAt'>) => {
    const newCompany: Company = {
      ...companyData,
      id: `comp_${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setCompanies((prev) => [...prev, newCompany]);
    setActiveCompanyId(newCompany.id);
  };

  const updateCompany = (companyData: Company) => {
    setCompanies((prev) => prev.map((c) => (c.id === companyData.id ? companyData : c)));
  };

  const deleteCompany = (id: string) => {
    if (companies.length <= 1) return; // Keep at least one
    const remaining = companies.filter((c) => c.id !== id);
    setCompanies(remaining);
    if (activeCompanyId === id) {
      setActiveCompanyId(remaining[0].id);
    }
  };

  const setCompanyCurrency = (newCurrency: CurrencyCode) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === activeCompany.id ? { ...c, currency: newCurrency } : c))
    );
  };

  // Vendor actions
  const addVendor = (vendorData: Omit<Vendor, 'id' | 'companyId'>) => {
    const newVendor: Vendor = {
      ...vendorData,
      id: `ven_${Date.now()}`,
      companyId: activeCompany.id,
    };
    setVendors((prev) => [...prev, newVendor]);
  };

  const addVendorInvoice = (invoiceData: Omit<VendorInvoice, 'id' | 'companyId'>) => {
    const newInvoice: VendorInvoice = {
      ...invoiceData,
      id: `vinv_${Date.now()}`,
      companyId: activeCompany.id,
    };
    setVendorInvoices((prev) => [newInvoice, ...prev]);

    // If there is an upfront paid amount, log into General Ledger
    if (newInvoice.paidAmount > 0) {
      const vendorObj = vendors.find((v) => v.id === newInvoice.vendorId);
      const entry: GeneralLedgerEntry = {
        id: `led_${Date.now()}`,
        companyId: activeCompany.id,
        date: newInvoice.paidDate || newInvoice.issueDate,
        title: `Vendor Payment: ${vendorObj?.name || 'Vendor'} (${newInvoice.invoiceNumber})`,
        category: newInvoice.category,
        type: 'vendor_payment',
        inflow: 0,
        outflow: newInvoice.paidAmount,
        referenceId: newInvoice.id,
        referenceType: 'vendor',
        notes: newInvoice.description,
      };
      setLedgerEntries((prev) => [entry, ...prev]);
    }
  };

  const markVendorInvoicePaid = (invoiceId: string, paymentDate?: string) => {
    const target = vendorInvoices.find((i) => i.id === invoiceId);
    if (!target) return;

    const remainingToPay = target.amount - target.paidAmount;
    const payDate = paymentDate || new Date().toISOString().split('T')[0];

    setVendorInvoices((prev) =>
      prev.map((i) =>
        i.id === invoiceId
          ? {
              ...i,
              paidAmount: i.amount,
              paidDate: payDate,
              status: 'paid',
            }
          : i
      )
    );

    if (remainingToPay > 0) {
      const vendorObj = vendors.find((v) => v.id === target.vendorId);
      const entry: GeneralLedgerEntry = {
        id: `led_${Date.now()}`,
        companyId: activeCompany.id,
        date: payDate,
        title: `Vendor Payment: ${vendorObj?.name || 'Vendor'} (${target.invoiceNumber})`,
        category: target.category,
        type: 'vendor_payment',
        inflow: 0,
        outflow: remainingToPay,
        referenceId: target.id,
        referenceType: 'vendor',
        notes: `Paid in full - ${target.description}`,
      };
      setLedgerEntries((prev) => [entry, ...prev]);
    }
  };

  const deleteVendorInvoice = (invoiceId: string) => {
    setVendorInvoices((prev) => prev.filter((i) => i.id !== invoiceId));
    setLedgerEntries((prev) => prev.filter((l) => l.referenceId !== invoiceId));
  };

  // Customer actions
  const addCustomerPayment = (paymentData: Omit<CustomerPayment, 'id' | 'companyId'>) => {
    const newPayment: CustomerPayment = {
      ...paymentData,
      id: `cpay_${Date.now()}`,
      companyId: activeCompany.id,
    };
    setCustomerPayments((prev) => [newPayment, ...prev]);

    if (newPayment.amountReceived > 0) {
      const entry: GeneralLedgerEntry = {
        id: `led_${Date.now()}`,
        companyId: activeCompany.id,
        date: newPayment.paymentDate,
        title: `Customer Receipt: ${newPayment.customerName} (${newPayment.invoiceNumber})`,
        category: 'Client Revenue',
        type: 'customer_payment',
        inflow: newPayment.amountReceived,
        outflow: 0,
        referenceId: newPayment.id,
        referenceType: 'customer',
        notes: newPayment.serviceOrProduct,
      };
      setLedgerEntries((prev) => [entry, ...prev]);
    }
  };

  const recordCustomerReceipt = (paymentId: string, additionalAmount: number, receivedDate: string) => {
    const target = customerPayments.find((c) => c.id === paymentId);
    if (!target) return;

    const newReceived = Math.min(target.totalAmount, target.amountReceived + additionalAmount);
    const newStatus = newReceived >= target.totalAmount ? 'paid' : 'partial';

    setCustomerPayments((prev) =>
      prev.map((c) =>
        c.id === paymentId
          ? {
              ...c,
              amountReceived: newReceived,
              status: newStatus,
              paymentDate: receivedDate,
            }
          : c
      )
    );

    const entry: GeneralLedgerEntry = {
      id: `led_${Date.now()}`,
      companyId: activeCompany.id,
      date: receivedDate,
      title: `Customer Receipt: ${target.customerName} (${target.invoiceNumber})`,
      category: 'Client Revenue',
      type: 'customer_payment',
      inflow: additionalAmount,
      outflow: 0,
      referenceId: target.id,
      referenceType: 'customer',
      notes: `Receipt of ${target.serviceOrProduct}`,
    };
    setLedgerEntries((prev) => [entry, ...prev]);
  };

  const deleteCustomerPayment = (paymentId: string) => {
    setCustomerPayments((prev) => prev.filter((c) => c.id !== paymentId));
    setLedgerEntries((prev) => prev.filter((l) => l.referenceId !== paymentId));
  };

  // Salary actions
  const addSalaryRecord = (salaryData: Omit<SalaryRecord, 'id' | 'companyId'>) => {
    const newSalary: SalaryRecord = {
      ...salaryData,
      id: `sal_${Date.now()}`,
      companyId: activeCompany.id,
    };
    setSalaries((prev) => [newSalary, ...prev]);

    if (newSalary.status === 'paid') {
      const entry: GeneralLedgerEntry = {
        id: `led_${Date.now()}`,
        companyId: activeCompany.id,
        date: newSalary.paymentDate,
        title: `Salary Disbursed: ${newSalary.employeeName} (${newSalary.designation})`,
        category: 'Salaries & Payroll',
        type: 'salary',
        inflow: 0,
        outflow: newSalary.netSalary,
        referenceId: newSalary.id,
        referenceType: 'salary',
        notes: `${newSalary.monthYear} payroll disbursement`,
      };
      setLedgerEntries((prev) => [entry, ...prev]);
    }
  };

  const markSalaryPaid = (salaryId: string, paymentDate?: string) => {
    const target = salaries.find((s) => s.id === salaryId);
    if (!target) return;

    const payDate = paymentDate || new Date().toISOString().split('T')[0];

    setSalaries((prev) =>
      prev.map((s) =>
        s.id === salaryId
          ? {
              ...s,
              status: 'paid',
              paymentDate: payDate,
            }
          : s
      )
    );

    const entry: GeneralLedgerEntry = {
      id: `led_${Date.now()}`,
      companyId: activeCompany.id,
      date: payDate,
      title: `Salary Disbursed: ${target.employeeName} (${target.designation})`,
      category: 'Salaries & Payroll',
      type: 'salary',
      inflow: 0,
      outflow: target.netSalary,
      referenceId: target.id,
      referenceType: 'salary',
      notes: `${target.monthYear} payroll disbursement`,
    };
    setLedgerEntries((prev) => [entry, ...prev]);
  };

  const deleteSalaryRecord = (salaryId: string) => {
    setSalaries((prev) => prev.filter((s) => s.id !== salaryId));
    setLedgerEntries((prev) => prev.filter((l) => l.referenceId !== salaryId));
  };

  // Investment actions
  const addInvestmentRecord = (recordData: Omit<InvestmentRecord, 'id' | 'companyId'>) => {
    const newInvest: InvestmentRecord = {
      ...recordData,
      id: `inv_${Date.now()}`,
      companyId: activeCompany.id,
    };
    setInvestments((prev) => [newInvest, ...prev]);

    const entry: GeneralLedgerEntry = {
      id: `led_${Date.now()}`,
      companyId: activeCompany.id,
      date: newInvest.investmentDate,
      title: `Capital Inflow: ${newInvest.investorName} (${newInvest.investmentType})`,
      category: 'Capital / Equity',
      type: 'investment',
      inflow: newInvest.amount,
      outflow: 0,
      referenceId: newInvest.id,
      referenceType: 'investment',
      notes: newInvest.termsOrNotes || 'Investment capital addition',
    };
    setLedgerEntries((prev) => [entry, ...prev]);
  };

  const deleteInvestmentRecord = (investmentId: string) => {
    setInvestments((prev) => prev.filter((i) => i.id !== investmentId));
    setLedgerEntries((prev) => prev.filter((l) => l.referenceId !== investmentId));
  };

  // Ledger general entry
  const addLedgerEntry = (entryData: Omit<GeneralLedgerEntry, 'id' | 'companyId'>) => {
    const newEntry: GeneralLedgerEntry = {
      ...entryData,
      id: `led_${Date.now()}`,
      companyId: activeCompany.id,
    };
    setLedgerEntries((prev) => [newEntry, ...prev]);
  };

  const deleteLedgerEntry = (entryId: string) => {
    setLedgerEntries((prev) => prev.filter((l) => l.id !== entryId));
  };

  // Reset to original mock data
  const resetAllData = () => {
    localStorage.removeItem(`${STORAGE_PREFIX}companies`);
    localStorage.removeItem(`${STORAGE_PREFIX}active_company_id`);
    localStorage.removeItem(`${STORAGE_PREFIX}investments`);
    localStorage.removeItem(`${STORAGE_PREFIX}salaries`);
    localStorage.removeItem(`${STORAGE_PREFIX}vendors`);
    localStorage.removeItem(`${STORAGE_PREFIX}vendor_invoices`);
    localStorage.removeItem(`${STORAGE_PREFIX}customer_payments`);
    localStorage.removeItem(`${STORAGE_PREFIX}ledger_entries`);

    setCompanies(INITIAL_COMPANIES);
    setActiveCompanyId(INITIAL_COMPANIES[0].id);
    setInvestments(INITIAL_INVESTMENTS);
    setSalaries(INITIAL_SALARIES);
    setVendors(INITIAL_VENDORS);
    setVendorInvoices(INITIAL_VENDOR_INVOICES);
    setCustomerPayments(INITIAL_CUSTOMER_PAYMENTS);
    setLedgerEntries(INITIAL_LEDGER_ENTRIES);
  };

  const getBackupSnapshot = (): AccountBookBackup => {
    return {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      companyName: activeCompany.name,
      companyId: activeCompany.id,
      currency,
      companies,
      investments,
      salaries,
      vendors,
      vendorInvoices,
      customerPayments,
      ledgerEntries,
      summary: financialSummary,
    };
  };

  const restoreBackupSnapshot = (backup: AccountBookBackup) => {
    if (backup.companies && Array.isArray(backup.companies) && backup.companies.length > 0) {
      setCompanies(backup.companies);
    }
    if (backup.companyId) {
      setActiveCompanyId(backup.companyId);
    }
    if (backup.investments && Array.isArray(backup.investments)) {
      setInvestments(backup.investments);
    }
    if (backup.salaries && Array.isArray(backup.salaries)) {
      setSalaries(backup.salaries);
    }
    if (backup.vendors && Array.isArray(backup.vendors)) {
      setVendors(backup.vendors);
    }
    if (backup.vendorInvoices && Array.isArray(backup.vendorInvoices)) {
      setVendorInvoices(backup.vendorInvoices);
    }
    if (backup.customerPayments && Array.isArray(backup.customerPayments)) {
      setCustomerPayments(backup.customerPayments);
    }
    if (backup.ledgerEntries && Array.isArray(backup.ledgerEntries)) {
      setLedgerEntries(backup.ledgerEntries);
    }
  };

  return (
    <AccountBookContext.Provider
      value={{
        companies,
        activeCompany,
        setActiveCompanyId,
        addCompany,
        updateCompany,
        deleteCompany,
        vendors: currentVendors,
        vendorInvoices: currentVendorInvoices,
        addVendor,
        addVendorInvoice,
        markVendorInvoicePaid,
        deleteVendorInvoice,
        customerPayments: currentCustomerPayments,
        addCustomerPayment,
        recordCustomerReceipt,
        deleteCustomerPayment,
        salaries: currentSalaries,
        addSalaryRecord,
        markSalaryPaid,
        deleteSalaryRecord,
        investments: currentInvestments,
        addInvestmentRecord,
        deleteInvestmentRecord,
        ledgerEntries: currentLedger,
        addLedgerEntry,
        deleteLedgerEntry,
        financialSummary,
        vendorSummaries,
        getBackupSnapshot,
        restoreBackupSnapshot,
        resetAllData,
        currency,
        setCompanyCurrency,
      }}
    >
      {children}
    </AccountBookContext.Provider>
  );
};

export const useAccountBook = () => {
  const context = useContext(AccountBookContext);
  if (!context) {
    throw new Error('useAccountBook must be used within an AccountBookProvider');
  }
  return context;
};
