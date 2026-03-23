'use client';

import { useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { api } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, ChevronRight } from 'lucide-react';

/**
 * Interactive Report Builder
 * Step-by-step report generation wizard
 */
export default function ReportBuilderPage() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [reportType, setReportType] = useState<string>('OCCUPANCY');
  const [format, setFormat] = useState<'PDF' | 'EXCEL' | 'CSV'>('PDF');
  const [groupingPeriod, setGroupingPeriod] = useState<'DAILY' | 'WEEKLY' | 'MONTHLY'>('DAILY');
  const [startDate, setStartDate] = useState<string>(
    new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [propertyIds, setPropertyIds] = useState<string[]>([]);

  // Fetch user properties
  const { data: properties } = useQuery({
    queryKey: ['properties.list'],
    queryFn: () => api.property.list.query({ limit: 100 }),
  });

  // Generate report mutation
  const generateMutation = useMutation({
    mutationFn: () =>
      api.reporting['report.generate'].mutate({
        type: reportType as any,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        propertyIds: propertyIds.length > 0 ? propertyIds : undefined,
        format: format as any,
        groupingPeriod,
      }),
    onSuccess: () => {
      setStep(4);
    },
  });

  const reportTypes = [
    { id: 'OCCUPANCY', label: 'Occupancy Rate', description: 'Room occupancy trends' },
    { id: 'REVENUE', label: 'Revenue Summary', description: 'Revenue analysis' },
    { id: 'BOOKINGS', label: 'Booking Trends', description: 'Booking patterns' },
    { id: 'MAINTENANCE', label: 'Maintenance Costs', description: 'Maintenance expenses' },
    { id: 'GUEST_SATISFACTION', label: 'Guest Satisfaction', description: 'Guest ratings & reviews' },
  ];

  const handlePropertyToggle = (propertyId: string) => {
    setPropertyIds((prev) =>
      prev.includes(propertyId)
        ? prev.filter((id) => id !== propertyId)
        : [...prev, propertyId]
    );
  };

  const handleGenerateReport = () => {
    generateMutation.mutate();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Report Builder</h1>
        <p className="text-gray-600 mt-1">Create custom reports in 4 steps</p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center justify-between">
        {[1, 2, 3, 4].map((s) => (
          <div key={s} className="flex items-center flex-1">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                s <= step ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
              }`}
            >
              {s}
            </div>
            {s < 4 && (
              <div className={`flex-1 h-1 mx-2 ${s < step ? 'bg-blue-600' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Steps */}
      {step === 1 && (
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-4">Step 1: Choose Report Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportTypes.map((type) => (
              <button
                key={type.id}
                onClick={() => setReportType(type.id)}
                className={`p-4 text-left rounded-lg border-2 transition-all ${
                  reportType === type.id
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-400'
                }`}
              >
                <div className="font-semibold">{type.label}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{type.description}</div>
              </button>
            ))}
          </div>
          <div className="flex justify-end mt-6 gap-2">
            <Button onClick={() => setStep(2)}>
              Next <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-4">Step 2: Set Parameters</h2>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Grouping Period</label>
              <select
                value={groupingPeriod}
                onChange={(e) => setGroupingPeriod(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-md dark:bg-gray-900"
              >
                <option value="DAILY">Daily</option>
                <option value="WEEKLY">Weekly</option>
                <option value="MONTHLY">Monthly</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Properties</label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {properties?.properties?.map((prop: any) => (
                  <label key={prop.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={propertyIds.includes(prop.id)}
                      onChange={() => handlePropertyToggle(prop.id)}
                      className="rounded"
                    />
                    <span>{prop.name}</span>
                  </label>
                ))}
              </div>
              {propertyIds.length === 0 && (
                <p className="text-sm text-gray-500">All properties will be included</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Output Format</label>
              <div className="grid grid-cols-3 gap-2">
                {['PDF', 'EXCEL', 'CSV'].map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() => setFormat(fmt as any)}
                    className={`py-2 px-3 rounded border-2 transition-all ${
                      format === fmt
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-between mt-6 gap-2">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button onClick={() => setStep(3)}>
              Next <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6">
          <h2 className="text-2xl font-bold mb-4">Step 3: Review & Generate</h2>
          <div className="space-y-4 bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Report Type</div>
                <div className="font-semibold">
                  {reportTypes.find((t) => t.id === reportType)?.label}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Date Range</div>
                <div className="font-semibold">
                  {new Date(startDate).toLocaleDateString()} -{' '}
                  {new Date(endDate).toLocaleDateString()}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Grouping</div>
                <div className="font-semibold">{groupingPeriod}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Format</div>
                <div className="font-semibold">{format}</div>
              </div>
            </div>
            {propertyIds.length > 0 && (
              <div>
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Selected Properties
                </div>
                <div className="flex flex-wrap gap-2">
                  {properties?.properties
                    ?.filter((p: any) => propertyIds.includes(p.id))
                    .map((p: any) => (
                      <Badge key={p.id}>{p.name}</Badge>
                    ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-between mt-6 gap-2">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              onClick={handleGenerateReport}
              disabled={generateMutation.isPending}
              className="flex items-center gap-2"
            >
              {generateMutation.isPending ? 'Generating...' : 'Generate Report'}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card className="p-6 text-center">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold mb-2">Report Generated!</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Your {reportTypes.find((t) => t.id === reportType)?.label} report has been generated successfully.
          </p>
          <div className="flex justify-center gap-2">
            <Button asChild>
              <a href="/reports">View Reports</a>
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setStep(1);
                setReportType('OCCUPANCY');
              }}
            >
              Generate Another
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
