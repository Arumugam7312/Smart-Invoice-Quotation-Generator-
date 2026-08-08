import React from 'react';
import { useApp } from '../context/AppContext';
import { AlertCircle, CheckCircle, Info, AlertTriangle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-16 sm:bottom-6 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-2 pointer-events-none">
      {toasts.map((toast) => {
        let bgClass = 'bg-slate-900 text-white dark:bg-slate-800 border-slate-700';
        let icon = <Info className="w-5 h-5 text-blue-400" />;

        if (toast.type === 'success') {
          bgClass = 'bg-emerald-950 text-emerald-100 border-emerald-700/50';
          icon = <CheckCircle className="w-5 h-5 text-emerald-400" />;
        } else if (toast.type === 'error') {
          bgClass = 'bg-rose-950 text-rose-100 border-rose-700/50';
          icon = <AlertCircle className="w-5 h-5 text-rose-400" />;
        } else if (toast.type === 'warning') {
          bgClass = 'bg-amber-950 text-amber-100 border-amber-700/50';
          icon = <AlertTriangle className="w-5 h-5 text-amber-400" />;
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between p-3.5 rounded-xl border shadow-lg backdrop-blur-md transition-all duration-200 animate-in fade-in slide-in-from-bottom-2 ${bgClass}`}
          >
            <div className="flex items-center gap-3">
              {icon}
              <span className="text-sm font-medium">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="p-1 text-slate-400 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
