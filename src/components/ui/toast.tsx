'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { cn } from '@/lib/utils';
import Button from './button';
import { X, AlertCircle, CheckCircle, Info, AlertTriangle } from 'lucide-react';

export type ToastVariant = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  showToast: (message: string, options?: Partial<Toast>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

const iconMap = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const bgColorMap = {
  success: 'bg-slate-900 text-green-400 border-green-800',
  error: 'bg-slate-900 text-red-400 border-red-800',
  warning: 'bg-slate-900 text-yellow-400 border-yellow-800',
  info: 'bg-slate-900 text-blue-400 border-blue-800',
};

const borderColorMap = {
  success: 'border-green-800',
  error: 'border-red-800',
  warning: 'border-yellow-800',
  info: 'border-blue-800',
};

const iconColorMap = {
  success: 'text-green-400',
  error: 'text-red-400',
  warning: 'text-yellow-400',
  info: 'text-blue-400',
};

interface ToastItemProps extends Toast {
  onDismiss: (id: string) => void;
}

const ToastItem: React.FC<ToastItemProps> = ({ id, message, variant, action, onDismiss }) => {
  const Icon = iconMap[variant];

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-lg border p-4 shadow-lg animate-in slide-in-from-right-full duration-200',
        bgColorMap[variant],
        borderColorMap[variant]
      )}
      role="alert"
    >
      <Icon className={cn('h-5 w-5 flex-shrink-0 mt-0.5', iconColorMap[variant])} />

      <div className="flex-1">
        <p className="text-sm font-medium">{message}</p>
        {action && (
          <button
            onClick={() => {
              action.onClick();
              onDismiss(id);
            }}
            className="mt-2 text-xs font-semibold underline hover:opacity-80 cursor-pointer transition-opacity duration-200"
          >
            {action.label}
          </button>
        )}
      </div>

      <button
        onClick={() => onDismiss(id)}
        className="inline-flex flex-shrink-0 rounded-lg p-1 hover:bg-white/10 cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-400"
        aria-label="Close notification"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
};

interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-3 pointer-events-auto max-w-md">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} {...toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback(
    (message: string, options?: Partial<Toast>) => {
      const id = `toast-${Date.now()}-${Math.random()}`;

      // Respect prefers-reduced-motion
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const duration = prefersReducedMotion ? 2000 : (options?.duration ?? 4000);

      const toast: Toast = {
        id,
        message,
        variant: options?.variant || 'info',
        duration,
        ...options,
      };

      setToasts((prev) => [...prev, toast]);

      if (toast.duration && toast.duration > 0) {
        setTimeout(() => {
          dismissToast(id);
        }, toast.duration);
      }
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, dismissToast }}>
      {children}
      {typeof document !== 'undefined' &&
        ReactDOM.createPortal(
          <ToastContainer toasts={toasts} onDismiss={dismissToast} />,
          document.body
        )}
    </ToastContext.Provider>
  );
};

export const useToast = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
};
