export type Role = 'OWNER' | 'MANAGER' | 'EMPLOYEE';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  businessId: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  ownerName: string;
  businessType: string;
  logoUrl?: string;
  phone: string;
  email: string;
  website?: string;
  address: string;
  state: string;
  pincode: string;
  gstin?: string;
  pan?: string;
  upiId?: string;
  bankDetails?: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    ifsc: string;
    branch: string;
  };
  signatureUrl?: string;
  stampUrl?: string;
  defaultTemplate: 'classic' | 'modern' | 'minimal';
  quotationPrefix: string;
  invoicePrefix: string;
  receiptPrefix: string;
  currencySymbol: string;
  showSignatureOnPdf: boolean;
  showUpiQrOnPdf: boolean;
}

export interface Customer {
  id: string;
  name: string;
  companyName?: string;
  phone: string;
  email?: string;
  address: string;
  state: string;
  gstin?: string;
  notes?: string;
  createdAt: string;
  totalRevenue?: number;
  totalInvoices?: number;
  totalQuotations?: number;
  paidAmount?: number;
  pendingAmount?: number;
}

export type ProductUnit =
  | 'Project'
  | 'Hour'
  | 'Day'
  | 'Month'
  | 'Page'
  | 'Item'
  | 'Service'
  | 'License'
  | 'Audit'
  | 'Pcs'
  | 'Hours'
  | 'Days'
  | 'Kg'
  | 'Services'
  | 'Box'
  | 'Meter'
  | 'Set'
  | 'Trip'
  | 'Units';

export interface Product {
  id: string;
  name: string;
  sku?: string;
  hsnCode?: string;
  category?: string;
  description?: string;
  unit: ProductUnit;
  unitPrice: number;
  gstPercent: number; // 0, 5, 12, 18, 28
  discountPercent?: number;
  costPrice?: number;
  createdAt: string;
}

export interface DocumentItem {
  id: string;
  productId?: string;
  name: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  unit: ProductUnit;
  unitPrice: number;
  discountPercent: number; // 0-100
  discountAmount: number;
  gstPercent: number; // 0, 5, 12, 18, 28
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
}

export type TaxType = 'CGST_SGST' | 'IGST' | 'NON_GST';

export type QuotationStatus = 'DRAFT' | 'SENT' | 'VIEWED' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'CONVERTED';

export interface Quotation {
  id: string;
  number: string; // e.g. QUO-2026-0001
  date: string;
  validUntil: string;
  customerId: string;
  customerName: string;
  customerCompany?: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  customerGstin?: string;
  customerState: string;
  items: DocumentItem[];
  taxType: TaxType;
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  roundOff: number;
  grandTotal: number;
  notes?: string;
  terms?: string;
  status: QuotationStatus;
  publicToken: string;
  convertedInvoiceId?: string;
  createdAt: string;
  updatedAt: string;
}

export type InvoiceStatus = 'DRAFT' | 'SENT' | 'VIEWED' | 'PARTIALLY_PAID' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface Invoice {
  id: string;
  number: string; // e.g. INV-2026-0001
  date: string;
  dueDate: string;
  customerId: string;
  customerName: string;
  customerCompany?: string;
  customerPhone: string;
  customerEmail?: string;
  customerAddress: string;
  customerGstin?: string;
  customerState: string;
  items: DocumentItem[];
  taxType: TaxType;
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  shipping: number;
  roundOff: number;
  grandTotal: number;
  totalPaid: number;
  outstandingBalance: number;
  notes?: string;
  terms?: string;
  status: InvoiceStatus;
  publicToken: string;
  quotationId?: string;
  createdAt: string;
  updatedAt: string;
}

export type PaymentMode = 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'CARD' | 'CHEQUE' | 'OTHER';

export interface Payment {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  amount: number;
  mode: PaymentMode;
  refNumber?: string;
  notes?: string;
  createdAt: string;
}

export interface Receipt {
  id: string;
  number: string; // e.g. REC-2026-0001
  paymentId: string;
  invoiceId: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  date: string;
  paymentAmount: number;
  paymentMode: PaymentMode;
  refNumber?: string;
  invoiceTotal: number;
  remainingBalance: number;
  notes?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userEmail: string;
  action: string;
  description: string;
  timestamp: string;
}

export interface CalculationResult {
  items: DocumentItem[];
  subtotal: number;
  discountTotal: number;
  taxableAmount: number;
  cgstTotal: number;
  sgstTotal: number;
  igstTotal: number;
  shipping: number;
  roundOff: number;
  grandTotal: number;
}

export type Language = 'en' | 'ta';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}
