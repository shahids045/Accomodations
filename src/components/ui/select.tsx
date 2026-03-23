import React, { useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ChevronDown, X } from 'lucide-react';

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface SelectProps extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'onChange'> {
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  searchable?: boolean;
  onChange?: (value: string | number) => void;
  value?: string | number;
  label?: string;
}

const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      options,
      placeholder = 'Select an option',
      error,
      searchable = false,
      onChange,
      value,
      label,
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const selectedOption = options.find((opt) => opt.value === value);
    const filteredOptions = searchable
      ? options.filter((opt) => opt.label.toLowerCase().includes(searchQuery.toLowerCase()))
      : options;

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
      if (isOpen && searchable && inputRef.current) {
        inputRef.current.focus();
      }
    }, [isOpen, searchable]);

    const handleSelect = (optionValue: string | number) => {
      onChange?.(optionValue);
      setIsOpen(false);
      setSearchQuery('');
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      } else if (e.key === 'Enter' || e.key === ' ') {
        setIsOpen(!isOpen);
      }
    };

    return (
      <div ref={ref} className={cn('w-full', className)}>
        {label && <label className="block text-sm font-medium text-slate-50 mb-1">{label}</label>}

        <div ref={containerRef} className="relative">
          <div
            onClick={() => !disabled && setIsOpen(!isOpen)}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-expanded={isOpen}
            aria-haspopup="listbox"
            tabIndex={disabled ? -1 : 0}
            className={cn(
              'flex items-center justify-between rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-green-500 min-h-11',
              {
                'border-slate-700 bg-slate-800 hover:border-slate-600 text-slate-50': !disabled && !error,
                'border-red-500 bg-red-950 text-red-200': error,
                'border-slate-700 bg-slate-900 cursor-not-allowed text-slate-600': disabled,
              }
            )}
          >
            <span className={cn({ 'text-slate-400': !selectedOption })}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />
          </div>

          {isOpen && (
            <div className="absolute z-10 w-full mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-lg">
              {searchable && (
                <div className="p-2 border-b border-slate-700">
                  <input
                    ref={inputRef}
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded px-2 py-1 text-sm border border-slate-600 bg-slate-700 text-slate-50 placeholder-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-green-500"
                  />
                </div>
              )}

              <ul className="max-h-60 overflow-y-auto" role="listbox">
                {filteredOptions.length === 0 ? (
                  <li className="px-3 py-2 text-sm text-slate-400">No options available</li>
                ) : (
                  filteredOptions.map((option) => (
                    <li
                      key={option.value}
                      onClick={() => !option.disabled && handleSelect(option.value)}
                      className={cn(
                        'px-3 py-2 text-sm cursor-pointer hover:bg-slate-700 transition-colors duration-200',
                        {
                          'bg-slate-700 text-green-400 font-medium': selectedOption?.value === option.value,
                          'text-slate-500 cursor-not-allowed': option.disabled,
                        }
                      )}
                      role="option"
                      aria-selected={selectedOption?.value === option.value}
                    >
                      {option.label}
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>

        {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';

export default Select;
