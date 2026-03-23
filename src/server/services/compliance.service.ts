/**
 * Compliance Service Layer
 *
 * Handles all business logic for compliance management including:
 * - Compliance rule management (CRUD, activate/deactivate)
 * - Compliance check execution and tracking
 * - Check scheduling based on rule frequency
 * - Compliance score calculation
 * - Remediation tracking
 * - Compliance dashboard data aggregation
 * - Historical compliance trends
 */

import { prisma } from '@/lib/prisma';

// ============================================================================
// Type Definitions
// ============================================================================

export interface CreateComplianceRuleInput {
  name: string;
  category: string;
  description?: string;
  requirement: string;
  frequency?: string;
  applicableProperties?: string[];
}

export interface UpdateComplianceRuleInput {
  name?: string;
  category?: string;
  description?: string;
  requirement?: string;
  frequency?: string;
  applicableProperties?: string[];
}

export interface CreateComplianceCheckInput {
  ruleId: string;
  propertyId: string;
  checkDate: Date;
  performedById: string;
  status: 'PASS' | 'FAIL' | 'PARTIAL' | 'EXEMPTED';
  findings?: string;
  evidence?: Record<string, unknown>;
  dueDate?: Date;
}

export interface UpdateComplianceCheckInput {
  status?: 'PASS' | 'FAIL' | 'PARTIAL' | 'EXEMPTED';
  findings?: string;
  evidence?: Record<string, unknown>;
  remediation?: string;
  resolvedDate?: Date;
}

export interface ComplianceCheckFilter {
  propertyId?: string;
  ruleId?: string;
  status?: 'PASS' | 'FAIL' | 'PARTIAL' | 'EXEMPTED';
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}

