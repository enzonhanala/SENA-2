import React from 'react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useBakery } from '../context/BakeryContext';

export const ToastContainer: React.FC = () => {
  const { toasts } = useBakery();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-[14px] bg-light-primary-container text-light-on-primary-container shadow-lg border border-light-secondary-container/40 text-[13px] font-medium"
        >
          {toast.tone === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-brand-emerald-bright shrink-0" />
          )}
          {toast.tone === 'info' && (
            <Info className="w-4 h-4 text-light-inverse-primary shrink-0" />
          )}
          {toast.tone === 'error' && (
            <AlertCircle className="w-4 h-4 text-light-error-container shrink-0" />
          )}
          <span>{toast.text}</span>
        </div>
      ))}
    </div>
  );
};
