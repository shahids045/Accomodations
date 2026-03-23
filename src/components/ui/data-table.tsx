import React, { useState, useMemo } from 'react';
import { cn } from '@/lib/utils';
import Button from './button';
import { Card } from './card';
import Skeleton from './skeleton';

export interface ColumnDef<T> {
  id: string;
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  cell?: (row: T, value: unknown) => React.ReactNode;
  sortable?: boolean;
  width?: string;
}

export interface DataTableProps<T extends Record<string, unknown>> {
  columns: ColumnDef<T>[];
  data: T[];
  isLoading?: boolean;
  emptyMessage?: string;
  onRowClick?: (row: T, index: number) => void;
  selectable?: boolean;
  onSelectionChange?: (selectedRows: T[]) => void;
  striped?: boolean;
}

interface SortState {
  columnId: string | null;
  direction: 'asc' | 'desc';
}

const DataTable = React.forwardRef<HTMLDivElement, DataTableProps<any>>(
  (
    {
      columns,
      data,
      isLoading = false,
      emptyMessage = 'No data available',
      onRowClick,
      selectable = false,
      onSelectionChange,
      striped = true,
    },
    ref
  ) => {
    const [sortState, setSortState] = useState<SortState>({ columnId: null, direction: 'asc' });
    const [selectedRows, setSelectedRows] = useState<Set<number>>(new Set());

    const sortedData = useMemo(() => {
      if (!sortState.columnId) return data;

      const column = columns.find((col) => col.id === sortState.columnId);
      if (!column) return data;

      return [...data].sort((a, b) => {
        let valueA = typeof column.accessor === 'function' ? column.accessor(a) : a[column.accessor];
        let valueB = typeof column.accessor === 'function' ? column.accessor(b) : b[column.accessor];

        if (valueA === valueB) return 0;
        if (valueA == null) return 1;
        if (valueB == null) return -1;

        const comparison = valueA < valueB ? -1 : 1;
        return sortState.direction === 'asc' ? comparison : -comparison;
      });
    }, [data, sortState, columns]);

    const handleSort = (columnId: string) => {
      setSortState((prev) => ({
        columnId,
        direction: prev.columnId === columnId && prev.direction === 'asc' ? 'desc' : 'asc',
      }));
    };

    const handleSelectAll = (checked: boolean) => {
      if (checked) {
        const allIndices = new Set(data.map((_, i) => i));
        setSelectedRows(allIndices);
        onSelectionChange?.(data);
      } else {
        setSelectedRows(new Set());
        onSelectionChange?.([]);
      }
    };

    const handleSelectRow = (index: number, checked: boolean) => {
      const newSelection = new Set(selectedRows);
      if (checked) {
        newSelection.add(index);
      } else {
        newSelection.delete(index);
      }
      setSelectedRows(newSelection);
      const selectedData = sortedData.filter((_, i) => newSelection.has(i));
      onSelectionChange?.(selectedData);
    };

    const allSelected = data.length > 0 && selectedRows.size === data.length;

    return (
      <div ref={ref} className="w-full overflow-x-auto">
        <Card className="border-0 shadow-none bg-slate-900 border-slate-800">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-800">
                {selectable && (
                  <th className="w-12 px-4 py-3">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={(e) => handleSelectAll(e.target.checked)}
                      className="cursor-pointer rounded border-slate-700 accent-green-500"
                      aria-label="Select all rows"
                    />
                  </th>
                )}
                {columns.map((column) => (
                  <th
                    key={column.id}
                    className={cn('px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider', {
                      'cursor-pointer hover:bg-slate-800 transition-colors duration-200': column.sortable,
                    })}
                    style={{ width: column.width }}
                    onClick={() => column.sortable && handleSort(column.id)}
                    role={column.sortable ? 'button' : undefined}
                    tabIndex={column.sortable ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (column.sortable && (e.key === 'Enter' || e.key === ' ')) {
                        handleSort(column.id);
                      }
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span>{column.header}</span>
                      {column.sortable && sortState.columnId === column.id && (
                        <span className="text-green-500">
                          {sortState.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className={cn('border-b border-slate-800', { 'bg-slate-800/50': striped && i % 2 === 0 })}>
                    {selectable && (
                      <td className="w-12 px-4 py-3">
                        <Skeleton variant="circular" width={20} height={20} />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td key={column.id} className="px-6 py-3">
                        <Skeleton width="100%" height={16} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : sortedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length + (selectable ? 1 : 0)} className="px-6 py-12 text-center">
                    <p className="text-slate-400">{emptyMessage}</p>
                  </td>
                </tr>
              ) : (
                sortedData.map((row, index) => (
                  <tr
                    key={index}
                    className={cn(
                      'border-b border-slate-800 hover:bg-slate-800/50 transition-colors duration-200',
                      {
                        'bg-slate-800/30': striped && index % 2 === 0,
                        'cursor-pointer': onRowClick,
                      }
                    )}
                    onClick={() => onRowClick?.(row, index)}
                    role={onRowClick ? 'button' : undefined}
                    tabIndex={onRowClick ? 0 : undefined}
                    onKeyDown={(e) => {
                      if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                        onRowClick(row, index);
                      }
                    }}
                  >
                    {selectable && (
                      <td className="w-12 px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedRows.has(index)}
                          onChange={(e) => handleSelectRow(index, e.target.checked)}
                          onClick={(e) => e.stopPropagation()}
                          className="cursor-pointer rounded border-slate-700 accent-green-500"
                          aria-label={`Select row ${index + 1}`}
                        />
                      </td>
                    )}
                    {columns.map((column) => {
                      const value =
                        typeof column.accessor === 'function' ? column.accessor(row) : row[column.accessor];
                      const cellContent = column.cell ? column.cell(row, value) : value;

                      return (
                        <td key={column.id} className="px-6 py-4 text-sm text-slate-50">
                          {cellContent}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>
    );
  }
);

DataTable.displayName = 'DataTable';

export default DataTable;
