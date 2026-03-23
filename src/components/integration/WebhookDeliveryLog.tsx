/**
 * Webhook Delivery Log Component
 *
 * Timeline view of webhook delivery attempts with status indicators
 */

'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  AlertCircle,
  XCircle,
  Clock,
  ChevronDown,
} from 'lucide-react';
import { useState } from 'react';

interface DeliveryAttempt {
  id: string;
  eventType: string;
  statusCode?: number;
  deliveryAttempt: number;
  deliveredAt?: Date;
  error?: string;
  createdAt: Date;
}

interface WebhookDeliveryLogProps {
  deliveries: DeliveryAttempt[];
  isLoading?: boolean;
}

export function WebhookDeliveryLog({
  deliveries,
  isLoading,
}: WebhookDeliveryLogProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getStatusIcon = (statusCode?: number) => {
    if (!statusCode) {
      return { icon: XCircle, color: 'text-red-600', label: 'Failed' };
    }
    if (statusCode >= 200 && statusCode < 300) {
      return { icon: CheckCircle2, color: 'text-green-600', label: 'Delivered' };
    }
    if (statusCode >= 400 && statusCode < 500) {
      return { icon: AlertCircle, color: 'text-yellow-600', label: 'Client Error' };
    }
    return { icon: XCircle, color: 'text-red-600', label: 'Server Error' };
  };

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 dark:text-white">
          Delivery History
        </h3>
        <Badge variant="secondary">{deliveries.length} deliveries</Badge>
      </div>

      {/* Timeline */}
      {deliveries.length === 0 ? (
        <Card className="p-6 text-center">
          <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
          <p className="text-gray-600 dark:text-gray-400">
            {isLoading ? 'Loading deliveries...' : 'No deliveries yet'}
          </p>
        </Card>
      ) : (
        <div className="space-y-2">
          {deliveries.map((delivery) => {
            const statusInfo = getStatusIcon(delivery.statusCode);
            const StatusIcon = statusInfo.icon;
            const isExpanded = expandedId === delivery.id;

            return (
              <div key={delivery.id}>
                {/* Delivery Item */}
                <Card
                  className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() =>
                    setExpandedId(isExpanded ? null : delivery.id)
                  }
                >
                  <div className="flex items-center justify-between">
                    {/* Left Side */}
                    <div className="flex items-center gap-4 flex-1">
                      <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
                      <div className="flex-1">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {delivery.eventType}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Attempt {delivery.deliveryAttempt} •{' '}
                          {new Date(delivery.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    {/* Right Side */}
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <Badge
                          variant={
                            delivery.statusCode && delivery.statusCode < 400
                              ? 'success'
                              : 'destructive'
                          }
                        >
                          {delivery.statusCode || 'Failed'}
                        </Badge>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-gray-400 transition-transform ${
                          isExpanded ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                      {/* Status */}
                      <div>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                          Status
                        </p>
                        <p className="text-sm text-gray-900 dark:text-white mt-1">
                          {statusInfo.label}
                        </p>
                      </div>

                      {/* Response Code */}
                      {delivery.statusCode && (
                        <div>
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                            HTTP Status
                          </p>
                          <p className="text-sm text-gray-900 dark:text-white mt-1">
                            {delivery.statusCode}
                          </p>
                        </div>
                      )}

                      {/* Error */}
                      {delivery.error && (
                        <div>
                          <p className="text-xs font-medium text-red-600 dark:text-red-400 uppercase">
                            Error
                          </p>
                          <p className="text-sm text-gray-900 dark:text-white mt-1 font-mono bg-red-50 dark:bg-red-900/20 p-2 rounded">
                            {delivery.error}
                          </p>
                        </div>
                      )}

                      {/* Delivered At */}
                      {delivery.deliveredAt && (
                        <div>
                          <p className="text-xs font-medium text-gray-600 dark:text-gray-400 uppercase">
                            Delivered At
                          </p>
                          <p className="text-sm text-gray-900 dark:text-white mt-1">
                            {new Date(delivery.deliveredAt).toLocaleString()}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
