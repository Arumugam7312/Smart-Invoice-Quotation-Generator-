import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Building, Phone, Mail, MapPin, QrCode, CreditCard, Layout, ArrowRight, CheckCircle2 } from 'lucide-react';

interface OnboardingWizardPageProps {
  onComplete: () => void;
}

export const OnboardingWizardPage: React.FC<OnboardingWizardPageProps> = ({ onComplete }) => {
  const { business, completeOnboarding } = useApp();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: business.name || '',
    ownerName: business.ownerName || '',
    businessType: business.businessType || 'Services & Retail',
    phone: business.phone || '',
    email: business.email || '',
    address: business.address || '',
    state: business.state || 'Tamil Nadu',
    gstin: business.gstin || '',
    upiId: business.upiId || '',
    bankName: business.bankDetails?.bankName || '',
    accountNumber: business.bankDetails?.accountNumber || '',
    ifsc: business.bankDetails?.ifsc || '',
    defaultTemplate: business.defaultTemplate || 'classic',
  });

  const handleChange = (key: string, val: any) => {
    setFormData((prev) => ({ ...prev, [key]: val }));
  };

  const handleFinish = () => {
    completeOnboarding({
      name: formData.name,
      ownerName: formData.ownerName,
      businessType: formData.businessType,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      state: formData.state,
      gstin: formData.gstin || undefined,
      upiId: formData.upiId || undefined,
      bankDetails: formData.accountNumber
        ? {
            bankName: formData.bankName,
            accountHolder: formData.name,
            accountNumber: formData.accountNumber,
            ifsc: formData.ifsc,
            branch: 'Main Branch',
          }
        : undefined,
      defaultTemplate: formData.defaultTemplate as any,
    });
    onComplete();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl space-y-6">
        {/* Step Indicator */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">Step {step} of 3</span>
            <h2 className="text-xl font-bold text-white">
              {step === 1 && 'Business Basic Details'}
              {step === 2 && 'GST & UPI Payment Info'}
              {step === 3 && 'Bank & Invoice Template'}
            </h2>
          </div>
          <button
            onClick={handleFinish}
            className="text-xs text-slate-400 hover:text-white underline font-semibold"
          >
            Skip & Complete Later
          </button>
        </div>

        {/* Step 1: Basics */}
        {step === 1 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Business Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Arun Electricals & Hardware"
                value={formData.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Owner Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Arun Kumar"
                  value={formData.ownerName}
                  onChange={(e) => handleChange('ownerName', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone Number *</label>
                <input
                  type="text"
                  required
                  placeholder="+91 9876543210"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Business Address *</label>
              <input
                type="text"
                required
                placeholder="Door No, Street, Area, City"
                value={formData.address}
                onChange={(e) => handleChange('address', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Step 2: GST & UPI */}
        {step === 2 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">GSTIN Number (Optional)</label>
              <input
                type="text"
                placeholder="33AABCU9603R1ZM"
                value={formData.gstin}
                onChange={(e) => handleChange('gstin', e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white uppercase focus:outline-none focus:border-indigo-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Leave blank if non-GST unregistered business.</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">UPI ID for Scan to Pay (Optional)</label>
              <input
                type="text"
                placeholder="mybusiness@okicici"
                value={formData.upiId}
                onChange={(e) => handleChange('upiId', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">Generates payment QR codes on your customer PDFs.</span>
            </div>
          </div>
        )}

        {/* Step 3: Template & Finish */}
        {step === 3 && (
          <div className="space-y-4 animate-in fade-in">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Choose Invoice Template</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'classic', label: 'Classic', desc: 'Corporate Navy Header' },
                  { id: 'modern', label: 'Modern', desc: 'Indigo Accent Badge' },
                  { id: 'minimal', label: 'Minimal', desc: 'Monochrome Spacing' },
                ].map((tmpl) => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleChange('defaultTemplate', tmpl.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      formData.defaultTemplate === tmpl.id
                        ? 'border-indigo-500 bg-indigo-950/40 text-white'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <p className="font-bold text-sm">{tmpl.label}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{tmpl.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Bank Account Number (Optional)</label>
              <input
                type="text"
                placeholder="e.g. 50200012345678"
                value={formData.accountNumber}
                onChange={(e) => handleChange('accountNumber', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-800">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl border border-slate-800 text-slate-300 text-sm font-semibold hover:bg-slate-800"
            >
              Back
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-md"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-md"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Complete Setup & Go to App</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
