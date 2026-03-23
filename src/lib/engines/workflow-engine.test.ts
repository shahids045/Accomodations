import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  StateMachine,
  WorkflowEngine,
  WorkflowDefinition,
  WorkflowInstance,
  BOOKING_APPROVAL_WORKFLOW,
  MAINTENANCE_WORKFLOW,
  COMPLIANCE_WORKFLOW,
  BookingApprovalContext,
  BookingApprovalState,
  MaintenanceContext,
  MaintenanceState,
  ComplianceContext,
  ComplianceState,
} from './workflow-engine';

/**
 * ============================================================================
 * BASIC STATE MACHINE TESTS
 * ============================================================================
 */

describe('StateMachine', () => {
  interface SimpleContext {
    value: number;
  }

  type SimpleState = 'A' | 'B' | 'C';

  let definition: WorkflowDefinition<SimpleState, SimpleContext>;

  beforeEach(() => {
    definition = {
      id: 'simple',
      name: 'Simple Workflow',
      initialState: 'A' as SimpleState,
      states: {
        A: {
          type: 'initial',
          transitions: [
            {
              target: 'B' as SimpleState,
              event: 'next',
              guard: (ctx) => ctx.value > 0,
            },
          ],
        },
        B: {
          type: 'intermediate',
          transitions: [
            {
              target: 'C' as SimpleState,
              event: 'next',
            },
          ],
        },
        C: {
          type: 'final',
          transitions: [],
        },
      },
    };
  });

  it('should create state machine with valid definition', () => {
    const sm = new StateMachine(definition);
    expect(sm).toBeDefined();
  });

  it('should throw error for invalid initial state', () => {
    const invalidDef = {
      ...definition,
      initialState: 'INVALID' as SimpleState,
    };
    expect(() => new StateMachine(invalidDef)).toThrow();
  });

  it('should throw error for invalid transition target', () => {
    const invalidDef = {
      ...definition,
      states: {
        ...definition.states,
        A: {
          ...definition.states.A,
          transitions: [
            {
              target: 'INVALID' as SimpleState,
              event: 'next',
            },
          ],
        },
      },
    };
    expect(() => new StateMachine(invalidDef)).toThrow();
  });

  it('should get available transitions', () => {
    const sm = new StateMachine(definition);
    const context: SimpleContext = { value: 5 };

    const transitions = sm.getAvailableTransitions('A' as SimpleState, context);
    expect(transitions).toContain('next');
  });

  it('should respect guard conditions for available transitions', () => {
    const sm = new StateMachine(definition);
    const context: SimpleContext = { value: -5 };

    const transitions = sm.getAvailableTransitions('A' as SimpleState, context);
    expect(transitions).not.toContain('next');
  });

  it('should identify final states', () => {
    const sm = new StateMachine(definition);
    expect(sm.isFinalState('C' as SimpleState)).toBe(true);
    expect(sm.isFinalState('A' as SimpleState)).toBe(false);
  });

  it('should execute valid transition', async () => {
    const sm = new StateMachine(definition);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: 5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await sm.executeTransition(instance, 'next', 'test-actor');

    expect(result.success).toBe(true);
    expect(result.previousState).toBe('A');
    expect(result.currentState).toBe('B');
    expect(instance.currentState).toBe('B');
  });

  it('should reject transition when guard fails', async () => {
    const sm = new StateMachine(definition);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: -5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await sm.executeTransition(instance, 'next', 'test-actor');

    expect(result.success).toBe(false);
    expect(result.error).toContain('Guard condition failed');
    expect(instance.currentState).toBe('A');
  });

  it('should reject transition for non-existent event', async () => {
    const sm = new StateMachine(definition);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: 5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await sm.executeTransition(instance, 'invalid', 'test-actor');

    expect(result.success).toBe(false);
    expect(result.error).toContain('No transition found');
  });

  it('should execute transition action', async () => {
    const actionMock = vi.fn();
    const customDef: WorkflowDefinition<SimpleState, SimpleContext> = {
      ...definition,
      states: {
        ...definition.states,
        A: {
          ...definition.states.A,
          transitions: [
            {
              target: 'B' as SimpleState,
              event: 'next',
              action: actionMock,
            },
          ],
        },
      },
    };

    const sm = new StateMachine(customDef);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: 5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await sm.executeTransition(instance, 'next', 'test-actor');

    expect(actionMock).toHaveBeenCalledWith(instance.context);
  });

  it('should execute lifecycle hooks', async () => {
    const onExitMock = vi.fn();
    const onEnterMock = vi.fn();

    const customDef: WorkflowDefinition<SimpleState, SimpleContext> = {
      ...definition,
      states: {
        ...definition.states,
        A: {
          ...definition.states.A,
          onExit: onExitMock,
        },
        B: {
          ...definition.states.B,
          onEnter: onEnterMock,
        },
      },
    };

    const sm = new StateMachine(customDef);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: 5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await sm.executeTransition(instance, 'next', 'test-actor');

    expect(onExitMock).toHaveBeenCalled();
    expect(onEnterMock).toHaveBeenCalled();
  });

  it('should record history entry on successful transition', async () => {
    const sm = new StateMachine(definition);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: 5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await sm.executeTransition(instance, 'next', 'test-actor', { reason: 'testing' });

    expect(instance.history).toHaveLength(1);
    expect(instance.history[0]).toMatchObject({
      event: 'next',
      fromState: 'A',
      toState: 'B',
      actor: 'test-actor',
      metadata: { reason: 'testing' },
    });
  });

  it('should record failed transition in history', async () => {
    const sm = new StateMachine(definition);
    const instance: WorkflowInstance<SimpleState, SimpleContext> = {
      id: 'test-1',
      definitionId: 'simple',
      entityType: 'test',
      entityId: '1',
      currentState: 'A',
      context: { value: -5 },
      history: [],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await sm.executeTransition(instance, 'next', 'test-actor');

    expect(instance.history).toHaveLength(1);
    expect(instance.history[0].error).toBeDefined();
  });
});

/**
 * ============================================================================
 * WORKFLOW ENGINE TESTS
 * ============================================================================
 */

describe('WorkflowEngine', () => {
  interface SimpleContext {
    value: number;
  }

  type SimpleState = 'A' | 'B' | 'C';

  let definition: WorkflowDefinition<SimpleState, SimpleContext>;
  let engine: WorkflowEngine<SimpleState, SimpleContext>;

  beforeEach(() => {
    definition = {
      id: 'simple',
      name: 'Simple Workflow',
      initialState: 'A' as SimpleState,
      states: {
        A: {
          type: 'initial',
          transitions: [
            {
              target: 'B' as SimpleState,
              event: 'next',
            },
          ],
        },
        B: {
          type: 'intermediate',
          transitions: [
            {
              target: 'C' as SimpleState,
              event: 'next',
            },
          ],
        },
        C: {
          type: 'final',
          transitions: [],
        },
      },
    };

    engine = new WorkflowEngine(definition);
  });

  it('should create workflow instance', () => {
    const instance = engine.createInstance('test-1', 'entity', '123', { value: 5 });

    expect(instance.id).toBe('test-1');
    expect(instance.entityType).toBe('entity');
    expect(instance.entityId).toBe('123');
    expect(instance.currentState).toBe('A');
    expect(instance.context.value).toBe(5);
  });

  it('should retrieve created instance', () => {
    const created = engine.createInstance('test-1', 'entity', '123', { value: 5 });
    const retrieved = engine.getInstance('test-1');

    expect(retrieved).toEqual(created);
  });

  it('should return undefined for non-existent instance', () => {
    const instance = engine.getInstance('non-existent');
    expect(instance).toBeUndefined();
  });

  it('should transition to next state', async () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const result = await engine.transitionTo('test-1', 'next', 'user-1');

    expect(result.success).toBe(true);
    expect(result.previousState).toBe('A');
    expect(result.currentState).toBe('B');

    const instance = engine.getInstance('test-1');
    expect(instance?.currentState).toBe('B');
  });

  it('should reject transition for non-existent instance', async () => {
    const result = await engine.transitionTo('non-existent', 'next', 'user-1');

    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });

  it('should get available transitions', () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const transitions = engine.getAvailableTransitions('test-1');

    expect(transitions).toContain('next');
  });

  it('should get workflow history', () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const history = engine.getHistory('test-1');

    expect(history.length).toBeGreaterThan(0);
    expect(history[0].event).toBe('__init__');
  });

  it('should mark workflow as complete when reaching final state', async () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    expect(engine.isComplete('test-1')).toBe(false);

    await engine.transitionTo('test-1', 'next', 'user-1');
    await engine.transitionTo('test-1', 'next', 'user-1');

    expect(engine.isComplete('test-1')).toBe(true);

    const instance = engine.getInstance('test-1');
    expect(instance?.completedAt).toBeDefined();
  });

  it('should handle approval', async () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const result = await engine.approve('test-1', 'approver-1', 'Looks good');

    expect(result.success).toBe(true);

    const instance = engine.getInstance('test-1');
    const approvals = instance?.approvals || [];

    expect(approvals).toHaveLength(1);
    expect(approvals[0].approverId).toBe('approver-1');
    expect(approvals[0].status).toBe('approved');
    expect(approvals[0].comments).toBe('Looks good');
  });

  it('should handle rejection', async () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const result = await engine.reject('test-1', 'reviewer-1', 'Not acceptable');

    expect(result.success).toBe(true);

    const instance = engine.getInstance('test-1');
    const approvals = instance?.approvals || [];

    expect(approvals).toHaveLength(1);
    expect(approvals[0].approverId).toBe('reviewer-1');
    expect(approvals[0].status).toBe('rejected');
  });

  it('should get approval records', () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    engine.approve('test-1', 'approver-1');

    const approvals = engine.getApprovals('test-1');

    expect(approvals).toHaveLength(1);
    expect(approvals[0].approverId).toBe('approver-1');
  });

  it('should get current state', () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const state = engine.getCurrentState('test-1');

    expect(state).toBe('A');
  });

  it('should submit for approval', async () => {
    engine.createInstance('test-1', 'entity', '123', { value: 5 });

    const result = await engine.submitForApproval('test-1', 'user-1');

    expect(result.success).toBe(false); // No submit transition in this workflow
  });
});

