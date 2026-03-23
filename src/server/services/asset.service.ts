/**
 * Asset Service Layer
 *
 * Handles all business logic for asset management including:
 * - Asset CRUD operations
 * - Warranty tracking and expiry alerts
 * - Condition assessment and lifecycle tracking
 * - Asset filtering and analytics
 */

import { prisma } from '@/lib/prisma';
import type { Prisma, Asset } from '@prisma/client';

/**
 * Asset creation input
 */
export interface CreateAssetInput {
  propertyId: string;
  roomId?: string;
  name: string;
  category: string;
  serialNumber?: string;
  purchaseDate?: Date;
  warrantyExpiry?: Date;
  condition?: string;
  value?: number;
}

/**
 * Asset update input
 */
export interface UpdateAssetInput {
  name?: string;
  category?: string;
  serialNumber?: string;
  purchaseDate?: Date;
  warrantyExpiry?: Date;
  condition?: string;
  lastInspection?: Date;
  value?: number;
}

/**
 * Asset filter options
 */
export interface AssetFilter {
  propertyId?: string;
  roomId?: string;
  category?: string;
  condition?: string;
  warrantyExpiryBefore?: Date;
  warrantyExpiryAfter?: Date;
  page?: number;
  limit?: number;
}

/**
 * Asset condition enum
 */
export enum AssetCondition {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  NEEDS_REPAIR = 'NEEDS_REPAIR',
}

/**
 * Warranty alert
 */
