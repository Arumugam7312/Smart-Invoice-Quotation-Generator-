import React from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Zap,
  Receipt,
  FileText,
  CreditCard,
  Users,
  Package,
  BarChart3,
  Settings,
} from 'lucide-react';
import { getTranslation } from '../utils/i18n';

interface SidebarProps {
  activePath: string;
  onNavigate: (path: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePath, onNavigate }) => {
  const { language } = useApp();

  const navItems = [
    {
      path: '/dashboard',
      label: getTranslation(language, 'nav.dashboard'),
      icon: LayoutDashboard,
    },
    {
      path: '/quick-create',
      label: getTranslation(language, 'nav.quickCreate'),
      icon: Zap,
      badge: '<30s',
    },
    {
      path: '/quotations',
      label: getTranslation(language, 'nav.quotations'),
      icon: Receipt,
    },
    {
      path: '/invoices',
      label: getTranslation(language, 'nav.invoices'),
      icon: FileText,
    },
    {
      path: '/receipts',
      label: getTranslation(language, 'nav.receipts'),
      icon: CreditCard,
    },
    {
      path: '/customers',
      label: getTranslation(language, 'nav.customers'),
      icon: Users,
    },
    {
      path: '/products',
      label: getTranslation(language, 'nav.products'),
      icon: Package,
    },
    {
      path: '/reports',
      label: getTranslation(language, 'nav.reports'),
      icon: BarChart3,
    },
    {
      path: '/settings',
      label: getTranslation(language, 'nav.settings'),
      icon: Settings,
    },
  ];

  return (
    <>
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md p-4 min-h-[calc(100vh-4rem)]">
        <div className="space-y-1.5 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePath === item.path || activePath.startsWith(item.path + '?');

            return (
              <button
                key={item.path}
                onClick={() => onNavigate(item.path)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all text-left ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold uppercase rounded-md ${
                      isActive ? 'bg-white/20 text-white' : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer Info */}
        <div className="p-3 bg-slate-100 dark:bg-slate-800/60 rounded-2xl border border-slate-200/60 dark:border-slate-700/60 mt-auto text-xs">
          <p className="font-bold text-slate-900 dark:text-white">QuickQuote Pro v1.0</p>
          <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">GST Compliant & Offline-Ready</p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 px-2 py-1 flex items-center justify-around shadow-2xl">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          const isActive = activePath === item.path || activePath.startsWith(item.path + '?');

          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-all ${
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-bold'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] truncate max-w-[64px]">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
