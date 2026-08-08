import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import {
  sampleBusiness,
  sampleCustomers,
  sampleInvoices,
  samplePayments,
  sampleProducts,
  sampleQuotations,
  sampleReceipts,
  sampleUser,
} from './src/utils/sampleData';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Shared in-memory data store for server API endpoints
  let store = {
    business: { ...sampleBusiness },
    users: [{ ...sampleUser }],
    customers: [...sampleCustomers],
    products: [...sampleProducts],
    quotations: [...sampleQuotations],
    invoices: [...sampleInvoices],
    payments: [...samplePayments],
    receipts: [...sampleReceipts],
  };

  // --- HEALTHCHECK ---
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'QuickQuote Pro API', time: new Date().toISOString() });
  });

  // --- AUTH ENDPOINTS ---
  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (email === 'demo@quickquote.local' || email === 'arun@arunelectricals.com') {
      return res.json({
        success: true,
        user: sampleUser,
        token: 'jwt-token-quickquote-demo-session',
      });
    }
    // Generic auto register / login for testing
    const user = {
      id: `usr-${Date.now()}`,
      email: email || 'user@quickquote.local',
      name: email ? email.split('@')[0] : 'Business Owner',
      role: 'OWNER',
      businessId: store.business.id,
    };
    return res.json({
      success: true,
      user,
      token: `jwt-token-${Date.now()}`,
    });
  });

  app.post('/api/auth/register', (req, res) => {
    const { email, name, businessName } = req.body;
    const user = {
      id: `usr-${Date.now()}`,
      email: email || 'owner@quickquote.local',
      name: name || 'Owner',
      role: 'OWNER',
      businessId: store.business.id,
    };
    if (businessName) {
      store.business.name = businessName;
    }
    res.json({
      success: true,
      user,
      token: `jwt-token-${Date.now()}`,
    });
  });

  // --- BUSINESS API ---
  app.get('/api/business', (req, res) => {
    res.json(store.business);
  });

  app.put('/api/business', (req, res) => {
    store.business = { ...store.business, ...req.body };
    res.json(store.business);
  });

  // --- CUSTOMERS API ---
  app.get('/api/customers', (req, res) => {
    res.json(store.customers);
  });

  app.post('/api/customers', (req, res) => {
    const newCust = {
      id: `cust-${Date.now()}`,
      createdAt: new Date().toISOString(),
      totalRevenue: 0,
      totalInvoices: 0,
      totalQuotations: 0,
      paidAmount: 0,
      pendingAmount: 0,
      ...req.body,
    };
    store.customers.unshift(newCust);
    res.status(201).json(newCust);
  });

  app.put('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    const idx = store.customers.findIndex((c) => c.id === id);
    if (idx !== -1) {
      store.customers[idx] = { ...store.customers[idx], ...req.body };
      return res.json(store.customers[idx]);
    }
    res.status(404).json({ error: 'Customer not found' });
  });

  app.delete('/api/customers/:id', (req, res) => {
    const { id } = req.params;
    store.customers = store.customers.filter((c) => c.id !== id);
    res.json({ success: true });
  });

  // --- PRODUCTS API ---
  app.get('/api/products', (req, res) => {
    res.json(store.products);
  });

  app.post('/api/products', (req, res) => {
    const newProd = {
      id: `prod-${Date.now()}`,
      createdAt: new Date().toISOString(),
      ...req.body,
    };
    store.products.unshift(newProd);
    res.status(201).json(newProd);
  });

  // --- QUOTATIONS API ---
  app.get('/api/quotations', (req, res) => {
    res.json(store.quotations);
  });

  app.get('/api/quotations/:id', (req, res) => {
    const quo = store.quotations.find((q) => q.id === req.params.id);
    if (quo) return res.json(quo);
    res.status(404).json({ error: 'Quotation not found' });
  });

  app.post('/api/quotations', (req, res) => {
    const count = store.quotations.length + 1;
    const qNum = `${store.business.quotationPrefix}${String(count).padStart(4, '0')}`;
    const newQuo = {
      id: `quo-${Date.now()}`,
      number: qNum,
      publicToken: `tok-quo-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...req.body,
    };
    store.quotations.unshift(newQuo);
    res.status(201).json(newQuo);
  });

  // --- PUBLIC DOCUMENT LINKS ---
  app.get('/api/public/quotation/:token', (req, res) => {
    const quo = store.quotations.find((q) => q.publicToken === req.params.token);
    if (quo) {
      if (quo.status === 'SENT') {
        quo.status = 'VIEWED';
      }
      return res.json({ quotation: quo, business: store.business });
    }
    res.status(404).json({ error: 'Quotation not found or link expired' });
  });

  app.post('/api/public/quotation/:token/respond', (req, res) => {
    const { status } = req.body; // 'ACCEPTED' | 'REJECTED'
    const quo = store.quotations.find((q) => q.publicToken === req.params.token);
    if (quo) {
      quo.status = status === 'ACCEPTED' ? 'ACCEPTED' : 'REJECTED';
      quo.updatedAt = new Date().toISOString();
      return res.json({ success: true, status: quo.status });
    }
    res.status(404).json({ error: 'Quotation not found' });
  });

  app.get('/api/public/invoice/:token', (req, res) => {
    const inv = store.invoices.find((i) => i.publicToken === req.params.token);
    if (inv) {
      if (inv.status === 'SENT') {
        inv.status = 'VIEWED';
      }
      return res.json({ invoice: inv, business: store.business });
    }
    res.status(404).json({ error: 'Invoice not found or link expired' });
  });

  // --- INVOICES API ---
  app.get('/api/invoices', (req, res) => {
    res.json(store.invoices);
  });

  app.post('/api/invoices', (req, res) => {
    const count = store.invoices.length + 1;
    const invNum = `${store.business.invoicePrefix}${String(count).padStart(4, '0')}`;
    const newInv = {
      id: `inv-${Date.now()}`,
      number: invNum,
      totalPaid: 0,
      outstandingBalance: req.body.grandTotal || 0,
      publicToken: `tok-inv-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...req.body,
    };
    store.invoices.unshift(newInv);
    res.status(201).json(newInv);
  });

  // --- PAYMENTS & RECEIPTS API ---
  app.get('/api/payments', (req, res) => {
    res.json(store.payments);
  });

  app.get('/api/receipts', (req, res) => {
    res.json(store.receipts);
  });

  // --- REPORTS API ---
  app.get('/api/reports/revenue', (req, res) => {
    const totalRevenue = store.invoices
      .filter((i) => i.status === 'PAID' || i.status === 'PARTIALLY_PAID')
      .reduce((acc, i) => acc + i.totalPaid, 0);

    const totalOutstanding = store.invoices
      .filter((i) => i.status !== 'CANCELLED')
      .reduce((acc, i) => acc + i.outstandingBalance, 0);

    const totalInvoiced = store.invoices
      .filter((i) => i.status !== 'CANCELLED')
      .reduce((acc, i) => acc + i.grandTotal, 0);

    const quotationCount = store.quotations.length;
    const acceptedQuotationCount = store.quotations.filter((q) => q.status === 'ACCEPTED' || q.status === 'CONVERTED').length;
    const conversionRate = quotationCount > 0 ? Math.round((acceptedQuotationCount / quotationCount) * 100) : 0;

    res.json({
      totalRevenue,
      totalOutstanding,
      totalInvoiced,
      quotationCount,
      acceptedQuotationCount,
      conversionRate,
    });
  });

  // --- GEMINI AI HELPER (OPTIONAL ENHANCEMENTS) ---
  app.post('/api/ai/generate', async (req, res) => {
    const { prompt, type } = req.body;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      // Local fallback if no key set
      if (type === 'description') {
        return res.json({ result: `${prompt} - Premium industrial grade specifications, high efficiency, durable build with 1 year warranty.` });
      }
      if (type === 'reminder') {
        return res.json({ result: `Dear Customer, this is a friendly reminder regarding pending invoice payment. Kindly settle the outstanding amount at your earliest convenience via UPI or bank transfer. Thank you!` });
      }
      return res.json({ result: 'QuickQuote Pro AI Assistant: Ready to assist with descriptions and reminders.' });
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt || 'Generate a professional 2-sentence business invoice note.',
      });
      res.json({ result: response.text });
    } catch (err: any) {
      console.error('Gemini AI API Error:', err);
      res.json({ result: 'Professional quality product with standard warranty and fast installation.' });
    }
  });

  // --- VITE MIDDLEWARE OR STATIC SERVING ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QuickQuote Pro server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
