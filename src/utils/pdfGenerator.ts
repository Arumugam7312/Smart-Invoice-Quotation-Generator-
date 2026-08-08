import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import QRCode from 'qrcode';
import { BusinessProfile, Invoice, Quotation, Receipt } from '../types';
import { formatCurrency } from './calculations';
import { numberToWordsIndian } from './numberToWords';

/**
 * Safely loads and converts any image (URL or DataURL) into a crisp PNG DataURL for jsPDF
 */
export async function loadImageDataUrl(url: string): Promise<string> {
  if (!url) return '';
  if (url.startsWith('data:image/png') || url.startsWith('data:image/jpeg') || url.startsWith('data:image/jpg')) {
    return url;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const width = img.naturalWidth || img.width || 300;
        const height = img.naturalHeight || img.height || 300;
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/png'));
        } else {
          resolve('');
        }
      } catch (err) {
        console.error('Canvas image conversion failed:', err);
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = url;
  });
}

/**
 * Generate a dynamic UPI QR Code DataURL for payment scanning
 */
export async function generateUpiQrDataUrl(
  upiId: string,
  businessName: string,
  amount?: number,
  note?: string
): Promise<string> {
  if (!upiId) return '';
  const encodedName = encodeURIComponent(businessName.trim());
  const encodedNote = encodeURIComponent((note || 'Payment').trim());
  let upiUri = `upi://pay?pa=${encodeURIComponent(upiId.trim())}&pn=${encodedName}&cu=INR`;
  if (amount && amount > 0) {
    upiUri += `&am=${amount.toFixed(2)}`;
  }
  if (note) {
    upiUri += `&tn=${encodedNote}`;
  }

  try {
    const qrDataUrl = await QRCode.toDataURL(upiUri, {
      margin: 1,
      width: 200,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    });
    return qrDataUrl;
  } catch (err) {
    console.error('Failed to generate UPI QR code:', err);
    return '';
  }
}

interface PdfOptions {
  template?: 'classic' | 'modern' | 'minimal';
}

/**
 * Primary Direct A4 PDF Generator for Quotations, Invoices, and Receipts.
 */
