import React, { useState } from 'react';
import type { GuestProfile } from '@prisma/client';
import type { GuestProfileUpdateInput } from '@/lib/validations';

interface PreferencesFormProps {
  profile: GuestProfile;
  onSubmit: (data: GuestProfileUpdateInput) => Promise<void>;
  isLoading?: boolean;
}

/**
 * PreferencesForm Component
 * Form for editing guest profile preferences
 */
export const PreferencesForm: React.FC<PreferencesFormProps> = ({
  profile,
  onSubmit,
  isLoading,
}) => {
  const [formData, setFormData] = useState({
    dietaryRequirements: profile.dietaryRequirements || '',
    accessibilityNeeds: profile.accessibilityNeeds || '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      await onSubmit({
        dietaryRequirements: formData.dietaryRequirements || undefined,
        accessibilityNeeds: formData.accessibilityNeeds || undefined,
      });
    } catch (error) {
      if (error instanceof Error) {
        setErrors({ submit: error.message });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-lg bg-white p-6 shadow">
      <h2 className="text-xl font-semibold">Edit Guest Preferences</h2>

      {/* Dietary Requirements */}
      <div>
        <label htmlFor="dietaryRequirements" className="block text-sm font-medium text-gray-700">
          Dietary Requirements
        </label>
        <textarea
          id="dietaryRequirements"
          name="dietaryRequirements"
          value={formData.dietaryRequirements}
          onChange={handleChange}
          maxLength={500}
          rows={4}
          placeholder="e.g., Vegetarian, Gluten-free, Allergies..."
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <p className="mt-1 text-xs text-gray-500">
          {formData.dietaryRequirements.length} / 500 characters
        </p>
        {errors.dietaryRequirements && (
          <p className="mt-1 text-sm text-red-600">{errors.dietaryRequirements}</p>
        )}
      </div>

      {/* Accessibility Needs */}
      <div>
        <label htmlFor="accessibilityNeeds" className="block text-sm font-medium text-gray-700">
          Accessibility Needs
        </label>
        <textarea
          id="accessibilityNeeds"
          name="accessibilityNeeds"
          value={formData.accessibilityNeeds}
          onChange={handleChange}
          maxLength={500}
          rows={4}
          placeholder="e.g., Wheelchair access, Ground floor room, Service animal..."
          className="mt-1 block w-full rounded border border-gray-300 px-3 py-2 text-gray-900 placeholder-gray-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <p className="mt-1 text-xs text-gray-500">
          {formData.accessibilityNeeds.length} / 500 characters
        </p>
        {errors.accessibilityNeeds && (
          <p className="mt-1 text-sm text-red-600">{errors.accessibilityNeeds}</p>
        )}
      </div>

      {/* Submit Error */}
      {errors.submit && (
        <div className="rounded-md bg-red-50 p-4 text-sm text-red-700">{errors.submit}</div>
      )}

      {/* Actions */}
      <div className="flex gap-4">
        <button
          type="submit"
          disabled={isLoading}
          className="rounded bg-blue-600 px-6 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Saving...' : 'Save Preferences'}
        </button>
      </div>
    </form>
  );
};
