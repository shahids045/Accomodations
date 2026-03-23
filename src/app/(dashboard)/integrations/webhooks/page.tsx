/**
 * Webhook Management Page
 *
 * Create, manage, and monitor webhook endpoints
 */

'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/layout/page-header';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertCircle,
  Plus,
  Trash2,
  Copy,
  CheckCircle2,
  XCircle,
  Zap,
  Eye,
} from 'lucide-react';
import { WebhookDeliveryLog } from '@/components/integration/WebhookDeliveryLog';

const WEBHOOKS = [
  {
    id: '1',
    url: 'https://example.com/webhooks/integrations',
    events: ['integration.sync.complete', 'integration.sync.failed'],
    status: 'ACTIVE',
    lastTriggeredAt: new Date(Date.now() - 300000),
    failureCount: 0,
  },
  {
    id: '2',
    url: 'https://api.slack.com/webhooks/T00000000/B00000000',
    events: ['integration.error', 'webhook.failed'],
    status: 'ACTIVE',
    lastTriggeredAt: new Date(Date.now() - 600000),
    failureCount: 2,
  },
  {
    id: '3',
    url: 'https://alerts.example.com/webhooks',
    events: ['integration.degraded'],
    status: 'DISABLED',
    lastTriggeredAt: new Date(Date.now() - 86400000),
    failureCount: 15,
  },
];

const AVAILABLE_EVENTS = [
  'integration.sync.complete',
  'integration.sync.failed',
  'integration.sync.partial',
  'integration.error',
  'webhook.delivered',
  'webhook.failed',
  'integration.degraded',
  'integration.unhealthy',
];

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState(WEBHOOKS);
  const [showNewWebhook, setShowNewWebhook] = useState(false);
  const [selectedWebhook, setSelectedWebhook] = useState<string | null>(null);
  const [newWebhook, setNewWebhook] = useState({
    url: '',
    events: [] as string[],
  });

  const handleAddWebhook = () => {
    if (newWebhook.url && newWebhook.events.length > 0) {
      const webhook = {
        id: String(webhooks.length + 1),
        url: newWebhook.url,
        events: newWebhook.events,
        status: 'ACTIVE',
        lastTriggeredAt: new Date(),
        failureCount: 0,
      };
      setWebhooks([...webhooks, webhook]);
      setNewWebhook({ url: '', events: [] });
      setShowNewWebhook(false);
    }
  };

  const handleDeleteWebhook = (id: string) => {
    setWebhooks(webhooks.filter((w) => w.id !== id));
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
  };

  const handleToggleEvent = (event: string) => {
    setNewWebhook((prev) => ({
      ...prev,
      events: prev.events.includes(event)
        ? prev.events.filter((e) => e !== event)
        : [...prev.events, event],
    }));
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <PageHeader
        title="Webhook Management"
        description="Configure webhook endpoints to receive real-time integration events"
        icon={Zap}
      />

      {/* Header with Add Button */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Webhooks
        </h2>
        <Button
          onClick={() => setShowNewWebhook(!showNewWebhook)}
          className="gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Webhook
        </Button>
      </div>

      {/* New Webhook Form */}
      {showNewWebhook && (
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Create New Webhook
          </h3>

          <div className="space-y-4">
            {/* URL Input */}
            <div>
              <Label htmlFor="webhook-url">Webhook URL</Label>
              <Input
                id="webhook-url"
                type="url"
                placeholder="https://example.com/webhooks"
                value={newWebhook.url}
                onChange={(e) =>
                  setNewWebhook({ ...newWebhook, url: e.target.value })
                }
                className="mt-1"
              />
            </div>

            {/* Event Selection */}
            <div>
              <Label>Events</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                {AVAILABLE_EVENTS.map((event) => (
                  <label
                    key={event}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={newWebhook.events.includes(event)}
                      onChange={() => handleToggleEvent(event)}
                      className="w-4 h-4 rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      {event}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                onClick={handleAddWebhook}
                disabled={!newWebhook.url || newWebhook.events.length === 0}
              >
                Create Webhook
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowNewWebhook(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Webhooks List */}
      <div className="space-y-4">
        {webhooks.length === 0 ? (
          <Card className="p-8 text-center">
            <Zap className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 dark:text-gray-400">
              No webhooks configured yet
            </p>
          </Card>
        ) : (
          webhooks.map((webhook) => (
            <div key={webhook.id}>
              <Card className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <code className="bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded text-sm text-gray-900 dark:text-white font-mono break-all">
                          {webhook.url}
                        </code>
                        <button
                          onClick={() => handleCopyUrl(webhook.url)}
                          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                        >
                          <Copy className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          webhook.status === 'ACTIVE'
                            ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                        }`}
                      >
                        {webhook.status}
                      </div>
                      <button
                        onClick={() =>
                          setSelectedWebhook(
                            selectedWebhook === webhook.id ? null : webhook.id
                          )
                        }
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                      >
                        <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                      </button>
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Events
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white">
                        {webhook.events.length}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Last Triggered
                      </p>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">
                        {webhook.lastTriggeredAt.toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                      <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        Failures
                      </p>
                      <p
                        className={`font-semibold ${
                          webhook.failureCount === 0
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}
                      >
                        {webhook.failureCount}
                      </p>
                    </div>
                  </div>

                  {/* Events List */}
                  <div>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Subscribed Events
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {webhook.events.map((event) => (
                        <span
                          key={event}
                          className="bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 text-xs px-2 py-1 rounded"
                        >
                          {event}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Expanded Delivery Log */}
                  {selectedWebhook === webhook.id && (
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                      <WebhookDeliveryLog
                        deliveries={[
                          {
                            id: '1',
                            webhookId: webhook.id,
                            eventType: webhook.events[0],
                            statusCode: 200,
                            deliveryAttempt: 1,
                            deliveredAt: webhook.lastTriggeredAt,
                            createdAt: webhook.lastTriggeredAt,
                          },
                        ]}
                      />
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <Button variant="outline" size="sm">
                      Test
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDeleteWebhook(webhook.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          ))
        )}
      </div>

      {/* Event Reference */}
      <Card className="p-6 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-3 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" />
          Webhook Events Reference
        </h3>
        <div className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <p>
            <strong>integration.sync.complete:</strong> Data sync completed
            successfully
          </p>
          <p>
            <strong>integration.sync.failed:</strong> Sync operation failed
          </p>
          <p>
            <strong>integration.sync.partial:</strong> Sync completed with some
            failures
          </p>
          <p>
            <strong>integration.error:</strong> Integration encountered an error
          </p>
          <p>
            <strong>webhook.delivered:</strong> Webhook was successfully
            delivered
          </p>
          <p>
            <strong>webhook.failed:</strong> Webhook delivery failed
          </p>
        </div>
      </Card>
    </div>
  );
}
