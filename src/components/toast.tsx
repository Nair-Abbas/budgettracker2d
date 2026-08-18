'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(7);
    setToast({ id, message, type });
    setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <AnimatePresence>
        {toast && (
          <div className="fixed top-5 left-0 right-0 flex justify-center z-[100] pointer-events-none px-4">
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -40, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 400 }}
              className={`flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl pointer-events-auto backdrop-blur-xl border ${
                toast.type === 'success'
                  ? 'bg-[var(--bg-card)] border-[var(--border-accent)] text-[var(--text-main)]'
                  : toast.type === 'error'
                  ? 'bg-[var(--bg-card)] border-[var(--border-danger)] text-[var(--text-main)]'
                  : 'bg-[var(--bg-card)] border-[var(--border-strong)] text-[var(--text-main)]'
              }`}
              style={{
                boxShadow:
                  toast.type === 'success'
                    ? '0 10px 30px -5px rgba(0, 209, 178, 0.25)'
                    : toast.type === 'error'
                    ? '0 10px 30px -5px rgba(244, 63, 94, 0.25)'
                    : '0 10px 30px -5px rgba(0, 0, 0, 0.3)',
              }}
            >
              {toast.type === 'success' && (
                <div className="p-1 rounded-full bg-[var(--primary-dim)] text-[var(--primary)] shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              )}
              {toast.type === 'error' && (
                <div className="p-1 rounded-full bg-[var(--danger-dim)] text-[var(--danger)] shrink-0">
                  <AlertCircle className="w-4 h-4" />
                </div>
              )}
              {toast.type === 'info' && (
                <div className="p-1 rounded-full bg-[var(--info-dim)] text-[var(--info)] shrink-0">
                  <Info className="w-4 h-4" />
                </div>
              )}
              <span className="font-semibold text-sm">{toast.message}</span>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
