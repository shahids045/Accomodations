import { prisma } from '@/lib/prisma';
import { Booking } from '@prisma/client';
import type { EmployeeProfile } from '@prisma/client';

/**
 * Employee Service Layer
 * Handles all employee profile and entitlement-related operations
 */

export class EmployeeService {
  /**
   * Get full employee profile with entitlement balance
   */
  static async getEmployeeProfile(userId: string): Promise<EmployeeProfile | null> {
    return prisma.employeeProfile.findUnique({
      where: { userId },
    });
  }

  /**
   * Update employee profile fields
   */
  static async updateEmployeeProfile(
    userId: string,
    data: Partial<Omit<EmployeeProfile, 'id' | 'userId' | 'createdAt' | 'updatedAt'>>
  ): Promise<EmployeeProfile> {
    return prisma.employeeProfile.update({
      where: { userId },
      data: {
        ...data,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Get current night entitlement remaining
   */
  static async getEntitlementBalance(userId: string): Promise<{
    balance: number;
    used: number;
    total: number;
  } | null> {
    const profile = await prisma.employeeProfile.findUnique({
      where: { userId },
      select: {
        entitlementBalance: true,
        entitlementUsed: true,
      },
    });

    if (!profile) return null;

    const total = profile.entitlementBalance + profile.entitlementUsed;

    return {
      balance: profile.entitlementBalance,
      used: profile.entitlementUsed,
      total,
    };
  }

  /**
   * Get entitlement history with booking details
   */
  static async getEntitlementHistory(
    userId: string,
    limit: number = 50
  ): Promise<
    Array<{
      bookingId: string;
      checkIn: Date;
      checkOut: Date;
      nightsUsed: number;
      propertyName: string;
      status: string;
      createdAt: Date;
    }>
  > {
    const bookings = await prisma.booking.findMany({
      where: {
        userId,
        status: 'COMPLETED',
      },
      select: {
        id: true,
        checkIn: true,
        checkOut: true,
        status: true,
        createdAt: true,
        property: {
          select: {
            name: true,
          },
        },
      },
      orderBy: {
        checkOut: 'desc',
      },
      take: limit,
    });

    return bookings.map((booking) => {
      const nightsUsed = Math.ceil(
        (booking.checkOut.getTime() - booking.checkIn.getTime()) / (1000 * 60 * 60 * 24)
      );

      return {
        bookingId: booking.id,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        nightsUsed,
        propertyName: booking.property.name,
        status: booking.status,
        createdAt: booking.createdAt,
      };
    });
  }

  /**
   * Sync employee data from HCM system (stub for integration)
   */
  static async syncFromHCM(employeeId: string): Promise<{
    success: boolean;
    message: string;
  }> {
    // TODO: Implement actual HCM integration
    // This would typically:
    // 1. Call HCM API with employeeId
    // 2. Fetch updated profile data (department, grade, etc.)
    // 3. Update EmployeeProfile record
    // 4. Recalculate entitlements based on new grade/service

    return {
      success: true,
      message: `HCM sync initiated for employee ${employeeId}`,
    };
  }

  /**
   * Get list of team members (direct reports) for a manager
   */
  static async getTeamMembers(
    managerId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<
    Array<{
      id: string;
      userId: string;
      employeeId: string;
      name: string | null;
      email: string | null;
      image: string | null;
      department: string;
      gradeLevel: string;
      entitlementBalance: number;
      entitlementUsed: number;
    }>
  > {
    const teamMembers = await prisma.employeeProfile.findMany({
      where: {
        managerId,
        isActive: true,
      },
      select: {
        id: true,
        userId: true,
        employeeId: true,
        department: true,
        gradeLevel: true,
        entitlementBalance: true,
        entitlementUsed: true,
        user: {
          select: {
            name: true,
            email: true,
            image: true,
          },
        },
      },
      orderBy: {
        user: {
          name: 'asc',
        },
      },
      take: limit,
      skip: offset,
    });

    return teamMembers.map((member) => ({
      id: member.id,
      userId: member.userId,
      employeeId: member.employeeId,
      name: member.user?.name || null,
      email: member.user?.email || null,
      image: member.user?.image || null,
      department: member.department,
      gradeLevel: member.gradeLevel,
      entitlementBalance: member.entitlementBalance,
      entitlementUsed: member.entitlementUsed,
    }));
  }

  /**
   * Get department statistics and utilization metrics
   */
  static async getDepartmentStats(department: string): Promise<{
    totalEmployees: number;
    activeEmployees: number;
    totalEntitlement: number;
    totalUsed: number;
    averageUtilization: number;
    topUtilizers: Array<{
      name: string;
      email: string;
      used: number;
      balance: number;
      utilizationRate: number;
    }>;
  }> {
    const employees = await prisma.employeeProfile.findMany({
      where: {
        department,
      },
      select: {
        employeeId: true,
        entitlementBalance: true,
        entitlementUsed: true,
        isActive: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    const activeEmployees = employees.filter((e) => e.isActive).length;
    const totalEmployees = employees.length;
    const totalEntitlement = employees.reduce((sum, e) => sum + e.entitlementBalance + e.entitlementUsed, 0);
    const totalUsed = employees.reduce((sum, e) => sum + e.entitlementUsed, 0);
    const averageUtilization = totalEntitlement > 0 ? (totalUsed / totalEntitlement) * 100 : 0;

    // Get top 5 utilizers
    const topUtilizers = employees
      .map((emp) => {
        const total = emp.entitlementBalance + emp.entitlementUsed;
        const utilizationRate = total > 0 ? (emp.entitlementUsed / total) * 100 : 0;

        return {
          name: emp.user?.name || 'Unknown',
          email: emp.user?.email || '',
          used: emp.entitlementUsed,
          balance: emp.entitlementBalance,
          utilizationRate,
        };
      })
      .sort((a, b) => b.used - a.used)
      .slice(0, 5);

    return {
      totalEmployees,
      activeEmployees,
      totalEntitlement,
      totalUsed,
      averageUtilization: Math.round(averageUtilization * 100) / 100,
      topUtilizers,
    };
  }
}
