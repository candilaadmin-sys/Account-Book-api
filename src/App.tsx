/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building2,
  Receipt,
  Users,
  Landmark,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Plus,
} from 'lucide-react';
import { AccountBookProvider, useAccountBook } from './context/AccountBookContext';
import { Header } from './components/Header';
import { MetricCards } from './components/MetricCards';
import { PaymentScheduleAlert } from './components/PaymentScheduleAlert';
import { VendorSection } from './components/VendorSection';
import { CustomerPaymentSection } from './components/CustomerPaymentSection';
import { SalarySection } from './components/SalarySection';
import { InvestmentSection } from './components/InvestmentSection';
import { GeneralLedgerSection } from './components/GeneralLedgerSection';
import { AnalyticsSection } from './components/AnalyticsSection';
import { AddTransactionModal } from './components/AddTransactionModal';
import { AddVendorModal } from './components/AddVendorModal';
import { CompanyModal } from './components/CompanyModal';
import { PrintReportModal } from './components/PrintReportModal';
import { GoogleDriveModal } from './components/GoogleDriveModal';

type NavTab = 'overview' | 'vendors' | 'customers' | 'salaries' | 'investments' | 'ledger';

const DashboardContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  // Modal controls
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [txInitialTab, setTxInitialTab] = useState<'customer' | 'vendor' | 'salary' | 'investment' | 'expense'>('customer');
  const [txDefaultVendorId, setTxDefaultVendorId] = useState<string | undefined>(undefined);

  const [isAddVendorModalOpen, setIsAddVendorModalOpen] = useState(false);
  const [isCompanyModalOpen, setIsCompanyModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [isGoogleDriveModalOpen, setIsGoogleDriveModalOpen] = useState(false);

  const { activeCompany } = useAccountBook();

  const handleOpenAddBill = (vendorId?: string) => {
    setTxInitialTab('vendor');
    setTxDefaultVendorId(vendorId);
    setIsTxModalOpen(true);
  };

  const handleOpenAddCustomer = () => {
    setTxInitialTab('customer');
    setIsTxModalOpen(true);
  };

  const handleOpenAddSalary = () => {
    setTxInitialTab('salary');
    setIsTxModalOpen(true);
  };

  const handleOpenAddInvestment = () => {
    setTxInitialTab('investment');
    setIsTxModalOpen(true);
  };

  const handleOpenAddGenericTx = () => {
    setTxInitialTab('customer');
    setTxDefaultVendorId(undefined);
    setIsTxModalOpen(true);
  };

  const navItems: { id: NavTab; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'vendors', label: 'Net Vendor List & Dates', icon: Building2 },
    { id: 'customers', label: 'Customer Payments', icon: Receipt },
    { id: 'salaries', label: 'Total Salary (Payroll)', icon: Users },
    { id: 'investments', label: 'Total Invest (Capital)', icon: Landmark },
    { id: 'ledger', label: 'General Ledger', icon: BookOpen },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Header */}
      <Header
        onOpenCompanyModal={() => setIsCompanyModalOpen(true)}
        onOpenAddTransaction={handleOpenAddGenericTx}
        onPrintReport={() => setIsPrintModalOpen(true)}
        onOpenGoogleDrive={() => setIsGoogleDriveModalOpen(true)}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-1 overflow-x-auto gap-2">
          <nav className="flex space-x-1 sm:space-x-2 shrink-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`tab-${item.id}`}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab 1: OVERVIEW & DASHBOARD */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 1. Key Metric Cards (Total Profit, Total Invest, Total Salary, Net Vendor Due, Customer Receivables) */}
            <MetricCards onNavigateTab={(tab) => setActiveTab(tab)} />

            {/* 2. Critical Payment Dates & Action Queue */}
            <PaymentScheduleAlert
              onOpenVendorPayModal={() => setActiveTab('vendors')}
              onOpenCustomerReceiptModal={() => setActiveTab('customers')}
            />

            {/* 3. Visual Charts & Expense Allocation */}
            <AnalyticsSection />

            {/* 4. Quick Action Jump Blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div
                onClick={() => setActiveTab('vendors')}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:border-amber-400 transition-all cursor-pointer group flex items-center justify-between shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-amber-50 text-amber-600">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Manage Net Vendor Payables</h4>
                    <p className="text-xs text-slate-500">Track outstanding bills and vendor payment due dates</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-600 transition-colors" />
              </div>

              <div
                onClick={() => setActiveTab('customers')}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:border-blue-400 transition-all cursor-pointer group flex items-center justify-between shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600">
                    <Receipt className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">Customer Payment Registry</h4>
                    <p className="text-xs text-slate-500">View collected sales receipts, pending dues, and invoices</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 transition-colors" />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: NET VENDOR LIST & PAYMENT DATES */}
        {activeTab === 'vendors' && (
          <VendorSection
            onOpenAddVendor={() => setIsAddVendorModalOpen(true)}
            onOpenAddInvoice={(vendorId) => handleOpenAddBill(vendorId)}
          />
        )}

        {/* Tab 3: CUSTOMER PAYMENT LIST */}
        {activeTab === 'customers' && (
          <CustomerPaymentSection
            onOpenAddCustomerPayment={handleOpenAddCustomer}
          />
        )}

        {/* Tab 4: TOTAL SALARY & PAYROLL */}
        {activeTab === 'salaries' && (
          <SalarySection
            onOpenAddSalary={handleOpenAddSalary}
          />
        )}

        {/* Tab 5: TOTAL INVEST & CAPITAL */}
        {activeTab === 'investments' && (
          <InvestmentSection
            onOpenAddInvestment={handleOpenAddInvestment}
          />
        )}

        {/* Tab 6: GENERAL LEDGER & CASH BOOK */}
        {activeTab === 'ledger' && (
          <GeneralLedgerSection
            onOpenAddTransaction={handleOpenAddGenericTx}
          />
        )}
      </main>

      {/* Modals */}
      <AddTransactionModal
        isOpen={isTxModalOpen}
        onClose={() => setIsTxModalOpen(false)}
        initialTab={txInitialTab}
        defaultVendorId={txDefaultVendorId}
      />

      <AddVendorModal
        isOpen={isAddVendorModalOpen}
        onClose={() => setIsAddVendorModalOpen(false)}
      />

      <CompanyModal
        isOpen={isCompanyModalOpen}
        onClose={() => setIsCompanyModalOpen(false)}
      />

      <PrintReportModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        onOpenGoogleDrive={() => setIsGoogleDriveModalOpen(true)}
      />

      <GoogleDriveModal
        isOpen={isGoogleDriveModalOpen}
        onClose={() => setIsGoogleDriveModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AccountBookProvider>
      <DashboardContent />
    </AccountBookProvider>
  );
}
