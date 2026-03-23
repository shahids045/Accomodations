'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Search } from 'lucide-react';

interface ComposeModalProps {
  onSend?: (recipientId: string, subject: string, body: string) => void;
  onSendBroadcast?: (channelId: string, subject: string, body: string) => void;
  isLoading?: boolean;
}

/**
 * ComposeModal Component
 * Modal for composing new direct messages or broadcasts
 */
export default function ComposeModal({
  onSend,
  onSendBroadcast,
  isLoading,
}: ComposeModalProps) {
  const [open, setOpen] = useState(false);
  const [messageType, setMessageType] = useState<'direct' | 'broadcast'>('direct');
  const [recipient, setRecipient] = useState('');
  const [recipientSearch, setRecipientSearch] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const handleSend = () => {
    if (!recipient || !body.trim()) return;

    if (messageType === 'direct') {
      onSend?.(recipient, subject, body);
    } else {
      onSendBroadcast?.(recipient, subject, body);
    }

    // Reset form
    setRecipient('');
    setSubject('');
    setBody('');
    setOpen(false);
  };

  // Mock recipients - replace with actual data
  const mockRecipients = [
    { id: '1', name: 'John Doe', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
    { id: '3', name: 'Bob Johnson', email: 'bob@example.com' },
  ];

  const filteredRecipients = mockRecipients.filter((r) =>
    r.name.toLowerCase().includes(recipientSearch.toLowerCase())
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <Plus className="w-4 h-4 mr-2" />
          New Message
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Compose Message</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Message Type Selector */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="direct"
                checked={messageType === 'direct'}
                onChange={(e) => setMessageType(e.target.value as any)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-300">Direct Message</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="broadcast"
                checked={messageType === 'broadcast'}
                onChange={(e) => setMessageType(e.target.value as any)}
                className="w-4 h-4"
              />
              <span className="text-sm text-slate-300">Broadcast</span>
            </label>
          </div>

          {/* Recipient Selector */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              {messageType === 'direct' ? 'Recipient' : 'Channel'}
            </label>
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  placeholder={messageType === 'direct' ? 'Search users...' : 'Search channels...'}
                  value={recipientSearch}
                  onChange={(e) => {
                    setRecipientSearch(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  className="pl-10 bg-slate-800 border-slate-700"
                />
              </div>

              {showSuggestions && recipientSearch && filteredRecipients.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-slate-800 border border-slate-700 rounded-lg shadow-lg z-50">
                  {filteredRecipients.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => {
                        setRecipient(r.id);
                        setRecipientSearch(r.name);
                        setShowSuggestions(false);
                      }}
                      className="w-full text-left px-4 py-2 hover:bg-slate-700 transition-colors border-b border-slate-700 last:border-b-0"
                    >
                      <p className="text-sm font-medium text-white">{r.name}</p>
                      <p className="text-xs text-slate-400">{r.email}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {recipient && (
              <p className="text-sm text-green-500 mt-2">
                ✓ Selected: {recipientSearch}
              </p>
            )}
          </div>

          {/* Subject */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Subject (Optional)
            </label>
            <Input
              placeholder="Message subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="bg-slate-800 border-slate-700"
            />
          </div>

          {/* Body */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Message
            </label>
            <Textarea
              placeholder="Type your message..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={6}
              className="bg-slate-800 border-slate-700"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 justify-end">
            <Button onClick={() => setOpen(false)} variant="outline">
              Cancel
            </Button>
            <Button
              onClick={handleSend}
              disabled={!recipient || !body.trim() || isLoading}
              className="bg-green-600 hover:bg-green-700"
            >
              {isLoading ? 'Sending...' : 'Send Message'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
