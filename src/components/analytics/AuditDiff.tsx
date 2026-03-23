/**
 * Audit Diff Component
 * Side-by-side diff viewer for audit changes
 */

interface ChangedField {
  fieldName: string;
  oldValue: any;
  newValue: any;
}

interface AuditDiffProps {
  changes: ChangedField[];
  compact?: boolean;
}

export function AuditDiff({ changes, compact = false }: AuditDiffProps) {
  if (!changes || changes.length === 0) {
    return (
      <div className="text-sm text-gray-500 p-2">
        No changes recorded
      </div>
    );
  }

  const formatValue = (value: any): string => {
    if (value === null || value === undefined) return '-';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  };

  if (compact) {
    return (
      <div className="space-y-2 text-sm">
        {changes.map((change, idx) => (
          <div key={idx} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded">
            <span className="font-medium text-gray-700 dark:text-gray-300 min-w-0 flex-shrink-0 mr-2">
              {change.fieldName}
            </span>
            <div className="flex items-center gap-2 text-xs min-w-0">
              <span className="text-red-600 dark:text-red-400 truncate">
                {formatValue(change.oldValue)}
              </span>
              <span className="text-gray-400">→</span>
              <span className="text-green-600 dark:text-green-400 truncate">
                {formatValue(change.newValue)}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {changes.map((change, idx) => (
        <div key={idx} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
          {/* Field name header */}
          <div className="bg-gray-100 dark:bg-gray-800 px-4 py-2 border-b border-gray-200 dark:border-gray-700">
            <h4 className="font-semibold text-sm">{change.fieldName}</h4>
          </div>

          {/* Diff content */}
          <div className="grid grid-cols-2 gap-0">
            {/* Old value */}
            <div className="p-4 border-r border-gray-200 dark:border-gray-700">
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase">
                Previous Value
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-200 p-3 rounded text-sm font-mono break-words">
                {formatValue(change.oldValue)}
              </div>
            </div>

            {/* New value */}
            <div className="p-4">
              <div className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2 uppercase">
                New Value
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 text-green-900 dark:text-green-200 p-3 rounded text-sm font-mono break-words">
                {formatValue(change.newValue)}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
