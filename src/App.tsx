import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { QuickSearchModal } from './components/QuickSearchModal';

import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { OnboardingWizardPage } from './pages/OnboardingWizardPage';
import { DashboardPage } from './pages/DashboardPage';
import { QuickCreatePage } from './pages/QuickCreatePage';
import { QuotationsPage } from './pages/QuotationsPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { ReceiptsPage } from './pages/ReceiptsPage';
import { CustomersPage } from './pages/CustomersPage';
import { ProductsPage } from './pages/ProductsPage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

function AppContent() {
  const { user, isOnboardingCompleted } = useApp();

  // Simple Hash & State Routing
  const [currentPath, setCurrentPath] = useState<string>(() => {
    const hash = window.location.hash.replace('#', '');
    return hash || '/dashboard';
  });

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      setCurrentPath(hash || '/dashboard');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (path: string) => {
    window.location.hash = path;
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Parse path & query params e.g. /quick-create?type=invoice
  const pathWithoutQuery = currentPath.split('?')[0];
  const searchParams = new URLSearchParams(currentPath.includes('?') ? currentPath.split('?')[1] : '');
  const docTypeParam = searchParams.get('type') as 'quotation' | 'invoice' | null;

  // Unauthenticated user flow
  if (!user) {
    if (pathWithoutQuery === '/auth') {
      return (
        <AuthPage
          onSuccess={() => navigate('/dashboard')}
          onGoHome={() => navigate('/')}
        />
      );
    }
    return (
      <LandingPage
        onStart={() => navigate('/auth')}
        onLogin={() => navigate('/auth')}
      />
    );
  }

  // First time user onboarding check
  if (!isOnboardingCompleted && pathWithoutQuery === '/onboarding') {
    return (
      <OnboardingWizardPage onComplete={() => navigate('/dashboard')} />
    );
  }

  // Main Authenticated Application Layout
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Header Navigation */}
      <Navbar activePath={currentPath} onNavigate={navigate} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Desktop Sidebar Navigation */}
        <Sidebar activePath={currentPath} onNavigate={navigate} />

        {/* Active Page Main Stage */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 overflow-y-auto">
          {pathWithoutQuery === '/dashboard' && <DashboardPage onNavigate={navigate} />}
          {pathWithoutQuery === '/quick-create' && (
            <QuickCreatePage
              initialType={docTypeParam || 'quotation'}
              onNavigate={navigate}
            />
          )}
          {pathWithoutQuery === '/quotations' && <QuotationsPage onNavigate={navigate} />}
          {pathWithoutQuery === '/invoices' && <InvoicesPage onNavigate={navigate} />}
          {pathWithoutQuery === '/receipts' && <ReceiptsPage />}
          {pathWithoutQuery === '/customers' && <CustomersPage />}
          {pathWithoutQuery === '/products' && <ProductsPage />}
          {pathWithoutQuery === '/reports' && <ReportsPage />}
          {pathWithoutQuery === '/settings' && <SettingsPage />}
          {pathWithoutQuery === '/onboarding' && (
            <OnboardingWizardPage onComplete={() => navigate('/dashboard')} />
          )}

          {/* Fallback to Dashboard if path not found */}
          {![
            '/dashboard',
            '/quick-create',
            '/quotations',
            '/invoices',
            '/receipts',
            '/customers',
            '/products',
            '/reports',
            '/settings',
            '/onboarding',
          ].includes(pathWithoutQuery) && <DashboardPage onNavigate={navigate} />}
        </main>
      </div>

      {/* Global Command/Search Palette (Cmd+K / "/") */}
      <QuickSearchModal onNavigate={navigate} />

      {/* Toast Notifications Overlay */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
