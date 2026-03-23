/**
 * Policy Service Layer
 *
 * Handles all business logic for policy document management including:
 * - Policy document CRUD with versioning
 * - Publish new version and archive previous
 * - Policy acknowledgement tracking
 * - Category management
 * - Policy search and filtering
 * - Expiry alerts
 */

import { prisma } from '@/lib/prisma';

// ============================================================================
// Type Definitions
// ============================================================================

export interface CreatePolicyDocumentInput {
  title: string;
  content: string;
  category: string;
  effectiveDate: Date;
  expiryDate?: Date;
  approvedById: string;
}

export interface UpdatePolicyDocumentInput {
  title?: string;
  content?: string;
  category?: string;
  effectiveDate?: Date;
  expiryDate?: Date;
}

export interface PolicyFilter {
  category?: string;
  status?: string;
  effectiveDateFrom?: Date;
  effectiveDateTo?: Date;
  page?: number;
  limit?: number;
}

export interface PolicyAcknowledgement {
  policyId: string;
  userId: string;
  acknowledgedAt: Date;
  userName?: string;
  userEmail?: string;
}

// ============================================================================
// Policy Document Management
// ============================================================================

/**
 * Create a new policy document (draft version)
 */
export async function createPolicyDocument(input: CreatePolicyDocumentInput) {
  // Check if policy with this title and category exists
  const existingPolicy = await prisma.policyDocument.findFirst({
    where: {
      title: input.title,
      category: input.category,
      status: 'ACTIVE',
    },
  });

  const version = existingPolicy ? '2.0' : '1.0';

  const policy = await prisma.policyDocument.create({
    data: {
      title: input.title,
      version,
      content: input.content,
      category: input.category,
      effectiveDate: input.effectiveDate,
      expiryDate: input.expiryDate,
      approvedById: input.approvedById,
      status: 'DRAFT',
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
  });

  return policy;
}

/**
 * Get policy document by ID
 */
export async function getPolicyDocumentById(id: string) {
  return await prisma.policyDocument.findUnique({
    where: { id },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
  });
}

/**
 * List policy documents with filters
 */
export async function listPolicyDocuments(filters?: PolicyFilter) {
  const page = filters?.page || 1;
  const limit = filters?.limit || 20;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (filters?.category) where.category = filters.category;
  if (filters?.status) where.status = filters.status;

  if (filters?.effectiveDateFrom || filters?.effectiveDateTo) {
    where.effectiveDate = {};
    if (filters.effectiveDateFrom) where.effectiveDate.gte = filters.effectiveDateFrom;
    if (filters.effectiveDateTo) where.effectiveDate.lte = filters.effectiveDateTo;
  }

  const [policies, total] = await Promise.all([
    prisma.policyDocument.findMany({
      where,
      include: {
        approvedBy: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.policyDocument.count({ where }),
  ]);

  return {
    data: policies,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit),
    },
  };
}

/**
 * Get policies by category
 */
export async function getPoliciesByCategory(category: string) {
  return await prisma.policyDocument.findMany({
    where: {
      category,
      status: 'ACTIVE',
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { effectiveDate: 'desc' },
  });
}

/**
 * Update policy document
 */
export async function updatePolicyDocument(id: string, input: UpdatePolicyDocumentInput) {
  return await prisma.policyDocument.update({
    where: { id },
    data: {
      title: input.title,
      content: input.content,
      category: input.category,
      effectiveDate: input.effectiveDate,
      expiryDate: input.expiryDate,
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
  });
}

/**
 * Publish a new version of the policy
 * Archives the current active version and activates the new one
 */
export async function publishPolicyVersion(id: string, publishedBy: string) {
  const policy = await prisma.policyDocument.findUnique({
    where: { id },
  });

  if (!policy) {
    throw new Error('Policy not found');
  }

  // Archive previous versions of the same policy
  await prisma.policyDocument.updateMany({
    where: {
      title: policy.title,
      category: policy.category,
      status: 'ACTIVE',
      id: { not: id },
    },
    data: { status: 'ARCHIVED' },
  });

  // Activate the current version
  const publishedPolicy = await prisma.policyDocument.update({
    where: { id },
    data: {
      status: 'ACTIVE',
      approvedById: publishedBy,
      updatedAt: new Date(),
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
  });

  return publishedPolicy;
}

/**
 * Archive a policy document
 */
export async function archivePolicyDocument(id: string) {
  return await prisma.policyDocument.update({
    where: { id },
    data: { status: 'ARCHIVED' },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
  });
}

/**
 * Get version history for a policy
 */
export async function getPolicyVersionHistory(title: string, category: string) {
  return await prisma.policyDocument.findMany({
    where: {
      title,
      category,
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
  });
}

// ============================================================================
// Policy Acknowledgement Tracking
// ============================================================================

/**
 * Track policy acknowledgement (user has read/signed policy)
 */
export async function acknowledgePolicyDocument(policyId: string, userId: string) {
  // Check if policy exists
  const policy = await prisma.policyDocument.findUnique({
    where: { id: policyId },
  });

  if (!policy) {
    throw new Error('Policy not found');
  }

  // For now, we'll store this in a simple way
  // In a real system, you might want a separate PolicyAcknowledgement model
  const acknowledgement = {
    policyId,
    userId,
    acknowledgedAt: new Date(),
  };

  return acknowledgement;
}

/**
 * Get policy acknowledgements
 */
export async function getPolicyAcknowledgements(policyId: string) {
  const policy = await prisma.policyDocument.findUnique({
    where: { id: policyId },
  });

  if (!policy) {
    throw new Error('Policy not found');
  }

  // Count users who have viewed/acknowledged the policy
  // This would be better with a dedicated PolicyAcknowledgement model
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
    },
  });

  return {
    policyId,
    policyTitle: policy.title,
    totalUsers: users.length,
    acknowledgedCount: 0, // Placeholder - would track real acknowledgements
    percentage: 0, // Placeholder
    users: users.map((u: any) => ({
      userId: u.id,
      name: u.name,
      email: u.email,
      acknowledged: false, // Placeholder
      acknowledgedAt: null,
    })),
  };
}

// ============================================================================
// Category Management
// ============================================================================

/**
 * Get all policy categories
 */
export async function getAllPolicyCategories() {
  const policies = await prisma.policyDocument.findMany({
    select: { category: true },
    distinct: ['category'],
    orderBy: { category: 'asc' },
  });

  return policies.map((p: any) => p.category);
}

/**
 * Get category statistics
 */
export async function getCategoryStatistics() {
  const categories = await getAllPolicyCategories();
  const stats = [];

  for (const cat of categories) {
    const count = await prisma.policyDocument.count({
      where: { category: cat, status: 'ACTIVE' },
    });

    stats.push({
      category: cat,
      activePolicies: count,
    });
  }

  return stats;
}

// ============================================================================
// Policy Search and Filtering
// ============================================================================

/**
 * Search policies by title or content
 */
export async function searchPolicies(searchTerm: string) {
  return await prisma.policyDocument.findMany({
    where: {
      OR: [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { content: { contains: searchTerm, mode: 'insensitive' } },
      ],
      status: 'ACTIVE',
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
}

/**
 * Get expiring policies (nearing end date)
 */
export async function getExpiringPolicies(daysThreshold: number = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + daysThreshold);

  return await prisma.policyDocument.findMany({
    where: {
      status: 'ACTIVE',
      expiryDate: {
        lte: futureDate,
        gte: new Date(),
      },
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { expiryDate: 'asc' },
  });
}

/**
 * Get expired policies
 */
export async function getExpiredPolicies() {
  return await prisma.policyDocument.findMany({
    where: {
      status: 'ACTIVE',
      expiryDate: {
        lt: new Date(),
      },
    },
    include: {
      approvedBy: { select: { id: true, name: true, email: true } },
    },
    orderBy: { expiryDate: 'desc' },
  });
}

// ============================================================================
// Policy Statistics
// ============================================================================

/**
 * Get policy dashboard statistics
 */
export async function getPolicyStatistics() {
  const activePolicies = await prisma.policyDocument.count({
    where: { status: 'ACTIVE' },
  });

  const archivedPolicies = await prisma.policyDocument.count({
    where: { status: 'ARCHIVED' },
  });

  const expiringPolicies = await getExpiringPolicies();
  const expiredPolicies = await getExpiredPolicies();

  const categories = await getAllPolicyCategories();

  return {
    activePolicies,
    archivedPolicies,
    expiringPolicies: expiringPolicies.length,
    expiredPolicies: expiredPolicies.length,
    categoriesCount: categories.length,
    categories,
  };
}

// Export service object
export const policyService = {
  createPolicyDocument,
  getPolicyDocumentById,
  listPolicyDocuments,
  getPoliciesByCategory,
  updatePolicyDocument,
  publishPolicyVersion,
  archivePolicyDocument,
  getPolicyVersionHistory,
  acknowledgePolicyDocument,
  getPolicyAcknowledgements,
  getAllPolicyCategories,
  getCategoryStatistics,
  searchPolicies,
  getExpiringPolicies,
  getExpiredPolicies,
  getPolicyStatistics,
};
