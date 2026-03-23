/**
 * Budget Management Page
 * Budget cards by department with progress bars and fiscal year selector
 */

'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, TrendingUp, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

interface Budget {
  id: string;
  department: string;
  fiscalYear: number;
  totalBudget: number;
  allocatedBudget: number;
  spentBudget: number;
  remaining: number;
}

const mockBudgets: Budget[] = [
  {
    id: '1',
    department: 'Operations',
    fiscalYear: 2026,
    totalBudget: 50000,
    allocatedBudget: 50000,
    spentBudget: 45200,
    remaining: 4800,
  },
  {
    id: '2',
    department: 'Marketing',
    fiscalYear: 2026,
    totalBudget: 35000,
    allocatedBudget: 35000,
    spentBudget: 31500,
    remaining: 3500,
  },
  {
    id: '3',
    department: 'IT',
    fiscalYear: 2026,
    totalBudget: 30000,
    allocatedBudget: 30000,
    spentBudget: 28900,
    remaining: 1100,
  },
  {
    id: '4',
    department: 'HR',
    fiscalYear: 2026,
    totalBudget: 25000,
    allocatedBudget: 25000,
    spentBudget: 12400,
    remaining: 12600,
  },
  {
    id: '5',
    department: 'Finance',
    fiscalYear: 2026,
    totalBudget: 20000,
    allocatedBudget: 20000,
    spentBudget: 15800,
    remaining: 4200,
  },
];

function BudgetCard({ budget }: { budget: Budget }) {
  const percentageUsed = (budget.spentBudget / budget.allocatedBudget) * 100;
  const isOverBudget = percentageUsed > 100;
  const isWarning = percentageUsed > 80;

  const getProgressColor = () => {
    if (isOverBudget) return 'from-red-600 to-red-500';
    if (isWarning) return 'from-amber-600 to-amber-500';
    return 'from-green-600 to-green-500';
  };

  const getStatusIcon = () => {
    if (isOverBudget) {
      return <AlertTriangle className="w-5 h-5 text-red-500" />;
    }
    if (isWarning) {
      return <AlertTriangle className="w-5 h-5 text-amber-500" />;
    }
    return <TrendingUp className="w-5 h-5 text-green-500" />;
  };

  return (
    <Card className="bg-slate-800 border-slate-700 p-6 hover:border-green-500 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-50">{budget.department}</h3>
          <p className="text-sm text-slate-400">FY {budget.fiscalYear}</p>
        </div>
        {getStatusIcon()}
      </div>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Budget Used</span>
          <span className={`text-sm font-semibold ${isOverBudget ? 'text-red-400' : isWarning ? 'text-amber-400' : 'text-green-400'}`}>
            {percentageUsed.toFixed(1)}%
          </span>
        </div>
        <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
          <div
            className={`h-3 rounded-full bg-gradient-to-r ${getProgressColor()} transition-all duration-300`}
            style={{ width: `${Math.min(percentageUsed, 100)}%` }}
          />
          {isOverBudget && (
            <div className="absolute h-3 bg-red-500/30" style={{ width: `${percentageUsed - 100}%` }} />
          )}
        </div>
      </div>

      {/* Budget Details */}
      <div className="grid grid-cols-2 gap-3 mb-4 pb-4 border-b border-slate-700">
        <div>
          <p className="text-xs text-slate-400 mb-1">Allocated</p>
          <p className="text-lg font-semibold text-slate-50">${budget.allocatedBudget.toLocaleString()}</p>
        </div>
        <div>
          <p className="text-xs text-slate-400 mb-1">Spent</p>
          <p className="text-lg font-semibold text-slate-50">${budget.spentBudget.toLocaleString()}</p>
        </div>
      </div>

      {/* Remaining */}
      <div className={`p-3 rounded-lg mb-4 ${isOverBudget ? 'bg-red-900/20 border border-red-700/40' : 'bg-green-900/20 border border-green-700/40'}`}>
        <p className={`text-xs mb-1 ${isOverBudget ? 'text-red-300' : 'text-green-300'}`}>
          {isOverBudget ? 'Over Budget' : 'Remaining'}
        </p>
        <p className={`text-lg font-semibold ${isOverBudget ? 'text-red-400' : 'text-green-400'}`}>
          ${Math.abs(budget.remaining).toLocaleString()}
        </p>
      </div>

      <Button
        asChild
        size="sm"
        variant="ghost"
        className="w-full text-green-500 hover:text-green-400 hover:bg-slate-700"
      >
        <Link href={`/finance/budgets/${budget.id}`}>View Details →</Link>
      </Button>
    </Card>
  );
}

