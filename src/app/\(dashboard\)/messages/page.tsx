'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Search, Send } from 'lucide-react';
import { format } from 'date-fns';

/**
 * Messages Center
 * Two-panel layout for conversations and messaging
 */
export default function MessagesPage() {
  const [activeTab, setActiveTab] = useState('direct');
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  const { data: inbox, isLoading } = useQuery({
    queryKey: ['messaging.message.getInbox', page, activeTab],
    queryFn: () =>
      api.messaging.message.getInbox.query({
        page,
        limit: 20,
        type: activeTab === 'direct' ? 'DIRECT' : activeTab === 'system' ? 'SYSTEM' : 'BROADCAST',
      }),
  });

  const { data: thread, isLoading: threadLoading } = useQuery({
    queryKey: ['messaging.message.getThread', selectedConversation],
    queryFn: () =>
      api.messaging.message.getThread.query({
        messageId: selectedConversation || '',
      }),
    enabled: !!selectedConversation,
  });

  const uniqueConversations = inbox?.items
    ? Array.from(
        new Map(
          inbox.items.map((msg: any) => [
            msg.senderId === localStorage.getItem('userId') ? msg.recipientId : msg.senderId,
            msg,
          ])
        ).values()
      )
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Messages</h1>
          <p className="text-slate-400">Send and receive messages</p>
        </div>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          New Message
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Conversation List */}
        <Card className="flex flex-col lg:col-span-1">
          <div className="p-4 border-b border-slate-700">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3 bg-slate-800">
                <TabsTrigger value="direct" className="text-xs">
                  Direct
                </TabsTrigger>
                <TabsTrigger value="channel" className="text-xs">
                  Channels
                </TabsTrigger>
                <TabsTrigger value="system" className="text-xs">
                  System
                </TabsTrigger>
              </TabsList>
            </Tabs>

            <div className="relative mt-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-slate-800 border-slate-700 text-sm"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-4 text-center text-slate-400">
                <span>Loading conversations...</span>
              </div>
            ) : uniqueConversations.length > 0 ? (
              uniqueConversations.map((msg: any) => {
                const otherUser = msg.sender.id === localStorage.getItem('userId') ? msg.recipient : msg.sender;
                const hasUnread = !msg.isRead;

                return (
                  <div
                    key={msg.id}
                    onClick={() => setSelectedConversation(msg.id)}
                    className={`p-3 border-b border-slate-800 cursor-pointer hover:bg-slate-800 transition-colors ${
                      selectedConversation === msg.id ? 'bg-slate-800' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <h3 className={`text-sm font-medium ${hasUnread ? 'text-white' : 'text-slate-400'}`}>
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
                      {format(new Date(msg.createdAt), 'MMM dd')}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="p-4 text-center text-slate-400 mt-8">
                <span>No conversations yet</span>
              </div>
            )}
          </div>
        </Card>

        {/* Message Thread */}
        <Card className="flex flex-col lg:col-span-2">
          {selectedConversation && thread ? (
            <>
              <div className="p-4 border-b border-slate-700">
                <h2 className="font-semibold text-white">
                  {thread[0]?.sender?.name}
                </h2>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {threadLoading ? (
                  <div className="text-center text-slate-400">Loading...</div>
                ) : thread.length > 0 ? (
                  thread.map((msg: any) => {
                    const isOwn = msg.sender.id === localStorage.getItem('userId');

                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-xs px-4 py-2 rounded-lg ${
                            isOwn
                              ? 'bg-green-600 text-white'
                              : 'bg-slate-800 text-slate-100'
                          }`}
                        >
                          <p className="text-sm">{msg.body}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {format(new Date(msg.createdAt), 'HH:mm')}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center text-slate-400">
                    No messages in this conversation
                  </div>
                )}
              </div>

              <div className="p-4 border-t border-slate-700">
                <div className="flex gap-2">
                  <Input
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        // Send message
                      }
                    }}
                    className="bg-slate-800 border-slate-700"
                  />
                  <Button
                    onClick={() => setMessageText('')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-slate-400">Select a conversation to start messaging</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
