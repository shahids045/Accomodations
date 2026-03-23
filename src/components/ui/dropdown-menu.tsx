import React, { useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown } from 'lucide-react';

export interface MenuItemConfig {
  id: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  variant?: 'default' | 'danger';
}

export interface DropdownMenuProps {
  trigger: React.ReactNode;
  items: MenuItemConfig[];
  onItemClick: (itemId: string) => void;
  align?: 'left' | 'right';
}

const DropdownMenu = React.forwardRef<HTMLDivElement, DropdownMenuProps>(
  ({ trigger, items, onItemClick, align = 'left' }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleItemClick = (itemId: string) => {
      onItemClick(itemId);
      setIsOpen(false);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      } else if (e.key === 'Enter' || e.key === ' ') {
        setIsOpen(!isOpen);
      }
    };

    return (
      <div ref={ref || containerRef} className="relative inline-block">
        <div
          onClick={() => setIsOpen(!isOpen)}
          onKeyDown={handleKeyDown}
          role="button"
          tabIndex={0}
          aria-expanded={isOpen}
          aria-haspopup="menu"
          className="cursor-pointer"
        >
          {trigger}
        </div>

        {isOpen && (
          <div
            className={cn(
              'absolute z-50 mt-2 min-w-[180px] rounded-lg border border-slate-700 bg-slate-800 shadow-lg animate-in fade-in duration-200',
              {
                'left-0': align === 'left',
                'right-0': align === 'right',
              }
            )}
            role="menu"
          >
            {items.map((item, index) => (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                disabled={item.disabled}
                className={cn(
                  'flex w-full items-center gap-2 px-4 py-2 text-left text-sm transition-colors duration-200 cursor-pointer first:rounded-t-lg last:rounded-b-lg focus-visible:ring-2 focus-visible:ring-green-500',
                  {
                    'text-slate-50 hover:bg-slate-700': item.variant !== 'danger' && !item.disabled,
                    'text-red-400 hover:bg-red-950/30': item.variant === 'danger' && !item.disabled,
                    'text-slate-600 cursor-not-allowed': item.disabled,
                  }
                )}
                role="menuitem"
              >
                {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);

DropdownMenu.displayName = 'DropdownMenu';

export default DropdownMenu;