/**
 * ============================================================================
 * BOOKING APPROVAL WORKFLOW TESTS
 * ============================================================================
 */

describe('BookingApprovalWorkflow', () => {
  let engine: WorkflowEngine<BookingApprovalState, BookingApprovalContext>;

  beforeEach(() => {
    engine = new WorkflowEngine(BOOKING_APPROVAL_WORKFLOW);
  });

  it('should initialize in DRAFT state', () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK001',
      amount: 50000,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const instance = engine.createInstance('booking-1', 'booking', 'BK001', context);

    expect(instance.currentState).toBe('DRAFT');
  });

  it('should transition from DRAFT to SUBMITTED with guard', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK001',
      amount: 50000,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    engine.createInstance('booking-1', 'booking', 'BK001', context);

    const result = await engine.transitionTo('booking-1', 'submit', 'user-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('SUBMITTED');
  });

  it('should reject DRAFT->SUBMITTED with zero amount', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK001',
      amount: 0,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    engine.createInstance('booking-1', 'booking', 'BK001', context);

    const result = await engine.transitionTo('booking-1', 'submit', 'user-1');

    expect(result.success).toBe(false);
  });

  it('should route high-value bookings to LEVEL2_REVIEW', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK002',
      amount: 75000, // > 50000
      gradeLevel: 'luxury',
      propertyType: 'villa',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const instance = engine.createInstance('booking-2', 'booking', 'BK002', context);

    // Manually set to LEVEL1_REVIEW for testing approval logic
    instance.currentState = 'LEVEL1_REVIEW';

    const result = await engine.transitionTo('booking-2', 'approve', 'reviewer-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('LEVEL2_REVIEW');
  });

  it('should approve low-value bookings at LEVEL1', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK003',
      amount: 30000, // < 50000
      gradeLevel: 'economy',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const instance = engine.createInstance('booking-3', 'booking', 'BK003', context);

    instance.currentState = 'LEVEL1_REVIEW';

    const result = await engine.transitionTo('booking-3', 'approve', 'reviewer-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('APPROVED');
  });

  it('should route very high-value bookings to LEVEL3', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK004',
      amount: 150000, // > 100000
      gradeLevel: 'luxury',
      propertyType: 'resort',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const instance = engine.createInstance('booking-4', 'booking', 'BK004', context);

    instance.currentState = 'LEVEL2_REVIEW';

    const result = await engine.transitionTo('booking-4', 'approve', 'reviewer-2');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('LEVEL3_REVIEW');
  });

  it('should allow rejection at any approval level', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK005',
      amount: 50000,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const instance = engine.createInstance('booking-5', 'booking', 'BK005', context);

    instance.currentState = 'LEVEL1_REVIEW';

    const result = await engine.reject('booking-5', 'reviewer-1', 'Insufficient documentation');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('REJECTED');

    const approvals = engine.getApprovals('booking-5');
    expect(approvals[0].status).toBe('rejected');
  });

  it('should allow resubmission after rejection', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK006',
      amount: 50000,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const instance = engine.createInstance('booking-6', 'booking', 'BK006', context);

    instance.currentState = 'REJECTED';

    const result = await engine.transitionTo('booking-6', 'resubmit', 'user-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('DRAFT');
  });

  it('should track full approval history', async () => {
    const context: BookingApprovalContext = {
      bookingId: 'BK007',
      amount: 30000,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    engine.createInstance('booking-7', 'booking', 'BK007', context);

    await engine.transitionTo('booking-7', 'submit', 'user-1');
    await engine.transitionTo('booking-7', 'assign_reviewer', 'admin-1');

    const instance = engine.getInstance('booking-7')!;
    instance.currentState = 'LEVEL1_REVIEW';

    await engine.approve('booking-7', 'reviewer-1');

    const history = engine.getHistory('booking-7');

    expect(history.length).toBeGreaterThan(0);
    expect(history.map((h) => h.event)).toContain('submit');
    expect(history.map((h) => h.event)).toContain('assign_reviewer');
    expect(history.map((h) => h.event)).toContain('approve');
  });
});

