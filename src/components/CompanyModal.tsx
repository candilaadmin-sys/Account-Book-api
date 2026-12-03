import React, { useState, useEffect } from 'react';
import { X, Building2, Plus, Check, Trash2 } from 'lucide-react';
import { useAccountBook } from '../context/AccountBookContext';
import { Company, CurrencyCode } from '../types';
import { CURRENCY_SYMBOLS } from '../utils/formatters';

interface CompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CompanyModal: React.FC<CompanyModalProps> = ({ isOpen, onClose }) => {
  const {
    companies,
    activeCompany,
    setActiveCompanyId,
    addCompany,
    updateCompany,
    deleteCompany,
  } = useAccountBook();

  const [mode, setMode] = useState<'list' | 'create' | 'edit'>('list');

  // Form State
  const [name, setName] = useState('');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [industry, setIndustry] = useState('');
  const [taxNumber, setTaxNumber] = useState('');

  useEffect(() => {
    if (mode === 'edit' && activeCompany) {
      setName(activeCompany.name);
      setCurrency(activeCompany.currency);
      setIndustry(activeCompany.industry || '');
      setTaxNumber(activeCompany.taxNumber || '');
    } else if (mode === 'create') {
      setName('');
      setCurrency('USD');
      setIndustry('');
      setTaxNumber('');
    }
  }, [mode, activeCompany]);

  if (!isOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addCompany({
      name: name.trim(),
      currency,
      industry: industry.trim() || undefined,
      taxNumber: taxNumber.trim() || undefined,
    });
    setMode('list');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    updateCompany({
      ...activeCompany,
      name: name.trim(),
      currency,
      industry: industry.trim() || undefined,
      taxNumber: taxNumber.trim() || undefined,
    });
    setMode('list');
  };

  const availableCurrencies: { code: CurrencyCode; label: string }[] = [
    { code: 'USD', label: 'USD ($) - US Dollar' },
    { code: 'EUR', label: 'EUR (€) - Euro' },
    { code: 'GBP', label: 'GBP (£) - British Pound' },
    { code: 'INR', label: 'INR (₹) - Indian Rupee' },
    { code: 'BDT', label: 'BDT (৳) - Bangladeshi Taka' },
    { code: 'JPY', label: 'JPY (¥) - Japanese Yen' },
    { code: 'CAD', label: 'CAD (CA$) - Canadian Dollar' },
    { code: 'AUD', label: 'AUD (A$) - Australian Dollar' },
    { code: 'AED', label: 'AED - UAE Dirham' },
  ];

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {mode === 'list' && 'Manage Companies'}
                {mode === 'create' && 'Add New Company'}
                {mode === 'edit' && 'Edit Company Details'}
              </h3>
              <p className="text-xs text-slate-500">Switch entity or configure business account book</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode 1: List & Switch */}
        {mode === 'list' && (
          <div className="space-y-4 mt-4">
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {companies.map((comp) => {
                const isActive = comp.id === activeCompany.id;
                return (
                  <div
                    key={comp.id}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isActive
                        ? 'bg-indigo-50/70 border-indigo-300 ring-1 ring-indigo-200'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => setActiveCompanyId(comp.id)}
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900">{comp.name}</span>
                        {isActive && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-600 text-white flex items-center gap-0.5">
                            <Check className="w-2.5 h-2.5" /> Active
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {comp.industry || 'Business'} • Currency: {comp.currency} ({CURRENCY_SYMBOLS[comp.currency]})
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => setMode('edit')}
                          className="px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 rounded"
                        >
                          Edit
                        </button>
                      )}
                      {companies.length > 1 && !isActive && (
                        <button
                          type="button"
                          onClick={() => deleteCompany(comp.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                          title="Delete company"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('create')}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                Add New Company
              </button>

              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {/* Mode 2 & 3: Create or Edit Form */}
        {(mode === 'create' || mode === 'edit') && (
          <form onSubmit={mode === 'create' ? handleCreateSubmit : handleEditSubmit} className="space-y-3.5 mt-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Company / Entity Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Summit Logistics Global Ltd"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Accounting Currency *</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none font-medium"
              >
                {availableCurrencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Industry / Sector</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g., Freight, Software, Retail, Manufacturing"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tax / Registration ID</label>
              <input
                type="text"
                value={taxNumber}
                onChange={(e) => setTaxNumber(e.target.value)}
                placeholder="e.g., US-EIN-192830 or VAT ID"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-300 focus:ring-1 focus:ring-indigo-500 focus:outline-none font-mono"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="px-3.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Back to List
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs"
              >
                {mode === 'create' ? 'Create Company Account Book' : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
