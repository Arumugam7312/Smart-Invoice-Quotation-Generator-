import { DocumentItem, CalculationResult, TaxType, ProductUnit } from '../types';

export const INDIAN_STATES = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

/**
 * Rounds a number to two decimal places safely to prevent floating-point inaccuracy.
 */
export function round2(num: number): number {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export interface CalculationInputItem {
  id?: string;
  productId?: string;
  name: string;
  description?: string;
  hsnCode?: string;
  quantity: number;
  unit: ProductUnit;
  unitPrice: number;
  discountPercent?: number;
  gstPercent?: number;
}

/**
 * Core deterministic financial calculation engine for Quotations and Invoices.
 */
export function calculateDocumentTotals(
  rawItems: CalculationInputItem[],
  taxType: TaxType,
  shippingAmount: number = 0,
  manualRoundOff?: number
): CalculationResult {
  let subtotal = 0;
  let discountTotal = 0;
  let taxableAmount = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  const items: DocumentItem[] = rawItems.map((item, index) => {
    const qty = Math.max(0, item.quantity || 0);
    const rate = Math.max(0, item.unitPrice || 0);
    const lineSubtotal = round2(qty * rate);

    const discPct = Math.min(100, Math.max(0, item.discountPercent || 0));
    const discAmt = round2(lineSubtotal * (discPct / 100));

    const lineTaxable = round2(lineSubtotal - discAmt);
    const gstRate = item.gstPercent || 0;

    let lineCgst = 0;
    let lineSgst = 0;
    let lineIgst = 0;

    if (taxType === 'CGST_SGST') {
      const halfRate = gstRate / 2;
      lineCgst = round2(lineTaxable * (halfRate / 100));
      lineSgst = round2(lineTaxable * (halfRate / 100));
    } else if (taxType === 'IGST') {
      lineIgst = round2(lineTaxable * (gstRate / 100));
    } else {
      // NON_GST
    }

    const lineTotal = round2(lineTaxable + lineCgst + lineSgst + lineIgst);

    subtotal = round2(subtotal + lineSubtotal);
    discountTotal = round2(discountTotal + discAmt);
    taxableAmount = round2(taxableAmount + lineTaxable);
    cgstTotal = round2(cgstTotal + lineCgst);
    sgstTotal = round2(sgstTotal + lineSgst);
    igstTotal = round2(igstTotal + lineIgst);

    return {
      id: item.id || `item-${index + 1}`,
      productId: item.productId,
      name: item.name || 'Untitled Item',
      description: item.description || '',
      hsnCode: item.hsnCode || '',
      quantity: qty,
      unit: item.unit || 'Pcs',
      unitPrice: rate,
      discountPercent: discPct,
      discountAmount: discAmt,
      gstPercent: gstRate,
      taxableAmount: lineTaxable,
      cgstAmount: lineCgst,
      sgstAmount: lineSgst,
      igstAmount: lineIgst,
      totalAmount: lineTotal,
    };
  });

  const totalBeforeRoundOff = round2(
    taxableAmount + cgstTotal + sgstTotal + igstTotal + (shippingAmount || 0)
  );

  let roundOff = 0;
  if (manualRoundOff !== undefined) {
    roundOff = round2(manualRoundOff);
  } else {
    // Auto-calculate nearest rupee round off
    const rounded = Math.round(totalBeforeRoundOff);
    roundOff = round2(rounded - totalBeforeRoundOff);
  }

  const grandTotal = round2(totalBeforeRoundOff + roundOff);

  return {
    items,
    subtotal,
    discountTotal,
    taxableAmount,
    cgstTotal,
    sgstTotal,
    igstTotal,
    shipping: round2(shippingAmount || 0),
    roundOff,
    grandTotal: Math.max(0, grandTotal),
  };
}

/**
 * Format currency in Indian Numbering System (e.g., ₹1,00,000.00)
 */
export function formatCurrency(amount: number, symbol: string = '₹'): string {
  const rounded = round2(amount);
  const isNegative = rounded < 0;
  const absVal = Math.abs(rounded);

  const parts = absVal.toFixed(2).split('.');
  let integerPart = parts[0];
  const decimalPart = parts[1];

  // Indian currency grouping pattern: last 3 digits, then groups of 2
  if (integerPart.length > 3) {
    const lastThree = integerPart.substring(integerPart.length - 3);
    const otherNumbers = integerPart.substring(0, integerPart.length - 3);
    const formattedOther = otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    integerPart = formattedOther + ',' + lastThree;
  }

  return `${isNegative ? '-' : ''}${symbol}${integerPart}.${decimalPart}`;
}

/**
 * Helper to determine default tax type based on business state and customer state.
 */
export function determineTaxType(businessState?: string, customerState?: string): TaxType {
  if (!businessState || !customerState) return 'CGST_SGST';
  const normBiz = businessState.trim().toLowerCase();
  const normCust = customerState.trim().toLowerCase();
  if (normBiz === normCust) {
    return 'CGST_SGST';
  }
  return 'IGST';
}