/**
 * ============================================================================
 * MAINTENANCE WORKFLOW TESTS
 * ============================================================================
 */

describe('MaintenanceWorkflow', () => {
  let engine: WorkflowEngine<MaintenanceState, MaintenanceContext>;

  beforeEach(() => {
    engine = new WorkflowEngine(MAINTENANCE_WORKFLOW);
  });

  it('should initialize in REPORTED state', () => {
    const context: MaintenanceContext = {
      maintenanceId: 'MAINT001',
      propertyId: 'P001',
      type: 'corrective',
      priority: 'high',
      estimatedCost: 5000,
      description: 'Broken pipe in bathroom',
    };

    const instance = engine.createInstance('maint-1', 'maintenance', 'MAINT001', context);

    expect(instance.currentState).toBe('REPORTED');
  });

  it('should transition through maintenance workflow states', async () => {
    const context: MaintenanceContext = {
      maintenanceId: 'MAINT002',
      propertyId: 'P001',
      type: 'preventive',
      priority: 'medium',
      estimatedCost: 2000,
      description: 'Annual HVAC maintenance',
    };

    engine.createInstance('maint-2', 'maintenance', 'MAINT002', context);

    await engine.transitionTo('maint-2', 'assess', 'inspector-1');
    expect(engine.getCurrentState('maint-2')).toBe('ASSESSED');

    const instance = engine.getInstance('maint-2')!;
    instance.currentState = 'APPROVED';

    instance.context.assignedTechnicianId = 'TECH001';
    await engine.transitionTo('maint-2', 'assign', 'manager-1');
    expect(engine.getCurrentState('maint-2')).toBe('ASSIGNED');
  });

  it('should require technician assignment for ASSIGNED state', async () => {
    const context: MaintenanceContext = {
      maintenanceId: 'MAINT003',
      propertyId: 'P001',
      type: 'emergency',
      priority: 'critical',
      estimatedCost: 10000,
      description: 'Water damage emergency',
    };

    engine.createInstance('maint-3', 'maintenance', 'MAINT003', context);

    const instance = engine.getInstance('maint-3')!;
    instance.currentState = 'APPROVED';

    const result = await engine.transitionTo('maint-3', 'assign', 'manager-1');

    expect(result.success).toBe(false);
    expect(result.error).toContain('Guard');
  });

  it('should reach VERIFIED final state', async () => {
    const context: MaintenanceContext = {
      maintenanceId: 'MAINT004',
      propertyId: 'P001',
      type: 'corrective',
      priority: 'high',
      estimatedCost: 3000,
      description: 'Door lock replacement',
      assignedTechnicianId: 'TECH001',
    };

    engine.createInstance('maint-4', 'maintenance', 'MAINT004', context);

    const instance = engine.getInstance('maint-4')!;
    instance.currentState = 'COMPLETED';

    await engine.transitionTo('maint-4', 'verify', 'inspector-1');

    expect(engine.isComplete('maint-4')).toBe(true);
    expect(engine.getCurrentState('maint-4')).toBe('VERIFIED');
  });
});