export async function generateDocumentPdf(
  doc: Quotation | Invoice | Receipt,
  business: BusinessProfile,
  type: 'QUOTATION' | 'INVOICE' | 'RECEIPT',
  options: PdfOptions = {}
): Promise<jsPDF> {
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const template = options.template || business.defaultTemplate || 'classic';

  // Theme Colors based on template
  let primaryColor = '#1e3a8a'; // Navy Blue (Classic)
  let accentColor = '#2563eb';
  let tableHeaderBg = '#f1f5f9';
  let tableHeaderFg = '#0f172a';

  if (template === 'modern') {
    primaryColor = '#4f46e5'; // Indigo
    accentColor = '#6366f1';
    tableHeaderBg = '#4f46e5';
    tableHeaderFg = '#ffffff';
  } else if (template === 'minimal') {
    primaryColor = '#0f172a'; // Slate / Dark Monochrome
    accentColor = '#334155';
    tableHeaderBg = '#f8fafc';
    tableHeaderFg = '#0f172a';
  }

  const pageWidth = pdf.internal.pageSize.getWidth(); // 210mm
  const margin = 14; // mm
  const contentWidth = pageWidth - margin * 2; // 182mm

  let currentY = 14;

  // Process Company Logo if available
  let logoDataUrl = '';
  if (business.logoUrl) {
    try {
      logoDataUrl = await loadImageDataUrl(business.logoUrl);
    } catch (e) {
      console.error('Could not process business logo:', e);
    }
  }

  // --- TOP HEADER ---
  if (template === 'modern') {
    // Top banner badge background
    pdf.setFillColor(primaryColor);
    pdf.rect(0, 0, pageWidth, 32, 'F');

    let textLeftX = margin;
    if (logoDataUrl) {
      try {
        pdf.addImage(logoDataUrl, 'PNG', margin, 5, 22, 22);
        textLeftX = margin + 26;
      } catch (err) {
        textLeftX = margin;
      }
    }

    pdf.setTextColor('#ffffff');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(18);
    pdf.text(business.name, textLeftX, 16);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9.5);
    pdf.text(`${business.phone} | ${business.email}`, textLeftX, 23);

    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(20);
    const docTitle = type === 'QUOTATION' ? 'QUOTATION' : type === 'INVOICE' ? 'TAX INVOICE' : 'RECEIPT';
    pdf.text(docTitle, pageWidth - margin, 20, { align: 'right' });

    currentY = 40;
  } else {
    // Classic / Minimal Top Header
    let textLeftX = margin;
    let headerHeight = 22;

    if (logoDataUrl) {
      try {
        pdf.addImage(logoDataUrl, 'PNG', margin, currentY - 2, 20, 20);
        textLeftX = margin + 24;
      } catch (err) {
        textLeftX = margin;
      }
    }

    pdf.setTextColor(primaryColor);
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(20);
    pdf.text(business.name, textLeftX, currentY + 4);

    const docTitle = type === 'QUOTATION' ? 'QUOTATION' : type === 'INVOICE' ? 'TAX INVOICE' : 'RECEIPT';
    pdf.setTextColor(primaryColor);
    pdf.setFontSize(22);
    pdf.text(docTitle, pageWidth - margin, currentY + 5, { align: 'right' });

    currentY += 10;

    // Business details
    pdf.setTextColor('#475569');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8.5);

    const bizLines = [
      business.address ? `${business.address}${(business as any).city ? `, ${(business as any).city}` : ''}${business.state ? `, ${business.state}` : ''}` : '',
      `Phone: ${business.phone} | Email: ${business.email}`,
      business.gstin ? `GSTIN: ${business.gstin}` : '',
      business.pan ? `PAN: ${business.pan}` : '',
    ].filter(Boolean);

    bizLines.forEach((line) => {
      pdf.text(line, textLeftX, currentY);
      currentY += 4.2;
    });

    currentY += 3;
    // Divider line
    pdf.setDrawColor('#cbd5e1');
    pdf.setLineWidth(0.5);
    pdf.line(margin, currentY, pageWidth - margin, currentY);
    currentY += 6;
  }

  // --- DOCUMENT METADATA & BILLED TO SECTION ---
  const metadataY = currentY;

  // Customer Box (Left Side)
  pdf.setFillColor('#f8fafc');
  pdf.setDrawColor('#e2e8f0');
  pdf.setLineWidth(0.3);
  pdf.roundedRect(margin, metadataY, 95, 38, 2, 2, 'FD');

  pdf.setTextColor('#0f172a');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(9);
  pdf.text('BILLED TO / CUSTOMER:', margin + 4, metadataY + 6);

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10.5);
  const custName = 'customerName' in doc ? doc.customerName : '';
  pdf.text(custName || 'Valued Customer', margin + 4, metadataY + 12);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(8);
  pdf.setTextColor('#334155');

  let custY = metadataY + 17;
  if ('customerCompany' in doc && doc.customerCompany) {
    pdf.text(doc.customerCompany, margin + 4, custY);
    custY += 4;
  }
  if ('customerAddress' in doc && doc.customerAddress) {
    pdf.text(doc.customerAddress.substring(0, 48), margin + 4, custY);
    custY += 4;
  }
  if ('customerPhone' in doc && doc.customerPhone) {
    pdf.text(`Phone: ${doc.customerPhone}`, margin + 4, custY);
    custY += 4;
  }
  if ('customerGstin' in doc && doc.customerGstin) {
    pdf.text(`GSTIN: ${doc.customerGstin}`, margin + 4, custY);
  }

  // Document Info Box (Right Side)
  pdf.setFillColor('#f8fafc');
  pdf.setDrawColor('#e2e8f0');
  pdf.roundedRect(margin + 100, metadataY, 82, 38, 2, 2, 'FD');

  pdf.setTextColor('#0f172a');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);

  let docNumber = '';
  let docDate = '';
  let secondDateLabel = '';
  let secondDateVal = '';

  if (type === 'QUOTATION') {
    const q = doc as Quotation;
    docNumber = q.number;
    docDate = q.date;
    secondDateLabel = 'Valid Until:';
    secondDateVal = q.validUntil;
  } else if (type === 'INVOICE') {
    const inv = doc as Invoice;
    docNumber = inv.number;
    docDate = inv.date;
    secondDateLabel = 'Due Date:';
    secondDateVal = inv.dueDate;
  } else {
    const rec = doc as Receipt;
    docNumber = rec.number;
    docDate = rec.date;
    secondDateLabel = 'Invoice No:';
    secondDateVal = rec.invoiceNumber;
  }

  let infoY = metadataY + 6;
  pdf.text(`Doc No: ${docNumber}`, margin + 104, infoY);
  infoY += 5.5;
  pdf.text(`Date: ${docDate}`, margin + 104, infoY);
  infoY += 5.5;
  if (secondDateLabel) {
    pdf.text(`${secondDateLabel} ${secondDateVal}`, margin + 104, infoY);
    infoY += 5.5;
  }
  if ('taxType' in doc) {
    const taxTypeLabel = doc.taxType === 'IGST' ? 'Inter-State (IGST)' : doc.taxType === 'CGST_SGST' ? 'Intra-State (CGST + SGST)' : 'Non-GST';
    pdf.text(`Tax Mode: ${taxTypeLabel}`, margin + 104, infoY);
    infoY += 5.5;
  }

  // Render Clear Payment Status Badge for Invoice
  if (type === 'INVOICE' && 'status' in doc) {
    const invStatus = (doc as Invoice).status;
    let statusBg = '#f1f5f9';
    let statusFg = '#475569';
    let statusLabel: string = invStatus || 'DRAFT';

    if (invStatus === 'PAID') {
      statusBg = '#dcfce7';
      statusFg = '#15803d';
      statusLabel = '● PAID IN FULL';
    } else if (invStatus === 'PARTIALLY_PAID') {
      statusBg = '#fef3c7';
      statusFg = '#b45309';
      statusLabel = '● PARTIALLY PAID';
    } else if (invStatus === 'OVERDUE') {
      statusBg = '#ffe4e6';
      statusFg = '#be123c';
      statusLabel = '● OVERDUE';
    } else if (invStatus === 'SENT') {
      statusBg = '#e0e7ff';
      statusFg = '#3730a3';
      statusLabel = 'SENT';
    }

    pdf.setFillColor(statusBg);
    pdf.roundedRect(margin + 104, metadataY + 29, 74, 6, 1.5, 1.5, 'F');
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(7.5);
    pdf.setTextColor(statusFg);
    pdf.text(statusLabel, margin + 141, metadataY + 33.2, { align: 'center' });
  }

  currentY = metadataY + 44;

  // --- ITEMS TABLE (FOR QUOTATION & INVOICE) ---
  if (type === 'QUOTATION' || type === 'INVOICE') {
    const items = (doc as Quotation | Invoice).items || [];

    // Helper for safe PDF currency string without Unicode font encoding glitches
    const pdfCurrency = (amount: number) => formatCurrency(amount, 'Rs. ');

    const tableRows = items.map((item, idx) => [
      (idx + 1).toString(),
      `${item.name}${item.description ? `\n${item.description}` : ''}`,
      item.hsnCode || '-',
      `${item.quantity} ${item.unit}`,
      pdfCurrency(item.unitPrice),
      item.discountPercent ? `${item.discountPercent}%` : '-',
      `${item.gstPercent}%`,
      pdfCurrency(item.totalAmount),
    ]);

    autoTable(pdf, {
      startY: currentY,
      head: [['#', 'Item & Description', 'HSN/SAC', 'Qty', 'Rate', 'Disc', 'GST', 'Amount']],
      body: tableRows,
      theme: template === 'modern' ? 'grid' : 'striped',
      headStyles: {
        fillColor: tableHeaderBg,
        textColor: tableHeaderFg,
        fontSize: 8.5,
        fontStyle: 'bold',
        halign: 'center',
      },
      bodyStyles: {
        fontSize: 8,
        textColor: '#1e293b',
      },
      columnStyles: {
        0: { halign: 'center', cellWidth: 8 },
        1: { cellWidth: 64 },
        2: { halign: 'center', cellWidth: 18 },
        3: { halign: 'center', cellWidth: 16 },
        4: { halign: 'right', cellWidth: 22 },
        5: { halign: 'center', cellWidth: 14 },
        6: { halign: 'center', cellWidth: 14 },
        7: { halign: 'right', cellWidth: 26, fontStyle: 'bold' },
      },
      margin: { left: margin, right: margin },
    });

    // @ts-ignore
    currentY = (pdf as any).lastAutoTable.finalY + 6;
  } else {
    // Receipt Summary Table
    const rec = doc as Receipt;
    autoTable(pdf, {
      startY: currentY,
      head: [['Description', 'Payment Mode', 'Ref / Txn No', 'Amount Paid']],
      body: [
        [
          `Payment for Invoice ${rec.invoiceNumber}`,
          rec.paymentMode,
          rec.refNumber || '-',
          formatCurrency(rec.paymentAmount),
        ],
      ],
      headStyles: {
        fillColor: tableHeaderBg,
        textColor: tableHeaderFg,
        fontSize: 9,
        fontStyle: 'bold',
      },
      bodyStyles: {
        fontSize: 9,
      },
      columnStyles: {
        3: { halign: 'right', fontStyle: 'bold' },
      },
      margin: { left: margin, right: margin },
    });

    // @ts-ignore
    currentY = (pdf as any).lastAutoTable.finalY + 6;
  }

  // --- TOTALS & TAX BREAKDOWN SECTION ---
  const grandTotal = 'grandTotal' in doc ? doc.grandTotal : (doc as Receipt).paymentAmount;

  // Left side: Bank Details & UPI QR
  const summaryBoxY = currentY;

  let qrDataUrl = '';
  if (business.upiId && business.showUpiQrOnPdf) {
    qrDataUrl = await generateUpiQrDataUrl(
      business.upiId,
      business.name,
      grandTotal,
      `${type === 'INVOICE' ? 'Inv' : 'Quo'} ${'number' in doc ? doc.number : ''}`
    );
  }

  if (qrDataUrl) {
    try {
      pdf.addImage(qrDataUrl, 'PNG', margin, summaryBoxY, 28, 28);
      pdf.setFontSize(7.5);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor('#1e293b');
      pdf.text('Scan & Pay via UPI', margin, summaryBoxY + 32);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor('#475569');
      pdf.text(`VPA: ${business.upiId}`, margin, summaryBoxY + 36);
    } catch (e) {
      console.error('QR embed failed', e);
    }
  }

  // Bank details block
  if (business.bankDetails && business.bankDetails.accountNumber) {
    const bankX = qrDataUrl ? margin + 35 : margin;
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(8.5);
    pdf.setTextColor('#0f172a');
    pdf.text('BANK ACCOUNT DETAILS:', bankX, summaryBoxY + 4);

    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(8);
    pdf.setTextColor('#334155');
    pdf.text(`Bank: ${business.bankDetails.bankName}`, bankX, summaryBoxY + 9);
    pdf.text(`A/c Name: ${business.bankDetails.accountHolder}`, bankX, summaryBoxY + 13);
    pdf.text(`A/c No: ${business.bankDetails.accountNumber}`, bankX, summaryBoxY + 17);
    pdf.text(`IFSC: ${business.bankDetails.ifsc}`, bankX, summaryBoxY + 21);
  }

  // Right Side: Grand Totals Breakdown
  if (type === 'QUOTATION' || type === 'INVOICE') {
    const docObj = doc as Quotation | Invoice;
    const rightBoxWidth = 80;
    const rightBoxX = pageWidth - margin - rightBoxWidth;

    let totY = summaryBoxY;

    const pdfCurrency = (amount: number) => formatCurrency(amount, 'Rs. ');

    const addTotLine = (label: string, val: string, isBold: boolean = false, textColor?: string) => {
      pdf.setFont('helvetica', isBold ? 'bold' : 'normal');
      pdf.setFontSize(isBold ? 9.5 : 8.5);
      pdf.setTextColor(textColor || (isBold ? primaryColor : '#334155'));
      pdf.text(label, rightBoxX, totY);
      pdf.text(val, pageWidth - margin, totY, { align: 'right' });
      totY += 5;
    };

    addTotLine('Subtotal:', pdfCurrency(docObj.subtotal));
    if (docObj.discountTotal > 0) {
      addTotLine('Discount:', `- ${pdfCurrency(docObj.discountTotal)}`);
    }
    if (docObj.cgstTotal > 0) {
      addTotLine('CGST:', pdfCurrency(docObj.cgstTotal));
    }
    if (docObj.sgstTotal > 0) {
      addTotLine('SGST:', pdfCurrency(docObj.sgstTotal));
    }
    if (docObj.igstTotal > 0) {
      addTotLine('IGST:', pdfCurrency(docObj.igstTotal));
    }
    if ('shipping' in docObj && docObj.shipping > 0) {
      addTotLine('Shipping:', pdfCurrency(docObj.shipping));
    }
    if (docObj.roundOff !== 0) {
      addTotLine('Round Off:', pdfCurrency(docObj.roundOff));
    }

    // Grand total line box - Crisp, high-contrast banner
    pdf.setFillColor(primaryColor);
    pdf.roundedRect(rightBoxX - 2, totY - 1, rightBoxWidth + 2, 8, 1.5, 1.5, 'F');
    totY += 4.5;
    addTotLine('GRAND TOTAL:', pdfCurrency(docObj.grandTotal), true, '#ffffff');

    if (type === 'INVOICE') {
      const inv = doc as Invoice;
      totY += 3;
      addTotLine('Paid Amount:', pdfCurrency(inv.totalPaid));
      addTotLine('Balance Due:', pdfCurrency(inv.outstandingBalance), true);
    }

    currentY = Math.max(summaryBoxY + 40, totY + 4);
  } else {
    currentY = summaryBoxY + 40;
  }

  // --- AMOUNT IN WORDS ---
  pdf.setFillColor('#f8fafc');
  pdf.setDrawColor('#e2e8f0');
  pdf.roundedRect(margin, currentY, contentWidth, 8, 1, 1, 'FD');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor('#0f172a');
  const wordsText = numberToWordsIndian(grandTotal);
  pdf.text(`Amount in Words: ${wordsText}`, margin + 3, currentY + 5.5);

  currentY += 14;

  // --- TERMS & SIGNATURE BLOCK ---
  const termsY = currentY;

  // Terms (Left)
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor('#0f172a');
  pdf.text('TERMS & CONDITIONS:', margin, termsY);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor('#475569');

  const termsText = ('terms' in doc && doc.terms) || '1. Goods once sold will not be taken back.\n2. Payment due as per invoice terms.\n3. Subject to local jurisdiction.';
  const splitTerms = pdf.splitTextToSize(termsText, 105);
  pdf.text(splitTerms, margin, termsY + 4.5);

  // Signature Box (Right)
  const sigWidth = 60;
  const sigX = pageWidth - margin - sigWidth;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(8.5);
  pdf.setTextColor('#0f172a');
  pdf.text(`For ${business.name}`, sigX, termsY, { align: 'left' });

  // Draw signature line
  pdf.setDrawColor('#cbd5e1');
  pdf.setLineWidth(0.3);
  pdf.line(sigX, termsY + 20, sigX + sigWidth, termsY + 20);

  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(7.5);
  pdf.setTextColor('#64748b');
  pdf.text('Authorized Signatory', sigX, termsY + 24);

  // --- FOOTER ---
  const footerY = 285; // near bottom of A4 (297mm)
  pdf.setFont('helvetica', 'italic');
  pdf.setFontSize(7.5);
  pdf.setTextColor('#94a3b8');
  pdf.text('Thank you for your business! This is a computer-generated document.', pageWidth / 2, footerY, { align: 'center' });

  return pdf;
}

/**
 * Trigger immediate browser PDF download
 */
export async function downloadDocumentPdf(
  doc: Quotation | Invoice | Receipt,
  business: BusinessProfile,
  type: 'QUOTATION' | 'INVOICE' | 'RECEIPT',
  options: PdfOptions = {}
) {
  const pdf = await generateDocumentPdf(doc, business, type, options);
  const docNum = 'number' in doc ? doc.number : 'document';
  pdf.save(`${type}_${docNum}.pdf`);
}

/**
 * Open PDF print dialog
 */
export async function printDocumentPdf(
  doc: Quotation | Invoice | Receipt,
  business: BusinessProfile,
  type: 'QUOTATION' | 'INVOICE' | 'RECEIPT',
  options: PdfOptions = {}
) {
  const pdf = await generateDocumentPdf(doc, business, type, options);
  const blob = pdf.output('blob');
  const url = URL.createObjectURL(blob);
  const win = window.open(url, '_blank');
  if (win) {
    win.focus();
  }
}
