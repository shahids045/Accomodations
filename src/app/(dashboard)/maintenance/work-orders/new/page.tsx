'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { TRPCError } from '@trpc/server';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WorkOrderCategory, WorkOrderPriority } from '@prisma/client';
import { AlertCircle } from 'lucide-react';

/**
 * New Work Order Page
 *
 * Form to create a new work order with property, room, and category selection
 */
export default function NewWorkOrderPage() {
  const router = useRouter();
  const [error, setError] = useState<string>('');
  const [formData, setFormData] = useState({
    propertyId: '',
    roomId: '',
    title: '',
    description: '',
    category: '' as WorkOrderCategory | '',
    priority: WorkOrderPriority.MEDIUM as WorkOrderPriority,
    estimatedCost: '',
  });

  // Fetch properties
  const { data: properties } = useQuery({
    queryKey: ['property.list'],
    queryFn: () =>
      api.property.list.query({
        page: 1,
        limit: 100,
        status: 'ACTIVE',
      }),
  });

  // Fetch rooms for selected property
  const { data: rooms } = useQuery({
    queryKey: ['property.rooms', formData.propertyId],
    queryFn: () =>
      api.property.getRooms.query({ propertyId: formData.propertyId }),
    enabled: !!formData.propertyId,
  });

  // Create work order mutation
  const createMutation = useMutation({
    mutationFn: () =>
      api.maintenance.workOrder.create.mutate({
        propertyId: formData.propertyId,
        roomId: formData.roomId || undefined,
        title: formData.title,
        description: formData.description,
        category: formData.category as WorkOrderCategory,
        priority: formData.priority,
        estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : undefined,
      }),
    onSuccess: (result) => {
      router.push(`/maintenance/work-orders/${result.id}`);
    },
    onError: (error) => {
      if (error instanceof TRPCError) {
        setError(error.message);
      } else {
        setError('Failed to create work order');
      }
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate required fields
    if (!formData.propertyId || !formData.title || !formData.description || !formData.category) {
      setError('Please fill in all required fields');
      return;
    }

    await createMutation.mutateAsync();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">Create Work Order</h1>
        <p className="text-slate-400 mt-2">Submit a new maintenance or repair request</p>
      </div>

      <Card className="bg-slate-900 border-slate-800 p-8 max-w-2xl">
        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium">Error</p>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Property Selection */}
          <div className="space-y-2">
            <Label htmlFor="property" className="text-slate-200">
              Property *
            </Label>
            <Select
              value={formData.propertyId}
              onValueChange={(value) =>
                setFormData({ ...formData, propertyId: value, roomId: '' })
              }
            >
              <SelectTrigger id="property" className="bg-slate-800 border-slate-700 text-slate-100">
                <SelectValue placeholder="Select a property" />
              </SelectTrigger>
              <SelectContent>
                {properties?.properties && properties.properties.length > 0 ? (
                  properties.properties.map((prop: any) => (
                    <SelectItem key={prop.id} value={prop.id}>
                      {prop.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="" disabled>
                    No properties available
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Room Selection */}
          {formData.propertyId && (
            <div className="space-y-2">
              <Label htmlFor="room" className="text-slate-200">
                Room (Optional)
              </Label>
              <Select
                value={formData.roomId}
                onValueChange={(value) => setFormData({ ...formData, roomId: value })}
              >
                <SelectTrigger id="room" className="bg-slate-800 border-slate-700 text-slate-100">
                  <SelectValue placeholder="Select a room (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">None</SelectItem>
                  {rooms && rooms.length > 0 ? (
                    rooms.map((room: any) => (
                      <SelectItem key={room.id} value={room.id}>
                        {room.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="" disabled>
                      No rooms available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title" className="text-slate-200">
              Title *
            </Label>
            <Input
              id="title"
              type="text"
              placeholder="e.g., Fix leaking faucet in bathroom"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description" className="text-slate-200">
              Description *
            </Label>
            <Textarea
              id="description"
              placeholder="Provide detailed information about the issue..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500 min-h-32"
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category" className="text-slate-200">
              Category *
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value as WorkOrderCategory })}
            >
              <SelectTrigger id="category" className="bg-slate-800 border-slate-700 text-slate-100">
                <SelectValue placeholder="Select a category" />
              </SelectTrigger>
              <SelectContent>
                {Object.values(WorkOrderCategory).map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority" className="text-slate-200">
                Priority
              </Label>
              <Select
                value={formData.priority}
                onValueChange={(value) => setFormData({ ...formData, priority: value as WorkOrderPriority })}
              >
                <SelectTrigger id="priority" className="bg-slate-800 border-slate-700 text-slate-100">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(WorkOrderPriority).map((priority) => (
                    <SelectItem key={priority} value={priority}>
                      {priority}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Estimated Cost */}
            <div className="space-y-2">
              <Label htmlFor="cost" className="text-slate-200">
                Estimated Cost
              </Label>
              <Input
                id="cost"
                type="number"
                placeholder="0.00"
                value={formData.estimatedCost}
                onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                className="bg-slate-800 border-slate-700 text-slate-100 placeholder:text-slate-500"
                step="0.01"
                min="0"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createMutation.isPending ? 'Creating...' : 'Create Work Order'}
            </Button>
            <Link href="/maintenance/work-orders">
              <Button variant="outline" className="border-slate-700 hover:bg-slate-800">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}
