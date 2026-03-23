'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';

/**
 * Approval Queue Page
 * Shows pending approvals for current user
 */
export default function ApprovalsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [selectedApprovalId, setSelectedApprovalId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null);
  const [comments, setComments] = useState('');

  // Fetch approval queue
  const { data, isLoading } = useQuery({
    queryKey: ['booking.approval.queue', page, limit],
    queryFn: () =>
      api.booking.approval.queue.query({
        page,
        limit,
        status: 'PENDING',
      }),
  });

  // Approve mutation
  const approveMutation = useMutation({
    mutationFn: (variables: {
      bookingId: string;
      level: number;
      comments?: string;
    }) =>
      api.booking.approval.approve.mutate({
        bookingId: variables.bookingId,
        level: variables.level,
        comments: variables.comments,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking.approval.queue'] });
      setSelectedApprovalId(null);
      setActionType(null);
      setComments('');
    },
  });

  // Reject mutation
  const rejectMutation = useMutation({
    mutationFn: (variables: {
      bookingId: string;
      level: number;
      reason: string;
    }) =>
      api.booking.approval.reject.mutate({
        bookingId: variables.bookingId,
        level: variables.level,
        reason: variables.reason,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['booking.approval.queue'] });
      setSelectedApprovalId(null);
      setActionType(null);
      setComments('');
    },
  });

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const calculateNights = (checkIn: Date | string, checkOut: Date | string) => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    return Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  };

  const handleApprove = async (approval: any) => {
    await approveMutation.mutateAsync({
      bookingId: approval.booking.id,
      level: approval.level,
      comments,
    });
  };

  const handleReject = async (approval: any) => {
    if (!comments.trim()) {
      alert('Please provide a rejection reason');
      return;
    }
    await rejectMutation.mutateAsync({
      bookingId: approval.booking.id,
      level: approval.level,
      reason: comments,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Approval Queue</h1>
        <p className="text-gray-600 mt-1">Pending booking approvals</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-600">Pending Approvals</p>
          <p className="text-3xl font-bold mt-1">{data?.meta?.total || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600">Current Page</p>
          <p className="text-3xl font-bold mt-1">{page}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600">Total Pages</p>
          <p className="text-3xl font-bold mt-1">{data?.meta?.totalPages || 0}</p>
        </Card>
      </div>

      {/* Approvals Table */}
      <Card>
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">Loading approvals...</div>
        ) : !data?.approvals || data.approvals.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No pending approvals</div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Booking ID</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Property</TableHead>
                  <TableHead>Dates</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.approvals.map((approval: any) => {
                  const nights = calculateNights(
                    approval.booking.checkIn,
                    approval.booking.checkOut
                  );

                  return (
                    <TableRow key={approval.id}>
                      <TableCell className="font-mono text-sm">
                        {approval.booking.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {approval.booking.user?.name}
                        </div>
                        <div className="text-sm text-gray-600">
                          {approval.booking.user?.email}
                        </div>
                      </TableCell>
                      <TableCell>{approval.booking.property?.name}</TableCell>
                      <TableCell className="text-sm">
                        <div>{formatDate(approval.booking.checkIn)}</div>
                        <div className="text-gray-600">to {formatDate(approval.booking.checkOut)}</div>
                        <div className="text-gray-600">{nights} nights</div>
                      </TableCell>
                      <TableCell className="font-medium">
                        ${approval.booking.totalPrice.toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">Level {approval.level}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{approval.booking.bookingType}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedApprovalId(approval.id);
                              setActionType('approve');
                            }}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedApprovalId(approval.id);
                              setActionType('reject');
                            }}
                          >
                            Reject
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            {data?.meta && (
              <div className="border-t p-4 flex items-center justify-between">
                <div className="text-sm text-gray-600">
                  Showing {(page - 1) * limit + 1} to{' '}
                  {Math.min(page * limit, data.meta.total)} of {data.meta.total} approvals
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    variant="outline"
                  >
                    Previous
                  </Button>
                  <div className="flex items-center gap-2 px-4">
                    Page {page} of {data.meta.totalPages}
                  </div>
                  <Button
                    onClick={() => setPage(page + 1)}
                    disabled={!data.meta.hasMore}
                    variant="outline"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Action Modal */}
      {selectedApprovalId && actionType && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">
              {actionType === 'approve' ? 'Approve Booking' : 'Reject Booking'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  {actionType === 'approve' ? 'Comments (Optional)' : 'Rejection Reason'}
                </label>
                <textarea
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  placeholder={
                    actionType === 'approve'
                      ? 'Add any comments for the approver...'
                      : 'Provide a reason for rejection (required)'
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm h-24"
                  required={actionType === 'reject'}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedApprovalId(null);
                    setActionType(null);
                    setComments('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    const approval = data?.approvals?.find(
                      (a: any) => a.id === selectedApprovalId
                    );
                    if (actionType === 'approve') {
                      handleApprove(approval);
                    } else {
                      handleReject(approval);
                    }
                  }}
                  disabled={
                    actionType === 'reject' && !comments.trim()
                      ? true
                      : approveMutation.isPending || rejectMutation.isPending
                  }
                  variant={actionType === 'reject' ? 'destructive' : 'default'}
                >
                  {approveMutation.isPending || rejectMutation.isPending
                    ? 'Processing...'
                    : actionType === 'approve'
                      ? 'Approve'
                      : 'Reject'}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
