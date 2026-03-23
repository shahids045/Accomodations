/**
 * PolicyVersionHistory Component
 *
 * Timeline component showing policy version history and changes
 */

import { Card } from '@/components/ui/card';
import { Archive, CheckCircle, Clock } from 'lucide-react';

interface VersionHistoryItem {
  id: string;
  version: string;
  status: string;
  createdAt: Date;
  approvedBy?: {
    name?: string;
    email?: string;
  };
}

interface PolicyVersionHistoryProps {
  versions: VersionHistoryItem[];
  title: string;
  category: string;
}

export function PolicyVersionHistory({
  versions,
  title,
  category,
}: PolicyVersionHistoryProps) {
  // Sort versions by creation date (newest first)
  const sortedVersions = [...versions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const getStatusIcon = (status: string) => {
    if (status === 'ACTIVE') return <CheckCircle className="w-5 h-5 text-green-400" />;
    if (status === 'ARCHIVED') return <Archive className="w-5 h-5 text-gray-400" />;
    return <Clock className="w-5 h-5 text-yellow-400" />;
  };

  const getStatusColor = (status: string) => {
    if (status === 'ACTIVE') return 'bg-green-500/10 border-green-500/30';
    if (status === 'ARCHIVED') return 'bg-gray-500/10 border-gray-500/30';
    return 'bg-yellow-500/10 border-yellow-500/30';
  };

  return (
    <div className="space-y-4">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-white mb-1">{title}</h2>
        <p className="text-sm text-gray-400">{category}</p>
      </div>

      <div className="relative">
        {/* Vertical timeline line */}
        <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-green-500/50 to-gray-500/50" />

        {/* Timeline items */}
        <div className="space-y-4">
          {sortedVersions.map((version) => (
            <div key={version.id} className="relative pl-16">
              {/* Timeline dot */}
              <div className="absolute left-0 top-1 w-9 h-9 rounded-full bg-gray-900 border-2 border-gray-700 flex items-center justify-center">
                {getStatusIcon(version.status)}
              </div>

              {/* Card content */}
              <Card className={`border ${getStatusColor(version.status)}`}>
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-white">Version {version.version}</h3>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Intl.DateTimeFormat('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        }).format(new Date(version.createdAt))}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium ${
                          version.status === 'ACTIVE'
                            ? 'bg-green-500/20 text-green-300'
                            : version.status === 'ARCHIVED'
                              ? 'bg-gray-500/20 text-gray-300'
                              : 'bg-yellow-500/20 text-yellow-300'
                        }`}
                      >
                        {version.status}
                      </span>
                    </div>
                  </div>

                  {version.approvedBy?.name && (
                    <div className="text-xs text-gray-400 pt-2 border-t border-gray-700">
                      <p>Approved by: {version.approvedBy.name}</p>
                      {version.approvedBy.email && <p className="text-gray-500">{version.approvedBy.email}</p>}
                    </div>
                  )}
                </div>
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default PolicyVersionHistory;
