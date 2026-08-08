import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Receipt,
  Search,
  Plus,
  Download,
  Copy,
  Printer,
  FileText,
  Trash2,
  Copy as DuplicateIcon,
  CheckCircle2,
  XCircle,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';
import { Quotation, QuotationStatus } from '../types';
import { downloadDocumentPdf, printDocumentPdf } from '../utils/pdfGenerator';
import { WhatsAppShareButton } from '../components/WhatsAppShareButton';

interface QuotationsPageProps {
  onNavigate: (path: string) => void;
}

export const QuotationsPage: React.FC<QuotationsPageProps> = ({ onNavigate }) => {
  const {
    quotations,
    deleteQuotation,
    convertQuotationToInvoice,
    business,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const filteredQuotations = quotations.filter((q) => {
    const matchesSearch =
      q.number.toLowerCase().includes(search.toLowerCase()) ||
      q.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleCopyLink = (q: Quotation) => {
    const link = `${window.location.origin}/doc/quotation/${q.publicToken}`;
    navigator.clipboard.writeText(link);
    showToast('success', 'Public quotation link copied!');
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Receipt className="w-6 h-6 text-emerald-500" /> Quotations
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Create, track, and convert price quotes into invoices.
          </p>
        </div>

        <button
          onClick={() => onNavigate('/quick-create?type=quotation')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-600/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Quotation</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search quotation no, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {['ALL', 'SENT', 'VIEWED', 'ACCEPTED', 'REJECTED', 'CONVERTED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === st
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Quotations List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-400">
                <th className="p-4">Quotation No</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date / Valid</th>
                <th className="p-4 text-right">Grand Total</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredQuotations.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="p-4 font-bold text-slate-900 dark:text-white font-mono">
                    {q.number}
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-slate-900 dark:text-white">{q.customerName}</p>
                    <p className="text-xs text-slate-500">{q.customerPhone}</p>
                  </td>
                  <td className="p-4 text-xs text-slate-500">
                    <p>{q.date}</p>
                    <p className="text-[11px] text-slate-400">Valid: {q.validUntil}</p>
                  </td>
                  <td className="p-4 text-right font-black text-slate-900 dark:text-white">
                    {formatCurrency(q.grandTotal)}
                  </td>
                  <td className="p-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-1 text-[10px] font-black uppercase rounded-lg ${
                        q.status === 'ACCEPTED'
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : q.status === 'CONVERTED'
                          ? 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                          : q.status === 'REJECTED'
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {q.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {q.status !== 'CONVERTED' && (
                        <button
                          onClick={() => convertQuotationToInvoice(q.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 shadow-xs"
                          title="Convert to Invoice"
                        >
                          <FileText className="w-3.5 h-3.5" /> Convert
                        </button>
                      )}

                      <button
                        onClick={() => downloadDocumentPdf(q, business, 'QUOTATION')}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>

                      <WhatsAppShareButton
                        document={q}
                        type="QUOTATION"
                        businessName={business.name}
                      />

                      <button
                        onClick={() => handleCopyLink(q)}
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
                        title="Copy Public Link"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => deleteQuotation(q.id)}
                        className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredQuotations.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                    No quotations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
