'use client';

import { format } from 'date-fns';
import { Avatar } from '@/components/ui/avatar';

interface Message {
  id: string;
  sender: {
    id: string;
    name: string;
    email: string;
    image?: string;
  };
  body: string;
  isRead: boolean;
  createdAt: string;
}

interface MessageThreadProps {
  messages: Message[];
  currentUserId?: string;
  isLoading?: boolean;
}

/**
 * MessageThread Component
 * Displays a thread of messages with bubble layout
 */
export default function MessageThread({
  messages,
  currentUserId,
  isLoading,
}: MessageThreadProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400">Loading conversation...</p>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-slate-400">No messages in this conversation</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 p-4">
      {messages.map((msg) => {
        const isOwn = msg.sender.id === currentUserId;

        return (
          <div
            key={msg.id}
            className={`flex gap-3 ${isOwn ? 'justify-end' : 'justify-start'}`}
          >
            {!isOwn && (
              <div className="flex-shrink-0">
                <Avatar className="w-8 h-8 bg-slate-700 text-white text-xs">
                  {msg.sender.name.charAt(0)}
                </Avatar>
              </div>
            )}

            <div className={`max-w-xs ${isOwn ? 'order-2' : ''}`}>
              {!isOwn && (
                <p className="text-xs font-medium text-slate-400 mb-1">
                  {msg.sender.name}
                </p>
              )}

              <div
                className={`px-4 py-2 rounded-lg ${
                  isOwn
                    ? 'bg-green-600 text-white rounded-br-none'
                    : 'bg-slate-800 text-slate-100 rounded-bl-none'
                }`}
              >
                <p className="text-sm">{msg.body}</p>
              </div>

              <p
                className={`text-xs opacity-70 mt-1 ${
                  isOwn ? 'text-right' : 'text-left'
                }`}
              >
                {format(new Date(msg.createdAt), 'HH:mm')}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
