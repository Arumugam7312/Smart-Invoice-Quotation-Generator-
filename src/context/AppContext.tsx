import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  BusinessProfile,
  Customer,
  Invoice,
  Language,
  Payment,
  Product,
  Quotation,
  Receipt,
  ToastMessage,
  User,
  ActivityLog,
} from '../types';
import {
  sampleBusiness,
  sampleCustomers,
  sampleInvoices,
  samplePayments,
  sampleProducts,
  sampleQuotations,
  sampleReceipts,
  sampleUser,
} from '../utils/sampleData';

interface AppContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  token: string | null;
  loginDemo: () => void;
  logout: () => void;
  business: BusinessProfile;
  updateBusiness: (updates: Partial<BusinessProfile>) => void;
  customers: Customer[];
  addCustomer: (cust: Omit<Customer, 'id' | 'createdAt'>) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  products: Product[];
  addProduct: (prod: Omit<Product, 'id' | 'createdAt'>) => Product;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  importProductsFromCsv: (csvContent: string) => number;
  quotations: Quotation[];
  addQuotation: (quo: Omit<Quotation, 'id' | 'number' | 'createdAt' | 'updatedAt' | 'publicToken'>) => Quotation;
  updateQuotation: (id: string, updates: Partial<Quotation>) => void;
  deleteQuotation: (id: string) => void;
  convertQuotationToInvoice: (quotationId: string) => Invoice | null;
  invoices: Invoice[];
  addInvoice: (inv: Omit<Invoice, 'id' | 'number' | 'createdAt' | 'updatedAt' | 'publicToken' | 'totalPaid' | 'outstandingBalance'>) => Invoice;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  updateInvoiceStatus: (id: string, status: Invoice['status'], paidAmount?: number) => void;
  deleteInvoice: (id: string) => void;
  payments: Payment[];
  receipts: Receipt[];
  recordPayment: (paymentData: Omit<Payment, 'id' | 'createdAt'>) => Receipt;
  activityLogs: ActivityLog[];
  logActivity: (action: string, description: string) => void;
  // Draft Auto-save
  quotationDraft: any | null;
  saveQuotationDraft: (draft: any) => void;
  clearQuotationDraft: () => void;
  invoiceDraft: any | null;
  saveInvoiceDraft: (draft: any) => void;
  clearInvoiceDraft: () => void;
  // UI & Toast
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toasts: ToastMessage[];
  showToast: (type: ToastMessage['type'], message: string) => void;
  removeToast: (id: string) => void;
  isOffline: boolean;
  // Shortcuts & Global Search
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isQuickSearchOpen: boolean;
  setIsQuickSearchOpen: (open: boolean) => void;
  // Onboarding
  isOnboardingCompleted: boolean;
  completeOnboarding: (bizData: Partial<BusinessProfile>) => void;
  resetToZelquentSeedData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_USER = 'qq_user';
const LOCAL_STORAGE_KEY_BIZ = 'qq_business';
const LOCAL_STORAGE_KEY_CUST = 'qq_customers';
const LOCAL_STORAGE_KEY_PROD = 'qq_products';
const LOCAL_STORAGE_KEY_QUO = 'qq_quotations';
const LOCAL_STORAGE_KEY_INV = 'qq_invoices';
const LOCAL_STORAGE_KEY_PAY = 'qq_payments';
const LOCAL_STORAGE_KEY_REC = 'qq_receipts';
const LOCAL_STORAGE_KEY_LOGS = 'qq_activity_logs';
const LOCAL_STORAGE_KEY_DRAFT_QUO = 'qq_draft_quotation';
const LOCAL_STORAGE_KEY_DRAFT_INV = 'qq_draft_invoice';
const LOCAL_STORAGE_KEY_LANG = 'qq_language';
const LOCAL_STORAGE_KEY_THEME = 'qq_theme';
const LOCAL_STORAGE_KEY_ONBOARD = 'qq_onboarding_done';

