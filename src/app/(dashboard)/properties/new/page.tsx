'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { trpc } from '@/lib/trpc';
import PropertyForm from '@/components/property/PropertyForm';
import { PropertyFullCreateInput } from '@/lib/validations';

export default function NewPropertyPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const createProperty = trpc.property.create.useMutation({
    onSuccess: (property) => {
      router.push(`/(dashboard)/properties/${property.id}`);
    },
    onError: (err) => {
      setError(err.message || 'Failed to create property');
    },
  });

  const handleSubmit = async (data: PropertyFullCreateInput) => {
    setError(null);
    try {
      await createProperty.mutateAsync(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    }
  };

  return (
    <div className="container py-12">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Create New Property</h1>
        <p className="text-gray-600">Add a new accommodation property to your portfolio</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <PropertyForm
        onSubmit={handleSubmit}
        isLoading={createProperty.isLoading}
      />
    </div>
  );
}
