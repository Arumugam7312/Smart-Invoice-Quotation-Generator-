import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Search,
  Plus,
  CreditCard,
  Download,
  Copy,
  Printer,
  Mail,
  Trash2,
  QrCode,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  Filter,
  DollarSign,
  AlertTriangle,
  Send,
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';
import { Invoice, InvoiceStatus } from '../types';
import { RecordPaymentModal } from '../components/RecordPaymentModal';
import { EmailModal } from '../components/EmailModal';
import { downloadDocumentPdf, printDocumentPdf } from '../utils/pdfGenerator';
import { WhatsAppShareButton } from '../components/WhatsAppShareButton';

interface InvoicesPageProps {
  onNavigate: (path: string) => void;
}

export const InvoicesPage: React.FC<InvoicesPageProps> = ({ onNavigate }) => {
  const { invoices, deleteInvoice, updateInvoiceStatus, business, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals
  const [selectedPayInv, setSelectedPayInv] = useState<Invoice | null>(null);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);

  const [selectedEmailInv, setSelectedEmailInv] = useState<Invoice | null>(null);
  const [emailModalType, setEmailModalType] = useState<'INVOICE' | 'REMINDER'>('INVOICE');
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0];

  // Helper to check if invoice is overdue
  const isInvoiceOverdue = (inv: Invoice) => {
    return inv.status === 'OVERDUE' || (inv.outstandingBalance > 0 && inv.dueDate < todayStr && inv.status !== 'PAID' && inv.status !== 'CANCELLED');
  };

  // Payment Status Tracker Metrics
  const totalInvoicesCount = invoices.length;
  const totalInvoicesAmount = invoices.reduce((sum, i) => sum + i.grandTotal, 0);

  const paidInvoices = invoices.filter((i) => i.status === 'PAID');
  const paidCount = paidInvoices.length;
  const paidTotalAmount = invoices.reduce((sum, i) => sum + i.totalPaid, 0);

  const partiallyPaidInvoices = invoices.filter((i) => i.status === 'PARTIALLY_PAID');
  const partiallyPaidCount = partiallyPaidInvoices.length;
  const partiallyPaidBalance = partiallyPaidInvoices.reduce((sum, i) => sum + i.outstandingBalance, 0);

  const overdueInvoices = invoices.filter(isInvoiceOverdue);
  const overdueCount = overdueInvoices.length;
  const overdueBalance = overdueInvoices.reduce((sum, i) => sum + i.outstandingBalance, 0);

  const filteredInvoices = invoices.filter((i) => {
    const matchesSearch =
      i.number.toLowerCase().includes(search.toLowerCase()) ||
      i.customerName.toLowerCase().includes(search.toLowerCase());
    
    if (!matchesSearch) return false;
    if (statusFilter === 'ALL') return true;
    if (statusFilter === 'OVERDUE') return isInvoiceOverdue(i);
    return i.status === statusFilter;
  });

  const handleCopyLink = (inv: Invoice) => {
    const link = `${window.location.origin}/doc/invoice/${inv.publicToken}`;
    navigator.clipboard.writeText(link);
    showToast('success', 'Public invoice link copied!');
  };

  const handleStatusChange = (inv: Invoice, newStatus: InvoiceStatus) => {
    if (newStatus === 'PARTIALLY_PAID' && inv.totalPaid === 0) {
      // Prompt user to record partial payment or open record payment modal
      setSelectedPayInv(inv);
      setIsPayModalOpen(true);
      return;
    }
    updateInvoiceStatus(inv.id, newStatus);
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-6 h-6 text-indigo-500" /> Tax Invoices & Payment Tracker
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track paid, partially paid, and overdue GST invoices with instant 1-click status updates.
          </p>
        </div>

        <button
          onClick={() => onNavigate('/quick-create?type=invoice')}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-600/20 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>New Invoice</span>
        </button>
      </div>

      {/* PAYMENT STATUS TRACKER DASHBOARD CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* ALL INVOICES */}
        <button
          onClick={() => setStatusFilter('ALL')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'ALL'
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20 ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-indigo-300 dark:hover:border-indigo-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${statusFilter === 'ALL' ? 'text-indigo-100' : 'text-slate-400'}`}>
              Total Invoices
            </span>
            <FileText className={`w-4 h-4 ${statusFilter === 'ALL' ? 'text-white' : 'text-indigo-500'}`} />
          </div>
          <div className="text-xl sm:text-2xl font-black tracking-tight mb-0.5">
            {formatCurrency(totalInvoicesAmount)}
          </div>
          <div className={`text-xs font-medium ${statusFilter === 'ALL' ? 'text-indigo-100' : 'text-slate-500'}`}>
            {totalInvoicesCount} total generated
          </div>
        </button>

        {/* PAID INVOICES */}
        <button
          onClick={() => setStatusFilter('PAID')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'PAID'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-600/20 ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-900'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-emerald-300 dark:hover:border-emerald-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${statusFilter === 'PAID' ? 'text-emerald-100' : 'text-emerald-600 dark:text-emerald-400'}`}>
              Paid In Full
            </span>
            <CheckCircle2 className={`w-4 h-4 ${statusFilter === 'PAID' ? 'text-white' : 'text-emerald-500'}`} />
          </div>
          <div className="text-xl sm:text-2xl font-black tracking-tight mb-0.5 text-emerald-600 dark:text-emerald-400" style={{ color: statusFilter === 'PAID' ? '#ffffff' : undefined }}>
            {formatCurrency(paidTotalAmount)}
          </div>
          <div className={`text-xs font-medium ${statusFilter === 'PAID' ? 'text-emerald-100' : 'text-slate-500'}`}>
            {paidCount} paid ({totalInvoicesCount > 0 ? Math.round((paidCount / totalInvoicesCount) * 100) : 0}%)
          </div>
        </button>

        {/* PARTIALLY PAID INVOICES */}
        <button
          onClick={() => setStatusFilter('PARTIALLY_PAID')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'PARTIALLY_PAID'
              ? 'bg-amber-500 text-white border-amber-500 shadow-md shadow-amber-500/20 ring-2 ring-amber-400 ring-offset-2 dark:ring-offset-slate-900'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-amber-300 dark:hover:border-amber-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${statusFilter === 'PARTIALLY_PAID' ? 'text-amber-100' : 'text-amber-600 dark:text-amber-400'}`}>
              Partially Paid
            </span>
            <Clock className={`w-4 h-4 ${statusFilter === 'PARTIALLY_PAID' ? 'text-white' : 'text-amber-500'}`} />
          </div>
          <div className="text-xl sm:text-2xl font-black tracking-tight mb-0.5 text-amber-600 dark:text-amber-400" style={{ color: statusFilter === 'PARTIALLY_PAID' ? '#ffffff' : undefined }}>
            {formatCurrency(partiallyPaidBalance)}
          </div>
          <div className={`text-xs font-medium ${statusFilter === 'PARTIALLY_PAID' ? 'text-amber-100' : 'text-slate-500'}`}>
            {partiallyPaidCount} pending balance
          </div>
        </button>

        {/* OVERDUE INVOICES */}
        <button
          onClick={() => setStatusFilter('OVERDUE')}
          className={`p-4 rounded-2xl border text-left transition-all ${
            statusFilter === 'OVERDUE'
              ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-600/20 ring-2 ring-rose-500 ring-offset-2 dark:ring-offset-slate-900'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:border-rose-300 dark:hover:border-rose-700'
          }`}
        >
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold uppercase tracking-wider ${statusFilter === 'OVERDUE' ? 'text-rose-100' : 'text-rose-600 dark:text-rose-400'}`}>
              Overdue Payments
            </span>
            <AlertTriangle className={`w-4 h-4 ${statusFilter === 'OVERDUE' ? 'text-white' : 'text-rose-500'}`} />
          </div>
          <div className="text-xl sm:text-2xl font-black tracking-tight mb-0.5 text-rose-600 dark:text-rose-400" style={{ color: statusFilter === 'OVERDUE' ? '#ffffff' : undefined }}>
            {formatCurrency(overdueBalance)}
          </div>
          <div className={`text-xs font-medium ${statusFilter === 'OVERDUE' ? 'text-rose-100' : 'text-slate-500'}`}>
            {overdueCount} overdue invoices
          </div>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search invoice no, customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: `All (${totalInvoicesCount})` },
            { id: 'PAID', label: `Paid (${paidCount})` },
            { id: 'PARTIALLY_PAID', label: `Partial (${partiallyPaidCount})` },
            { id: 'OVERDUE', label: `Overdue (${overdueCount})` },
            { id: 'SENT', label: 'Sent' },
            { id: 'DRAFT', label: 'Draft' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Invoices List Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold uppercase text-slate-400">
                <th className="p-4">Invoice No</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date / Due</th>
                <th className="p-4 text-right">Grand Total</th>
                <th className="p-4 text-right">Balance Due</th>
                <th className="p-4 text-center">Payment Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {filteredInvoices.map((inv) => {
                const isOverdue = isInvoiceOverdue(inv);
                const currentStatus = isOverdue && inv.status !== 'PAID' ? 'OVERDUE' : inv.status;

                return (
                  <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-4 font-bold text-slate-900 dark:text-white font-mono">
                      {inv.number}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-white">{inv.customerName}</p>
                      <p className="text-xs text-slate-500">{inv.customerPhone}</p>
                    </td>
                    <td className="p-4 text-xs text-slate-500">
                      <p>{inv.date}</p>
                      <p className={`text-[11px] font-semibold ${isOverdue ? 'text-rose-600 dark:text-rose-400' : 'text-slate-400'}`}>
                        Due: {inv.dueDate} {isOverdue && '(Overdue)'}
                      </p>
                    </td>
                    <td className="p-4 text-right font-black text-slate-900 dark:text-white">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="p-4 text-right font-bold">
                      {inv.outstandingBalance > 0 ? (
                        <span className={isOverdue ? 'text-rose-600 dark:text-rose-400 font-black' : 'text-amber-600 dark:text-amber-400'}>
                          {formatCurrency(inv.outstandingBalance)}
                        </span>
                      ) : (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">₹0 (Paid)</span>
                      )}
                    </td>

                    {/* INTERACTIVE PAYMENT STATUS SELECTOR */}
                    <td className="p-4 text-center">
                      <div className="relative inline-block">
                        <select
                          value={currentStatus}
                          onChange={(e) => handleStatusChange(inv, e.target.value as InvoiceStatus)}
                          className={`appearance-none cursor-pointer pl-3 pr-7 py-1.5 text-xs font-black uppercase rounded-xl border focus:outline-none transition-all shadow-2xs ${
                            currentStatus === 'PAID'
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                              : currentStatus === 'PARTIALLY_PAID'
                              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30 hover:bg-amber-500/20'
                              : currentStatus === 'OVERDUE'
                              ? 'bg-rose-500/10 text-rose-700 dark:text-rose-400 border-rose-500/30 hover:bg-rose-500/20'
                              : 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border-indigo-500/30 hover:bg-indigo-500/20'
                          }`}
                        >
                          <option value="PAID">● Paid</option>
                          <option value="PARTIALLY_PAID">● Partially Paid</option>
                          <option value="OVERDUE">● Overdue</option>
                          <option value="SENT">Sent</option>
                          <option value="DRAFT">Draft</option>
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 absolute right-2 top-2.5 pointer-events-none opacity-60" />
                      </div>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {inv.outstandingBalance > 0 && (
                          <button
                            onClick={() => {
                              setSelectedPayInv(inv);
                              setIsPayModalOpen(true);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-xs active:scale-95 transition-all"
                            title="Record Payment"
                          >
                            <CreditCard className="w-3.5 h-3.5" /> Pay
                          </button>
                        )}

                        <button
                          onClick={() => downloadDocumentPdf(inv, business, 'INVOICE')}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                          title="Download PDF"
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        <WhatsAppShareButton
                          document={inv}
                          type="INVOICE"
                          businessName={business.name}
                          upiId={business.upiId}
                        />

                        <button
                          onClick={() => {
                            setSelectedEmailInv(inv);
                            setEmailModalType(inv.outstandingBalance > 0 ? 'REMINDER' : 'INVOICE');
                            setIsEmailModalOpen(true);
                          }}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                          title="Email / Payment Reminder"
                        >
                          <Mail className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleCopyLink(inv)}
                          className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 transition-colors"
                          title="Copy Public Link"
                        >
                          <Copy className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => deleteInvoice(inv.id)}
                          className="p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-600 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredInvoices.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                    No invoices found matching "{statusFilter !== 'ALL' ? statusFilter : search}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      <RecordPaymentModal
        invoice={selectedPayInv}
        isOpen={isPayModalOpen}
        onClose={() => {
          setIsPayModalOpen(false);
          setSelectedPayInv(null);
        }}
      />

      {/* Email / Reminder Modal */}
      <EmailModal
        document={selectedEmailInv}
        type={emailModalType}
        isOpen={isEmailModalOpen}
        onClose={() => {
          setIsEmailModalOpen(false);
          setSelectedEmailInv(null);
        }}
      />
    </div>
  );
};
