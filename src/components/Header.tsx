import React from 'react';
import {
  Building2,
  ChevronDown,
  Plus,
  RotateCcw,
  Printer,
  Sparkles,
  BookMarked,
  Cloud,
} from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { CurrencyCode } from '../types';
import { CURRENCY_SYMBOLS } from '../utils/formatters';

interface HeaderProps {
  onOpenCompanyModal: () => void;
  onOpenAddTransaction: () => void;
  onPrintReport: () => void;
  onOpenGoogleDrive: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenCompanyModal,
  onOpenAddTransaction,
  onPrintReport,
  onOpenGoogleDrive,
}) => {
  const {
    activeCompany,
    currency,
    setCompanyCurrency,
    resetAllData,
  } = useAccountBook();

  const currencies: CurrencyCode[] = ['USD', 'EUR', 'GBP', 'INR', 'BDT', 'JPY', 'CAD', 'AUD', 'AED'];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo & Company Selector */}
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <BookMarked className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="hidden sm:block">
                <span className="text-sm font-extrabold tracking-tight text-slate-900">
                  Account Book
                </span>
                <span className="text-[10px] block text-slate-400 -mt-1 font-mono">
                  Multi-Entity Ledger
                </span>
              </div>
            </div>

            <div className="h-6 w-px bg-slate-200 hidden sm:block" />

            {/* Active Company Pill & Switcher */}
            <button
              id="btn-company-switcher"
              type="button"
              onClick={onOpenCompanyModal}
              className="group flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50 hover:bg-white text-left transition-all max-w-[220px] sm:max-w-xs truncate"
              title="Click to switch or manage companies"
            >
              <Building2 className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="min-w-0 truncate">
                <div className="text-xs font-bold text-slate-900 truncate">
                  {activeCompany.name}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {activeCompany.industry || 'Company Ledger'} • {activeCompany.currency}
                </div>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 shrink-0 ml-1" />
            </button>
          </div>

          {/* Right Action Tools */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency Quick Selector */}
            <div className="hidden md:flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/60 text-xs">
              <span className="text-[11px] font-semibold text-slate-500 px-2">Currency:</span>
              <select
                value={currency}
                onChange={(e) => setCompanyCurrency(e.target.value as CurrencyCode)}
                className="bg-white text-slate-800 font-bold px-2 py-1 rounded-md text-xs shadow-2xs border-0 focus:outline-none"
              >
                {currencies.map((curr) => (
                  <option key={curr} value={curr}>
                    {curr} ({CURRENCY_SYMBOLS[curr]})
                  </option>
                ))}
              </select>
            </div>

            {/* Reset Demo Button */}
            <button
              type="button"
              onClick={resetAllData}
              className="hidden lg:flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              title="Reset records to default sample data"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>

            {/* Google Drive Cloud Storage */}
            <button
              id="btn-header-google-drive"
              type="button"
              onClick={onOpenGoogleDrive}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100/80 border border-blue-200/80 rounded-lg transition-colors shadow-2xs"
              title="Save, backup, or sync account book to Google Drive"
            >
              <Cloud className="w-4 h-4 text-blue-600 shrink-0" />
              <span className="hidden sm:inline">Google Drive</span>
            </button>

            {/* Print Report */}
            <button
              type="button"
              onClick={onPrintReport}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors border border-slate-200 hidden sm:flex items-center justify-center"
              title="Print Account Statement"
            >
              <Printer className="w-4 h-4" />
            </button>

            {/* Primary Action: New Transaction Entry */}
            <button
              id="btn-primary-new-entry"
              type="button"
              onClick={onOpenAddTransaction}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-all shadow-xs shrink-0"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Record Entry</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
