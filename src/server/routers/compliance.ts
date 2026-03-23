/**
 * Compliance Router
 *
 * tRPC router for compliance and audit management endpoints including:
 * - Compliance rule CRUD and management
 * - Compliance check creation and tracking
 * - Policy document management
 * - Compliance scoring and dashboard
 */

import { router, publicProcedure, adminProcedure, staffProcedure } from '@/server/trpc';
import { TRPCError } from '@trpc/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import {
  complianceService,
} from '@/server/services/compliance.service';
import {
  policyService,
} from '@/server/services/policy.service';
import { idSchema, paginationSchema } from '@/lib/validations';

// ============================================================================
// Validation Schemas
// ============================================================================

const complianceRuleCreateSchema = z.object({
  name: z.string().min(1, 'Rule name is required'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().optional(),
  requirement: z.string().min(1, 'Requirement is required'),
  frequency: z.string().optional(),
  applicableProperties: z.array(z.string()).optional(),
});

const complianceRuleUpdateSchema = z.object({
  name: z.string().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  requirement: z.string().optional(),
  frequency: z.string().optional(),
  applicableProperties: z.array(z.string()).optional(),
});

const complianceCheckCreateSchema = z.object({
  ruleId: z.string().cuid(),
  propertyId: z.string().cuid(),
  checkDate: z.coerce.date(),
  performedById: z.string().cuid(),
  status: z.enum(['PASS', 'FAIL', 'PARTIAL', 'EXEMPTED']),
  findings: z.string().optional(),
  evidence: z.record(z.unknown()).optional(),
  dueDate: z.coerce.date().optional(),
});

const complianceCheckUpdateSchema = z.object({
  status: z.enum(['PASS', 'FAIL', 'PARTIAL', 'EXEMPTED']).optional(),
  findings: z.string().optional(),
  evidence: z.record(z.unknown()).optional(),
  remediation: z.string().optional(),
  resolvedDate: z.coerce.date().optional(),
});

const complianceCheckFilterSchema = z.object({
  propertyId: z.string().cuid().optional(),
  ruleId: z.string().cuid().optional(),
  status: z.enum(['PASS', 'FAIL', 'PARTIAL', 'EXEMPTED']).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  ...paginationSchema.shape,
});

const policyDocumentCreateSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  content: z.string().min(1, 'Content is required'),
  category: z.string().min(1, 'Category is required'),
  effectiveDate: z.coerce.date(),
  expiryDate: z.coerce.date().optional(),
});

const policyDocumentUpdateSchema = z.object({
  title: z.string().optional(),
  content: z.string().optional(),
  category: z.string().optional(),
  effectiveDate: z.coerce.date().optional(),
  expiryDate: z.coerce.date().optional(),
});

const policyFilterSchema = z.object({
  category: z.string().optional(),
  status: z.string().optional(),
  effectiveDateFrom: z.coerce.date().optional(),
  effectiveDateTo: z.coerce.date().optional(),
  ...paginationSchema.shape,
});

// ============================================================================
// Router Definition
// ============================================================================

