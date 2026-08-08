import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Plus,
  Globe,
  Sun,
  Moon,
  WifiOff,
  LogOut,
  User,
  ShieldCheck,
  FileText,
  Receipt,
  Download,
} from 'lucide-react';
import { getTranslation } from '../utils/i18n';

interface NavbarProps {
  onNavigate: (path: string) => void;
  activePath: string;
}

export const Navbar: React.FC<NavbarProps> = ({ onNavigate }) => {
  const {
    user,
    logout,
    business,
    language,
    setLanguage,
    theme,
    setTheme,
    isOffline,
    setIsQuickSearchOpen,
  } = useApp();

  const [isQuickCreateOpen, setIsQuickCreateOpen] = React.useState(false);
  const [isProfileOpen, setIsProfileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Left Brand / Business Badge */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/dashboard')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            {business.logoUrl ? (
              <img
                src={business.logoUrl}
                alt="Business Logo"
                className="w-9 h-9 rounded-xl object-contain bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center text-lg shadow-md shadow-indigo-500/20">
                {business.name?.[0]?.toUpperCase() || 'Q'}
              </div>
            )}
            <div className="hidden sm:block">
              <span className="font-bold text-slate-900 dark:text-white tracking-tight text-base block leading-none">
                {business.name || 'QuickQuote Pro'}
              </span>
              <span className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold uppercase tracking-wider block mt-0.5">
                {business.businessType || 'GST Quotation & Invoicing'}
              </span>
            </div>
          </button>
        </div>

        {/* Search Trigger Bar */}
        <div className="flex-1 max-w-md hidden md:block">
          <button
            onClick={() => setIsQuickSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 text-slate-500 dark:text-slate-400 hover:bg-slate-200/70 dark:hover:bg-slate-800 text-sm transition-all border border-transparent hover:border-slate-300 dark:hover:border-slate-700"
          >
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <span>{getTranslation(language, 'actions.search')}</span>
            </div>
            <kbd className="px-2 py-0.5 text-xs font-semibold bg-white dark:bg-slate-700 text-slate-500 dark:text-slate-300 rounded border border-slate-200 dark:border-slate-600 shadow-xs">
              /
            </kbd>
          </button>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2">
          {/* Offline Indicator */}
          {isOffline && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-xs font-semibold border border-amber-500/20 animate-pulse">
              <WifiOff className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Offline Mode</span>
            </div>
          )}

          {/* Quick Create Button */}
          <div className="relative">
            <button
              onClick={() => setIsQuickCreateOpen(!isQuickCreateOpen)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-all shadow-md shadow-indigo-600/20 active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">+ Create</span>
            </button>

            {isQuickCreateOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 py-1 z-50 animate-in fade-in zoom-in-95">
                <button
                  onClick={() => {
                    setIsQuickCreateOpen(false);
                    onNavigate('/quick-create?type=quotation');
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-left font-medium"
                >
                  <Receipt className="w-4 h-4 text-emerald-500" />
                  <span>New Quotation</span>
                </button>
                <button
                  onClick={() => {
                    setIsQuickCreateOpen(false);
                    onNavigate('/quick-create?type=invoice');
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-left font-medium"
                >
                  <FileText className="w-4 h-4 text-indigo-500" />
                  <span>New Invoice</span>
                </button>
                <button
                  onClick={() => {
                    setIsQuickCreateOpen(false);
                    onNavigate('/customers');
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-left font-medium"
                >
                  <User className="w-4 h-4 text-blue-500" />
                  <span>Add Customer</span>
                </button>
              </div>
            )}
          </div>

          {/* Language Toggle */}
          <button
            onClick={() => setLanguage(language === 'en' ? 'ta' : 'en')}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs font-bold flex items-center gap-1 border border-slate-200 dark:border-slate-700"
            title="Switch Language"
          >
            <Globe className="w-4 h-4 text-indigo-500" />
            <span>{language === 'en' ? 'EN' : 'தமிழ்'}</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors border border-slate-200 dark:border-slate-700"
            title="Toggle Dark/Light Mode"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
          </button>

          {/* User Profile */}
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center text-xs border border-indigo-200 dark:border-indigo-800">
                {user?.name?.[0] || 'A'}
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 py-2 z-50 animate-in fade-in">
                <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{user?.email}</p>
                  <span className="inline-block mt-1.5 px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold uppercase rounded-md">
                    Role: {user?.role || 'OWNER'}
                  </span>
                </div>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    onNavigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-left font-medium"
                >
                  <ShieldCheck className="w-4 h-4 text-slate-400" />
                  <span>Account & Settings</span>
                </button>

                <button
                  onClick={() => {
                    setIsProfileOpen(false);
                    logout();
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-left font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
