import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building,
  CreditCard,
  FileText,
  Globe,
  Save,
  QrCode,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Lock,
  Image as ImageIcon,
  Trash2,
  Link as LinkIcon,
} from 'lucide-react';
import { INDIAN_STATES } from '../utils/calculations';

export const SettingsPage: React.FC = () => {
  const {
    business,
    updateBusiness,
    language,
    setLanguage,
    theme,
    setTheme,
    showToast,
    logActivity,
    resetToZelquentSeedData,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'profile' | 'payment' | 'docs' | 'preferences' | 'data'>('profile');

  const [formData, setFormData] = useState({
    name: business.name || '',
    ownerName: business.ownerName || '',
    businessType: business.businessType || 'Retail & Services',
    gstin: business.gstin || '',
    pan: business.pan || '',
    phone: business.phone || '',
    email: business.email || '',
    address: business.address || '',
    city: business.city || '',
    state: business.state || 'Tamil Nadu',
    pincode: business.pincode || '',
    logoUrl: business.logoUrl || '',
    upiId: business.upiId || '',
    bankName: business.bankDetails?.bankName || '',
    accountHolder: business.bankDetails?.accountHolder || '',
    accountNumber: business.bankDetails?.accountNumber || '',
    ifsc: business.bankDetails?.ifsc || '',
    branch: business.bankDetails?.branch || '',
    quotationPrefix: business.quotationPrefix || 'QUO-',
    invoicePrefix: business.invoicePrefix || 'INV-',
    receiptPrefix: business.receiptPrefix || 'REC-',
    defaultTaxType: business.defaultTaxType || 'INTRA_STATE',
    defaultTerms: business.defaultTerms || 'Payment due within 15 days from invoice date.',
    defaultNotes: business.defaultNotes || 'Thank you for your business!',
    defaultTemplate: business.defaultTemplate || 'classic',
  });

  const handleChange = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) {
        showToast('error', 'Image size should be less than 3MB');
        return;
      }
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          handleChange('logoUrl', evt.target.result as string);
          showToast('success', 'Company logo uploaded successfully!');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusiness({
      name: formData.name,
      ownerName: formData.ownerName,
      businessType: formData.businessType,
      gstin: formData.gstin || undefined,
      pan: formData.pan || undefined,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      logoUrl: formData.logoUrl || undefined,
      upiId: formData.upiId || undefined,
      bankDetails: formData.accountNumber
        ? {
            bankName: formData.bankName,
            accountHolder: formData.accountHolder || formData.name,
            accountNumber: formData.accountNumber,
            ifsc: formData.ifsc,
            branch: formData.branch,
          }
        : undefined,
      quotationPrefix: formData.quotationPrefix,
      invoicePrefix: formData.invoicePrefix,
      receiptPrefix: formData.receiptPrefix,
      defaultTaxType: formData.defaultTaxType as any,
      defaultTerms: formData.defaultTerms,
      defaultNotes: formData.defaultNotes,
      defaultTemplate: formData.defaultTemplate as any,
    });
    logActivity('Update Settings', 'Updated business settings & document options');
  };

  const handleExportBackup = () => {
    const dump = {
      timestamp: new Date().toISOString(),
      business,
      storage: { ...localStorage },
    };
    const jsonStr = JSON.stringify(dump, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QuickQuote_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    showToast('success', 'Backup JSON downloaded successfully!');
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-24">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Business & App Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Configure GST registration, UPI payment details, invoice prefixes, and templates.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="md:col-span-1 space-y-1">
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Business Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('payment')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
              activeTab === 'payment'
                ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>UPI & Bank Details</span>
          </button>

          <button
            onClick={() => setActiveTab('docs')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
              activeTab === 'docs'
                ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Invoice & Prefixes</span>
          </button>

          <button
            onClick={() => setActiveTab('preferences')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
              activeTab === 'preferences'
                ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Globe className="w-4 h-4" />
            <span>Theme & Language</span>
          </button>

          <button
            onClick={() => setActiveTab('data')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all text-left ${
              activeTab === 'data'
                ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Download className="w-4 h-4" />
            <span>Data & Backup</span>
          </button>
        </div>

        {/* Content Panel */}
        <div className="md:col-span-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSave} className="space-y-6">
            {/* TAB 1: Business Profile */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  Business Profile & GST Information
                </h2>

                {/* COMPANY LOGO SECTION */}
                <div className="bg-slate-50 dark:bg-slate-800/60 p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <ImageIcon className="w-4 h-4 text-indigo-500" /> Company Logo
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        This logo will appear on all Tax Invoices, Quotations, Receipts, and headers.
                      </p>
                    </div>
                    {formData.logoUrl && (
                      <button
                        type="button"
                        onClick={() => handleChange('logoUrl', '')}
                        className="px-2.5 py-1 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove Logo
                      </button>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                    {/* Logo Preview */}
                    <div className="w-20 h-20 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 flex items-center justify-center p-2 overflow-hidden shadow-xs shrink-0 relative">
                      {formData.logoUrl ? (
                        <img
                          src={formData.logoUrl}
                          alt="Company Logo"
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="text-center text-slate-400">
                          <ImageIcon className="w-6 h-6 mx-auto opacity-40" />
                          <span className="text-[10px] font-bold block mt-1">No Logo</span>
                        </div>
                      )}
                    </div>

                    {/* Logo Controls */}
                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="cursor-pointer px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all active:scale-95">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Upload Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoFileUpload}
                            className="hidden"
                          />
                        </label>

                        <div className="relative flex-1 min-w-[200px]">
                          <LinkIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                          <input
                            type="url"
                            placeholder="Or paste image URL (https://...)"
                            value={formData.logoUrl}
                            onChange={(e) => handleChange('logoUrl', e.target.value)}
                            className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs focus:outline-none focus:border-indigo-500 dark:text-white"
                          />
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-400">
                        Recommended: PNG or JPG image, square or horizontal aspect ratio (max 3MB).
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Owner Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.ownerName}
                      onChange={(e) => handleChange('ownerName', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      GSTIN Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 33AABCU9603R1ZM"
                      value={formData.gstin}
                      onChange={(e) => handleChange('gstin', e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      PAN Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABCDE1234F"
                      value={formData.pan}
                      onChange={(e) => handleChange('pan', e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Street Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      City
                    </label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => handleChange('city', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      State *
                    </label>
                    <select
                      value={formData.state}
                      onChange={(e) => handleChange('state', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    >
                      {INDIAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Pincode
                    </label>
                    <input
                      type="text"
                      value={formData.pincode}
                      onChange={(e) => handleChange('pincode', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: UPI & Bank Details */}
            {activeTab === 'payment' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  UPI & Bank Account Details
                </h2>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    UPI VPA / ID (For Instant QR Code on PDF)
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. arunbiz@okicici"
                      value={formData.upiId}
                      onChange={(e) => handleChange('upiId', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                    <QrCode className="w-5 h-5 text-slate-400 absolute right-3 top-3" />
                  </div>
                  <span className="text-[11px] text-slate-500 mt-1 block">
                    This UPI ID will generate a scan-to-pay QR code on every PDF invoice/quotation.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Bank Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC Bank"
                      value={formData.bankName}
                      onChange={(e) => handleChange('bankName', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Account Holder Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Arun Electricals"
                      value={formData.accountHolder}
                      onChange={(e) => handleChange('accountHolder', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Account Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 50200012345678"
                      value={formData.accountNumber}
                      onChange={(e) => handleChange('accountNumber', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      IFSC Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC0001234"
                      value={formData.ifsc}
                      onChange={(e) => handleChange('ifsc', e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: Invoice Prefixes & Options */}
            {activeTab === 'docs' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  Invoice Prefixes & Default Terms
                </h2>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Quotation Prefix
                    </label>
                    <input
                      type="text"
                      value={formData.quotationPrefix}
                      onChange={(e) => handleChange('quotationPrefix', e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Invoice Prefix
                    </label>
                    <input
                      type="text"
                      value={formData.invoicePrefix}
                      onChange={(e) => handleChange('invoicePrefix', e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                      Receipt Prefix
                    </label>
                    <input
                      type="text"
                      value={formData.receiptPrefix}
                      onChange={(e) => handleChange('receiptPrefix', e.target.value.toUpperCase())}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono uppercase focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Default Tax Logic
                  </label>
                  <select
                    value={formData.defaultTaxType}
                    onChange={(e) => handleChange('defaultTaxType', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                  >
                    <option value="INTRA_STATE">Intra-State (CGST 50% + SGST 50%)</option>
                    <option value="INTER_STATE">Inter-State (IGST 100%)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">
                    Default Terms & Conditions
                  </label>
                  <textarea
                    rows={3}
                    value={formData.defaultTerms}
                    onChange={(e) => handleChange('defaultTerms', e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">
                    PDF Invoice Theme Template
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'classic', label: 'Classic', desc: 'Navy Header, Structured Table' },
                      { id: 'modern', label: 'Modern', desc: 'Indigo Accent, Rounded Cards' },
                      { id: 'minimal', label: 'Minimal', desc: 'Monochrome Modern Line' },
                    ].map((tmpl) => (
                      <button
                        key={tmpl.id}
                        type="button"
                        onClick={() => handleChange('defaultTemplate', tmpl.id)}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          formData.defaultTemplate === tmpl.id
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 font-bold'
                            : 'border-slate-200 dark:border-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="text-sm">{tmpl.label}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 font-normal">{tmpl.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Theme & Language */}
            {activeTab === 'preferences' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  App Language & Color Theme
                </h2>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Language</label>
                  <div className="grid grid-cols-2 gap-3 max-w-md">
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      className={`p-4 rounded-xl border text-left font-bold transition-all ${
                        language === 'en'
                          ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      English
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('ta')}
                      className={`p-4 rounded-xl border text-left font-bold transition-all ${
                        language === 'ta'
                          ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      தமிழ் (Tamil)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-2">Color Mode</label>
                  <div className="grid grid-cols-3 gap-3 max-w-md">
                    {[
                      { id: 'light', label: 'Light' },
                      { id: 'dark', label: 'Dark' },
                      { id: 'system', label: 'System' },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTheme(t.id as any)}
                        className={`p-3 rounded-xl border text-center font-bold text-sm transition-all ${
                          theme === t.id
                            ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400'
                            : 'border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: Data & Backup */}
            {activeTab === 'data' && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2">
                  Data Backup & Demo Seed Data
                </h2>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-sm">Download Full Application Backup</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Export all invoices, quotations, receipts, customers, and product catalogs as a JSON file.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-md hover:bg-indigo-700"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download JSON Backup</span>
                  </button>
                </div>

                <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 space-y-3">
                  <div>
                    <h3 className="font-bold text-amber-900 dark:text-amber-300 text-sm">Reset to Zelquent Tech Demo Seed Data</h3>
                    <p className="text-xs text-amber-700 dark:text-amber-400 mt-0.5">
                      Re-populate the application with official Zelquent Tech seed data (Services, Packages, Quotations, Invoices, Customers, and Business Profile).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Reset all demo data to Zelquent Tech defaults?')) {
                        resetToZelquentSeedData();
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 text-white font-bold text-sm shadow-md hover:bg-amber-700"
                  >
                    <Building className="w-4 h-4" />
                    <span>Reset to Zelquent Tech Seed Data</span>
                  </button>
                </div>
              </div>
            )}

            {/* Submit Button */}
            {activeTab !== 'data' && activeTab !== 'preferences' && (
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md active:scale-95 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Profile Settings</span>
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