export interface ComplianceScore {
  propertyId: string;
  propertyName: string;
  score: number;
  totalChecks: number;
  passedChecks: number;
  failedChecks: number;
  partialChecks: number;
  exemptedChecks: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

export interface PropertyAtRisk {
  propertyId: string;
  propertyName: string;
  score: number;
  riskLevel: string;
  overdueCheckCount: number;
  failedCheckCount: number;
}

export interface ComplianceDashboardData {
  overallScore: number;
  propertyCount: number;
  propertiesAtRisk: PropertyAtRisk[];
  overdueChecks: number;
  recentChecks: Array<{
    id: string;
    ruleId: string;
    ruleName: string;
    propertyId: string;
    propertyName: string;
    checkDate: Date;
    status: 'PASS' | 'FAIL' | 'PARTIAL' | 'EXEMPTED';
    performedBy: string;
  }>;
  trendData: Array<{
    date: Date;
    score: number;
  }>;
}

// ============================================================================
// Compliance Rule Management
// ============================================================================

/**
 * Create a new compliance rule
 */
export async function createComplianceRule(input: CreateComplianceRuleInput) {
  try {
    const rule = await prisma.complianceRule.create({
      data: {
        name: input.name,
        category: input.category,
        description: input.description,
        requirement: input.requirement,
        frequency: input.frequency || 'MONTHLY',
        applicableProperties: input.applicableProperties || [],
        isActive: true,
      },
    });
    return rule;
  } catch (error: unknown) {
    const err = error as any;
    if (err.code === 'P2002') {
      throw new Error('Rule with this name already exists');
    }
    throw error;
  }
}

/**
 * Get compliance rule by ID
 */
export async function getComplianceRuleById(id: string) {
  return await prisma.complianceRule.findUnique({
    where: { id },
    include: {
      checks: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
}

/**
 * List compliance rules with filters
 */
export async function listComplianceRules(filters?: {
  category?: string;
  isActive?: boolean;
  page?: number;
  limit?: number;
}) {
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const skip = (page - 1) * limit;

  const [rules, total] = await Promise.all([
    prisma.complianceRule.findMany({
      where: {
        category: filters?.category,
        isActive: filters?.isActive,
      },
      include: {
        checks: {
          take: 1,
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.complianceRule.count({
      where: {
        category: filters?.category,
        isActive: filters?.isActive,
      },
    }),
  ]);

  return {
    data: rules,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Update compliance rule
 */
export async function updateComplianceRule(id: string, input: UpdateComplianceRuleInput) {
  try {
    const rule = await prisma.complianceRule.update({
      where: { id },
      data: {
        name: input.name,
        category: input.category,
        description: input.description,
        requirement: input.requirement,
        frequency: input.frequency,
        applicableProperties: input.applicableProperties,
      },
    });
    return rule;
  } catch (error: unknown) {
    const err = error as any;
    if (err.code === 'P2025') {
      throw new Error('Rule not found');
    }
    throw error;
  }
}

/**
 * Toggle rule active status
 */
export async function toggleComplianceRuleActive(id: string, isActive: boolean) {
  return await prisma.complianceRule.update({
    where: { id },
    data: { isActive },
  });
}

// ============================================================================
// Compliance Check Management
// ============================================================================

/**
 * Create a new compliance check
 */
export async function createComplianceCheck(input: CreateComplianceCheckInput) {
  const check = await prisma.complianceCheck.create({
    data: {
      ruleId: input.ruleId,
      propertyId: input.propertyId,
      checkDate: input.checkDate,
      performedById: input.performedById,
      status: input.status,
      findings: input.findings,
      evidence: input.evidence,
      dueDate: input.dueDate,
    },
    include: {
      rule: true,
      property: true,
      performedBy: { select: { id: true, name: true, email: true } },
    },
  });
  return check;
}

/**
 * Get compliance check by ID
 */
export async function getComplianceCheckById(id: string) {
  return await prisma.complianceCheck.findUnique({
    where: { id },
    include: {
      rule: true,
      property: true,
      performedBy: { select: { id: true, name: true, email: true } },
    },
  });
}

/**
 * List compliance checks with filters
 */
export async function listComplianceChecks(filters?: ComplianceCheckFilter) {
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const skip = (page - 1) * limit;

  const where: any = {};
  if (filters?.propertyId) where.propertyId = filters.propertyId;
  if (filters?.ruleId) where.ruleId = filters.ruleId;
  if (filters?.status) where.status = filters.status;

  if (filters?.startDate || filters?.endDate) {
    where.checkDate = {};
    if (filters.startDate) where.checkDate.gte = filters.startDate;
    if (filters.endDate) where.checkDate.lte = filters.endDate;
  }

  const [checks, total] = await Promise.all([
    prisma.complianceCheck.findMany({
      where,
      include: {
        rule: true,
        property: true,
        performedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { checkDate: 'desc' },
      skip,
      take: limit,
    }),
    prisma.complianceCheck.count({ where }),
  ]);

  return {
    data: checks,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get checks for a specific property
 */
export async function getChecksByProperty(propertyId: string, limit: number = 10) {
  return await prisma.complianceCheck.findMany({
    where: { propertyId },
    include: {
      rule: true,
      performedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { checkDate: 'desc' },
    take: limit,
  });
}

/**
 * Get overdue compliance checks
 */
export async function getOverdueChecks(asOfDate: Date = new Date()) {
  return await prisma.complianceCheck.findMany({
    where: {
      dueDate: {
        lt: asOfDate,
      },
      resolvedDate: null,
      status: {
        not: 'EXEMPTED',
      },
    },
    include: {
      rule: true,
      property: true,
      performedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { dueDate: 'asc' },
  });
}

/**
 * Update compliance check
 */
export async function updateComplianceCheck(id: string, input: UpdateComplianceCheckInput) {
  return await prisma.complianceCheck.update({
    where: { id },
    data: {
      status: input.status,
      findings: input.findings,
      evidence: input.evidence,
      remediation: input.remediation,
      resolvedDate: input.resolvedDate,
    },
    include: {
      rule: true,
      property: true,
      performedBy: { select: { id: true, name: true, email: true } },
    },
  });
}

// ============================================================================
// Compliance Score Calculation
// ============================================================================

/**
 * Calculate compliance score for a property
 */
export async function calculatePropertyComplianceScore(propertyId: string): Promise<ComplianceScore> {
  const checks = await prisma.complianceCheck.findMany({
    where: { propertyId },
  });

  const property = await prisma.property.findUnique({
    where: { id: propertyId },
    select: { name: true },
  });

  const totalChecks = checks.length;
  const passedChecks = checks.filter((c: any) => c.status === 'PASS').length;
  const failedChecks = checks.filter((c: any) => c.status === 'FAIL').length;
  const partialChecks = checks.filter((c: any) => c.status === 'PARTIAL').length;
  const exemptedChecks = checks.filter((c: any) => c.status === 'EXEMPTED').length;

  const scoringChecks = checks.filter((c: any) => c.status !== 'EXEMPTED');
  const score = scoringChecks.length > 0 ? (passedChecks / scoringChecks.length) * 100 : 0;

  let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
  if (score < 50) riskLevel = 'CRITICAL';
  else if (score < 70) riskLevel = 'HIGH';
  else if (score < 85) riskLevel = 'MEDIUM';

  return {
    propertyId,
    propertyName: property?.name || 'Unknown',
    score: Math.round(score * 10) / 10,
    totalChecks,
    passedChecks,
    failedChecks,
    partialChecks,
    exemptedChecks,
    riskLevel,
  };
}

/**
 * Calculate overall compliance score across all properties
 */
export async function calculateOverallComplianceScore(): Promise<number> {
  const allChecks = await prisma.complianceCheck.findMany({
    where: {
      status: { not: 'EXEMPTED' },
    },
  });

  if (allChecks.length === 0) return 0;

  const passedCount = allChecks.filter((c: any) => c.status === 'PASS').length;
  return Math.round((passedCount / allChecks.length) * 1000) / 10;
}

/**
 * Get properties at risk (below threshold)
 */
export async function getPropertiesAtRisk(threshold: number = 70): Promise<PropertyAtRisk[]> {
  const properties = await prisma.property.findMany({
    select: { id: true, name: true },
  });

  const atRiskProperties: PropertyAtRisk[] = [];

  for (const property of properties) {
    const score = await calculatePropertyComplianceScore(property.id);

    if (score.score < threshold) {
      const overdueChecks = await prisma.complianceCheck.count({
        where: {
          propertyId: property.id,
          dueDate: { lt: new Date() },
          resolvedDate: null,
          status: { not: 'EXEMPTED' },
        },
      });

      atRiskProperties.push({
        propertyId: property.id,
        propertyName: (property as any).name || 'Unknown',
        score: score.score,
        riskLevel: score.riskLevel,
        overdueCheckCount: overdueChecks,
        failedCheckCount: score.failedChecks,
      });
    }
  }

  return atRiskProperties.sort((a, b) => a.score - b.score);
}

// ============================================================================
// Compliance Dashboard
// ============================================================================

/**
 * Get comprehensive compliance dashboard data
 */
export async function getComplianceDashboard(): Promise<ComplianceDashboardData> {
  const overallScore = await calculateOverallComplianceScore();
  const properties = await prisma.property.findMany({
    select: { id: true },
  });
  const propertyCount = properties.length;
  const propertiesAtRisk = await getPropertiesAtRisk();

  const overdueChecks = await prisma.complianceCheck.count({
    where: {
      dueDate: { lt: new Date() },
      resolvedDate: null,
      status: { not: 'EXEMPTED' },
    },
  });

  const recentChecksData = await prisma.complianceCheck.findMany({
    where: { status: { not: 'EXEMPTED' } },
    include: {
      rule: { select: { name: true } },
      property: { select: { name: true } },
      performedBy: { select: { name: true } },
    },
    orderBy: { checkDate: 'desc' },
    take: 10,
  });

  const recentChecks = recentChecksData.map((check: any) => ({
    id: check.id,
    ruleId: check.ruleId,
    ruleName: check.rule.name,
    propertyId: check.propertyId,
    propertyName: check.property.name,
    checkDate: check.checkDate,
    status: check.status,
    performedBy: check.performedBy?.name || 'Unknown',
  }));

  // Generate trend data (last 30 days)
  const trendData: Array<{ date: Date; score: number }> = [];
  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    date.setHours(0, 0, 0, 0);

    const checksOnDate = await prisma.complianceCheck.findMany({
      where: {
        createdAt: {
          gte: date,
          lt: new Date(date.getTime() + 24 * 60 * 60 * 1000),
        },
        status: { not: 'EXEMPTED' },
      },
    });

    if (checksOnDate.length > 0) {
      const passedOnDate = checksOnDate.filter((c: any) => c.status === 'PASS').length;
      const score = Math.round((passedOnDate / checksOnDate.length) * 1000) / 10;
      trendData.push({ date, score });
    }
  }

  return {
    overallScore,
    propertyCount,
    propertiesAtRisk,
    overdueChecks,
    recentChecks,
    trendData,
  };
}

// ============================================================================
// Remediation Tracking
// ============================================================================

/**
 * Create a remediation plan for a failed check
 */
export async function createRemediationPlan(
  checkId: string,
  remediation: string,
  dueDate: Date
) {
  return await prisma.complianceCheck.update({
    where: { id: checkId },
    data: {
      remediation,
      dueDate,
      status: 'PARTIAL',
    },
    include: {
      rule: true,
      property: true,
    },
  });
}

/**
 * Resolve a remediation (mark check as resolved)
 */
export async function resolveRemediation(checkId: string) {
  return await prisma.complianceCheck.update({
    where: { id: checkId },
    data: {
      status: 'PASS',
      resolvedDate: new Date(),
    },
    include: {
      rule: true,
      property: true,
    },
  });
}

/**
 * Get remediation tracking for a property
 */
export async function getRemediationTrackingByProperty(propertyId: string) {
  return await prisma.complianceCheck.findMany({
    where: {
      propertyId,
      remediation: { not: null },
    },
    select: {
      id: true,
      rule: { select: { name: true } },
      remediation: true,
      dueDate: true,
      resolvedDate: true,
      status: true,
    },
    orderBy: { dueDate: 'asc' },
  });
}

// ============================================================================
// Auto-check Generation
// ============================================================================

/**
 * Auto-generate compliance checks from active rules
 */
export async function autoGenerateComplianceChecks(
  userId: string,
  checkDate: Date = new Date()
) {
  const activeRules = await prisma.complianceRule.findMany({
    where: { isActive: true },
  });

  const properties = await prisma.property.findMany({
    select: { id: true },
  });

  const createdChecks = [];

  for (const rule of activeRules) {
    const applicableProperties =
      rule.applicableProperties.length > 0
        ? rule.applicableProperties
        : properties.map((p: any) => p.id);

    for (const propertyId of applicableProperties) {
      const check = await prisma.complianceCheck.create({
        data: {
          ruleId: rule.id,
          propertyId,
          checkDate,
          performedById: userId,
          status: 'FAIL',
          dueDate: new Date(checkDate.getTime() + 30 * 24 * 60 * 60 * 1000),
        },
      });
      createdChecks.push(check);
    }
  }

  return createdChecks;
}

// Export service object
export const complianceService = {
  createComplianceRule,
  getComplianceRuleById,
  listComplianceRules,
  updateComplianceRule,
  toggleComplianceRuleActive,
  createComplianceCheck,
  getComplianceCheckById,
  listComplianceChecks,
  getChecksByProperty,
  getOverdueChecks,
  updateComplianceCheck,
  calculatePropertyComplianceScore,
  calculateOverallComplianceScore,
  getPropertiesAtRisk,
  getComplianceDashboard,
  createRemediationPlan,
  resolveRemediation,
  getRemediationTrackingByProperty,
  autoGenerateComplianceChecks,
};
