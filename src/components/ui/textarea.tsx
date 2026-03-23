import React, { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string;
  label?: string;
  autoResize?: boolean;
  showCharCount?: boolean;
  maxLength?: number;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      error,
      label,
      autoResize = false,
      showCharCount = false,
      maxLength,
      value,
      onChange,
      ...props
    },
    ref
  ) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const internalRef = (ref as React.RefObject<HTMLTextAreaElement>) || textareaRef;

    const charCount = typeof value === 'string' ? value.length : 0;

    useEffect(() => {
      if (!autoResize || !internalRef.current) return;

      const textarea = internalRef.current;
      const resetHeight = () => {
        textarea.style.height = 'auto';
      };

      const updateHeight = () => {
        resetHeight();
        textarea.style.height = `${Math.max(textarea.scrollHeight, 100)}px`;
      };

      textarea.addEventListener('input', updateHeight);
      updateHeight();

      return () => textarea.removeEventListener('input', updateHeight);
    }, [autoResize, internalRef]);

    return (
      <div className="w-full">
        {label && <label className="block text-sm font-medium text-slate-50 mb-1">{label}</label>}

        <textarea
          ref={internalRef}
          className={cn(
            'flex min-h-[100px] w-full rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors duration-200 resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
            {
              'border-slate-700 bg-slate-800 placeholder:text-slate-500 text-slate-50 hover:border-slate-600': !error,
              'border-red-700 bg-red-950/30 text-red-200 placeholder:text-red-500': error,
            },
            className
          )}
          maxLength={maxLength}
          value={value}
          onChange={onChange}
          {...props}
        />

        {(error || showCharCount) && (
          <div className="mt-1 flex items-center justify-between text-xs">
            {error && <span className="text-red-400">{error}</span>}
            {showCharCount && (
              <span className={cn('text-slate-400', { 'text-red-400': maxLength && charCount >= maxLength })}>
                {charCount}
                {maxLength && `/${maxLength}`}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

export default Textarea;
