'use client';

import React, { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Image from 'next/image';
import { trpc } from '@/app/_trpc/client';
import { ProfileCard } from '@/components/profile/ProfileCard';
import { EntitlementMeter } from '@/components/profile/EntitlementMeter';
import { PreferencesForm } from '@/components/profile/PreferencesForm';

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const [isEditing, setIsEditing] = useState(false);
  const [profileTab, setProfileTab] = useState<'personal' | 'employee' | 'guest'>('personal');

  // Query employee profile if user has one
  const employeeQuery = trpc.employee.getProfile.useQuery(undefined, {
    enabled: status === 'authenticated',
  });

  // Query guest profile if user has one
  const guestQuery = trpc.guest.getProfile.useQuery(undefined, {
    enabled: status === 'authenticated',
  });

  // Query employee entitlement balance
  const entitlementQuery = trpc.employee.getEntitlementBalance.useQuery(undefined, {
    enabled: status === 'authenticated' && !!employeeQuery.data,
  });

  // Query loyalty points
  const loyaltyQuery = trpc.guest.getLoyaltyPoints.useQuery(undefined, {
    enabled: status === 'authenticated' && !!guestQuery.data,
  });

  const updateEmployeeMutation = trpc.employee.updateProfile.useMutation({
    onSuccess: () => {
      setIsEditing(false);
      employeeQuery.refetch();
    },
  });

  const updateGuestMutation = trpc.guest.updateProfile.useMutation({
    onSuccess: () => {
      setIsEditing(false);
      guestQuery.refetch();
    },
  });

  if (status === 'loading') {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return <div className="p-6 text-center">Please sign in to view your profile.</div>;
  }

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">My Profile</h1>
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-4 border-b border-gray-300">
        <button
          onClick={() => setProfileTab('personal')}
          className={`px-4 py-2 font-medium ${
            profileTab === 'personal'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Personal Info
        </button>
        {employeeQuery.data && (
          <button
            onClick={() => setProfileTab('employee')}
            className={`px-4 py-2 font-medium ${
              profileTab === 'employee'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Employee Details
          </button>
        )}
        {guestQuery.data && (
          <button
            onClick={() => setProfileTab('guest')}
            className={`px-4 py-2 font-medium ${
              profileTab === 'guest'
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Guest Preferences
          </button>
        )}
      </div>

      {/* Personal Info Tab */}
      {profileTab === 'personal' && (
        <div className="space-y-6">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-xl font-semibold">Personal Information</h2>

            <div className="space-y-6">
              {/* Profile Picture */}
              <div className="flex items-center gap-6">
                <div className="flex-shrink-0">
                  {session?.user?.image ? (
                    <Image
                      src={session.user.image}
                      alt={session.user.name || 'User'}
                      width={120}
                      height={120}
                      className="h-32 w-32 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-32 w-32 items-center justify-center rounded-full bg-gray-200">
                      <span className="text-sm text-gray-600">No avatar</span>
                    </div>
                  )}
                </div>

                {isEditing && (
                  <div className="flex-1">
                    <label className="block">
                      <span className="mb-2 block text-sm font-medium text-gray-700">
                        Upload Profile Picture
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="block w-full text-sm text-gray-500 file:mr-4 file:rounded file:border file:border-gray-300 file:bg-gray-100 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-gray-700"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* User Info */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <div className="mt-1 text-gray-900">{session?.user?.name || 'N/A'}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Email</label>
                  <div className="mt-1 text-gray-900">{session?.user?.email || 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Employee Details Tab */}
      {profileTab === 'employee' && employeeQuery.data && (
        <div className="space-y-6">
          <div className="rounded-lg bg-white p-6 shadow">
            <h2 className="mb-4 text-xl font-semibold">Employee Information</h2>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Employee ID</label>
                  <div className="mt-1 text-gray-900">{employeeQuery.data.employeeId}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Department</label>
                  <div className="mt-1 text-gray-900">{employeeQuery.data.department}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">Grade Level</label>
                  <div className="mt-1 text-gray-900">{employeeQuery.data.gradeLevel}</div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Years of Service
                  </label>
                  <div className="mt-1 text-gray-900">{employeeQuery.data.yearsOfService}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Entitlement Balance */}
          {entitlementQuery.data && (
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="mb-4 text-xl font-semibold">Entitlement Balance</h2>

              <EntitlementMeter
                used={entitlementQuery.data.used}
                available={entitlementQuery.data.balance}
                total={entitlementQuery.data.total}
              />

              <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {entitlementQuery.data.balance}
                  </div>
                  <div className="text-sm text-gray-600">Nights Available</div>
                </div>

                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {entitlementQuery.data.used}
                  </div>
                  <div className="text-sm text-gray-600">Nights Used</div>
                </div>

                <div>
                  <div className="text-2xl font-bold text-gray-600">
                    {entitlementQuery.data.total}
                  </div>
                  <div className="text-sm text-gray-600">Total Entitlement</div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Guest Preferences Tab */}
      {profileTab === 'guest' && guestQuery.data && (
        <div className="space-y-6">
          {isEditing ? (
            <PreferencesForm
              profile={guestQuery.data}
              onSubmit={async (data) => {
                await updateGuestMutation.mutateAsync(data);
              }}
              isLoading={updateGuestMutation.isPending}
            />
          ) : (
            <div className="space-y-4 rounded-lg bg-white p-6 shadow">
              <div>
                <h3 className="font-medium text-gray-700">Dietary Requirements</h3>
                <p className="mt-1 text-gray-900">
                  {guestQuery.data.dietaryRequirements || 'No dietary requirements specified'}
                </p>
              </div>

              <div>
                <h3 className="font-medium text-gray-700">Accessibility Needs</h3>
                <p className="mt-1 text-gray-900">
                  {guestQuery.data.accessibilityNeeds || 'No accessibility needs specified'}
                </p>
              </div>
            </div>
          )}

          {/* Loyalty Points */}
          {loyaltyQuery.data && (
            <div className="rounded-lg bg-white p-6 shadow">
              <h2 className="mb-4 text-xl font-semibold">Loyalty Program</h2>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-lg bg-blue-50 p-4">
                  <div className="text-sm text-blue-600">Points Balance</div>
                  <div className="mt-2 text-3xl font-bold text-blue-600">
                    {loyaltyQuery.data.pointsBalance}
                  </div>
                </div>

                <div className="rounded-lg bg-purple-50 p-4">
                  <div className="text-sm text-purple-600">Current Tier</div>
                  <div className="mt-2 text-3xl font-bold text-purple-600">
                    {loyaltyQuery.data.tier}
                  </div>
                </div>

                <div className="rounded-lg bg-green-50 p-4">
                  <div className="text-sm text-green-600">Total Visits</div>
                  <div className="mt-2 text-3xl font-bold text-green-600">
                    {loyaltyQuery.data.visitCount}
                  </div>
                </div>
              </div>

              {loyaltyQuery.data.nextTierName && (
                <div className="mt-4 rounded-lg bg-amber-50 p-4">
                  <p className="text-sm text-amber-700">
                    Earn {loyaltyQuery.data.nextTierPoints! - loyaltyQuery.data.pointsBalance}{' '}
                    more points to reach{' '}
                    <strong className="font-semibold">{loyaltyQuery.data.nextTierName}</strong>{' '}
                    tier!
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
