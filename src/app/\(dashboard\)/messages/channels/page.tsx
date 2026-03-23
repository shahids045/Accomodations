'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, Users, LogOut } from 'lucide-react';

/**
 * Channel Management Page
 * Browse and manage messaging channels
 */
export default function ChannelsPage() {
  const [page, setPage] = useState(1);
  const [filterType, setFilterType] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: channels, isLoading, refetch } = useQuery({
    queryKey: ['messaging.channel.list', page, filterType],
    queryFn: () =>
      api.messaging.channel.list.query({
        type: (filterType as any) || undefined,
        page,
        limit: 20,
      }),
  });

  const joinChannelMutation = useMutation({
    mutationFn: (channelId: string) =>
      api.messaging.channel.join.mutate({ channelId }),
    onSuccess: () => {
      refetch();
    },
  });

  const leaveChannelMutation = useMutation({
    mutationFn: (channelId: string) =>
      api.messaging.channel.leave.mutate({ channelId }),
    onSuccess: () => {
      refetch();
    },
  });

  const filteredChannels = channels?.items?.filter((ch: any) =>
    ch.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'PROPERTY':
        return 'bg-blue-600';
      case 'DEPARTMENT':
        return 'bg-purple-600';
      case 'GENERAL':
        return 'bg-gray-600';
      default:
        return 'bg-slate-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Channels</h1>
          <p className="text-slate-400">Browse and join communication channels</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          Create Channel
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Search Channels
            </label>
            <Input
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-slate-800 border-slate-700"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Type
            </label>
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="bg-slate-800 border-slate-700">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="PROPERTY">Property</SelectItem>
                <SelectItem value="DEPARTMENT">Department</SelectItem>
                <SelectItem value="GENERAL">General</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Channels Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full text-center text-slate-400 py-8">
            Loading channels...
          </div>
        ) : filteredChannels && filteredChannels.length > 0 ? (
          filteredChannels.map((channel: any) => (
            <Card key={channel.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold text-white mb-2">{channel.name}</h2>
                    <Badge className={getTypeColor(channel.type)}>
                      {channel.type}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardBody className="flex-1 flex flex-col gap-4">
                <div className="flex items-center gap-2 text-slate-400">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">
                    {channel.members?.length || 0} members
                  </span>
                </div>

                <div className="flex gap-2 mt-auto">
                  <Button
                    onClick={() => joinChannelMutation.mutate(channel.id)}
                    disabled={
                      joinChannelMutation.isPending ||
                      leaveChannelMutation.isPending
                    }
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Join
                  </Button>
                  <Button
                    onClick={() => leaveChannelMutation.mutate(channel.id)}
                    disabled={
                      joinChannelMutation.isPending ||
                      leaveChannelMutation.isPending
                    }
                    variant="outline"
                    size="icon"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center text-slate-400 py-8">
            No channels found
          </div>
        )}
      </div>
    </div>
  );
}
