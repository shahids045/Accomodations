'use client';

import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';
import { MembershipType } from '@prisma/client';

export interface MembershipTier {
  type: MembershipType;
  label: string;
  price: { monthly: number; annual: number };
  benefits: string[];
  activeCount?: number;
  highlighted?: boolean;
}

interface MembershipTierCardProps {
  tier: MembershipTier;
  onSelect: (type: MembershipType) => void;
  isCurrentMembership?: boolean;
}

const tierColors: Record<MembershipType, { bg: string; border: string; text: string }> = {
  [MembershipType.GOLD]: {
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-900',
  },
  [MembershipType.SILVER]: {
    bg: 'bg-slate-50',
    border: 'border-slate-200',
    text: 'text-slate-900',
  },
  [MembershipType.BRONZE]: {
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-900',
  },
  [MembershipType.STANDARD]: {
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-900',
  },
};

export function MembershipTierCard({
  tier,
  onSelect,
  isCurrentMembership = false,
}: MembershipTierCardProps) {
  const colors = tierColors[tier.type];

  return (
    <Card
      className={`p-6 transition-all hover:shadow-lg ${colors.bg} border-2 ${colors.border} ${
        tier.highlighted ? 'ring-2 ring-green-500 relative' : ''
      }`}
    >
      {tier.highlighted && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <Badge className="bg-green-500">Most Popular</Badge>
        </div>
      )}

      {isCurrentMembership && (
        <div className="absolute top-4 right-4">
          <Badge className="bg-blue-500">Current</Badge>
        </div>
      )}

      {/* Header */}
      <div className="mb-6">
        <h3 className={`text-2xl font-bold mb-2 ${colors.text}`}>{tier.label}</h3>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold">${tier.price.monthly}</span>
          <span className="text-slate-600">/month</span>
        </div>
        <p className="text-sm text-slate-500 mt-1">or ${tier.price.annual}/year</p>
      </div>

      {/* Stats */}
      {tier.activeCount !== undefined && (
        <div className="mb-6 pb-6 border-b border-slate-200">
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-900">{tier.activeCount}</span> active members
          </p>
        </div>
      )}

      {/* Benefits */}
      <div className="mb-6 space-y-3">
        {tier.benefits.map((benefit, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
            <span className="text-slate-700">{benefit}</span>
          </div>
        ))}
      </div>

      {/* Button */}
      <Button
        onClick={() => onSelect(tier.type)}
        disabled={isCurrentMembership}
        className={`w-full ${
          isCurrentMembership
            ? 'bg-slate-400 cursor-default'
            : tier.highlighted
              ? 'bg-green-500 hover:bg-green-600'
              : 'bg-slate-900 hover:bg-slate-800'
        }`}
      >
        {isCurrentMembership ? 'Current Membership' : 'Select Tier'}
      </Button>
    </Card>
  );
}
