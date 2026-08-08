import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Invoice, Quotation, Receipt } from '../types';
import { formatCurrency } from '../utils/calculations';

interface WhatsAppShareButtonProps {
  document: Quotation | Invoice | Receipt;
  type: 'QUOTATION' | 'INVOICE' | 'RECEIPT';
  businessName: string;
  upiId?: string;
  className?: string;
}

export const WhatsAppShareButton: React.FC<WhatsAppShareButtonProps> = ({
  document,
  type,
  businessName,
  upiId,
  className = '',
}) => {
  const handleShare = () => {
    const docNum = 'number' in document ? document.number : 'Document';
    const custName = 'customerName' in document ? document.customerName : 'Valued Customer';
    const amount = 'grandTotal' in document ? document.grandTotal : (document as Receipt).paymentAmount;
    const publicToken = 'publicToken' in document ? document.publicToken : '';

    const appUrl = window.location.origin;
    const publicUrl = publicToken ? `${appUrl}/doc/${type.toLowerCase()}/${publicToken}` : '';

    let text = `*${businessName}*\n\n`;

    if (type === 'QUOTATION') {
      text += `Hello ${custName},\nHere is your *Quotation ${docNum}* for *${formatCurrency(amount)}*.\n\n`;
      if (publicUrl) text += `📄 View & Accept Quotation online:\n${publicUrl}\n\n`;
      text += `Thank you for choosing ${businessName}!`;
    } else if (type === 'INVOICE') {
      const inv = document as Invoice;
      text += `Hello ${custName},\nHere is your *Tax Invoice ${docNum}*.\n*Total Amount:* ${formatCurrency(inv.grandTotal)}\n*Balance Due:* ${formatCurrency(inv.outstandingBalance)}\n\n`;
      if (upiId) text += `💳 Pay instantly via UPI ID: *${upiId}*\n\n`;
      if (publicUrl) text += `📄 View Invoice online:\n${publicUrl}\n\n`;
      text += `Thank you for your business!`;
    } else {
      text += `Hello ${custName},\nPayment Receipt *${docNum}* for *${formatCurrency(amount)}* has been recorded successfully.\n\nThank you!`;
    }

    const phone = ('customerPhone' in document ? document.customerPhone : '').replace(/[^0-9]/g, '');
    let waUrl = `https://wa.me/`;
    if (phone.length >= 10) {
      const fullPhone = phone.length === 10 ? `91${phone}` : phone;
      waUrl += `${fullPhone}?text=${encodeURIComponent(text)}`;
    } else {
      waUrl += `?text=${encodeURIComponent(text)}`;
    }

    window.open(waUrl, '_blank');
  };

  return (
    <button
      onClick={handleShare}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm transition-all active:scale-95 ${className}`}
      title="Share on WhatsApp"
    >
      <MessageCircle className="w-4 h-4 fill-white text-emerald-600" />
      <span>WhatsApp</span>
    </button>
  );
};
