import React, { useState } from 'react';
import {
  Zap,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Smartphone,
  ArrowRight,
  Receipt,
  Sparkles,
  QrCode,
  Users,
  BarChart3,
  Globe,
} from 'lucide-react';
import { formatCurrency } from '../utils/calculations';

interface LandingPageProps {
  onStart: () => void;
  onLogin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart, onLogin }) => {
  // Live Demo Widget State
  const [demoCust, setDemoCust] = useState('Ravi Traders (Chennai)');
  const [demoItem, setDemoItem] = useState('Philips 15W LED Panel');
  const [demoQty, setDemoQty] = useState(20);
  const [demoRate, setDemoRate] = useState(450);
  const [demoGst, setDemoGst] = useState(18);

  const subtotal = demoQty * demoRate;
  const gstAmount = subtotal * (demoGst / 100);
  const grandTotal = subtotal + gstAmount;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-slate-800/80 sticky top-0 z-50 bg-slate-950/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-xl shadow-lg shadow-indigo-600/30">
              Q
            </div>
            <div>
              <span className="font-extrabold text-lg text-white tracking-tight">QuickQuote Pro</span>
              <span className="text-[10px] text-indigo-400 block font-semibold tracking-wider uppercase -mt-1">
                GST Invoicing & Quotations
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onLogin}
              className="px-4 py-2 rounded-xl text-slate-300 hover:text-white text-sm font-semibold transition-colors"
            >
              Sign In
            </button>
            <button
              onClick={onStart}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] active:scale-95"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-4 overflow-hidden">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-bold tracking-wide uppercase">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Designed for Indian Small Businesses & Freelancers
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-[1.15]">
            Create Professional Invoices & Quotations in <span className="text-indigo-400 underline decoration-indigo-500/50">Under 30 Seconds</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-3xl mx-auto font-normal leading-relaxed">
            Generate GST quotations, invoices, and receipts without Excel, complicated accounting software, or unnecessary paperwork. Scan to pay via UPI included.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={onStart}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-black text-lg shadow-2xl shadow-indigo-600/40 flex items-center justify-center gap-3 transition-all hover:scale-[1.02]"
            >
              <span>Create Free Account</span>
              <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={onLogin}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-800 font-bold text-base transition-all"
            >
              Try Instant Demo
            </button>
          </div>

          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-semibold">
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> No credit card required</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> GST compliant (CGST/SGST/IGST)</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> UPI QR Code on PDFs</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Works Offline</span>
          </div>
        </div>
      </section>

      {/* Interactive Quick Create Demo Widget */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-6 border-b border-slate-800 mb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400 block">Interactive Playground</span>
              <h3 className="text-xl font-bold text-white">Experience QuickQuote Pro Instant Generator</h3>
            </div>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-extrabold rounded-full flex items-center gap-1">
              <Zap className="w-3.5 h-3.5" /> 30s Speed Test
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Form */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Select Customer</label>
                <input
                  type="text"
                  value={demoCust}
                  onChange={(e) => setDemoCust(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Item Description</label>
                <input
                  type="text"
                  value={demoItem}
                  onChange={(e) => setDemoItem(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Qty</label>
                  <input
                    type="number"
                    value={demoQty}
                    onChange={(e) => setDemoQty(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Rate (₹)</label>
                  <input
                    type="number"
                    value={demoRate}
                    onChange={(e) => setDemoRate(parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">GST %</label>
                  <select
                    value={demoGst}
                    onChange={(e) => setDemoGst(parseInt(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white"
                  >
                    <option value={0}>0%</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                    <option value={28}>28%</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Live Calculation Preview */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs text-slate-400">
                  <span>TAX INVOICE PREVIEW</span>
                  <span className="font-mono text-indigo-400">INV-2026-0001</span>
                </div>

                <div className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-300">
                    <span>Billed To:</span>
                    <span className="font-bold text-white">{demoCust}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-xs">
                    <span>Item:</span>
                    <span>{demoItem} ({demoQty} pcs @ ₹{demoRate})</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-xs">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-400 text-xs">
                    <span>GST ({demoGst}%):</span>
                    <span>{formatCurrency(gstAmount)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800 mt-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-slate-400 block">Grand Total</span>
                  <span className="text-2xl font-black text-emerald-400">{formatCurrency(grandTotal)}</span>
                </div>
                <button
                  onClick={onStart}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" /> Generate PDF Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 py-20 border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block mb-2">Built for Speed</span>
          <h2 className="text-3xl font-black text-white">Everything You Need to Get Paid Faster</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Under 30s Document Generation</h3>
            <p className="text-sm text-slate-400">
              Select customer, pick items, click generate. Auto-saves your company details so you never type them twice.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
              <QrCode className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">UPI QR Payment Integration</h3>
            <p className="text-sm text-slate-400">
              Embeds dynamic UPI QR codes on invoice PDFs. Customers scan with Google Pay, PhonePe, or Paytm to pay instantly.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Indian GST Compliant</h3>
            <p className="text-sm text-slate-400">
              Automatic CGST, SGST, IGST calculations, HSN/SAC code tracking, and state-wise tax handling.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center">
              <Smartphone className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Mobile First & Offline PWA</h3>
            <p className="text-sm text-slate-400">
              Install QuickQuote Pro as a mobile app. Create quotations on site even when mobile internet is unstable.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
              <Receipt className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Quotation to Invoice Conversion</h3>
            <p className="text-sm text-slate-400">
              When a customer accepts your quote, convert it into a Tax Invoice with a single tap.
            </p>
          </div>

          <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl space-y-3">
            <div className="w-12 h-12 rounded-xl bg-rose-600/20 text-rose-400 flex items-center justify-center">
              <Globe className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white">Multi-language (English & Tamil)</h3>
            <p className="text-sm text-slate-400">
              Seamlessly switch between English and Tamil UI labels for local Indian staff and business owners.
            </p>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="max-w-7xl mx-auto px-4 py-20 border-t border-slate-900">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest block mb-2">Simple Pricing</span>
          <h2 className="text-3xl font-black text-white">Transparent Plans for Growing Businesses</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Free Plan */}
          <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-3xl space-y-6">
            <div>
              <h3 className="text-xl font-bold text-white">Free Plan</h3>
              <p className="text-xs text-slate-400 mt-1">For freelancers & micro businesses</p>
              <div className="mt-4 text-3xl font-black text-white">₹0 <span className="text-xs text-slate-400 font-normal">/ month</span></div>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Up to 20 documents/mo</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Classic PDF Template</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Basic Customer Storage</li>
            </ul>
            <button onClick={onStart} className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm">
              Get Started
            </button>
          </div>

          {/* Starter Plan */}
          <div className="bg-slate-900 border-2 border-indigo-500 p-8 rounded-3xl space-y-6 relative">
            <div className="absolute -top-3.5 right-6 px-3 py-1 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-wider rounded-full">
              Most Popular
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">Starter Plan</h3>
              <p className="text-xs text-slate-400 mt-1">For small shops & contractors</p>
              <div className="mt-4 text-3xl font-black text-white">₹199 <span className="text-xs text-slate-400 font-normal">/ month</span></div>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Unlimited Quotations & Invoices</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dynamic UPI QR Code</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> WhatsApp Direct Sharing</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> All 3 PDF Templates</li>
            </ul>
            <button onClick={onStart} className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30">
              Start 14-Day Free Trial
            </button>
          </div>

          {/* Business Plan */}
          <div className="bg-slate-900/60 border border-slate-800 p-8 rounded-3xl space-y-6">
            <div>
              <h3 className="text-xl font-bold text-white">Business Plan</h3>
              <p className="text-xs text-slate-400 mt-1">For distributors & agencies</p>
              <div className="mt-4 text-3xl font-black text-white">₹499 <span className="text-xs text-slate-400 font-normal">/ month</span></div>
            </div>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Team Multi-User Access</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> AI-Assisted Message Writer</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Advanced GST & Sales Reports</li>
              <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Priority Support</li>
            </ul>
            <button onClick={onStart} className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm">
              Contact Sales
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-12 px-4 bg-slate-950">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-xs">Q</div>
            <span className="font-bold text-slate-300">QuickQuote Pro</span>
            <span>© 2026 QuickQuote Pro. All rights reserved.</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-slate-300">Privacy Policy</a>
            <a href="#" className="hover:text-slate-300">Terms of Service</a>
            <a href="#" className="hover:text-slate-300">GST Help Center</a>
          </div>
        </div>
      </footer>
    </div>
  );
};
