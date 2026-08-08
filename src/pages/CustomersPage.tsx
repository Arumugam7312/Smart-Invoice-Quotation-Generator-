import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Users,
  Search,
  UserPlus,
  Phone,
  Mail,
  MapPin,
  X,
  CreditCard,
  FileText,
  Trash2,
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';
import { Customer } from '../types';
import { InlineCustomerModal } from '../components/InlineCustomerModal';

export const CustomersPage: React.FC = () => {
  const { customers, deleteCustomer, invoices, quotations } = useApp();

  const [search, setSearch] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Selected customer for detail drawer
  const [selectedCust, setSelectedCust] = useState<Customer | null>(null);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      (c.companyName && c.companyName.toLowerCase().includes(search.toLowerCase()))
  );

  // Customer Financial Stats
  const getCustomerStats = (cId: string) => {
    const custInvoices = invoices.filter((i) => i.customerId === cId);
    const totalInvoiced = custInvoices.reduce((sum, i) => sum + i.grandTotal, 0);
    const totalPaid = custInvoices.reduce((sum, i) => sum + i.totalPaid, 0);
    const outstanding = custInvoices.reduce((sum, i) => sum + i.outstandingBalance, 0);
    return { totalInvoiced, totalPaid, outstanding, count: custInvoices.length };
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-500" /> Customer Directory
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Store party details, GSTINs, and view purchase history.
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold shadow-md shadow-indigo-600/20 active:scale-95"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Customer</span>
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by name, phone, or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.map((cust) => {
          const stats = getCustomerStats(cust.id);
          return (
            <div
              key={cust.id}
              onClick={() => setSelectedCust(cust)}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 hover:border-indigo-500 transition-all cursor-pointer shadow-xs space-y-3 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                      {cust.name}
                    </h3>
                    {cust.companyName && (
                      <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        {cust.companyName}
                      </p>
                    )}
                  </div>
                  <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-500 rounded-md">
                    {cust.state}
                  </span>
                </div>

                <div className="mt-3 space-y-1 text-xs text-slate-500">
                  <p className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-slate-400" /> {cust.phone}</p>
                  {cust.email && <p className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-slate-400" /> {cust.email}</p>}
                  {cust.gstin && <p className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 mt-1">GSTIN: {cust.gstin}</p>}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Total Invoiced</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(stats.totalInvoiced)}</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[10px]">Outstanding</span>
                  <span className="font-bold text-amber-600 dark:text-amber-400">{formatCurrency(stats.outstanding)}</span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredCustomers.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-400 text-sm">
            No customers found. Click "+ Add New Customer" to add your first customer.
          </div>
        )}
      </div>

      {/* Detail Drawer */}
      {selectedCust && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 max-w-md w-full p-6 h-full overflow-y-auto shadow-2xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{selectedCust.name}</h2>
                <p className="text-xs text-slate-500">{selectedCust.companyName || 'Individual Customer'}</p>
              </div>
              <button
                onClick={() => setSelectedCust(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <p><strong>Phone:</strong> {selectedCust.phone}</p>
              <p><strong>Email:</strong> {selectedCust.email || 'N/A'}</p>
              <p><strong>Address:</strong> {selectedCust.address}, {selectedCust.state}</p>
              <p><strong>GSTIN:</strong> {selectedCust.gstin || 'Unregistered'}</p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl space-y-2">
              <h4 className="text-xs font-bold uppercase text-slate-400">Financial Summary</h4>
              <div className="flex justify-between text-sm font-bold text-slate-900 dark:text-white">
                <span>Total Revenue:</span>
                <span>{formatCurrency(getCustomerStats(selectedCust.id).totalInvoiced)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold text-amber-600 dark:text-amber-400">
                <span>Outstanding Balance:</span>
                <span>{formatCurrency(getCustomerStats(selectedCust.id).outstanding)}</span>
              </div>
            </div>

            <div className="pt-4 flex justify-between">
              <button
                onClick={() => {
                  deleteCustomer(selectedCust.id);
                  setSelectedCust(null);
                }}
                className="px-4 py-2 bg-rose-500/10 text-rose-600 rounded-xl text-xs font-bold hover:bg-rose-500/20"
              >
                Delete Customer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      <InlineCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCustomerCreated={() => setIsAddModalOpen(false)}
      />
    </div>
  );
};