export interface WarrantyAlert {
  assetId: string;
  name: string;
  category: string;
  warrantyExpiry: Date;
  daysUntilExpiry: number;
  property: {
    id: string;
    name: string;
  };
  room?: {
    id: string;
    name: string;
  };
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Asset Service
 */
export class AssetService {
  /**
   * Create a new asset
   */
  async createAsset(input: CreateAssetInput): Promise<Asset> {
    return prisma.asset.create({
      data: {
        propertyId: input.propertyId,
        roomId: input.roomId,
        name: input.name,
        category: input.category,
        serialNumber: input.serialNumber,
        purchaseDate: input.purchaseDate,
        warrantyExpiry: input.warrantyExpiry,
        condition: input.condition || AssetCondition.GOOD,
        value: input.value,
      },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Get asset by ID
   */
  async getById(id: string): Promise<Asset | null> {
    return prisma.asset.findUnique({
      where: { id },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Update asset
   */
  async updateAsset(id: string, input: UpdateAssetInput): Promise<Asset> {
    return prisma.asset.update({
      where: { id },
      data: input,
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Update asset condition
   */
  async updateCondition(id: string, condition: AssetCondition): Promise<Asset> {
    return prisma.asset.update({
      where: { id },
      data: {
        condition,
        lastInspection: new Date(),
      },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * Delete asset
   */
  async deleteAsset(id: string): Promise<Asset> {
    return prisma.asset.delete({
      where: { id },
      include: {
        property: true,
        room: true,
      },
    });
  }

  /**
   * List assets with filtering and pagination
   */
  async listAssets(filter: AssetFilter) {
    const {
      propertyId,
      roomId,
      category,
      condition,
      warrantyExpiryBefore,
      warrantyExpiryAfter,
      page = 1,
      limit = 20,
    } = filter;

    const where: Prisma.AssetWhereInput = {};

    if (propertyId) where.propertyId = propertyId;
    if (roomId) where.roomId = roomId;
    if (category) where.category = category;
    if (condition) where.condition = condition;

    if (warrantyExpiryBefore || warrantyExpiryAfter) {
      where.warrantyExpiry = {};
      if (warrantyExpiryBefore) (where.warrantyExpiry as any).lte = warrantyExpiryBefore;
      if (warrantyExpiryAfter) (where.warrantyExpiry as any).gte = warrantyExpiryAfter;
    }

    const [assets, total] = await Promise.all([
      prisma.asset.findMany({
        where,
        include: {
          property: true,
          room: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.asset.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      assets,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Get assets with expiring warranties (within 30 days)
   */
  async getExpiringWarranties(propertyId?: string, daysUntilExpiry: number = 30): Promise<WarrantyAlert[]> {
    const now = new Date();
    const futureDate = new Date(now.getTime() + daysUntilExpiry * 24 * 60 * 60 * 1000);

    const where: Prisma.AssetWhereInput = {
      warrantyExpiry: {
        lte: futureDate,
        gt: now,
      },
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    const assets = await prisma.asset.findMany({
      where,
      include: {
        property: true,
        room: true,
      },
      orderBy: { warrantyExpiry: 'asc' },
    });

    return assets.map((asset) => ({
      assetId: asset.id,
      name: asset.name,
      category: asset.category,
      warrantyExpiry: asset.warrantyExpiry!,
      daysUntilExpiry: Math.floor(
        (asset.warrantyExpiry!.getTime() - now.getTime()) / (24 * 60 * 60 * 1000),
      ),
      property: {
        id: asset.property.id,
        name: asset.property.name,
      },
      room: asset.room
        ? {
          id: asset.room.id,
          name: asset.room.name,
        }
        : undefined,
    }));
  }

  /**
   * Get expired warranty assets
   */
  async getExpiredWarranties(propertyId?: string): Promise<Asset[]> {
    const now = new Date();

    const where: Prisma.AssetWhereInput = {
      warrantyExpiry: {
        lt: now,
      },
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    return prisma.asset.findMany({
      where,
      include: {
        property: true,
        room: true,
      },
      orderBy: { warrantyExpiry: 'asc' },
    });
  }

  /**
   * Get assets by condition status
   */
  async getAssetsByCondition(
    propertyId: string,
    condition: AssetCondition,
  ): Promise<Asset[]> {
    return prisma.asset.findMany({
      where: {
        propertyId,
        condition,
      },
      include: {
        property: true,
        room: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Get assets needing inspection (last inspection > 6 months ago)
   */
  async getAssetsNeedingInspection(propertyId?: string): Promise<Asset[]> {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const where: Prisma.AssetWhereInput = {
      $or: [
        { lastInspection: { lt: sixMonthsAgo } },
        { lastInspection: null },
      ],
    };

    if (propertyId) {
      where.propertyId = propertyId;
    }

    return prisma.asset.findMany({
      where,
      include: {
        property: true,
        room: true,
      },
      orderBy: { lastInspection: 'asc' },
    });
  }

  /**
   * Get asset statistics for a property
   */
  async getPropertyAssetStatistics(propertyId: string) {
    const [
      total,
      byCondition,
      warrantyCoverage,
      needsInspection,
      totalValue,
    ] = await Promise.all([
      prisma.asset.count({ where: { propertyId } }),
      prisma.asset.groupBy({
        by: ['condition'],
        where: { propertyId },
        _count: true,
      }),
      prisma.asset.count({
        where: {
          propertyId,
          warrantyExpiry: { gt: new Date() },
        },
      }),
      prisma.asset.count({
        where: {
          propertyId,
          lastInspection: null,
        },
      }),
      prisma.asset.aggregate({
        where: { propertyId },
        _sum: { value: true },
      }),
    ]);

    const conditionMap: Record<string, number> = {};
    for (const item of byCondition) {
      if (item.condition) {
        conditionMap[item.condition] = item._count;
      }
    }

    return {
      total,
      byCondition: conditionMap,
      underWarranty: warrantyCoverage,
      needsInspection,
      totalValue: totalValue._sum?.value || 0,
      warrantyPercentage: total > 0 ? Math.round((warrantyCoverage / total) * 100) : 0,
    };
  }

  /**
   * Depreciate asset value
   */
  async getDepreciatedValue(asset: Asset, yearsToDepreciate?: number): Promise<number> {
    if (!asset.value || !asset.purchaseDate) {
      return asset.value || 0;
    }

    // Linear depreciation: 20% per year
    const depreciationRate = 0.2;
    const purchaseDate = new Date(asset.purchaseDate);
    const now = new Date();
    const ageInYears = (now.getTime() - purchaseDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000);

    let years = ageInYears;
    if (yearsToDepreciate !== undefined) {
      years = yearsToDepreciate;
    }

    const remainingValue = asset.value * Math.max(0, 1 - depreciationRate * years);
    return Math.max(0, remainingValue);
  }

  /**
   * Get assets by category
   */
  async getAssetsByCategory(propertyId: string): Promise<Record<string, number>> {
    const result = await prisma.asset.groupBy({
      by: ['category'],
      where: { propertyId },
      _count: true,
    });

    const categoryMap: Record<string, number> = {};
    for (const item of result) {
      if (item.category) {
        categoryMap[item.category] = item._count;
      }
    }

    return categoryMap;
  }
}

// Export singleton instance
export const assetService = new AssetService();
