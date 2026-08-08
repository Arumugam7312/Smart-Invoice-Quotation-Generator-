import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  BarChart3,
  Download,
  Calendar,
  CreditCard,
  FileText,
  TrendingUp,
  Receipt,
  PieChart,
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';

export const ReportsPage: React.FC = () => {
  const { invoices, quotations, payments, showToast } = useApp();

  const [dateRange, setDateRange] = useState<'THIS_MONTH' | 'LAST_MONTH' | 'THIS_YEAR' | 'ALL'>('THIS_MONTH');

  // Filter invoices based on dateRange
  const filteredInvoices = invoices.filter((inv) => {
    if (dateRange === 'ALL') return true;
    const invDate = new Date(inv.date);
    const now = new Date();
    if (dateRange === 'THIS_MONTH') {
      return invDate.getMonth() === now.getMonth() && invDate.getFullYear() === now.getFullYear();
    }
    if (dateRange === 'THIS_YEAR') {
      return invDate.getFullYear() === now.getFullYear();
    }
    return true;
  });

  // GST Totals
  const totalTaxable = filteredInvoices.reduce((sum, i) => sum + i.taxableAmount, 0);
  const totalCgst = filteredInvoices.reduce((sum, i) => sum + i.cgstTotal, 0);
  const totalSgst = filteredInvoices.reduce((sum, i) => sum + i.sgstTotal, 0);
  const totalIgst = filteredInvoices.reduce((sum, i) => sum + i.igstTotal, 0);
  const totalGst = totalCgst + totalSgst + totalIgst;
  const totalGrandInvoiced = filteredInvoices.reduce((sum, i) => sum + i.grandTotal, 0);
  const totalCollected = filteredInvoices.reduce((sum, i) => sum + i.totalPaid, 0);
  const totalOutstanding = filteredInvoices.reduce((sum, i) => sum + i.outstandingBalance, 0);

  // Export CSV Report
  const handleExportGstCsv = () => {
    const headers = ['Invoice No', 'Date', 'Customer Name', 'GSTIN', 'Taxable Value', 'CGST', 'SGST', 'IGST', 'Total GST', 'Grand Total'];
    const rows = filteredInvoices.map((i) => [
      `"${i.number}"`,
      `"${i.date}"`,
      `"${i.customerName}"`,
      `"${i.customerGstin || 'Unregistered'}"`,
      i.taxableAmount,
      i.cgstTotal,
      i.sgstTotal,
      i.igstTotal,
      i.cgstTotal + i.sgstTotal + i.igstTotal,
      i.grandTotal,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `quickquote_gst_report_${dateRange.toLowerCase()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('success', 'GST Summary CSV exported!');
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-indigo-500" /> Business Reports & GST Summary
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            GSTR-1 filing assistance, taxable turnover breakdown, and sales analytics.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-xs font-bold">
            {(['THIS_MONTH', 'THIS_YEAR', 'ALL'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setDateRange(r)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  dateRange === r
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {r.replace('_', ' ')}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportGstCsv}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20"
          >
            <Download className="w-4 h-4" /> Export CSV
          </button>
        </div>
      </div>

      {/* Top Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-400 uppercase font-bold block">Taxable Turnover</span>
          <span className="text-2xl font-black text-slate-900 dark:text-white mt-1 block">
            {formatCurrency(totalTaxable)}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-400 uppercase font-bold block">Total GST Liability</span>
          <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400 mt-1 block">
            {formatCurrency(totalGst)}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-400 uppercase font-bold block">Payments Collected</span>
          <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1 block">
            {formatCurrency(totalCollected)}
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-xs text-slate-400 uppercase font-bold block">Outstanding Receivables</span>
          <span className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1 block">
            {formatCurrency(totalOutstanding)}
          </span>
        </div>
      </div>

      {/* GST Breakdown Grid */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-400">
          GST Tax Component Breakdown (GSTR-1)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <p className="text-xs font-bold text-slate-500 uppercase">CGST (Central Tax)</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{formatCurrency(totalCgst)}</p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <p className="text-xs font-bold text-slate-500 uppercase">SGST (State Tax)</p>
            <p className="text-xl font-black text-slate-900 dark:text-white mt-1">{formatCurrency(totalSgst)}</p>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <p className="text-xs font-bold text-slate-500 uppercase">IGST (Integrated Tax)</p>
            <p className="text-xl font-black text-indigo-600 dark:text-indigo-400 mt-1">{formatCurrency(totalIgst)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