export const complianceRouter = router({
  // ============================================================================
  // Compliance Rules
  // ============================================================================

  /**
   * Create a new compliance rule
   */
  rule: {
    create: adminProcedure
      .input(complianceRuleCreateSchema)
      .mutation(async ({ input }) => {
        try {
          const rule = await complianceService.createComplianceRule(input);
          return rule;
        } catch (error) {
          if (error instanceof Error && error.message.includes('already exists')) {
            throw new TRPCError({
              code: 'CONFLICT',
              message: 'Rule with this name already exists',
            });
          }
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create compliance rule',
            cause: error,
          });
        }
      }),

    /**
     * Get compliance rule by ID
     */
    getById: publicProcedure.input(idSchema).query(async ({ input: ruleId }) => {
      const rule = await complianceService.getComplianceRuleById(ruleId);
      if (!rule) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Compliance rule not found',
        });
      }
      return rule;
    }),

    /**
     * List compliance rules with filters
     */
    list: publicProcedure
      .input(
        z.object({
          category: z.string().optional(),
          isActive: z.boolean().optional(),
          ...paginationSchema.shape,
        })
      )
      .query(async ({ input }) => {
        return await complianceService.listComplianceRules({
          category: input.category,
          isActive: input.isActive,
          page: input.page,
          limit: input.limit,
        });
      }),

    /**
     * Update compliance rule
     */
    update: adminProcedure
      .input(z.object({ id: idSchema, ...complianceRuleUpdateSchema.shape }))
      .mutation(async ({ input: updateInput }) => {
        const { id, ...updateData } = updateInput;
        try {
          const rule = await complianceService.updateComplianceRule(id, updateData);
          return rule;
        } catch (error) {
          if (error instanceof Error && error.message.includes('not found')) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Compliance rule not found',
            });
          }
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update compliance rule',
            cause: error,
          });
        }
      }),

    /**
     * Toggle rule active status
     */
    toggleActive: adminProcedure
      .input(z.object({ id: idSchema, isActive: z.boolean() }))
      .mutation(async ({ input }) => {
        try {
          const rule = await complianceService.toggleComplianceRuleActive(
            input.id,
            input.isActive
          );
          return rule;
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to toggle rule status',
            cause: error,
          });
        }
      }),
  },

  // ============================================================================
  // Compliance Checks
  // ============================================================================

  /**
   * Compliance checks namespace
   */
  check: {
    /**
     * Create a new compliance check
     */
    create: staffProcedure
      .input(complianceCheckCreateSchema)
      .mutation(async ({ input }) => {
        try {
          // Verify rule and property exist
          const [rule, property] = await Promise.all([
            prisma.complianceRule.findUnique({ where: { id: input.ruleId } }),
            prisma.property.findUnique({ where: { id: input.propertyId } }),
          ]);

          if (!rule || !property) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Rule or property not found',
            });
          }

          const check = await complianceService.createComplianceCheck(input);
          return check;
        } catch (error) {
          if (error instanceof TRPCError) throw error;
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create compliance check',
            cause: error,
          });
        }
      }),

    /**
     * Get compliance check by ID
     */
    getById: publicProcedure.input(idSchema).query(async ({ input: ctx }) => {
      const check = await complianceService.getComplianceCheckById(ctx);
      if (!check) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Compliance check not found',
        });
      }
      return check;
    }),

    /**
     * List compliance checks with filters
     */
    list: publicProcedure
      .input(complianceCheckFilterSchema)
      .query(async ({ input }) => {
        return await complianceService.listComplianceChecks({
          propertyId: input.propertyId,
          ruleId: input.ruleId,
          status: input.status,
          startDate: input.startDate,
          endDate: input.endDate,
          page: input.page,
          limit: input.limit,
        });
      }),

    /**
     * Get checks for a specific property
     */
    getByProperty: publicProcedure
      .input(z.object({ propertyId: idSchema, limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await complianceService.getChecksByProperty(input.propertyId, input.limit);
      }),

    /**
     * Get overdue checks
     */
    getOverdue: publicProcedure.query(async () => {
      return await complianceService.getOverdueChecks();
    }),

    /**
     * Update compliance check
     */
    update: staffProcedure
      .input(z.object({ id: idSchema, ...complianceCheckUpdateSchema.shape }))
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        try {
          const check = await complianceService.updateComplianceCheck(id, updateData);
          return check;
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update compliance check',
            cause: error,
          });
        }
      }),

    /**
     * Get compliance dashboard data
     */
    getDashboard: publicProcedure.query(async () => {
      try {
        return await complianceService.getComplianceDashboard();
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch compliance dashboard',
          cause: error,
        });
      }
    }),

    /**
     * Calculate compliance score for a property
     */
    score: publicProcedure.input(z.object({ propertyId: idSchema })).query(async ({ input }) => {
      try {
        const score = await complianceService.calculatePropertyComplianceScore(input.propertyId);
        return score;
      } catch (error) {
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to calculate compliance score',
          cause: error,
        });
      }
    }),

    /**
     * Create remediation plan
     */
    createRemediation: staffProcedure
      .input(
        z.object({
          checkId: idSchema,
          remediation: z.string().min(1),
          dueDate: z.coerce.date(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          return await complianceService.createRemediationPlan(
            input.checkId,
            input.remediation,
            input.dueDate
          );
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create remediation plan',
            cause: error,
          });
        }
      }),

    /**
     * Resolve remediation
     */
    resolveRemediation: staffProcedure
      .input(z.object({ checkId: idSchema }))
      .mutation(async ({ input }) => {
        try {
          return await complianceService.resolveRemediation(input.checkId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to resolve remediation',
            cause: error,
          });
        }
      }),

    /**
     * Get remediation tracking for property
     */
    getRemediationTracking: publicProcedure
      .input(z.object({ propertyId: idSchema }))
      .query(async ({ input }) => {
        try {
          return await complianceService.getRemediationTrackingByProperty(input.propertyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch remediation tracking',
            cause: error,
          });
        }
      }),
  },

  // ============================================================================
  // Policy Documents
  // ============================================================================

  /**
   * Policy documents namespace
   */
  policy: {
    /**
     * Create a new policy document
     */
    create: adminProcedure
      .input(policyDocumentCreateSchema)
      .mutation(async ({ input, ctx: { user } }) => {
        try {
          const policy = await policyService.createPolicyDocument({
            ...input,
            approvedById: (user as any).id,
          });
          return policy;
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to create policy document',
            cause: error,
          });
        }
      }),

    /**
     * Get policy document by ID
     */
    getById: publicProcedure.input(idSchema).query(async ({ input }) => {
      const policy = await policyService.getPolicyDocumentById(input);
      if (!policy) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Policy document not found',
        });
      }
      return policy;
    }),

    /**
     * List policy documents with filters
     */
    list: publicProcedure
      .input(policyFilterSchema)
      .query(async ({ input }) => {
        return await policyService.listPolicyDocuments({
          category: input.category,
          status: input.status,
          effectiveDateFrom: input.effectiveDateFrom,
          effectiveDateTo: input.effectiveDateTo,
          page: input.page,
          limit: input.limit,
        });
      }),

    /**
     * Get policies by category
     */
    getByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        return await policyService.getPoliciesByCategory(input.category);
      }),

    /**
     * Update policy document
     */
    update: adminProcedure
      .input(z.object({ id: idSchema, ...policyDocumentUpdateSchema.shape }))
      .mutation(async ({ input }) => {
        const { id, ...updateData } = input;
        try {
          const policy = await policyService.updatePolicyDocument(id, updateData);
          return policy;
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update policy document',
            cause: error,
          });
        }
      }),

    /**
     * Publish policy version
     */
    publish: adminProcedure
      .input(z.object({ id: idSchema }))
      .mutation(async ({ input, ctx: { user } }) => {
        try {
          const policy = await policyService.publishPolicyVersion(input.id, (user as any).id);
          return policy;
        } catch (error) {
          if (error instanceof Error && error.message.includes('not found')) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Policy not found',
            });
          }
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to publish policy',
            cause: error,
          });
        }
      }),

    /**
     * Archive policy document
     */
    archive: adminProcedure
      .input(z.object({ id: idSchema }))
      .mutation(async ({ input }) => {
        try {
          return await policyService.archivePolicyDocument(input.id);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to archive policy',
            cause: error,
          });
        }
      }),

    /**
     * Get policy version history
     */
    getVersionHistory: publicProcedure
      .input(z.object({ title: z.string(), category: z.string() }))
      .query(async ({ input }) => {
        return await policyService.getPolicyVersionHistory(input.title, input.category);
      }),

    /**
     * Acknowledge policy document
     */
    acknowledge: staffProcedure
      .input(z.object({ policyId: idSchema }))
      .mutation(async ({ input, ctx }) => {
        try {
          return await policyService.acknowledgePolicyDocument(input.policyId, (ctx as any).user.id);
        } catch (error) {
          if (error instanceof Error && error.message.includes('not found')) {
            throw new TRPCError({
              code: 'NOT_FOUND',
              message: 'Policy not found',
            });
          }
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to acknowledge policy',
            cause: error,
          });
        }
      }),

    /**
     * Get policy acknowledgements
     */
    getAcknowledgements: adminProcedure
      .input(z.object({ policyId: idSchema }))
      .query(async ({ input }) => {
        try {
          return await policyService.getPolicyAcknowledgements(input.policyId);
        } catch (error) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to fetch acknowledgements',
            cause: error,
          });
        }
      }),

    /**
     * Get all policy categories
     */
    getCategories: publicProcedure.query(async () => {
      return await policyService.getAllPolicyCategories();
    }),

    /**
     * Get category statistics
     */
    getCategoryStats: publicProcedure.query(async () => {
      return await policyService.getCategoryStatistics();
    }),

    /**
     * Search policies
     */
    search: publicProcedure
      .input(z.object({ searchTerm: z.string() }))
      .query(async ({ input }) => {
        return await policyService.searchPolicies(input.searchTerm);
      }),

    /**
     * Get expiring policies
     */
    getExpiring: adminProcedure
      .input(z.object({ daysThreshold: z.number().optional() }))
      .query(async ({ input }) => {
        return await policyService.getExpiringPolicies(input.daysThreshold);
      }),

    /**
     * Get policy statistics
     */
    getStatistics: adminProcedure.query(async () => {
      return await policyService.getPolicyStatistics();
    }),
  },
});

export type ComplianceRouter = typeof complianceRouter;
