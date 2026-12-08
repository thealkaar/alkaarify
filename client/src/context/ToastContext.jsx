import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X, Sparkles } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = {
    success: (msg, duration) => addToast(msg, 'success', duration),
    error: (msg, duration) => addToast(msg, 'error', duration),
    info: (msg, duration) => addToast(msg, 'info', duration)
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast Render Container */}
      <div className="fixed bottom-24 right-4 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none select-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl border shadow-2xl backdrop-blur-2xl transition-all duration-300 animate-slide-in ${
              t.type === 'success'
                ? 'bg-[#091a14]/90 border-emerald-500/40 text-emerald-200 shadow-[0_8px_25px_rgba(16,185,129,0.15)]'
                : t.type === 'error'
                ? 'bg-[#220d14]/90 border-rose-500/40 text-rose-200 shadow-[0_8px_25px_rgba(244,63,94,0.15)]'
                : 'bg-[#0c101c]/90 border-champagne-400/40 text-champagne-200 shadow-[0_8px_25px_rgba(212,175,55,0.15)]'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 filter drop-shadow-[0_0_6px_#34d399]" />}
            {t.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 filter drop-shadow-[0_0_6px_#f43f5e]" />}
            {t.type === 'info' && <Sparkles className="w-5 h-5 text-champagne-400 shrink-0 filter drop-shadow-[0_0_6px_#f59e0b]" />}

            <span className="text-xs font-bold leading-tight flex-1 font-sans">{t.message}</span>

            <button
              onClick={() => removeToast(t.id)}
              className="p-1 text-white/50 hover:text-white rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};

