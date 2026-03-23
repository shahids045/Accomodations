/**
 * Approval Workflow Engine
 *
 * A production-grade state machine-based workflow engine supporting:
 * - Generic typed state machines
 * - Conditional transitions (guards)
 * - Side effects on transition (actions)
 * - Multi-level approval workflows
 * - Parallel and sequential approval paths
 * - Escalation and delegation
 * - Comprehensive audit trails
 */

/**
 * Approval configuration for states that require approval
 */
export interface ApprovalConfig {
  /** Number of approvers required (1-3) */
  requiredApprovals: 1 | 2 | 3;
  /** List of roles that can approve */
  approverRoles: string[];
  /** Whether approvals must be sequential or can be parallel */
  sequential: boolean;
  /** Timeout in milliseconds after which to escalate */
  timeoutMs?: number;
  /** Auto-escalation configuration */
  escalationConfig?: {
    maxEscalations: number;
    escalateToRole: string;
  };
}

/**
 * Configuration for a single state in the workflow
 */
export interface StateConfig<TState extends string, TContext> {
  /** Type of state: initial (start), intermediate, final (end), or approval */
  type: 'initial' | 'intermediate' | 'final' | 'approval';
  /** Possible transitions from this state */
  transitions: TransitionConfig<TState, TContext>[];
  /** Hook called when entering this state */
  onEnter?: (context: TContext) => Promise<void>;
  /** Hook called when exiting this state */
  onExit?: (context: TContext) => Promise<void>;
  /** Configuration for approval states */
  approvalConfig?: ApprovalConfig;
  /** Timeout in milliseconds for this state */
  timeoutMs?: number;
  /** State to escalate to if timeout occurs */
  escalateTo?: TState;
}

/**
 * Configuration for a transition between states
 */
export interface TransitionConfig<TState extends string, TContext> {
  /** Target state */
  target: TState;
  /** Event name that triggers this transition */
  event: string;
  /** Guard condition that must be true for transition to occur */
  guard?: (context: TContext) => boolean;
  /** Side effect to execute during transition */
  action?: (context: TContext) => Promise<void>;
}

/**
 * Workflow definition with states and transitions
 */
export interface WorkflowDefinition<TState extends string, TContext> {
  /** Unique identifier for this workflow */
  id: string;
  /** Human-readable name */
  name: string;
  /** Initial state when workflow instance is created */
  initialState: TState;
  /** Configuration for all states */
  states: Record<TState, StateConfig<TState, TContext>>;
  /** Optional context initializer */
  contextInit?: () => TContext;
}

/**
 * Entry in the workflow history/audit trail
 */
export interface WorkflowHistoryEntry {
  /** Timestamp of the event */
  timestamp: Date;
  /** Event that occurred */
  event: string;
  /** Source state */
  fromState: string;
  /** Target state */
  toState: string;
  /** User or system that triggered the transition */
  actor: string;
  /** Any additional metadata */
  metadata?: Record<string, unknown>;
  /** Error if transition failed */
  error?: string;
}

/**
 * Approval record within a workflow instance
 */
export interface ApprovalRecord {
  /** Approver ID or username */
  approverId: string;
  /** Approval status */
  status: 'pending' | 'approved' | 'rejected';
  /** Timestamp of approval/rejection */
  timestamp?: Date;
  /** Comments from approver */
  comments?: string;
  /** Whether this is an escalated approval */
  escalated: boolean;
}

/**
 * Instance of a running workflow
 */
export interface WorkflowInstance<TState extends string, TContext> {
  /** Unique instance ID */
  id: string;
  /** Reference to workflow definition */
  definitionId: string;
  /** Type of entity being processed (e.g., 'booking', 'maintenance') */
  entityType: string;
  /** ID of the entity being processed */
  entityId: string;
  /** Current state */
  currentState: TState;
  /** Workflow context data */
  context: TContext;
  /** Audit trail of all transitions */
  history: WorkflowHistoryEntry[];
  /** Approval records for this instance */
  approvals: ApprovalRecord[];
  /** When the instance was created */
  createdAt: Date;
  /** When the instance was last updated */
  updatedAt: Date;
  /** When the workflow completed (if applicable) */
  completedAt?: Date;
}

/**
 * Result of attempting a transition
 */
export interface TransitionResult<TState extends string> {
  /** Whether the transition was successful */
  success: boolean;
  /** Previous state */
  previousState: TState;
  /** New state (may be same as previous if transition failed) */
  currentState: TState;
  /** Error message if transition failed */
  error?: string;
}

