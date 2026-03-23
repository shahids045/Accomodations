'use client';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { format } from 'date-fns';

interface Message {
  id: string;
  sender: {
    id: string;
    name: string;
    image?: string;
  };
  recipient?: {
    id: string;
    name: string;
  };
  subject?: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

interface ConversationListProps {
  conversations: Message[];
  selectedId?: string;
  onSelect: (id: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  isLoading?: boolean;
}

/**
 * ConversationList Component
 * Sidebar list of conversations with search and unread indicators
 */
export default function ConversationList({
  conversations,
  selectedId,
  onSelect,
  searchQuery,
  onSearchChange,
  isLoading,
}: ConversationListProps) {
  const filtered = conversations.filter((msg) => {
    const name = msg.sender.id === localStorage.getItem('userId')
      ? msg.recipient?.name || ''
      : msg.sender.name;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex flex-col h-full">
      {/* Search Bar */}
      <div className="p-4 border-b border-slate-700">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 bg-slate-800 border-slate-700 text-sm"
          />
        </div>
      </div>

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-slate-400 text-sm">
            Loading conversations...
          </div>
        ) : filtered.length > 0 ? (
          filtered.map((msg) => {
            const otherUser =
              msg.sender.id === localStorage.getItem('userId')
                ? msg.recipient
                : msg.sender;
            const hasUnread = !msg.isRead;

            return (
              <button
                key={msg.id}
                onClick={() => onSelect(msg.id)}
                className={`w-full text-left p-3 border-b border-slate-800 hover:bg-slate-800 transition-colors ${
                  selectedId === msg.id ? 'bg-slate-800' : ''
                }`}
              >
                <div className="flex items-start justify-between mb-1">
                  <h3
                    className={`text-sm font-medium ${
                      hasUnread ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {otherUser?.name}
                  </h3>
                  {hasUnread && (
                    <Badge variant="success" className="text-xs">
                      New
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-500 line-clamp-1">
                  {msg.subject || msg.body}
                </p>
                <p className="text-xs text-slate-600 mt-1">
                  {format(new Date(msg.createdAt), 'MMM dd, HH:mm')}
                </p>
              </button>
            );
          })
        ) : (
          <div className="p-4 text-center text-slate-400 text-sm mt-8">
            {searchQuery ? 'No conversations match your search' : 'No conversations yet'}
          </div>
        )}
      </div>
    </div>
  );
}
