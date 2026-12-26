import React from 'react';
import { CheckCircle2, AlertCircle, Info, XCircle, X, ExternalLink } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast, setSelectedTxHash, setActivePage } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(toast => {
        const isSuccess = toast.type === 'success';
        const isError = toast.type === 'error';
        const isWarning = toast.type === 'warning';

        const borderClass = isSuccess
          ? 'border-emerald-500/50 bg-slate-900/95 text-emerald-300 shadow-emerald-950/50'
          : isError
          ? 'border-rose-500/50 bg-slate-900/95 text-rose-300 shadow-rose-950/50'
          : isWarning
          ? 'border-amber-500/50 bg-slate-900/95 text-amber-300 shadow-amber-950/50'
          : 'border-cyan-500/50 bg-slate-900/95 text-cyan-300 shadow-cyan-950/50';

        const Icon = isSuccess ? CheckCircle2 : isError ? XCircle : isWarning ? AlertCircle : Info;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-4 rounded-xl border shadow-xl flex items-start justify-between gap-3 text-xs animate-in slide-in-from-bottom-2 ${borderClass}`}
          >
            <div className="flex items-start gap-2.5">
              <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-slate-100 text-xs">{toast.title}</h4>
                <p className="text-slate-300 text-[11px] mt-0.5 leading-snug">{toast.message}</p>
                {toast.txHash && (
                  <button
                    onClick={() => {
                      setSelectedTxHash(toast.txHash!);
                      setActivePage('explorer');
                    }}
                    className="mt-1.5 text-emerald-400 hover:text-emerald-300 font-mono text-[10px] flex items-center gap-1 underline"
                  >
                    <span>Tx: {toast.txHash.slice(0, 14)}...</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white flex-shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