/**
 * Core State Machine Engine
 *
 * Generic typed state machine supporting guards, actions, and lifecycle hooks
 */
export class StateMachine<TState extends string, TContext> {
  private definition: WorkflowDefinition<TState, TContext>;

  constructor(definition: WorkflowDefinition<TState, TContext>) {
    this.definition = definition;
    this.validateDefinition();
  }

  /**
   * Validate workflow definition integrity
   */
  private validateDefinition(): void {
    // Check initial state exists
    if (!(this.definition.initialState in this.definition.states)) {
      throw new Error(
        `Initial state "${this.definition.initialState}" not found in workflow definition`
      );
    }

    // Check all transitions reference valid states
    for (const [stateName, stateConfig] of Object.entries(this.definition.states)) {
      for (const transition of stateConfig.transitions) {
        if (!(transition.target in this.definition.states)) {
          throw new Error(
            `Transition from "${stateName}" to "${transition.target}" references invalid target state`
          );
        }
      }

      // Check escalation target exists if specified
      if (stateConfig.escalateTo && !(stateConfig.escalateTo in this.definition.states)) {
        throw new Error(
          `Escalation target "${stateConfig.escalateTo}" not found in workflow definition`
        );
      }
    }
  }

  /**
   * Get available transitions from current state
   */
  getAvailableTransitions(currentState: TState, context: TContext): string[] {
    const stateConfig = this.definition.states[currentState];
    if (!stateConfig) {
      return [];
    }

    return stateConfig.transitions
      .filter((t) => !t.guard || t.guard(context))
      .map((t) => t.event);
  }

  /**
   * Find transition configuration for given event
   */
  private findTransition(
    state: TState,
    event: string
  ): TransitionConfig<TState, TContext> | undefined {
    const stateConfig = this.definition.states[state];
    return stateConfig?.transitions.find((t) => t.event === event);
  }

  /**
   * Execute a transition
   */
  async executeTransition(
    instance: WorkflowInstance<TState, TContext>,
    event: string,
    actor: string,
    metadata?: Record<string, unknown>
  ): Promise<TransitionResult<TState>> {
    const currentState = instance.currentState;
    const transition = this.findTransition(currentState, event);

    // Transition not found
    if (!transition) {
      return {
        success: false,
        previousState: currentState,
        currentState,
        error: `No transition found for event "${event}" from state "${currentState}"`,
      };
    }

    // Check guard condition
    if (transition.guard && !transition.guard(instance.context)) {
      return {
        success: false,
        previousState: currentState,
        currentState,
        error: `Guard condition failed for transition "${event}"`,
      };
    }

    try {
      // Execute onExit hook for current state
      const currentStateConfig = this.definition.states[currentState];
      if (currentStateConfig.onExit) {
        await currentStateConfig.onExit(instance.context);
      }

      // Execute transition action
      if (transition.action) {
        await transition.action(instance.context);
      }

      // Execute onEnter hook for target state
      const targetStateConfig = this.definition.states[transition.target];
      if (targetStateConfig.onEnter) {
        await targetStateConfig.onEnter(instance.context);
      }

      // Update instance
      instance.currentState = transition.target;
      instance.updatedAt = new Date();

      // Record history entry
      instance.history.push({
        timestamp: new Date(),
        event,
        fromState: currentState,
        toState: transition.target,
        actor,
        metadata,
      });

      return {
        success: true,
        previousState: currentState,
        currentState: transition.target,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);

      // Record failed transition in history
      instance.history.push({
        timestamp: new Date(),
        event,
        fromState: currentState,
        toState: currentState,
        actor,
        metadata,
        error: errorMessage,
      });

      return {
        success: false,
        previousState: currentState,
        currentState,
        error: `Transition action failed: ${errorMessage}`,
      };
    }
  }

  /**
   * Check if a state is a final state
   */
  isFinalState(state: TState): boolean {
    return this.definition.states[state]?.type === 'final';
  }

  /**
   * Check if workflow is complete
   */
  isWorkflowComplete(instance: WorkflowInstance<TState, TContext>): boolean {
    return this.isFinalState(instance.currentState);
  }
}

/**
 * Workflow Engine
 *
 * Manages workflow instances and execution
 */
export class WorkflowEngine<TState extends string, TContext> {
  private stateMachine: StateMachine<TState, TContext>;
  private definition: WorkflowDefinition<TState, TContext>;
  private instances: Map<string, WorkflowInstance<TState, TContext>> = new Map();

  constructor(definition: WorkflowDefinition<TState, TContext>) {
    this.definition = definition;
    this.stateMachine = new StateMachine(definition);
  }

