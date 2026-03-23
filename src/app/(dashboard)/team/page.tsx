'use client';

import React, { useState } from 'react';
import { useSession } from 'next-auth/react';
import { trpc } from '@/app/_trpc/client';
import { TeamMemberCard } from '@/components/team/TeamMemberCard';

export default function TeamPage() {
  const { status } = useSession();
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<'name' | 'utilization'>('name');

  const teamQuery = trpc.employee.getTeamMembers.useQuery(
    { page, limit: 20 },
    {
      enabled: status === 'authenticated',
    }
  );

  if (status === 'loading') {
    return <div className="p-6 text-center">Loading...</div>;
  }

  if (status === 'unauthenticated') {
    return <div className="p-6 text-center">Please sign in to view your team.</div>;
  }

  if (!teamQuery.data) {
    return <div className="p-6 text-center">Loading team members...</div>;
  }

  const members = teamQuery.data.items;

  // Sort members
  const sortedMembers = [...members].sort((a, b) => {
    if (sortBy === 'name') {
      return (a.name || '').localeCompare(b.name || '');
    } else {
      const utilizationA = a.entitlementUsed / (a.entitlementUsed + a.entitlementBalance);
      const utilizationB = b.entitlementUsed / (b.entitlementUsed + b.entitlementBalance);
      return utilizationB - utilizationA;
    }
  });

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Team Management</h1>
          <p className="mt-2 text-gray-600">
            Manage and monitor your team members&apos; performance and entitlements
          </p>
        </div>

        <div className="text-right">
          <div className="text-2xl font-bold text-blue-600">{teamQuery.data.pagination.total}</div>
          <div className="text-sm text-gray-600">Team Members</div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        <div className="flex-1">
          <label className="block text-sm font-medium text-gray-700">Sort By</label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'name' | 'utilization')}
            className="mt-1 block w-full rounded border border-gray-300 px-3 py-2"
          >
            <option value="name">Name (A-Z)</option>
            <option value="utilization">Highest Utilization</option>
          </select>
        </div>
      </div>

      {/* Team Members Grid */}
      {sortedMembers.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {sortedMembers.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg bg-white p-8 text-center shadow">
          <p className="text-gray-600">No team members found</p>
        </div>
      )}

      {/* Pagination */}
      {teamQuery.data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Previous
          </button>

          <span className="text-sm text-gray-600">
            Page {page} of {teamQuery.data.pagination.totalPages}
          </span>

          <button
            onClick={() => setPage((p) => p + 1)}
            disabled={!teamQuery.data.pagination.hasMore}
            className="rounded border border-gray-300 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
