import React from 'react';
import { cn } from '@/lib/utils';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, type, disabled, ...props }, ref) => (
  <input
    type={type}
    disabled={disabled}
    className={cn(
      'flex h-10 w-full rounded-lg border px-3 py-2 text-sm font-medium cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
      'bg-slate-800 border-slate-700 text-slate-50 placeholder:text-slate-500',
      'hover:border-slate-600',
      'disabled:bg-slate-900 disabled:border-slate-800 disabled:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    ref={ref}
    {...props}
  />
));

Input.displayName = 'Input';

export default Input;
