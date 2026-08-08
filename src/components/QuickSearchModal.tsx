import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Search, X, FileText, Receipt, Users, Package, ArrowRight } from 'lucide-react';
import { formatCurrency } from '../utils/calculations';

interface QuickSearchModalProps {
  onNavigate: (path: string) => void;
}

export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({ onNavigate }) => {
  const {
    isQuickSearchOpen,
    setIsQuickSearchOpen,
    customers,
    products,
    quotations,
    invoices,
    receipts,
  } = useApp();

  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '/' && !isQuickSearchOpen && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setIsQuickSearchOpen(true);
      } else if (e.key === 'Escape' && isQuickSearchOpen) {
        setIsQuickSearchOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isQuickSearchOpen, setIsQuickSearchOpen]);

  if (!isQuickSearchOpen) return null;

  const q = query.trim().toLowerCase();

  const filteredCustomers = q
    ? customers.filter((c) => c.name.toLowerCase().includes(q) || (c.phone && c.phone.includes(q)))
    : [];

  const filteredProducts = q
    ? products.filter((p) => p.name.toLowerCase().includes(q) || (p.sku && p.sku.toLowerCase().includes(q)))
    : [];

  const filteredQuotations = q
    ? quotations.filter((quo) => quo.number.toLowerCase().includes(q) || quo.customerName.toLowerCase().includes(q))
    : [];

  const filteredInvoices = q
    ? invoices.filter((inv) => inv.number.toLowerCase().includes(q) || inv.customerName.toLowerCase().includes(q))
    : [];

  const handleSelect = (path: string) => {
    setIsQuickSearchOpen(false);
    setQuery('');
    onNavigate(path);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 border-b border-slate-200 dark:border-slate-800">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            type="text"
            autoFocus
            placeholder="Search customers, products, invoices, quotations... (Press Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full py-4 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none text-base"
          />
          <button
            onClick={() => setIsQuickSearchOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Results */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {!q && (
            <div className="text-center py-8 text-slate-400 text-sm">
              Type to search across QuickQuote Pro database...
            </div>
          )}

          {q && (
            <>
              {/* Invoices */}
              {filteredInvoices.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-500" /> Invoices
                  </div>
                  <div className="space-y-1">
                    {filteredInvoices.map((inv) => (
                      <button
                        key={inv.id}
                        onClick={() => handleSelect(`/invoices?id=${inv.id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {inv.number} - {inv.customerName}
                          </div>
                          <div className="text-xs text-slate-500">{inv.date} • {inv.status}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {formatCurrency(inv.grandTotal)}
                          </span>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quotations */}
              {filteredQuotations.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Receipt className="w-3.5 h-3.5 text-emerald-500" /> Quotations
                  </div>
                  <div className="space-y-1">
                    {filteredQuotations.map((quo) => (
                      <button
                        key={quo.id}
                        onClick={() => handleSelect(`/quotations?id=${quo.id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">
                            {quo.number} - {quo.customerName}
                          </div>
                          <div className="text-xs text-slate-500">{quo.date} • {quo.status}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-slate-900 dark:text-white">
                            {formatCurrency(quo.grandTotal)}
                          </span>
                          <ArrowRight className="w-4 h-4 text-slate-400" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Customers */}
              {filteredCustomers.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-blue-500" /> Customers
                  </div>
                  <div className="space-y-1">
                    {filteredCustomers.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => handleSelect(`/customers?id=${c.id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">{c.name}</div>
                          <div className="text-xs text-slate-500">{c.phone} {c.companyName ? `• ${c.companyName}` : ''}</div>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Products */}
              {filteredProducts.length > 0 && (
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-amber-500" /> Products
                  </div>
                  <div className="space-y-1">
                    {filteredProducts.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => handleSelect(`/products?id=${p.id}`)}
                        className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                      >
                        <div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-white">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.unit} • GST {p.gstPercent}%</div>
                        </div>
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {formatCurrency(p.unitPrice)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {filteredInvoices.length === 0 &&
                filteredQuotations.length === 0 &&
                filteredCustomers.length === 0 &&
                filteredProducts.length === 0 && (
                  <div className="text-center py-8 text-slate-500 text-sm">
                    No matching records found for "{query}".
                  </div>
                )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
