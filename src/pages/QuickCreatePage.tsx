import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Zap,
  Plus,
  Trash2,
  FileText,
  Receipt,
  Download,
  Share2,
  Send,
  Copy,
  CheckCircle2,
  UserPlus,
  PackagePlus,
  Printer,
} from 'lucide-react';
import {
  calculateDocumentTotals,
  determineTaxType,
  formatCurrency,
} from '../utils/calculations';
import { ProductUnit, TaxType } from '../types';
import { InlineCustomerModal } from '../components/InlineCustomerModal';
import { InlineProductModal } from '../components/InlineProductModal';
import { LineItemsSection } from '../components/LineItemsSection';
import { downloadDocumentPdf, printDocumentPdf } from '../utils/pdfGenerator';
import { WhatsAppShareButton } from '../components/WhatsAppShareButton';

interface QuickCreatePageProps {
  initialType?: 'quotation' | 'invoice';
  onNavigate: (path: string) => void;
}

export const QuickCreatePage: React.FC<QuickCreatePageProps> = ({
  initialType = 'quotation',
  onNavigate,
}) => {
  const {
    customers,
    products,
    business,
    addQuotation,
    addInvoice,
    quotationDraft,
    saveQuotationDraft,
    clearQuotationDraft,
    invoiceDraft,
    saveInvoiceDraft,
    clearInvoiceDraft,
    showToast,
  } = useApp();

  const [docType, setDocType] = useState<'quotation' | 'invoice'>(initialType);

  // Selected Customer
  const [selectedCustId, setSelectedCustId] = useState<string>('');
  const [custSearch, setCustSearch] = useState<string>('');
  const [isCustDropdownOpen, setIsCustDropdownOpen] = useState(false);

  // Dates
  const [date, setDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [validOrDueDate, setValidOrDueDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split('T')[0];
  });

  // Tax Mode
  const [taxType, setTaxType] = useState<TaxType>('CGST_SGST');
  const [shipping, setShipping] = useState<number>(0);
  const [notes, setNotes] = useState<string>('Thank you for your business.');
  const [terms, setTerms] = useState<string>(
    '1. Price valid for 15 days.\n2. 50% advance, balance on delivery.\n3. Goods once sold are non-refundable.'
  );

  // Line items
  const [items, setItems] = useState<
    Array<{
      productId?: string;
      name: string;
      description?: string;
      hsnCode?: string;
      quantity: number;
      unit: ProductUnit;
      unitPrice: number;
      discountPercent: number;
      gstPercent: number;
    }>
  >([
    {
      name: 'Philips 15W LED Panel Light',
      hsnCode: '9405',
      quantity: 10,
      unit: 'Pcs',
      unitPrice: 450,
      discountPercent: 5,
      gstPercent: 18,
    },
  ]);

  // Modal Triggers
  const [isAddCustModalOpen, setIsAddCustModalOpen] = useState(false);
  const [isAddProdModalOpen, setIsAddProdModalOpen] = useState(false);

  // Draft auto-restore
  useEffect(() => {
    const draft = docType === 'quotation' ? quotationDraft : invoiceDraft;
    if (draft && draft.items && draft.items.length > 0) {
      if (draft.selectedCustId) setSelectedCustId(draft.selectedCustId);
      if (draft.items) setItems(draft.items);
      if (draft.taxType) setTaxType(draft.taxType);
      showToast('info', 'Draft restored.');
    }
  }, [docType]);

  // Draft auto-save
  useEffect(() => {
    const timer = setTimeout(() => {
      const draftObj = { selectedCustId, items, taxType, notes, terms };
      if (docType === 'quotation') {
        saveQuotationDraft(draftObj);
      } else {
        saveInvoiceDraft(draftObj);
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [selectedCustId, items, taxType, notes, terms, docType]);

  // Selected customer object
  const selectedCust = customers.find((c) => c.id === selectedCustId);

  // Auto tax type determination
  useEffect(() => {
    if (selectedCust) {
      setTaxType(determineTaxType(business.state, selectedCust.state));
    }
  }, [selectedCust, business]);

  // Calculations
  const calcResult = calculateDocumentTotals(items, taxType, shipping);

  // Handlers for Items
  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        name: '',
        hsnCode: '',
        quantity: 1,
        unit: 'Pcs',
        unitPrice: 0,
        discountPercent: 0,
        gstPercent: 18,
      },
    ]);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleItemChange = (index: number, field: string, value: any) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSelectProduct = (index: number, prodId: string) => {
    const prod = products.find((p) => p.id === prodId);
    if (!prod) return;

    setItems((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        productId: prod.id,
        name: prod.name,
        hsnCode: prod.hsnCode || '',
        unit: prod.unit,
        unitPrice: prod.unitPrice,
        discountPercent: prod.discountPercent || 0,
        gstPercent: prod.gstPercent || 18,
      };
      return next;
    });
  };

  // Generate Action
  const [createdDoc, setCreatedDoc] = useState<any | null>(null);

  const handleGenerate = () => {
    if (!selectedCust) {
      showToast('error', 'Please select or add a customer first.');
      return;
    }

    if (items.some((i) => !i.name.trim() || i.quantity <= 0)) {
      showToast('error', 'Please provide valid item names and quantities.');
      return;
    }

    if (docType === 'quotation') {
      const quo = addQuotation({
        date,
        validUntil: validOrDueDate,
        customerId: selectedCust.id,
        customerName: selectedCust.name,
        customerCompany: selectedCust.companyName,
        customerPhone: selectedCust.phone,
        customerEmail: selectedCust.email,
        customerAddress: selectedCust.address,
        customerGstin: selectedCust.gstin,
        customerState: selectedCust.state,
        items: calcResult.items,
        taxType,
        subtotal: calcResult.subtotal,
        discountTotal: calcResult.discountTotal,
        taxableAmount: calcResult.taxableAmount,
        cgstTotal: calcResult.cgstTotal,
        sgstTotal: calcResult.sgstTotal,
        igstTotal: calcResult.igstTotal,
        roundOff: calcResult.roundOff,
        grandTotal: calcResult.grandTotal,
        notes,
        terms,
        status: 'SENT',
      });
      clearQuotationDraft();
      setCreatedDoc(quo);
    } else {
      const inv = addInvoice({
        date,
        dueDate: validOrDueDate,
        customerId: selectedCust.id,
        customerName: selectedCust.name,
        customerCompany: selectedCust.companyName,
        customerPhone: selectedCust.phone,
        customerEmail: selectedCust.email,
        customerAddress: selectedCust.address,
        customerGstin: selectedCust.gstin,
        customerState: selectedCust.state,
        items: calcResult.items,
        taxType,
        subtotal: calcResult.subtotal,
        discountTotal: calcResult.discountTotal,
        taxableAmount: calcResult.taxableAmount,
        cgstTotal: calcResult.cgstTotal,
        sgstTotal: calcResult.sgstTotal,
        igstTotal: calcResult.igstTotal,
        shipping: calcResult.shipping,
        roundOff: calcResult.roundOff,
        grandTotal: calcResult.grandTotal,
        notes,
        terms,
        status: 'SENT',
      });
      clearInvoiceDraft();
      setCreatedDoc(inv);
    }
  };

  const handleCopyLink = () => {
    if (!createdDoc) return;
    const link = `${window.location.origin}/doc/${docType}/${createdDoc.publicToken}`;
    navigator.clipboard.writeText(link);
    showToast('success', 'Public document link copied to clipboard!');
  };

  return (
    <div className="space-y-6 pb-16 animate-in fade-in max-w-5xl mx-auto">
      {/* Top Banner & Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-indigo-600 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-md">
              &lt; 30s Speed Mode
            </span>
            <span className="text-xs text-slate-500">Auto-saves drafts</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white mt-1">
            {docType === 'quotation' ? 'Create Quotation' : 'Create Tax Invoice'}
          </h1>
        </div>

        {/* Type Toggle */}
        <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => {
              setDocType('quotation');
              setCreatedDoc(null);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              docType === 'quotation'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            <span>Quotation</span>
          </button>
          <button
            onClick={() => {
              setDocType('invoice');
              setCreatedDoc(null);
            }}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              docType === 'invoice'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Invoice</span>
          </button>
        </div>
      </div>

      {/* Main Document Builder Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-6">
        {/* Customer Autocomplete & Quick Add */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300">
                Select Customer *
              </label>
              <button
                type="button"
                onClick={() => setIsAddCustModalOpen(true)}
                className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>+ New Customer</span>
              </button>
            </div>

            <div className="relative">
              <input
                type="text"
                placeholder="Search by customer name, phone, or company..."
                value={selectedCust ? `${selectedCust.name} (${selectedCust.phone})` : custSearch}
                onChange={(e) => {
                  setSelectedCustId('');
                  setCustSearch(e.target.value);
                  setIsCustDropdownOpen(true);
                }}
                onFocus={() => setIsCustDropdownOpen(true)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium dark:text-white"
              />

              {isCustDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl max-h-48 overflow-y-auto z-20">
                  {customers
                    .filter((c) =>
                      c.name.toLowerCase().includes(custSearch.toLowerCase()) ||
                      c.phone.includes(custSearch)
                    )
                    .map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          setSelectedCustId(c.id);
                          setIsCustDropdownOpen(false);
                        }}
                        className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 dark:hover:bg-slate-700 border-b border-slate-100 dark:border-slate-700/50 text-sm"
                      >
                        <p className="font-bold text-slate-900 dark:text-white">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.phone} • {c.companyName || c.state}</p>
                      </button>
                    ))}

                  <button
                    type="button"
                    onClick={() => {
                      setIsCustDropdownOpen(false);
                      setIsAddCustModalOpen(true);
                    }}
                    className="w-full text-left px-4 py-2.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold text-xs hover:underline flex items-center gap-1.5"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>+ Quick Create Customer "{custSearch}"</span>
                  </button>
                </div>
              )}
            </div>

            {selectedCust && (
              <div className="mt-2 text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                <p className="font-bold text-slate-900 dark:text-white">{selectedCust.companyName || selectedCust.name}</p>
                <p>{selectedCust.address}, {selectedCust.state}</p>
                {selectedCust.gstin && <p className="font-mono text-[11px] text-indigo-600 dark:text-indigo-400 mt-0.5">GSTIN: {selectedCust.gstin}</p>}
              </div>
            )}
          </div>

          {/* Dates & Tax Mode */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Document Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                  {docType === 'quotation' ? 'Valid Until' : 'Due Date'}
                </label>
                <input
                  type="date"
                  value={validOrDueDate}
                  onChange={(e) => setValidOrDueDate(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 dark:text-slate-300 mb-1">
                GST Tax Mode
              </label>
              <select
                value={taxType}
                onChange={(e) => setTaxType(e.target.value as TaxType)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold dark:text-white"
              >
                <option value="CGST_SGST">CGST + SGST (Intra-State Same State)</option>
                <option value="IGST">IGST (Inter-State Outside State)</option>
                <option value="NON_GST">Non-GST (Exempt / Unregistered)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Line Items Table */}
        <LineItemsSection
          items={items}
          setItems={setItems}
          products={products}
          taxType={taxType}
          calcResult={calcResult}
        />

        {/* Calculation Summary Footer */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Payment Terms</label>
              <textarea
                rows={2}
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs dark:text-white resize-none"
              />
            </div>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal:</span>
              <span className="font-bold text-slate-900 dark:text-white">{formatCurrency(calcResult.subtotal)}</span>
            </div>
            {calcResult.discountTotal > 0 && (
              <div className="flex justify-between text-rose-600 dark:text-rose-400">
                <span>Discount:</span>
                <span className="font-bold">- {formatCurrency(calcResult.discountTotal)}</span>
              </div>
            )}
            {calcResult.cgstTotal > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>CGST:</span>
                <span>{formatCurrency(calcResult.cgstTotal)}</span>
              </div>
            )}
            {calcResult.sgstTotal > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>SGST:</span>
                <span>{formatCurrency(calcResult.sgstTotal)}</span>
              </div>
            )}
            {calcResult.igstTotal > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-400">
                <span>IGST:</span>
                <span>{formatCurrency(calcResult.igstTotal)}</span>
              </div>
            )}
            {calcResult.roundOff !== 0 && (
              <div className="flex justify-between text-slate-500 text-xs">
                <span>Round Off:</span>
                <span>{formatCurrency(calcResult.roundOff)}</span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase text-slate-500 block">Grand Total</span>
                <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  {formatCurrency(calcResult.grandTotal)}
                </span>
              </div>

              {!createdDoc ? (
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all active:scale-95"
                >
                  <Zap className="w-4 h-4 fill-white" />
                  <span>Generate {docType === 'quotation' ? 'Quotation' : 'Invoice'}</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Generated!
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Post-Generation Quick Action Toolbar */}
        {createdDoc && (
          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-in fade-in">
            <div className="flex items-center gap-2 text-emerald-900 dark:text-emerald-200 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>{docType === 'quotation' ? 'Quotation' : 'Invoice'} {createdDoc.number} created successfully!</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => downloadDocumentPdf(createdDoc, business, docType === 'quotation' ? 'QUOTATION' : 'INVOICE')}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs"
              >
                <Download className="w-3.5 h-3.5" /> PDF
              </button>

              <WhatsAppShareButton
                document={createdDoc}
                type={docType === 'quotation' ? 'QUOTATION' : 'INVOICE'}
                businessName={business.name}
                upiId={business.upiId}
              />

              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold text-xs"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Link
              </button>

              <button
                onClick={() => printDocumentPdf(createdDoc, business, docType === 'quotation' ? 'QUOTATION' : 'INVOICE')}
                className="p-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
              >
                <Printer className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <InlineCustomerModal
        isOpen={isAddCustModalOpen}
        onClose={() => setIsAddCustModalOpen(false)}
        onCustomerCreated={(c) => {
          setSelectedCustId(c.id);
          setIsAddCustModalOpen(false);
        }}
      />

      <InlineProductModal
        isOpen={isAddProdModalOpen}
        onClose={() => setIsAddProdModalOpen(false)}
        onProductCreated={(p) => {
          setIsAddProdModalOpen(false);
        }}
      />
    </div>
  );
};
