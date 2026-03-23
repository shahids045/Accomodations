import React from 'react';
import Image from 'next/image';
import type { User, EmployeeProfile, GuestProfile } from '@prisma/client';

interface ProfileCardProps {
  user: User;
  employeeProfile?: EmployeeProfile | null;
  guestProfile?: GuestProfile | null;
  isEditing?: boolean;
}

/**
 * ProfileCard Component
 * Displays user profile information with optional employee and guest details
 */
export const ProfileCard: React.FC<ProfileCardProps> = ({
  user,
  employeeProfile,
  guestProfile,
  isEditing,
}) => {
  return (
    <div className="overflow-hidden rounded-lg bg-white shadow">
      {/* Header Banner */}
      <div className="h-32 bg-gradient-to-r from-blue-500 to-purple-600" />

      {/* Profile Content */}
      <div className="px-6 pb-6">
        {/* Profile Image */}
        <div className="flex items-end justify-between">
          <div className="-mt-16 flex-shrink-0">
            {user.image ? (
              <Image
                src={user.image}
                alt={user.name || 'User'}
                width={120}
                height={120}
                className="h-32 w-32 rounded-full border-4 border-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-32 w-32 items-center justify-center rounded-full border-4 border-white bg-gray-200 shadow-md">
                <span className="text-2xl text-gray-400">{user.name?.charAt(0)}</span>
              </div>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="mt-4">
          <h2 className="text-2xl font-bold text-gray-900">{user.name || 'Unknown User'}</h2>
          <p className="text-gray-600">{user.email}</p>
        </div>

        {/* Employee Info */}
        {employeeProfile && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Employee Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">Employee ID</p>
                <p className="text-gray-900">{employeeProfile.employeeId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Department</p>
                <p className="text-gray-900">{employeeProfile.department}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Grade Level</p>
                <p className="text-gray-900">{employeeProfile.gradeLevel}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Years of Service</p>
                <p className="text-gray-900">{employeeProfile.yearsOfService}</p>
              </div>
            </div>
          </div>
        )}

        {/* Guest Info */}
        {guestProfile && (
          <div className="mt-6 border-t border-gray-200 pt-6">
            <h3 className="mb-4 text-lg font-semibold text-gray-900">Guest Preferences</h3>
            <div className="space-y-3">
              {guestProfile.dietaryRequirements && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Dietary Requirements</p>
                  <p className="text-gray-900">{guestProfile.dietaryRequirements}</p>
                </div>
              )}
              {guestProfile.accessibilityNeeds && (
                <div>
                  <p className="text-sm font-medium text-gray-600">Accessibility Needs</p>
                  <p className="text-gray-900">{guestProfile.accessibilityNeeds}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