/**
 * ============================================================================
 * COMPLIANCE WORKFLOW TESTS
 * ============================================================================
 */

describe('ComplianceWorkflow', () => {
  let engine: WorkflowEngine<ComplianceState, ComplianceContext>;

  beforeEach(() => {
    engine = new WorkflowEngine(COMPLIANCE_WORKFLOW);
  });

  it('should initialize in SCHEDULED state', () => {
    const context: ComplianceContext = {
      complianceId: 'COMP001',
      checkType: 'safety',
      propertyId: 'P001',
      scheduledDate: new Date(),
      remediationRequired: false,
    };

    const instance = engine.createInstance('comp-1', 'compliance', 'COMP001', context);

    expect(instance.currentState).toBe('SCHEDULED');
  });

  it('should move to IN_PROGRESS', async () => {
    const context: ComplianceContext = {
      complianceId: 'COMP002',
      checkType: 'health',
      propertyId: 'P001',
      scheduledDate: new Date(),
      remediationRequired: false,
    };

    engine.createInstance('comp-2', 'compliance', 'COMP002', context);

    const result = await engine.transitionTo('comp-2', 'start', 'inspector-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('IN_PROGRESS');
  });

  it('should route to APPROVED when no remediation needed', async () => {
    const context: ComplianceContext = {
      complianceId: 'COMP003',
      checkType: 'environmental',
      propertyId: 'P001',
      scheduledDate: new Date(),
      remediationRequired: false,
    };

    engine.createInstance('comp-3', 'compliance', 'COMP003', context);

    const instance = engine.getInstance('comp-3')!;
    instance.currentState = 'REVIEW';

    const result = await engine.transitionTo('comp-3', 'approve', 'officer-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('APPROVED');
  });

  it('should route to REMEDIATION_REQUIRED when remediation needed', async () => {
    const context: ComplianceContext = {
      complianceId: 'COMP004',
      checkType: 'safety',
      propertyId: 'P001',
      scheduledDate: new Date(),
      findings: ['Fire exit blocked', 'Emergency lighting non-functional'],
      remediationRequired: true,
    };

    engine.createInstance('comp-4', 'compliance', 'COMP004', context);

    const instance = engine.getInstance('comp-4')!;
    instance.currentState = 'REVIEW';

    const result = await engine.transitionTo('comp-4', 'approve', 'officer-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('REMEDIATION_REQUIRED');
  });

  it('should allow remediation workflow restart', async () => {
    const context: ComplianceContext = {
      complianceId: 'COMP005',
      checkType: 'legal',
      propertyId: 'P001',
      scheduledDate: new Date(),
      remediationRequired: true,
    };

    engine.createInstance('comp-5', 'compliance', 'COMP005', context);

    const instance = engine.getInstance('comp-5')!;
    instance.currentState = 'REMEDIATION_REQUIRED';

    const result = await engine.transitionTo('comp-5', 'start_remediation', 'manager-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('IN_PROGRESS');
  });

  it('should reach CLOSED final state', async () => {
    const context: ComplianceContext = {
      complianceId: 'COMP006',
      checkType: 'safety',
      propertyId: 'P001',
      scheduledDate: new Date(),
      remediationRequired: false,
    };

    engine.createInstance('comp-6', 'compliance', 'COMP006', context);

    const instance = engine.getInstance('comp-6')!;
    instance.currentState = 'APPROVED';

    await engine.transitionTo('comp-6', 'close', 'admin-1');

    expect(engine.isComplete('comp-6')).toBe(true);
    expect(engine.getCurrentState('comp-6')).toBe('CLOSED');
  });

  it('should support closing from REMEDIATION_REQUIRED', async () => {
    const context: ComplianceContext = {
      complianceId: 'COMP007',
      checkType: 'health',
      propertyId: 'P001',
      scheduledDate: new Date(),
      remediationRequired: true,
    };

    engine.createInstance('comp-7', 'compliance', 'COMP007', context);

    const instance = engine.getInstance('comp-7')!;
    instance.currentState = 'REMEDIATION_REQUIRED';

    const result = await engine.transitionTo('comp-7', 'close', 'admin-1');

    expect(result.success).toBe(true);
    expect(result.currentState).toBe('CLOSED');
  });
});

/**
 * ============================================================================
 * EDGE CASES AND ERROR HANDLING
 * ============================================================================
 */

describe('Edge Cases and Error Handling', () => {
  it('should handle transition action errors gracefully', async () => {
    const errorMessage = 'Action failed';
    const definition: WorkflowDefinition<'A' | 'B', { value: number }> = {
      id: 'error-test',
      name: 'Error Test',
      initialState: 'A',
      states: {
        A: {
          type: 'initial',
          transitions: [
            {
              target: 'B',
              event: 'next',
              action: async () => {
                throw new Error(errorMessage);
              },
            },
          ],
        },
        B: {
          type: 'final',
          transitions: [],
        },
      },
    };

    const engine = new WorkflowEngine(definition);
    engine.createInstance('test-1', 'entity', '1', { value: 5 });

    const result = await engine.transitionTo('test-1', 'next', 'user-1');

    expect(result.success).toBe(false);
    expect(result.error).toContain(errorMessage);
    expect(engine.getCurrentState('test-1')).toBe('A'); // State unchanged
  });

  it('should handle multiple sequential approvals', async () => {
    const engine = new WorkflowEngine(BOOKING_APPROVAL_WORKFLOW);

    const context: BookingApprovalContext = {
      bookingId: 'BK008',
      amount: 150000,
      gradeLevel: 'luxury',
      propertyType: 'resort',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    engine.createInstance('booking-8', 'booking', 'BK008', context);

    const instance = engine.getInstance('booking-8')!;
    instance.currentState = 'LEVEL1_REVIEW';

    await engine.approve('booking-8', 'reviewer-1');
    instance.currentState = 'LEVEL2_REVIEW';

    await engine.approve('booking-8', 'reviewer-2');
    instance.currentState = 'LEVEL3_REVIEW';

    await engine.approve('booking-8', 'director-1');

    const approvals = engine.getApprovals('booking-8');
    expect(approvals).toHaveLength(3);
    expect(approvals.every((a) => a.status === 'approved')).toBe(true);
  });

  it('should maintain instance isolation', async () => {
    const engine = new WorkflowEngine(BOOKING_APPROVAL_WORKFLOW);

    const context1: BookingApprovalContext = {
      bookingId: 'BK009',
      amount: 30000,
      gradeLevel: 'standard',
      propertyType: 'apartment',
      tenantId: 'T001',
      propertyId: 'P001',
    };

    const context2: BookingApprovalContext = {
      bookingId: 'BK010',
      amount: 100000,
      gradeLevel: 'luxury',
      propertyType: 'villa',
      tenantId: 'T002',
      propertyId: 'P002',
    };

    engine.createInstance('booking-9', 'booking', 'BK009', context1);
    engine.createInstance('booking-10', 'booking', 'BK010', context2);

    const instance1 = engine.getInstance('booking-9')!;
    const instance2 = engine.getInstance('booking-10')!;

    expect(instance1.context.amount).toBe(30000);
    expect(instance2.context.amount).toBe(100000);

    instance1.currentState = 'LEVEL1_REVIEW';
    instance2.currentState = 'LEVEL1_REVIEW';

    await engine.approve('booking-9', 'reviewer-1');

    expect(instance1.currentState).toBe('APPROVED');
    expect(instance2.currentState).toBe('LEVEL1_REVIEW');
  });
});
