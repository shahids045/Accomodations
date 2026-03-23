import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import Button from './button';
import { X } from 'lucide-react';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  closeButton?: boolean;
  closeOnClickOutside?: boolean;
}

const sizeClasses = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  full: 'max-w-4xl',
};

const Modal = React.forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      isOpen,
      onClose,
      title,
      description,
      children,
      footer,
      size = 'md',
      closeButton = true,
      closeOnClickOutside = true,
    },
    ref
  ) => {
    const modalRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      if (!isOpen) return;

      // Focus management
      const previousActiveElement = document.activeElement as HTMLElement;

      // Respect prefers-reduced-motion
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        document.body.style.overflow = '';
        previousActiveElement?.focus();
      };
    }, [isOpen, onClose]);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (closeOnClickOutside && e.target === e.currentTarget) {
        onClose();
      }
    };

    if (!isOpen) return null;

    return (
      <div
        ref={modalRef}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={handleBackdropClick}
      >
        <div
          ref={contentRef || ref}
          className={cn(
            'w-full rounded-lg bg-slate-900 shadow-lg border border-slate-800 animate-in zoom-in-95 duration-200',
            sizeClasses[size]
          )}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? 'modal-title' : undefined}
          aria-describedby={description ? 'modal-description' : undefined}
        >
          {/* Header */}
          {(title || closeButton) && (
            <div className="border-b border-slate-800 px-6 py-4 flex items-center justify-between">
              <div>
                {title && (
                  <h2 id="modal-title" className="text-lg font-semibold text-slate-50">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id="modal-description" className="mt-1 text-sm text-slate-400">
                    {description}
                  </p>
                )}
              </div>
              {closeButton && (
                <button
                  onClick={onClose}
                  className="ml-4 inline-flex items-center justify-center rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-50 cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-500"
                  aria-label="Close modal"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
          )}

          {/* Content */}
          <div className="px-6 py-4 text-slate-50">{children}</div>

          {/* Footer */}
          {footer && <div className="border-t border-slate-800 bg-slate-800 px-6 py-4">{footer}</div>}
        </div>
      </div>
    );
  }
);

Modal.displayName = 'Modal';

export default Modal;