export default function BudgetsPage() {
  const [selectedYear, setSelectedYear] = useState(2026);
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const filteredBudgets = mockBudgets.filter(b => b.fiscalYear === selectedYear);
  const totalBudget = filteredBudgets.reduce((sum, b) => sum + b.allocatedBudget, 0);
  const totalSpent = filteredBudgets.reduce((sum, b) => sum + b.spentBudget, 0);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-50 mb-2">Budgets</h1>
          <p className="text-slate-400">Monitor and manage departmental budgets</p>
        </div>
        <Button asChild className="bg-green-600 hover:bg-green-700 text-white">
          <Link href="/finance/budgets/new" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Budget
          </Link>
        </Button>
      </div>

      {/* Fiscal Year Selector */}
      <Card className="bg-slate-800 border-slate-700 p-4">
        <p className="text-sm text-slate-400 mb-3 font-medium">Select Fiscal Year</p>
        <div className="flex gap-2 flex-wrap">
          {years.map(year => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors cursor-pointer ${
                selectedYear === year
                  ? 'bg-green-600 text-white'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              FY {year}
            </button>
          ))}
        </div>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-slate-800 border-slate-700 p-6">
          <p className="text-slate-400 text-sm font-medium mb-2">Total Allocated</p>
          <p className="text-3xl font-bold text-slate-50">${totalBudget.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-2">{filteredBudgets.length} departments</p>
        </Card>
        <Card className="bg-slate-800 border-slate-700 p-6">
          <p className="text-slate-400 text-sm font-medium mb-2">Total Spent</p>
          <p className="text-3xl font-bold text-slate-50">${totalSpent.toLocaleString()}</p>
          <p className="text-xs text-slate-500 mt-2">{((totalSpent / totalBudget) * 100).toFixed(1)}% utilized</p>
        </Card>
        <Card className="bg-slate-800 border-slate-700 p-6">
          <p className="text-slate-400 text-sm font-medium mb-2">Total Remaining</p>
          <p className={`text-3xl font-bold ${totalRemaining > 0 ? 'text-green-500' : 'text-red-500'}`}>
            ${totalRemaining.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-2">
            {totalRemaining > 0 ? 'Available' : 'Over budget'}
          </p>
        </Card>
      </div>

      {/* Budget Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBudgets.length === 0 ? (
          <div className="col-span-full text-center py-12">
            <p className="text-slate-400">No budgets found for this fiscal year</p>
          </div>
        ) : (
          filteredBudgets.map(budget => <BudgetCard key={budget.id} budget={budget} />)
        )}
      </div>

      {/* Budget vs Actual Comparison */}
      <Card className="bg-slate-800 border-slate-700 p-6">
        <h2 className="text-xl font-semibold text-slate-50 mb-6">Budget vs Actual</h2>
        <div className="space-y-4">
          {filteredBudgets.map(budget => (
            <div key={budget.id}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300 font-medium">{budget.department}</span>
                <span className="text-sm text-slate-400">
                  ${budget.spentBudget.toLocaleString()} / ${budget.allocatedBudget.toLocaleString()}
                </span>
              </div>
              <div className="flex gap-1 h-2">
                {/* Allocated bar */}
                <div
                  className="bg-slate-700 rounded-full"
                  style={{ width: '50%' }}
                />
                {/* Spent bar */}
                <div
                  className={`rounded-full ${(budget.spentBudget / budget.allocatedBudget) * 100 > 100 ? 'bg-red-500' : (budget.spentBudget / budget.allocatedBudget) * 100 > 80 ? 'bg-amber-500' : 'bg-green-500'}`}
                  style={{ width: '50%' }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
