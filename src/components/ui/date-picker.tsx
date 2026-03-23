import React, { useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import Input from './input';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

export interface DatePickerProps {
  value?: Date | null;
  onChange: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  placeholder?: string;
  range?: boolean;
  onRangeChange?: (start: Date, end: Date) => void;
  label?: string;
}

const DatePicker = React.forwardRef<HTMLDivElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      minDate,
      maxDate,
      placeholder = 'Select a date',
      range = false,
      onRangeChange,
      label,
    },
    ref
  ) => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(value ? new Date(value) : new Date());
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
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

    const getDaysInMonth = (date: Date) => {
      return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const getFirstDayOfMonth = (date: Date) => {
      return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const handlePrevMonth = () => {
      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
    };

    const handleNextMonth = () => {
      setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
    };

    const handleDateClick = (day: number) => {
      const selectedDate = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);

      if (minDate && selectedDate < minDate) return;
      if (maxDate && selectedDate > maxDate) return;

      if (range) {
        if (!startDate || (startDate && endDate)) {
          setStartDate(selectedDate);
          setEndDate(null);
        } else if (selectedDate < startDate) {
          setEndDate(startDate);
          setStartDate(selectedDate);
        } else {
          setEndDate(selectedDate);
          onRangeChange?.(startDate, selectedDate);
          setIsOpen(false);
        }
      } else {
        onChange(selectedDate);
        setIsOpen(false);
      }
    };

    const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const today = new Date();
    const formattedValue = value ? value.toLocaleDateString('en-US') : '';

    return (
      <div ref={ref || containerRef} className="w-full">
        {label && <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>}

        <div className="relative">
          <div className="relative">
            <Calendar className="absolute left-3 top-3 h-4 w-4 text-gray-500 pointer-events-none" />
            <input
              type="text"
              readOnly
              value={formattedValue}
              placeholder={placeholder}
              onClick={() => setIsOpen(!isOpen)}
              className={cn(
                'flex h-10 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 py-2 text-sm placeholder:text-gray-500 cursor-pointer focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500'
              )}
            />
          </div>

          {isOpen && (
            <div className="absolute z-10 mt-2 w-80 rounded-lg border border-gray-300 bg-white shadow-lg">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-200 p-4">
                <button
                  onClick={handlePrevMonth}
                  className="rounded-lg p-1 hover:bg-gray-100"
                  aria-label="Previous month"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <h3 className="text-sm font-semibold text-gray-900">{monthName}</h3>
                <button
                  onClick={handleNextMonth}
                  className="rounded-lg p-1 hover:bg-gray-100"
                  aria-label="Next month"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7 gap-0 border-b border-gray-200 px-4 pt-2">
                {weekDays.map((day) => (
                  <div key={day} className="p-2 text-center text-xs font-semibold text-gray-600">
                    {day}
                  </div>
                ))}
              </div>

              {/* Days Grid */}
              <div className="p-4">
                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstDay }).map((_, i) => (
                    <div key={`empty-${i}`} />
                  ))}
                  {days.map((day) => {
                    const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
                    const isDisabled = (minDate && date < minDate) || (maxDate && date > maxDate);
                    const isToday =
                      day === today.getDate() &&
                      currentMonth.getMonth() === today.getMonth() &&
                      currentMonth.getFullYear() === today.getFullYear();
                    const isSelected =
                      value && day === value.getDate() && currentMonth.getMonth() === value.getMonth();
                    const isInRange =
                      range &&
                      startDate &&
                      endDate &&
                      date >= startDate &&
                      date <= endDate;

                    return (
                      <button
                        key={day}
                        onClick={() => !isDisabled && handleDateClick(day)}
                        disabled={isDisabled}
                        className={cn(
                          'p-2 rounded-lg text-sm font-medium transition-colors',
                          {
                            'text-white bg-blue-600 hover:bg-blue-700': isSelected,
                            'bg-blue-100 text-blue-900': isInRange && !isSelected,
                            'text-gray-900 hover:bg-gray-100': !isSelected && !isInRange && !isDisabled && !isToday,
                            'text-gray-900 border border-gray-300 bg-gray-50': isToday && !isSelected,
                            'text-gray-400 cursor-not-allowed': isDisabled,
                          }
                        )}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

DatePicker.displayName = 'DatePicker';

export default DatePicker;
