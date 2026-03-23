import { prisma } from '@/lib/prisma';
import type { SecurityIncident, IncidentType, SeverityLevel } from '@prisma/client';

/**
 * Incident Service Layer
 * Handles security incident reporting, tracking, and management
 */

export class IncidentService {
  /**
   * Report a new security incident
   */
  static async reportIncident(data: {
    propertyId: string;
    reportedById: string;
    type: IncidentType;
    severity?: SeverityLevel;
    description: string;
    location?: string;
    witnesses?: Array<{ name: string; contact?: string }>;
  }): Promise<SecurityIncident> {
    // Auto-classify severity if not provided
    let severity = data.severity || 'MEDIUM';
    if (['THEFT', 'SAFETY_HAZARD'].includes(data.type)) {
      severity = 'HIGH';
    }

    return prisma.securityIncident.create({
      data: {
        propertyId: data.propertyId,
        reportedById: data.reportedById,
        type: data.type,
        severity,
        description: data.description,
        location: data.location || null,
        witnesses: data.witnesses ? JSON.stringify(data.witnesses) : null,
        status: 'OPEN',
      },
    });
  }

  /**
   * Get incident by ID
   */
  static async getIncidentById(incidentId: string): Promise<SecurityIncident | null> {
    return prisma.securityIncident.findUnique({
      where: { id: incidentId },
      include: {
        property: {
          select: {
            id: true,
            name: true,
          },
        },
        reportedBy: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  /**
   * List incidents with filtering and pagination
   */
  static async listIncidents(
    filters?: {
      propertyId?: string;
      type?: IncidentType;
      severity?: SeverityLevel;
      status?: string;
      page?: number;
      limit?: number;
    }
  ): Promise<{
    items: SecurityIncident[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
      hasMore: boolean;
    };
  }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const whereClause: Record<string, any> = {};
    if (filters?.propertyId) whereClause.propertyId = filters.propertyId;
    if (filters?.type) whereClause.type = filters.type;
    if (filters?.severity) whereClause.severity = filters.severity;
    if (filters?.status) whereClause.status = filters.status;

    const [items, total] = await Promise.all([
      prisma.securityIncident.findMany({
        where: whereClause,
        orderBy: {
          createdAt: 'desc',
        },
        take: limit,
        skip,
        include: {
          property: {
            select: {
              id: true,
              name: true,
            },
          },
          reportedBy: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      }),
      prisma.securityIncident.count({
        where: whereClause,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      items,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }

  /**
   * Update incident status
   */
  static async updateIncidentStatus(
    incidentId: string,
    status: 'OPEN' | 'INVESTIGATING' | 'RESOLVED'
  ): Promise<SecurityIncident> {
    const data: any = {
      status,
    };

    if (status === 'RESOLVED') {
      data.resolvedAt = new Date();
    }

    return prisma.securityIncident.update({
      where: { id: incidentId },
      data,
    });
  }

  /**
   * Update incident with actions taken
   */
  static async updateIncidentActions(
    incidentId: string,
    actionsTaken: string
  ): Promise<SecurityIncident> {
    return prisma.securityIncident.update({
      where: { id: incidentId },
      data: {
        actionsTaken,
      },
    });
  }

  /**
   * Get incident statistics by property/type/severity
   */
  static async getIncidentStats(propertyId?: string): Promise<{
    totalIncidents: number;
    byStatus: Record<string, number>;
    bySeverity: Record<string, number>;
    byType: Record<string, number>;
    averageResolutionTime: number; // in hours
  }> {
    const whereClause = propertyId ? { propertyId } : {};

    // Get all incidents
    const incidents = await prisma.securityIncident.findMany({
      where: whereClause,
      select: {
        id: true,
        status: true,
        severity: true,
        type: true,
        createdAt: true,
        resolvedAt: true,
      },
    });

    // Count by status
    const byStatus: Record<string, number> = {};
    incidents.forEach((i) => {
      byStatus[i.status] = (byStatus[i.status] || 0) + 1;
    });

    // Count by severity
    const bySeverity: Record<string, number> = {};
    incidents.forEach((i) => {
      bySeverity[i.severity] = (bySeverity[i.severity] || 0) + 1;
    });

    // Count by type
    const byType: Record<string, number> = {};
    incidents.forEach((i) => {
      byType[i.type] = (byType[i.type] || 0) + 1;
    });

    // Calculate average resolution time
    let totalResolutionTime = 0;
    let resolvedCount = 0;

    incidents.forEach((i) => {
      if (i.resolvedAt && i.status === 'RESOLVED') {
        const resolutionTime =
          i.resolvedAt.getTime() - i.createdAt.getTime();
        totalResolutionTime += resolutionTime;
        resolvedCount++;
      }
    });

    const averageResolutionTime =
      resolvedCount > 0 ? totalResolutionTime / resolvedCount / (1000 * 60 * 60) : 0;

    return {
      totalIncidents: incidents.length,
      byStatus,
      bySeverity,
      byType,
      averageResolutionTime: Math.round(averageResolutionTime),
    };
  }
}
