import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed min-h-11',
  {
    variants: {
      variant: {
        primary: 'bg-green-500 text-slate-950 hover:bg-green-400 active:bg-green-600 font-semibold',
        secondary: 'bg-slate-800 text-slate-50 hover:bg-slate-700 active:bg-slate-900 border border-slate-700',
        outline: 'border border-slate-700 bg-transparent text-slate-50 hover:bg-slate-900 active:bg-slate-800',
        ghost: 'text-slate-400 hover:text-slate-50 hover:bg-slate-900 active:bg-slate-800',
        danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 font-semibold',
      },
      size: {
        sm: 'h-9 px-3 py-2 text-xs',
        md: 'h-10 px-4 py-2',
        lg: 'h-11 px-6 py-2',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  ),
);

Button.displayName = 'Button';

import React from 'react';
export default Button;
