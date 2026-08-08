import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Mail, Sparkles, Send } from 'lucide-react';
import { Invoice, Quotation } from '../types';
import { formatCurrency } from '../utils/calculations';

interface EmailModalProps {
  document: Quotation | Invoice | null;
  type: 'QUOTATION' | 'INVOICE' | 'REMINDER';
  isOpen: boolean;
  onClose: () => void;
}

export const EmailModal: React.FC<EmailModalProps> = ({ document, type, isOpen, onClose }) => {
  const { showToast, business } = useApp();

  const [toEmail, setToEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  React.useEffect(() => {
    if (document) {
      setToEmail(document.customerEmail || '');
      const docNum = 'number' in document ? document.number : 'Document';
      const grandTotal = 'grandTotal' in document ? document.grandTotal : 0;

      if (type === 'QUOTATION') {
        setSubject(`Quotation ${docNum} from ${business.name}`);
        setMessage(
          `Dear ${document.customerName},\n\nPlease find attached quotation ${docNum} for total amount ${formatCurrency(grandTotal)}.\n\nKindly review and let us know if you accept.\n\nBest regards,\n${business.name}\n${business.phone}`
        );
      } else if (type === 'INVOICE') {
        setSubject(`Tax Invoice ${docNum} from ${business.name}`);
        setMessage(
          `Dear ${document.customerName},\n\nPlease find attached Tax Invoice ${docNum} for total amount ${formatCurrency(grandTotal)}.\n\nKindly process payment via UPI (${business.upiId || 'N/A'}) or Bank Transfer at your earliest convenience.\n\nBest regards,\n${business.name}`
        );
      } else if (type === 'REMINDER') {
        const inv = document as Invoice;
        setSubject(`Payment Reminder: Invoice ${inv.number} - Balance ${formatCurrency(inv.outstandingBalance)}`);
        setMessage(
          `Dear ${inv.customerName},\n\nThis is a friendly reminder regarding outstanding payment of ${formatCurrency(inv.outstandingBalance)} for Invoice ${inv.number} due on ${inv.dueDate}.\n\nKindly arrange the payment via UPI to ${business.upiId || business.phone}.\n\nThank you for your business,\n${business.name}`
        );
      }
    }
  }, [document, type, business]);

  if (!isOpen || !document) return null;

  const handleGenerateAiMessage = async () => {
    setIsGeneratingAi(true);
    try {
      const docNum = 'number' in document ? document.number : '';
      const promptText = `Write a polite, professional, short 3-sentence email message from business "${business.name}" to customer "${document.customerName}" regarding ${type} ${docNum}.`;

      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptText, type: type === 'REMINDER' ? 'reminder' : 'description' }),
      });
      const data = await res.json();
      if (data && data.result) {
        setMessage(data.result);
        showToast('success', 'AI polish applied!');
      }
    } catch (e) {
      console.error(e);
      showToast('info', 'AI helper unavailable, keeping current draft.');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toEmail) {
      showToast('error', 'Please provide a recipient email address.');
      return;
    }
    // Simulate sending email
    showToast('success', `Email sent successfully to ${toEmail}!`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-lg w-full p-6 overflow-hidden">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-lg">
            <Mail className="w-5 h-5 text-indigo-600" />
            <span>Send {type === 'REMINDER' ? 'Payment Reminder' : type}</span>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="mt-4 space-y-3">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              To Email *
            </label>
            <input
              type="email"
              required
              placeholder="customer@example.com"
              value={toEmail}
              onChange={(e) => setToEmail(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Subject *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
                Message Body
              </label>
              <button
                type="button"
                onClick={handleGenerateAiMessage}
                disabled={isGeneratingAi}
                className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGeneratingAi ? 'Polishing...' : 'AI Polish'}</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-md shadow-indigo-600/20"
            >
              <Send className="w-4 h-4" />
              <span>Send Email</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
