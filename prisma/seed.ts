/**
 * Database Seed Script
 *
 * Comprehensive seed script for the AMS system that creates:
 * - Sample users (admin, manager, employee)
 * - Properties with rooms
 * - Bookings with various statuses
 * - Work orders
 * - Department and employee profiles
 * - Other sample data
 *
 * Usage: npx prisma db seed
 * This script is idempotent and uses upsert operations
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Hash a password using bcryptjs
 */
async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

/**
 * Generate a random date within a range
 */
function getRandomDate(start: Date, end: Date): Date {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
}

/**
 * Generate a random number within a range
 */
function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ============================================================================
// Main Seed Function
// ============================================================================

async function main() {
  console.log('Starting database seed...');

  try {
    // ========================================================================
    // 1. Create Users
    // ========================================================================
    console.log('Creating users...');

    const adminPassword = await hashPassword('admin@password123');
    const managerPassword = await hashPassword('manager@password123');
    const employeePassword = await hashPassword('employee@password123');

    const adminUser = await prisma.user.upsert({
      where: { email: 'admin@ams.local' },
      update: {},
      create: {
        name: 'Admin User',
        email: 'admin@ams.local',
        password: adminPassword,
        emailVerified: new Date(),
      },
    });

    const managerUser = await prisma.user.upsert({
      where: { email: 'manager@ams.local' },
      update: {},
      create: {
        name: 'Property Manager',
        email: 'manager@ams.local',
        password: managerPassword,
        emailVerified: new Date(),
      },
    });

    const employeeUser = await prisma.user.upsert({
      where: { email: 'employee@ams.local' },
      update: {},
      create: {
        name: 'Staff Employee',
        email: 'employee@ams.local',
        password: employeePassword,
        emailVerified: new Date(),
      },
    });

    console.log('Created users:');
    console.log(`  - Admin: ${adminUser.email}`);
    console.log(`  - Manager: ${managerUser.email}`);
    console.log(`  - Employee: ${employeeUser.email}`);

    // ========================================================================
    // 2. Create Employee Profiles
    // ========================================================================
    console.log('Creating employee profiles...');

    await prisma.employeeProfile.upsert({
      where: { userId: managerUser.id },
      update: {},
      create: {
        userId: managerUser.id,
        employeeId: 'EMP001',
        department: 'Management',
        gradeLevel: 'Senior',
        yearsOfService: 5,
        entitlementBalance: 30,
        managerId: adminUser.id,
        isActive: true,
      },
    });

    await prisma.employeeProfile.upsert({
      where: { userId: employeeUser.id },
      update: {},
      create: {
        userId: employeeUser.id,
        employeeId: 'EMP002',
        department: 'Operations',
        gradeLevel: 'Junior',
        yearsOfService: 2,
        entitlementBalance: 20,
        managerId: managerUser.id,
        isActive: true,
      },
    });

    console.log('Created employee profiles');

    // ========================================================================
    // 3. Create Properties
    // ========================================================================
    console.log('Creating properties...');

    const property1 = await prisma.property.upsert({
      where: { id: 'prop_001' },
      update: {},
      create: {
        id: 'prop_001',
        name: 'Downtown Hotel',
        description:
          'Premium hotel in the heart of the city with world-class amenities',
        address: '123 Main Street',
        city: 'New York',
        country: 'USA',
        latitude: 40.7128,
        longitude: -74.006,
        rating: 4.8,
        propertyType: 'HOTEL',
        status: 'ACTIVE',
        ownerId: adminUser.id,
        managerId: managerUser.id,
      },
    });

    const property2 = await prisma.property.upsert({
      where: { id: 'prop_002' },
      update: {},
      create: {
        id: 'prop_002',
        name: 'Beachside Resort',
        description:
          'Luxurious resort with ocean views and complete amenities package',
        address: '456 Ocean Avenue',
        city: 'Miami',
        country: 'USA',
        latitude: 25.7907,
        longitude: -80.13,
        rating: 4.6,
        propertyType: 'RESORT',
        status: 'ACTIVE',
        ownerId: adminUser.id,
        managerId: managerUser.id,
      },
    });

    console.log(`Created properties:
  - ${property1.name}
  - ${property2.name}`);

    // ========================================================================
    // 4. Create Rooms
    // ========================================================================
    console.log('Creating rooms...');

    const roomTypes = ['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE', 'STANDARD'];
    const basePrices: Record<string, number> = {
      SINGLE: 150,
      DOUBLE: 250,
      SUITE: 450,
      DELUXE: 350,
      STANDARD: 200,
    };

    // Create rooms for property 1
    for (let i = 1; i <= 5; i++) {
      const roomType = roomTypes[i - 1] as any;
      await prisma.room.upsert({
        where: { id: `room_p1_00${i}` },
        update: {},
        create: {
          id: `room_p1_00${i}`,
          propertyId: property1.id,
          name: `Room ${i}A`,
          type: roomType,
          price: basePrices[roomType],
          capacity: i % 2 === 0 ? 2 : 1,
          available: true,
          amenities: [
            'WiFi',
            'Air Conditioning',
            'TV',
            i % 2 === 0 ? 'Kitchenette' : 'Minibar',
          ],
        },
      });
    }

    // Create rooms for property 2
    for (let i = 1; i <= 5; i++) {
      const roomType = roomTypes[i - 1] as any;
      await prisma.room.upsert({
        where: { id: `room_p2_00${i}` },
        update: {},
        create: {
          id: `room_p2_00${i}`,
          propertyId: property2.id,
          name: `Room ${i}B`,
          type: roomType,
          price: basePrices[roomType] * 1.2, // 20% premium for resort
          capacity: i % 2 === 0 ? 2 : 1,
          available: true,
          amenities: [
            'WiFi',
            'Ocean View',
            'Beach Access',
            i % 2 === 0 ? 'Balcony' : 'Terrace',
          ],
        },
      });
    }

    console.log('Created 10 rooms (5 per property)');

    // ========================================================================
    // 5. Create Bookings
    // ========================================================================
    console.log('Creating bookings...');

    const now = new Date();
    const bookingStatuses = [
      'PENDING',
      'CONFIRMED',
      'CHECKED_IN',
      'CHECKED_OUT',
      'CANCELLED',
    ];

    // Booking 1: Pending
    await prisma.booking.upsert({
      where: { id: 'booking_001' },
      update: {},
      create: {
        id: 'booking_001',
        userId: employeeUser.id,
        roomId: 'room_p1_001',
        propertyId: property1.id,
        checkIn: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        checkOut: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
        status: 'PENDING',
        bookingType: 'STANDARD',
        approvalStatus: 'PENDING',
        priority: 0,
        totalPrice: 450,
        specialRequests: 'High floor preferred',
      },
    });

    // Booking 2: Confirmed
    await prisma.booking.upsert({
      where: { id: 'booking_002' },
      update: {},
      create: {
        id: 'booking_002',
        userId: employeeUser.id,
        roomId: 'room_p2_002',
        propertyId: property2.id,
        checkIn: new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        checkOut: new Date(now.getTime() + 17 * 24 * 60 * 60 * 1000), // 17 days from now
        status: 'CONFIRMED',
        bookingType: 'VIP',
        approvalStatus: 'APPROVED',
        priority: 1,
        totalPrice: 900,
        specialRequests: 'Late checkout requested',
      },
    });

    // Booking 3: Checked In
    await prisma.booking.upsert({
      where: { id: 'booking_003' },
      update: {},
      create: {
        id: 'booking_003',
        userId: employeeUser.id,
        roomId: 'room_p1_003',
        propertyId: property1.id,
        checkIn: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        checkOut: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
        status: 'CHECKED_IN',
        bookingType: 'STANDARD',
        approvalStatus: 'APPROVED',
        priority: 0,
        totalPrice: 1000,
      },
    });

    // Booking 4: Checked Out
    await prisma.booking.upsert({
      where: { id: 'booking_004' },
      update: {},
      create: {
        id: 'booking_004',
        userId: employeeUser.id,
        roomId: 'room_p2_004',
        propertyId: property2.id,
        checkIn: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
        checkOut: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
        status: 'CHECKED_OUT',
        bookingType: 'STANDARD',
        approvalStatus: 'APPROVED',
        priority: 0,
        totalPrice: 1500,
      },
    });

    // Booking 5: Cancelled
    await prisma.booking.upsert({
      where: { id: 'booking_005' },
      update: {},
      create: {
        id: 'booking_005',
        userId: employeeUser.id,
        roomId: 'room_p1_005',
        propertyId: property1.id,
        checkIn: new Date(now.getTime() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        checkOut: new Date(now.getTime() + 25 * 24 * 60 * 60 * 1000), // 25 days from now
        status: 'CANCELLED',
        bookingType: 'STANDARD',
        approvalStatus: 'REJECTED',
        priority: 0,
        totalPrice: 800,
        cancellationReason: 'Schedule conflict',
        cancellationDate: new Date(),
      },
    });

    console.log('Created 5 sample bookings with various statuses');

    // ========================================================================
    // 6. Create Work Orders
    // ========================================================================
    console.log('Creating work orders...');

    await prisma.workOrder.upsert({
      where: { id: 'wo_001' },
      update: {},
      create: {
        id: 'wo_001',
        propertyId: property1.id,
        roomId: 'room_p1_001',
        reportedById: employeeUser.id,
        assignedToId: employeeUser.id,
        title: 'Bathroom faucet leak',
        description: 'Hot water faucet in bathroom is leaking',
        category: 'PLUMBING',
        priority: 'HIGH',
        status: 'IN_PROGRESS',
        estimatedCost: 250,
        scheduledDate: new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.workOrder.upsert({
      where: { id: 'wo_002' },
      update: {},
      create: {
        id: 'wo_002',
        propertyId: property2.id,
        roomId: 'room_p2_002',
        reportedById: employeeUser.id,
        assignedToId: null,
        title: 'HVAC maintenance',
        description: 'Air conditioning unit needs regular maintenance',
        category: 'HVAC',
        priority: 'MEDIUM',
        status: 'OPEN',
        estimatedCost: 500,
        scheduledDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
      },
    });

    await prisma.workOrder.upsert({
      where: { id: 'wo_003' },
      update: {},
      create: {
        id: 'wo_003',
        propertyId: property1.id,
        reportedById: employeeUser.id,
        assignedToId: managerUser.id,
        title: 'Light bulb replacement',
        description: 'Multiple light bulbs need replacement in corridor',
        category: 'GENERAL',
        priority: 'LOW',
        status: 'COMPLETED',
        estimatedCost: 100,
        actualCost: 95,
        completedDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
      },
    });

    console.log('Created 3 sample work orders');

    // ========================================================================
    // 7. Create Amenities
    // ========================================================================
    console.log('Creating amenities...');

    await prisma.amenity.upsert({
      where: { id: 'amenity_001' },
      update: {},
      create: {
        id: 'amenity_001',
        propertyId: property1.id,
        name: 'Fitness Center',
        type: 'GYM',
        description: 'State-of-the-art fitness facility with modern equipment',
        capacity: 50,
        isActive: true,
      },
    });

    await prisma.amenity.upsert({
      where: { id: 'amenity_002' },
      update: {},
      create: {
        id: 'amenity_002',
        propertyId: property2.id,
        name: 'Swimming Pool',
        type: 'POOL',
        description: 'Olympic-sized pool with sea views',
        capacity: 100,
        isActive: true,
      },
    });

    console.log('Created 2 sample amenities');

    // ========================================================================
    // 8. Create Maintenance Schedules
    // ========================================================================
    console.log('Creating maintenance schedules...');

    await prisma.maintenanceSchedule.upsert({
      where: { id: 'ms_001' },
      update: {},
      create: {
        id: 'ms_001',
        propertyId: property1.id,
        taskName: 'Monthly room inspection',
        frequency: 'MONTHLY',
        nextDue: new Date(now.getTime() + 15 * 24 * 60 * 60 * 1000),
        assignedTeam: 'Maintenance Team A',
        isActive: true,
      },
    });

    await prisma.maintenanceSchedule.upsert({
      where: { id: 'ms_002' },
      update: {},
      create: {
        id: 'ms_002',
        propertyId: property2.id,
        taskName: 'Quarterly deep cleaning',
        frequency: 'QUARTERLY',
        nextDue: new Date(now.getTime() + 45 * 24 * 60 * 60 * 1000),
        assignedTeam: 'Cleaning Team B',
        isActive: true,
      },
    });

    console.log('Created 2 maintenance schedules');

    // ========================================================================
    // 9. Create Guest Profiles
    // ========================================================================
    console.log('Creating guest profiles...');

    await prisma.guestProfile.upsert({
      where: { userId: employeeUser.id },
      update: {},
      create: {
        userId: employeeUser.id,
        preferences: {
          roomPreference: 'high-floor',
          mealPlan: 'breakfast',
          newspaper: true,
        },
        dietaryRequirements: 'Vegetarian',
        accessibilityNeeds: 'Wheelchair accessible room',
        loyaltyPoints: 500,
        visitHistory: 3,
      },
    });

    console.log('Created guest profile');

    // ========================================================================
    // 10. Create Notifications
    // ========================================================================
    console.log('Creating notifications...');

    await prisma.notification.create({
      data: {
        userId: employeeUser.id,
        type: 'BOOKING_CONFIRMATION',
        title: 'Booking Confirmed',
        message: 'Your booking for Downtown Hotel has been confirmed',
        isRead: false,
        metadata: {
          bookingId: 'booking_002',
          propertyName: 'Beachside Resort',
        },
      },
    });

    await prisma.notification.create({
      data: {
        userId: managerUser.id,
        type: 'MAINTENANCE_UPDATE',
        title: 'Work Order Update',
        message: 'Work order WO_001 has been assigned',
        isRead: false,
        metadata: {
          workOrderId: 'wo_001',
          status: 'IN_PROGRESS',
        },
      },
    });

    console.log('Created 2 notifications');

    // ========================================================================
    // 11. Create Compliance Rules
    // ========================================================================
    console.log('Creating compliance rules...');

    await prisma.complianceRule.upsert({
      where: { name: 'SAFETY_INSPECTION' },
      update: {},
      create: {
        name: 'SAFETY_INSPECTION',
        category: 'Safety',
        description: 'Quarterly safety inspection of all properties',
        requirement: 'All properties must pass safety inspection',
        frequency: 'QUARTERLY',
        isActive: true,
      },
    });

    await prisma.complianceRule.upsert({
      where: { name: 'FIRE_DRILL' },
      update: {},
      create: {
        name: 'FIRE_DRILL',
        category: 'Safety',
        description: 'Annual fire drill exercise',
        requirement: 'Must conduct fire drill with all staff',
        frequency: 'ANNUAL',
        isActive: true,
      },
    });

    console.log('Created 2 compliance rules');

    // ========================================================================
    // 12. Create Templates
    // ========================================================================
    console.log('Creating message templates...');

    await prisma.template.upsert({
      where: { name: 'BOOKING_CONFIRMATION_EMAIL' },
      update: {},
      create: {
        name: 'BOOKING_CONFIRMATION_EMAIL',
        type: 'EMAIL',
        subject: 'Your Booking is Confirmed',
        body: `Dear {{guestName}},\n\nYour booking at {{propertyName}} has been confirmed.\n\nCheck-in: {{checkInDate}}\nCheck-out: {{checkOutDate}}\nRoom: {{roomNumber}}\n\nThank you for choosing us!`,
        variables: {
          guestName: 'string',
          propertyName: 'string',
          checkInDate: 'date',
          checkOutDate: 'date',
          roomNumber: 'string',
        },
        isActive: true,
        createdBy: adminUser.id,
      },
    });

    await prisma.template.upsert({
      where: { name: 'WORK_ORDER_ASSIGNMENT' },
      update: {},
      create: {
        name: 'WORK_ORDER_ASSIGNMENT',
        type: 'SMS',
        subject: 'Work Order Assignment',
        body: 'Work order {{woId}} has been assigned to you. Priority: {{priority}}. {{description}}',
        variables: {
          woId: 'string',
          priority: 'string',
          description: 'string',
        },
        isActive: true,
        createdBy: adminUser.id,
      },
    });

    console.log('Created 2 message templates');

    console.log('\n✅ Database seed completed successfully!');
    console.log(
      '\nTest credentials:
  Admin:    admin@ams.local / admin@password123
  Manager:  manager@ams.local / manager@password123
  Employee: employee@ams.local / employee@password123'
    );
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// ============================================================================
// Execute Seed
// ============================================================================

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
