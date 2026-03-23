'use client';

import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Users, MessageSquare, LogOut, Plus } from 'lucide-react';
import Link from 'next/link';

interface ChannelCardProps {
  id: string;
  name: string;
  type: 'PROPERTY' | 'DEPARTMENT' | 'GENERAL';
  description?: string;
  memberCount: number;
  isMember?: boolean;
  onJoin?: () => void;
  onLeave?: () => void;
  isLoading?: boolean;
}

/**
 * ChannelCard Component
 * Displays channel information with join/leave actions
 */
export default function ChannelCard({
  id,
  name,
  type,
  description,
  memberCount,
  isMember,
  onJoin,
  onLeave,
  isLoading,
}: ChannelCardProps) {
  const getTypeColor = (channelType: string) => {
    switch (channelType) {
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

  const getTypeLabel = (channelType: string) => {
    switch (channelType) {
      case 'PROPERTY':
        return 'Property';
      case 'DEPARTMENT':
        return 'Department';
      case 'GENERAL':
        return 'General';
      default:
        return channelType;
    }
  };

  return (
    <Card className="flex flex-col h-full hover:bg-slate-800/50 transition-colors">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h2 className="font-semibold text-white mb-2">{name}</h2>
            <Badge className={getTypeColor(type)}>
              {getTypeLabel(type)}
            </Badge>
          </div>
          {isMember && (
            <Badge variant="success" className="text-xs">
              Joined
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardBody className="flex-1 flex flex-col gap-4">
        {description && (
          <p className="text-sm text-slate-300 line-clamp-2">{description}</p>
        )}

        <div className="flex items-center gap-2 text-slate-400 mt-auto">
          <Users className="w-4 h-4" />
          <span className="text-sm">{memberCount} members</span>
        </div>

        <div className="flex gap-2">
          {isMember ? (
            <>
              <Button
                asChild
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <Link href={`/messages/channels/${id}`}>
                  <MessageSquare className="w-4 h-4 mr-2" />
                  View Channel
                </Link>
              </Button>
              <Button
                onClick={onLeave}
                disabled={isLoading}
                variant="outline"
                size="icon"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Button
              onClick={onJoin}
              disabled={isLoading}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              {isLoading ? 'Joining...' : 'Join Channel'}
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