  /**
   * Create a new workflow instance
   */
  createInstance(
    id: string,
    entityType: string,
    entityId: string,
    context?: TContext
  ): WorkflowInstance<TState, TContext> {
    const instance: WorkflowInstance<TState, TContext> = {
      id,
      definitionId: this.definition.id,
      entityType,
      entityId,
      currentState: this.definition.initialState,
      context: context || this.definition.contextInit?.() || ({} as TContext),
      history: [
        {
          timestamp: new Date(),
          event: '__init__',
          fromState: '',
          toState: this.definition.initialState,
          actor: 'system',
        },
      ],
      approvals: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.instances.set(id, instance);
    return instance;
  }

  /**
   * Get a workflow instance
   */
  getInstance(id: string): WorkflowInstance<TState, TContext> | undefined {
    return this.instances.get(id);
  }

  /**
   * Transition to next state
   */
  async transitionTo(
    instanceId: string,
    event: string,
    actor: string,
    metadata?: Record<string, unknown>
  ): Promise<TransitionResult<TState>> {
    const instance = this.getInstance(instanceId);
    if (!instance) {
      return {
        success: false,
        previousState: '' as TState,
        currentState: '' as TState,
        error: `Instance "${instanceId}" not found`,
      };
    }

    const result = await this.stateMachine.executeTransition(instance, event, actor, metadata);

    // Mark as completed if in final state
    if (this.stateMachine.isFinalState(instance.currentState) && !instance.completedAt) {
      instance.completedAt = new Date();
    }

    return result;
  }

  /**
   * Get available transitions for current state
   */
  getAvailableTransitions(instanceId: string): string[] {
    const instance = this.getInstance(instanceId);
    if (!instance) {
      return [];
    }

    return this.stateMachine.getAvailableTransitions(instance.currentState, instance.context);
  }

  /**
   * Get workflow history
   */
  getHistory(instanceId: string): WorkflowHistoryEntry[] {
    const instance = this.getInstance(instanceId);
    return instance?.history || [];
  }

  /**
   * Submit for approval
   */
  async submitForApproval(
    instanceId: string,
    actor: string
  ): Promise<TransitionResult<TState>> {
    return this.transitionTo(instanceId, 'submit', actor);
  }

  /**
   * Approve a pending approval
   */
  async approve(
    instanceId: string,
    approverId: string,
    comments?: string
  ): Promise<TransitionResult<TState>> {
    const instance = this.getInstance(instanceId);
    if (!instance) {
      return {
        success: false,
        previousState: '' as TState,
        currentState: '' as TState,
        error: `Instance "${instanceId}" not found`,
      };
    }

    // Record approval
    instance.approvals.push({
      approverId,
      status: 'approved',
      timestamp: new Date(),
      comments,
      escalated: false,
    });

    return this.transitionTo(instanceId, 'approve', approverId, { comments });
  }

  /**
   * Reject an approval
   */
  async reject(
    instanceId: string,
    approverId: string,
    comments?: string
  ): Promise<TransitionResult<TState>> {
    const instance = this.getInstance(instanceId);
    if (!instance) {
      return {
        success: false,
        previousState: '' as TState,
        currentState: '' as TState,
        error: `Instance "${instanceId}" not found`,
      };
    }

    // Record rejection
    instance.approvals.push({
      approverId,
      status: 'rejected',
      timestamp: new Date(),
      comments,
      escalated: false,
    });

    return this.transitionTo(instanceId, 'reject', approverId, { comments });
  }

  /**
   * Get current state
   */
  getCurrentState(instanceId: string): TState | undefined {
    return this.getInstance(instanceId)?.currentState;
  }

  /**
   * Check if workflow is complete
   */
  isComplete(instanceId: string): boolean {
    const instance = this.getInstance(instanceId);
    return instance ? this.stateMachine.isWorkflowComplete(instance) : false;
  }

  /**
   * Get approval records
   */
  getApprovals(instanceId: string): ApprovalRecord[] {
    return this.getInstance(instanceId)?.approvals || [];
  }
}

/**
 * ============================================================================
 * BOOKING APPROVAL WORKFLOW
 * ============================================================================
 */

export interface BookingApprovalContext {
  bookingId: string;
  amount: number;
  gradeLevel: 'economy' | 'standard' | 'premium' | 'luxury';
  propertyType: 'apartment' | 'villa' | 'resort' | 'boutique';
  tenantId: string;
  propertyId: string;
  notes?: string;
}

export type BookingApprovalState =
  | 'DRAFT'
  | 'SUBMITTED'
  | 'LEVEL1_REVIEW'
  | 'LEVEL2_REVIEW'
  | 'LEVEL3_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

/**
 * Booking approval workflow definition
 *
 * Supports multi-level approval based on:
 * - Booking amount
 * - Property grade/type
 * - Tenant status
 */
export const BOOKING_APPROVAL_WORKFLOW: WorkflowDefinition<
  BookingApprovalState,
  BookingApprovalContext
> = {
  id: 'booking-approval',
  name: 'Booking Approval Workflow',
  initialState: 'DRAFT',
  states: {
    DRAFT: {
      type: 'initial',
      transitions: [
        {
          target: 'SUBMITTED',
          event: 'submit',
          guard: (ctx) => ctx.amount > 0,
          action: async (ctx) => {
            console.log(`Booking ${ctx.bookingId} submitted for approval`);
          },
        },
      ],
    },
    SUBMITTED: {
      type: 'intermediate',
      transitions: [
        {
          target: 'LEVEL1_REVIEW',
          event: 'assign_reviewer',
          action: async (ctx) => {
            console.log(`Booking ${ctx.bookingId} assigned to L1 reviewer`);
          },
        },
        {
          target: 'REJECTED',
          event: 'reject',
        },
      ],
    },
    LEVEL1_REVIEW: {
      type: 'approval',
      approvalConfig: {
        requiredApprovals: 1,
        approverRoles: ['finance_officer', 'property_manager'],
        sequential: false,
      },
      transitions: [
        {
          target: 'LEVEL2_REVIEW',
          event: 'approve',
          guard: (ctx) => ctx.amount > 50000 || ctx.gradeLevel === 'luxury',
        },
        {
          target: 'APPROVED',
          event: 'approve',
          guard: (ctx) => ctx.amount <= 50000 && ctx.gradeLevel !== 'luxury',
        },
        {
          target: 'REJECTED',
          event: 'reject',
        },
      ],
      timeoutMs: 86400000, // 24 hours
      escalateTo: 'LEVEL2_REVIEW',
    },
    LEVEL2_REVIEW: {
      type: 'approval',
      approvalConfig: {
        requiredApprovals: 1,
        approverRoles: ['senior_manager'],
        sequential: false,
      },
      transitions: [
        {
          target: 'LEVEL3_REVIEW',
          event: 'approve',
          guard: (ctx) => ctx.amount > 100000,
        },
        {
          target: 'APPROVED',
          event: 'approve',
          guard: (ctx) => ctx.amount <= 100000,
        },
        {
          target: 'REJECTED',
          event: 'reject',
        },
      ],
      timeoutMs: 172800000, // 48 hours
      escalateTo: 'LEVEL3_REVIEW',
    },
    LEVEL3_REVIEW: {
      type: 'approval',
      approvalConfig: {
        requiredApprovals: 1,
        approverRoles: ['director', 'ceo'],
        sequential: true,
      },
      transitions: [
        {
          target: 'APPROVED',
          event: 'approve',
        },
        {
          target: 'REJECTED',
          event: 'reject',
        },
      ],
      timeoutMs: 259200000, // 72 hours
    },
    APPROVED: {
      type: 'final',
      transitions: [
        {
          target: 'DRAFT',
          event: 'reopen',
        },
      ],
      onEnter: async (ctx) => {
        console.log(`Booking ${ctx.bookingId} approved`);
      },
    },
    REJECTED: {
      type: 'final',
      transitions: [
        {
          target: 'DRAFT',
          event: 'resubmit',
        },
      ],
      onEnter: async (ctx) => {
        console.log(`Booking ${ctx.bookingId} rejected`);
      },
    },
  },
};

/**
 * ============================================================================
 * MAINTENANCE WORKFLOW
 * ============================================================================
 */

export interface MaintenanceContext {
  maintenanceId: string;
  propertyId: string;
  type: 'preventive' | 'corrective' | 'emergency';
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedCost: number;
  description: string;
  assignedTechnicianId?: string;
}

export type MaintenanceState =
  | 'REPORTED'
  | 'ASSESSED'
  | 'APPROVED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'VERIFIED';

/**
 * Maintenance workflow definition
 *
 * Manages maintenance requests from reporting through verification
 */
export const MAINTENANCE_WORKFLOW: WorkflowDefinition<MaintenanceState, MaintenanceContext> = {
  id: 'maintenance',
  name: 'Maintenance Workflow',
  initialState: 'REPORTED',
  states: {
    REPORTED: {
      type: 'initial',
      transitions: [
        {
          target: 'ASSESSED',
          event: 'assess',
          action: async (ctx) => {
            console.log(`Maintenance ${ctx.maintenanceId} being assessed`);
          },
        },
      ],
    },
    ASSESSED: {
      type: 'intermediate',
      transitions: [
        {
          target: 'APPROVED',
          event: 'approve',
          guard: (ctx) => ctx.estimatedCost > 0,
        },
        {
          target: 'REPORTED',
          event: 'reject',
        },
      ],
    },
    APPROVED: {
      type: 'approval',
      approvalConfig: {
        requiredApprovals: 1,
        approverRoles: ['maintenance_manager', 'property_manager'],
        sequential: false,
      },
      transitions: [
        {
          target: 'ASSIGNED',
          event: 'assign',
          guard: (ctx) => !!ctx.assignedTechnicianId,
        },
      ],
      timeoutMs: 86400000, // 24 hours
    },
    ASSIGNED: {
      type: 'intermediate',
      transitions: [
        {
          target: 'IN_PROGRESS',
          event: 'start',
          action: async (ctx) => {
            console.log(`Maintenance ${ctx.maintenanceId} started by technician`);
          },
        },
      ],
    },
    IN_PROGRESS: {
      type: 'intermediate',
      transitions: [
        {
          target: 'COMPLETED',
          event: 'complete',
        },
      ],
    },
    COMPLETED: {
      type: 'intermediate',
      transitions: [
        {
          target: 'VERIFIED',
          event: 'verify',
        },
      ],
    },
    VERIFIED: {
      type: 'final',
      transitions: [],
      onEnter: async (ctx) => {
        console.log(`Maintenance ${ctx.maintenanceId} verified and closed`);
      },
    },
  },
};

/**
 * ============================================================================
 * COMPLIANCE WORKFLOW
 * ============================================================================
 */

export interface ComplianceContext {
  complianceId: string;
  checkType: 'safety' | 'health' | 'environmental' | 'legal';
  propertyId: string;
  scheduledDate: Date;
  findings?: string[];
  remediationRequired: boolean;
}

export type ComplianceState =
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'REVIEW'
  | 'APPROVED'
  | 'REMEDIATION_REQUIRED'
  | 'CLOSED';

/**
 * Compliance workflow definition
 *
 * Manages compliance checks with conditional remediation requirements
 */
export const COMPLIANCE_WORKFLOW: WorkflowDefinition<ComplianceState, ComplianceContext> = {
  id: 'compliance',
  name: 'Compliance Workflow',
  initialState: 'SCHEDULED',
  states: {
    SCHEDULED: {
      type: 'initial',
      transitions: [
        {
          target: 'IN_PROGRESS',
          event: 'start',
          action: async (ctx) => {
            console.log(`Compliance check ${ctx.complianceId} starting`);
          },
        },
      ],
    },
    IN_PROGRESS: {
      type: 'intermediate',
      transitions: [
        {
          target: 'REVIEW',
          event: 'complete_inspection',
        },
      ],
    },
    REVIEW: {
      type: 'approval',
      approvalConfig: {
        requiredApprovals: 1,
        approverRoles: ['compliance_officer', 'auditor'],
        sequential: false,
      },
      transitions: [
        {
          target: 'APPROVED',
          event: 'approve',
          guard: (ctx) => !ctx.remediationRequired,
        },
        {
          target: 'REMEDIATION_REQUIRED',
          event: 'approve',
          guard: (ctx) => ctx.remediationRequired,
        },
        {
          target: 'IN_PROGRESS',
          event: 'reject',
        },
      ],
      timeoutMs: 172800000, // 48 hours
    },
    APPROVED: {
      type: 'final',
      transitions: [
        {
          target: 'CLOSED',
          event: 'close',
        },
      ],
      onEnter: async (ctx) => {
        console.log(`Compliance check ${ctx.complianceId} approved`);
      },
    },
    REMEDIATION_REQUIRED: {
      type: 'intermediate',
      transitions: [
        {
          target: 'IN_PROGRESS',
          event: 'start_remediation',
        },
        {
          target: 'CLOSED',
          event: 'close',
        },
      ],
      onEnter: async (ctx) => {
        console.log(`Remediation required for compliance check ${ctx.complianceId}`);
      },
    },
    CLOSED: {
      type: 'final',
      transitions: [],
      onEnter: async (ctx) => {
        console.log(`Compliance check ${ctx.complianceId} closed`);
      },
    },
  },
};

export default WorkflowEngine;