const loadWithFallback = <T,>(key: string, defaultData: T): T => {
  const saved = localStorage.getItem(key);
  if (!saved) return defaultData;
  if (saved.includes('Arun Electricals') || saved.includes('arunelectricals') || saved.includes('QUO-2026-') || saved.includes('INV-2026-')) {
    localStorage.setItem(key, JSON.stringify(defaultData));
    return defaultData;
  }
  try {
    const parsed = JSON.parse(saved);
    if (key === LOCAL_STORAGE_KEY_PROD && Array.isArray(parsed) && parsed.length < (defaultData as any).length) {
      localStorage.setItem(key, JSON.stringify(defaultData));
      return defaultData;
    }
    return parsed;
  } catch {
    return defaultData;
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Auth state
  const [user, setUserState] = useState<User | null>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_USER, sampleUser);
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('qq_token') || 'demo-jwt-token');

  const setUser = (newUser: User | null) => {
    setUserState(newUser);
    if (newUser) {
      localStorage.setItem(LOCAL_STORAGE_KEY_USER, JSON.stringify(newUser));
    } else {
      localStorage.removeItem(LOCAL_STORAGE_KEY_USER);
    }
  };

  const loginDemo = () => {
    setUser(sampleUser);
    setToken('demo-jwt-token');
    localStorage.setItem('qq_token', 'demo-jwt-token');
    showToast('success', 'Logged in successfully as Demo Account!');
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('qq_token');
    localStorage.removeItem(LOCAL_STORAGE_KEY_USER);
    showToast('info', 'Logged out.');
  };

  // Business state
  const [business, setBusiness] = useState<BusinessProfile>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_BIZ, sampleBusiness);
  });

  const updateBusiness = (updates: Partial<BusinessProfile>) => {
    setBusiness((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem(LOCAL_STORAGE_KEY_BIZ, JSON.stringify(next));
      return next;
    });
    showToast('success', 'Business profile updated.');
  };

  // Onboarding State
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState<boolean>(() => {
    return localStorage.getItem(LOCAL_STORAGE_KEY_ONBOARD) === 'true';
  });

  const completeOnboarding = (bizData: Partial<BusinessProfile>) => {
    updateBusiness(bizData);
    setIsOnboardingCompleted(true);
    localStorage.setItem(LOCAL_STORAGE_KEY_ONBOARD, 'true');
    showToast('success', 'Onboarding completed! Welcome to QuickQuote Pro.');
  };

  // Customers
  const [customers, setCustomers] = useState<Customer[]>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_CUST, sampleCustomers);
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_CUST, JSON.stringify(customers));
  }, [customers]);

  const addCustomer = (data: Omit<Customer, 'id' | 'createdAt'>): Customer => {
    const newCust: Customer = {
      ...data,
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalRevenue: 0,
      totalInvoices: 0,
      totalQuotations: 0,
      paidAmount: 0,
      pendingAmount: 0,
    };
    setCustomers((prev) => [newCust, ...prev]);
    logActivity('Create Customer', `Added customer ${newCust.name}`);
    showToast('success', `Customer ${newCust.name} created.`);
    return newCust;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    showToast('success', 'Customer updated.');
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== id));
    showToast('info', 'Customer deleted.');
  };

  // Products
  const [products, setProducts] = useState<Product[]>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_PROD, sampleProducts);
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PROD, JSON.stringify(products));
  }, [products]);

  const addProduct = (data: Omit<Product, 'id' | 'createdAt'>): Product => {
    const newProd: Product = {
      ...data,
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProducts((prev) => [newProd, ...prev]);
    logActivity('Create Product', `Added product ${newProd.name}`);
    showToast('success', `Product ${newProd.name} added.`);
    return newProd;
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    showToast('success', 'Product updated.');
  };

  const deleteProduct = (id: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    showToast('info', 'Product deleted.');
  };

  const importProductsFromCsv = (csvContent: string): number => {
    const lines = csvContent.split('\n');
    let importedCount = 0;
    const newProds: Product[] = [];

    lines.forEach((line, idx) => {
      if (idx === 0 || !line.trim()) return; // skip header
      const parts = line.split(',').map((p) => p.trim());
      if (parts.length >= 3 && parts[0]) {
        newProds.push({
          id: `prod-csv-${Date.now()}-${idx}`,
          name: parts[0],
          sku: parts[1] || '',
          hsnCode: parts[2] || '',
          category: parts[3] || 'General',
          description: parts[4] || '',
          unit: (parts[5] as any) || 'Pcs',
          unitPrice: parseFloat(parts[6]) || 100,
          gstPercent: parseFloat(parts[7]) || 18,
          discountPercent: parseFloat(parts[8]) || 0,
          costPrice: parseFloat(parts[9]) || 0,
          createdAt: new Date().toISOString(),
        });
        importedCount++;
      }
    });

    if (newProds.length > 0) {
      setProducts((prev) => [...newProds, ...prev]);
      showToast('success', `Imported ${importedCount} products successfully.`);
    }
    return importedCount;
  };

  // Quotations
  const [quotations, setQuotations] = useState<Quotation[]>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_QUO, sampleQuotations);
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_QUO, JSON.stringify(quotations));
  }, [quotations]);

  const addQuotation = (
    data: Omit<Quotation, 'id' | 'number' | 'createdAt' | 'updatedAt' | 'publicToken'>
  ): Quotation => {
    const count = quotations.length + 1;
    const seqNum = String(count).padStart(4, '0');
    const qNum = `${business.quotationPrefix}${seqNum}`;

    const newQuo: Quotation = {
      ...data,
      id: `quo-${Date.now()}`,
      number: qNum,
      publicToken: `tok-quo-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setQuotations((prev) => [newQuo, ...prev]);
    logActivity('Create Quotation', `Created ${qNum} for ${newQuo.customerName}`);
    showToast('success', `Quotation ${qNum} created successfully!`);
    return newQuo;
  };

  const updateQuotation = (id: string, updates: Partial<Quotation>) => {
    setQuotations((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...updates, updatedAt: new Date().toISOString() } : q))
    );
    showToast('success', 'Quotation updated.');
  };

  const deleteQuotation = (id: string) => {
    setQuotations((prev) => prev.filter((q) => q.id !== id));
    showToast('info', 'Quotation deleted.');
  };

  // Invoices
  const [invoices, setInvoices] = useState<Invoice[]>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_INV, sampleInvoices);
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_INV, JSON.stringify(invoices));
  }, [invoices]);

  const addInvoice = (
    data: Omit<
      Invoice,
      'id' | 'number' | 'createdAt' | 'updatedAt' | 'publicToken' | 'totalPaid' | 'outstandingBalance'
    >
  ): Invoice => {
    const count = invoices.length + 1;
    const seqNum = String(count).padStart(4, '0');
    const invNum = `${business.invoicePrefix}${seqNum}`;

    const newInv: Invoice = {
      ...data,
      id: `inv-${Date.now()}`,
      number: invNum,
      totalPaid: 0,
      outstandingBalance: data.grandTotal,
      publicToken: `tok-inv-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setInvoices((prev) => [newInv, ...prev]);
    logActivity('Create Invoice', `Generated Invoice ${invNum} for ${newInv.customerName}`);
    showToast('success', `Invoice ${invNum} generated successfully!`);
    return newInv;
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>) => {
    setInvoices((prev) =>
      prev.map((inv) =>
        inv.id === id ? { ...inv, ...updates, updatedAt: new Date().toISOString() } : inv
      )
    );
    showToast('success', 'Invoice updated.');
  };

  const updateInvoiceStatus = (id: string, status: Invoice['status'], paidAmount?: number) => {
    setInvoices((prev) =>
      prev.map((inv) => {
        if (inv.id !== id) return inv;
        let newPaid = inv.totalPaid;
        let newBalance = inv.outstandingBalance;

        if (status === 'PAID') {
          newPaid = inv.grandTotal;
          newBalance = 0;
        } else if (status === 'PARTIALLY_PAID') {
          if (paidAmount !== undefined) {
            newPaid = Math.min(inv.grandTotal, Math.max(0, paidAmount));
            newBalance = Math.max(0, inv.grandTotal - newPaid);
          } else if (newPaid === 0) {
            // Default 50% partial payment if not specified
            newPaid = Math.round((inv.grandTotal / 2) * 100) / 100;
            newBalance = inv.grandTotal - newPaid;
          }
        } else if (status === 'DRAFT' || status === 'SENT' || status === 'OVERDUE') {
          if (newPaid === inv.grandTotal) {
            newPaid = 0;
            newBalance = inv.grandTotal;
          }
        }

        return {
          ...inv,
          status,
          totalPaid: newPaid,
          outstandingBalance: newBalance,
          updatedAt: new Date().toISOString(),
        };
      })
    );
    logActivity('Update Invoice Status', `Changed invoice status to ${status}`);
    showToast('success', `Invoice status marked as ${status.replace('_', ' ')}.`);
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((i) => i.id !== id));
    showToast('info', 'Invoice deleted.');
  };

  // Quotation -> Invoice Conversion
  const convertQuotationToInvoice = (quotationId: string): Invoice | null => {
    const quo = quotations.find((q) => q.id === quotationId);
    if (!quo) return null;

    const count = invoices.length + 1;
    const seqNum = String(count).padStart(4, '0');
    const invNum = `${business.invoicePrefix}${seqNum}`;

    const today = new Date().toISOString().split('T')[0];
    const dueDateObj = new Date();
    dueDateObj.setDate(dueDateObj.getDate() + 15);
    const dueDateStr = dueDateObj.toISOString().split('T')[0];

    const newInv: Invoice = {
      id: `inv-${Date.now()}`,
      number: invNum,
      date: today,
      dueDate: dueDateStr,
      customerId: quo.customerId,
      customerName: quo.customerName,
      customerCompany: quo.customerCompany,
      customerPhone: quo.customerPhone,
      customerEmail: quo.customerEmail,
      customerAddress: quo.customerAddress,
      customerGstin: quo.customerGstin,
      customerState: quo.customerState,
      items: quo.items,
      taxType: quo.taxType,
      subtotal: quo.subtotal,
      discountTotal: quo.discountTotal,
      taxableAmount: quo.taxableAmount,
      cgstTotal: quo.cgstTotal,
      sgstTotal: quo.sgstTotal,
      igstTotal: quo.igstTotal,
      shipping: 0,
      roundOff: quo.roundOff,
      grandTotal: quo.grandTotal,
      totalPaid: 0,
      outstandingBalance: quo.grandTotal,
      notes: `Converted from Quotation ${quo.number}`,
      terms: quo.terms,
      status: 'SENT',
      publicToken: `tok-inv-${Date.now()}`,
      quotationId: quo.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Update Quotation status to CONVERTED
    updateQuotation(quo.id, { status: 'CONVERTED', convertedInvoiceId: newInv.id });

    setInvoices((prev) => [newInv, ...prev]);
    logActivity('Convert Quotation', `Converted Quotation ${quo.number} to Invoice ${invNum}`);
    showToast('success', `Quotation ${quo.number} converted to Invoice ${invNum}!`);
    return newInv;
  };

  // Payments & Receipts
  const [payments, setPayments] = useState<Payment[]>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_PAY, samplePayments);
  });

  const [receipts, setReceipts] = useState<Receipt[]>(() => {
    return loadWithFallback(LOCAL_STORAGE_KEY_REC, sampleReceipts);
  });

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PAY, JSON.stringify(payments));
    localStorage.setItem(LOCAL_STORAGE_KEY_REC, JSON.stringify(receipts));
  }, [payments, receipts]);

  const recordPayment = (paymentData: Omit<Payment, 'id' | 'createdAt'>): Receipt => {
    const payId = `pay-${Date.now()}`;
    const newPay: Payment = {
      ...paymentData,
      id: payId,
      createdAt: new Date().toISOString(),
    };

    setPayments((prev) => [newPay, ...prev]);

    // Update Invoice status & balances
    const inv = invoices.find((i) => i.id === paymentData.invoiceId);
    let invTotal = inv ? inv.grandTotal : paymentData.amount;
    let newPaidTotal = (inv ? inv.totalPaid : 0) + paymentData.amount;
    let newBalance = Math.max(0, invTotal - newPaidTotal);

    let newStatus: Invoice['status'] = 'PARTIALLY_PAID';
    if (newBalance === 0) {
      newStatus = 'PAID';
    }

    if (inv) {
      updateInvoice(inv.id, {
        totalPaid: newPaidTotal,
        outstandingBalance: newBalance,
        status: newStatus,
      });
    }

    // Generate Receipt
    const recCount = receipts.length + 1;
    const recNum = `${business.receiptPrefix}${String(recCount).padStart(4, '0')}`;
    const newRec: Receipt = {
      id: `rec-${Date.now()}`,
      number: recNum,
      paymentId: payId,
      invoiceId: paymentData.invoiceId,
      invoiceNumber: paymentData.invoiceNumber,
      customerId: paymentData.customerId,
      customerName: paymentData.customerName,
      date: paymentData.date,
      paymentAmount: paymentData.amount,
      paymentMode: paymentData.mode,
      refNumber: paymentData.refNumber,
      invoiceTotal: invTotal,
      remainingBalance: newBalance,
      notes: paymentData.notes,
      createdAt: new Date().toISOString(),
    };

    setReceipts((prev) => [newRec, ...prev]);
    logActivity('Record Payment', `Recorded ₹${paymentData.amount} payment for ${paymentData.invoiceNumber}`);
    showToast('success', `Payment recorded! Receipt ${recNum} generated.`);
    return newRec;
  };

  // Activity Logs
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_LOGS);
    return saved ? JSON.parse(saved) : [];
  });

  const logActivity = (action: string, description: string) => {
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      userEmail: user?.email || 'system',
      action,
      description,
      timestamp: new Date().toISOString(),
    };
    setActivityLogs((prev) => [newLog, ...prev.slice(0, 99)]); // keep last 100
  };

  // Auto Save Drafts
  const [quotationDraft, setQuotationDraftState] = useState<any>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_DRAFT_QUO);
    return saved ? JSON.parse(saved) : null;
  });

  const saveQuotationDraft = (draft: any) => {
    setQuotationDraftState(draft);
    localStorage.setItem(LOCAL_STORAGE_KEY_DRAFT_QUO, JSON.stringify(draft));
  };

  const clearQuotationDraft = () => {
    setQuotationDraftState(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY_DRAFT_QUO);
  };

  const [invoiceDraft, setInvoiceDraftState] = useState<any>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_DRAFT_INV);
    return saved ? JSON.parse(saved) : null;
  });

  const saveInvoiceDraft = (draft: any) => {
    setInvoiceDraftState(draft);
    localStorage.setItem(LOCAL_STORAGE_KEY_DRAFT_INV, JSON.stringify(draft));
  };

  const clearInvoiceDraft = () => {
    setInvoiceDraftState(null);
    localStorage.removeItem(LOCAL_STORAGE_KEY_DRAFT_INV);
  };

  // Language & Theme
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_LANG);
    return (saved as Language) || 'en';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(LOCAL_STORAGE_KEY_LANG, lang);
  };

  const [theme, setThemeState] = useState<'light' | 'dark' | 'system'>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_THEME);
    return (saved as any) || 'light';
  });

  const setTheme = (t: 'light' | 'dark' | 'system') => {
    setThemeState(t);
    localStorage.setItem(LOCAL_STORAGE_KEY_THEME, t);
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'light') {
      root.classList.remove('dark');
    } else {
      if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  }, [theme]);

  // Offline detection
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => {
      setIsOffline(false);
      showToast('info', 'Back online! Syncing drafts...');
    };
    const handleOffline = () => {
      setIsOffline(true);
      showToast('warning', 'You are offline. Drafts will save locally.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (type: ToastMessage['type'], message: string) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Search & Shortcuts
  const [searchQuery, setSearchQuery] = useState('');
  const [isQuickSearchOpen, setIsQuickSearchOpen] = useState(false);

  // Reset to Zelquent Tech seed data
  const resetToZelquentSeedData = () => {
    localStorage.setItem(LOCAL_STORAGE_KEY_USER, JSON.stringify(sampleUser));
    localStorage.setItem(LOCAL_STORAGE_KEY_BIZ, JSON.stringify(sampleBusiness));
    localStorage.setItem(LOCAL_STORAGE_KEY_CUST, JSON.stringify(sampleCustomers));
    localStorage.setItem(LOCAL_STORAGE_KEY_PROD, JSON.stringify(sampleProducts));
    localStorage.setItem(LOCAL_STORAGE_KEY_QUO, JSON.stringify(sampleQuotations));
    localStorage.setItem(LOCAL_STORAGE_KEY_INV, JSON.stringify(sampleInvoices));
    localStorage.setItem(LOCAL_STORAGE_KEY_PAY, JSON.stringify(samplePayments));
    localStorage.setItem(LOCAL_STORAGE_KEY_REC, JSON.stringify(sampleReceipts));

    setUserState(sampleUser);
    setBusiness(sampleBusiness);
    setCustomers(sampleCustomers);
    setProducts(sampleProducts);
    setQuotations(sampleQuotations);
    setInvoices(sampleInvoices);
    setPayments(samplePayments);
    setReceipts(sampleReceipts);
    showToast('success', 'Reset all database state to Zelquent Tech demo seed data!');
  };

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        token,
        loginDemo,
        logout,
        business,
        updateBusiness,
        customers,
        addCustomer,
        updateCustomer,
        deleteCustomer,
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        importProductsFromCsv,
        quotations,
        addQuotation,
        updateQuotation,
        deleteQuotation,
        convertQuotationToInvoice,
        invoices,
        addInvoice,
        updateInvoice,
        updateInvoiceStatus,
        deleteInvoice,
        payments,
        receipts,
        recordPayment,
        activityLogs,
        logActivity,
        quotationDraft,
        saveQuotationDraft,
        clearQuotationDraft,
        invoiceDraft,
        saveInvoiceDraft,
        clearInvoiceDraft,
        language,
        setLanguage,
        theme,
        setTheme,
        toasts,
        showToast,
        removeToast,
        isOffline,
        searchQuery,
        setSearchQuery,
        isQuickSearchOpen,
        setIsQuickSearchOpen,
        isOnboardingCompleted,
        completeOnboarding,
        resetToZelquentSeedData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
};
