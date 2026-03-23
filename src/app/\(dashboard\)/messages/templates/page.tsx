'use client';

import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Card, CardHeader, CardBody } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Eye, Edit2 } from 'lucide-react';
import { format } from 'date-fns';

/**
 * Message Template Management Page
 * Create, edit, and manage message templates
 */
export default function TemplatesPage() {
  const [page, setPage] = useState(1);
  const [filterType, setFilterType] = useState<string>('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [previewVariables, setPreviewVariables] = useState<Record<string, string>>({});
  const [newTemplate, setNewTemplate] = useState({
    name: '',
    type: 'EMAIL' as const,
    subject: '',
    body: '',
    variables: {} as Record<string, string>,
  });

  const { data: templates, isLoading, refetch } = useQuery({
    queryKey: ['messaging.template.list', page, filterType],
    queryFn: () =>
      api.messaging.template.list.query({
        type: (filterType as any) || undefined,
        page,
        limit: 20,
      }),
  });

  const { data: preview } = useQuery({
    queryKey: ['messaging.template.render', selectedTemplate?.id, previewVariables],
    queryFn: () =>
      api.messaging.template.render.query({
        templateId: selectedTemplate?.id || '',
        variables: previewVariables,
      }),
    enabled: !!selectedTemplate,
  });

  const createTemplateMutation = useMutation({
    mutationFn: () =>
      api.messaging.template.create.mutate({
        name: newTemplate.name,
        type: newTemplate.type,
        subject: newTemplate.subject || undefined,
        body: newTemplate.body,
        variables: Object.keys(newTemplate.variables).length > 0 ? newTemplate.variables : undefined,
      }),
    onSuccess: () => {
      setNewTemplate({
        name: '',
        type: 'EMAIL',
        subject: '',
        body: '',
        variables: {},
      });
      setIsCreateOpen(false);
      refetch();
    },
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'EMAIL':
        return 'bg-blue-600';
      case 'SMS':
        return 'bg-green-600';
      case 'PUSH':
        return 'bg-purple-600';
      case 'IN_APP':
        return 'bg-orange-600';
      default:
        return 'bg-slate-600';
    }
  };

  const filteredTemplates = templates?.items?.filter((t: any) =>
    t.name.toLowerCase().includes('')
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Message Templates</h1>
          <p className="text-slate-400">Create and manage message templates</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="w-4 h-4 mr-2" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create Message Template</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Template Name
                </label>
                <Input
                  placeholder="e.g., Booking Confirmation"
                  value={newTemplate.name}
                  onChange={(e) =>
                    setNewTemplate((p) => ({ ...p, name: e.target.value }))
                  }
                  className="bg-slate-800 border-slate-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Type
                  </label>
                  <Select
                    value={newTemplate.type}
                    onValueChange={(v: any) =>
                      setNewTemplate((p) => ({ ...p, type: v }))
                    }
                  >
                    <SelectTrigger className="bg-slate-800 border-slate-700">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EMAIL">Email</SelectItem>
                      <SelectItem value="SMS">SMS</SelectItem>
                      <SelectItem value="PUSH">Push</SelectItem>
                      <SelectItem value="IN_APP">In-App</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {newTemplate.type === 'EMAIL' && (
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Subject
                  </label>
                  <Input
                    placeholder="Email subject"
                    value={newTemplate.subject}
                    onChange={(e) =>
                      setNewTemplate((p) => ({ ...p, subject: e.target.value }))
                    }
                    className="bg-slate-800 border-slate-700"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Body Content
                </label>
                <Textarea
                  placeholder="Use {{variable}} for dynamic content"
                  value={newTemplate.body}
                  onChange={(e) =>
                    setNewTemplate((p) => ({ ...p, body: e.target.value }))
                  }
                  rows={6}
                  className="bg-slate-800 border-slate-700 font-mono text-sm"
                />
                <p className="text-xs text-slate-400 mt-2">
                  Use {{'{{'}}variable{{'}}'}} to insert dynamic content
                </p>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => createTemplateMutation.mutate()}
                  disabled={
                    !newTemplate.name ||
                    !newTemplate.body ||
                    createTemplateMutation.isPending
                  }
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {createTemplateMutation.isPending ? 'Creating...' : 'Create Template'}
                </Button>
                <Button
                  onClick={() => setIsCreateOpen(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className="p-6">
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full md:w-48 bg-slate-800 border-slate-700">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="">All Types</SelectItem>
            <SelectItem value="EMAIL">Email</SelectItem>
            <SelectItem value="SMS">SMS</SelectItem>
            <SelectItem value="PUSH">Push</SelectItem>
            <SelectItem value="IN_APP">In-App</SelectItem>
          </SelectContent>
        </Select>
      </Card>

      {/* Templates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-full text-center text-slate-400 py-8">
            Loading templates...
          </div>
        ) : filteredTemplates && filteredTemplates.length > 0 ? (
          filteredTemplates.map((template: any) => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="font-semibold text-white mb-2">
                      {template.name}
                    </h2>
                    <Badge className={getTypeColor(template.type)}>
                      {template.type}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardBody className="space-y-4">
                {template.subject && (
                  <div>
                    <h3 className="text-xs font-medium text-slate-400 mb-1">
                      Subject
                    </h3>
                    <p className="text-sm text-slate-300">{template.subject}</p>
                  </div>
                )}

                <div>
                  <h3 className="text-xs font-medium text-slate-400 mb-1">
                    Body Preview
                  </h3>
                  <p className="text-sm text-slate-300 line-clamp-3">
                    {template.body}
                  </p>
                </div>

                <div className="text-xs text-slate-500">
                  Created by {template.creator?.name} on{' '}
                  {format(new Date(template.createdAt), 'MMM dd, yyyy')}
                </div>

                <div className="flex gap-2">
                  <Dialog open={isPreviewOpen && selectedTemplate?.id === template.id}>
                    <DialogTrigger asChild>
                      <Button
                        onClick={() => {
                          setSelectedTemplate(template);
                          setIsPreviewOpen(true);
                        }}
                        variant="outline"
                        size="sm"
                        className="flex-1"
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Preview
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Template Preview</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="bg-slate-800 p-4 rounded">
                          <div className="space-y-2">
                            {template.subject && (
                              <div>
                                <span className="text-xs text-slate-400">Subject:</span>
                                <p className="text-sm text-white">
                                  {preview?.subject}
                                </p>
                              </div>
                            )}
                            <div>
                              <span className="text-xs text-slate-400">Body:</span>
                              <p className="text-sm text-white whitespace-pre-wrap">
                                {preview?.body}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button variant="outline" size="sm" className="flex-1">
                    <Edit2 className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </div>
              </CardBody>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center text-slate-400 py-8">
            No templates found
          </div>
        )}
      </div>
    </div>
  );
}
