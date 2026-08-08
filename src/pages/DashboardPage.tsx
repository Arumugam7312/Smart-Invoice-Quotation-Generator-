import React from 'react';
import { useApp } from '../context/AppContext';
import {
  TrendingUp,
  CreditCard,
  Clock,
  AlertCircle,
  Plus,
  Zap,
  Receipt,
  FileText,
  UserPlus,
  ArrowUpRight,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';

interface DashboardPageProps {
  onNavigate: (path: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { invoices, quotations, payments, customers } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const currentMonthStr = todayStr.substring(0, 7);

  // Top Metrics Calculations
  const todayRevenue = invoices
    .filter((inv) => inv.date === todayStr && (inv.status === 'PAID' || inv.status === 'PARTIALLY_PAID'))
    .reduce((sum, inv) => sum + inv.totalPaid, 0);

  const monthRevenue = invoices
    .filter((inv) => inv.date.startsWith(currentMonthStr))
    .reduce((sum, inv) => sum + inv.totalPaid, 0);

  const pendingPaymentsCount = invoices.filter(
    (inv) => inv.status === 'PARTIALLY_PAID' || inv.status === 'SENT' || inv.status === 'OVERDUE'
  ).length;

  const totalOutstanding = invoices
    .filter((inv) => inv.status !== 'CANCELLED')
    .reduce((sum, inv) => sum + inv.outstandingBalance, 0);

  // Quotation Conversion Rate
  const totalQuotations = quotations.length;
  const acceptedQuotations = quotations.filter((q) => q.status === 'ACCEPTED' || q.status === 'CONVERTED').length;
  const conversionRate = totalQuotations > 0 ? Math.round((acceptedQuotations / totalQuotations) * 100) : 0;

  // Recent Invoices & Quotations
  const recentInvoices = invoices.slice(0, 4);
  const recentQuotations = quotations.slice(0, 4);

  return (
    <div className="space-y-6 pb-12 animate-in fade-in">
      {/* Top Welcome Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-indigo-900/40 via-slate-900 to-slate-900 border border-slate-800 p-6 rounded-3xl">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track real-time revenue, outstanding invoices, and conversion performance.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigate('/quick-create')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all active:scale-95"
          >
            <Zap className="w-4 h-4 fill-white" />
            <span>Quick Create (&lt;30s)</span>
          </button>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Today's Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Today's Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {formatCurrency(todayRevenue)}
            </span>
            <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">
              Collected today
            </span>
          </div>
        </div>

        {/* Month Revenue */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">This Month's Revenue</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <CreditCard className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {formatCurrency(monthRevenue)}
            </span>
            <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold block mt-0.5">
              Total invoiced payments
            </span>
          </div>
        </div>

        {/* Pending Payments */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Pending Invoices</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-slate-900 dark:text-white">
              {pendingPaymentsCount} Invoices
            </span>
            <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold block mt-0.5">
              Awaiting full payment
            </span>
          </div>
        </div>

        {/* Outstanding Amount */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Total Outstanding</span>
            <div className="w-9 h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-black text-rose-600 dark:text-rose-400">
              {formatCurrency(totalOutstanding)}
            </span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold block mt-0.5">
              Across all pending orders
            </span>
          </div>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3">
          Quick Actions
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <button
            onClick={() => onNavigate('/quick-create?type=quotation')}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
              +
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">New Quotation</p>
              <p className="text-[11px] text-slate-500">Fast quote builder</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('/quick-create?type=invoice')}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              +
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">New Invoice</p>
              <p className="text-[11px] text-slate-500">GST Invoice</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('/customers')}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              +
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Add Customer</p>
              <p className="text-[11px] text-slate-500">{customers.length} saved</p>
            </div>
          </button>

          <button
            onClick={() => onNavigate('/reports')}
            className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-all text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
              📊
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">GST & Sales Report</p>
              <p className="text-[11px] text-slate-500">Export CSV / PDF</p>
            </div>
          </button>
        </div>
      </div>

      {/* Analytics & Conversion Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quotation Conversion Widget */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Quotation Conversion Rate
              </h3>
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-black rounded-lg">
                {conversionRate}%
              </span>
            </div>

            <div className="w-full bg-slate-100 dark:bg-slate-800 h-3 rounded-full overflow-hidden">
              <div
                className="bg-emerald-500 h-full transition-all duration-500"
                style={{ width: `${Math.min(100, conversionRate)}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <span className="text-xs text-slate-500 block">Total Quotations</span>
                <span className="text-lg font-bold text-slate-900 dark:text-white">{totalQuotations}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <span className="text-xs text-slate-500 block">Accepted / Converted</span>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{acceptedQuotations}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('/quotations')}
            className="w-full mt-6 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center gap-1"
          >
            <span>View All Quotations</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Recent Invoices list */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500" /> Recent Invoices
            </h3>
            <button
              onClick={() => onNavigate('/invoices')}
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-2">
            {recentInvoices.map((inv) => (
              <div
                key={inv.id}
                onClick={() => onNavigate(`/invoices?id=${inv.id}`)}
                className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    {inv.number} - {inv.customerName}
                  </p>
                  <p className="text-xs text-slate-500">{inv.date} • Due: {inv.dueDate}</p>
                </div>

                <div className="text-right">
                  <p className="text-sm font-black text-slate-900 dark:text-white">
                    {formatCurrency(inv.grandTotal)}
                  </p>
                  <span
                    className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase rounded-md ${
                      inv.status === 'PAID'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : inv.status === 'PARTIALLY_PAID'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        : 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                    }`}
                  >
                    {inv.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
