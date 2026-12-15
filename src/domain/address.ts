import { z } from 'zod';
import { DomainError } from './errors.ts';
import { DEMO_USERS, requireRole, ROLE_LABELS } from './roles.ts';
import type {
  Actor,
  Address,
  AddressChange,
  AddressChangeStatus,
  Client,
  RequestSource,
  Role,
} from './types.ts';

// prettier-ignore
export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM',
  'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA',
  'WV', 'WI', 'WY',
] as const;

/** Documents flagged for both reviewers when a client moves to another state. */
export const STATE_CHANGE_DOCUMENTS = [
  'State tax residency certification',
  'State withholding election form',
];

export const addressSchema = z.object({
  line1: z
    .string()
    .trim()
    .min(1, 'Enter the street address')
    .max(100, 'Use 100 characters or fewer'),
  city: z.string().trim().min(1, 'Enter the city').max(60, 'Use 60 characters or fewer'),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .refine((s) => (US_STATES as readonly string[]).includes(s), 'Choose a US state'),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, 'Enter a 5-digit ZIP code'),
});

/** Who has to approve an address change in each waiting status. */
const APPROVER_FOR_STATUS: Partial<Record<AddressChangeStatus, Role>> = {
  PENDING_PRINCIPAL_APPROVAL: 'SUPERVISING_PRINCIPAL',
  PENDING_TAX_APPROVAL: 'TAX_OPERATIONS',
};

/** True while an address change still needs someone to approve it. */
export function isPending(change: AddressChange): boolean {
  return change.status !== 'EFFECTIVE';
}

/** The role that must approve this change next, or undefined when nothing is waiting. */
export function approverRole(change: Pick<AddressChange, 'status'>): Role | undefined {
  return APPROVER_FOR_STATUS[change.status];
}

/** True when `actor` is the one who can approve this change now. */
export function canApproveAddressChange(change: AddressChange, actor: Actor): boolean {
  const role = approverRole(change);
  return role === actor.role && actor.name === DEMO_USERS[actor.role].name;
}

/** True when two addresses are the same once case and spacing are ignored. */
export function sameAddress(a: Address, b: Address): boolean {
  const norm = (address: Address) =>
    [address.line1, address.city, address.state, address.postalCode]
      .map((part) => part.trim().replace(/\s+/g, ' ').toUpperCase())
      .join('|');
  return norm(a) === norm(b);
}

export function formatAddress(address: Address): string {
  return `${address.line1}, ${address.city}, ${address.state} ${address.postalCode}`;
}

export function changesState(current: Address, proposed: Address): boolean {
  return current.state.trim().toUpperCase() !== proposed.state.trim().toUpperCase();
}

/**
 * An advisor proposes a new mailing address for a client.
 * - Same state: the new address is effective immediately.
 * - Different state: the change waits for Supervising Principal approval, and the
 *   state tax documents are flagged for the reviewer.
 */
export function proposeAddressChange(
  client: Client,
  proposedAddress: Address,
  hasPendingChange: boolean,
  options: { id: string; actor: Actor; now: string; source?: RequestSource },
): { client: Client; change: AddressChange } {
  const { id, actor, now } = options;
  requireRole(actor, 'ADVISOR', 'propose an address change');
  if (hasPendingChange) {
    throw new DomainError(
      'CONFLICT',
      'This client already has an address change waiting for approval.',
    );
  }
  if (sameAddress(client.effectiveAddress, proposedAddress)) {
    throw new DomainError('VALIDATION', 'This is already the client’s mailing address.');
  }

  const stateChange = changesState(client.effectiveAddress, proposedAddress);
  const requested = {
    at: now,
    actor: actor.name,
    role: actor.role,
    action: 'Address change requested',
    detail: `${formatAddress(client.effectiveAddress)} → ${formatAddress(proposedAddress)}`,
  };
  const base = {
    id,
    clientId: client.id,
    previousAddress: client.effectiveAddress,
    proposedAddress,
    requestedBy: actor.name,
    requestedAt: now,
  };

  if (!stateChange) {
    return {
      client: { ...client, effectiveAddress: proposedAddress },
      change: {
        ...base,
        changesState: false,
        flaggedDocuments: [],
        status: 'EFFECTIVE',
        history: [
          requested,
          {
            at: now,
            actor: 'System',
            role: 'SYSTEM',
            action: 'Address effective',
            detail: 'Same-state change. The new address is effective immediately.',
          },
        ],
      },
    };
  }

  return {
    client,
    change: {
      ...base,
      changesState: true,
      source: options.source ?? {
        requestedBy: actor.name,
        channel: 'phone',
        enteredBy: actor.name,
      },
      flaggedDocuments: [...STATE_CHANGE_DOCUMENTS],
      status: 'PENDING_PRINCIPAL_APPROVAL',
      history: [
        requested,
        {
          at: now,
          actor: 'System',
          role: 'SYSTEM',
          action: 'Sent for approval',
          detail: `State changes from ${client.effectiveAddress.state} to ${proposedAddress.state}. Supervising Principal approval followed by Tax Operations approval required.`,
        },
      ],
    },
  };
}

/** Record the next approval, applying the address only when all requirements are met. */
export function approveAddressChange(
  client: Client,
  change: AddressChange,
  options: { actor: Actor; now: string },
): { client: Client; change: AddressChange } {
  const { actor, now } = options;
  const approver = approverRole(change);
  if (!approver) {
    throw new DomainError('CONFLICT', 'This address change is not waiting for approval.');
  }
  requireRole(actor, approver, 'approve an address change');
  if (actor.name !== DEMO_USERS[approver].name)
    throw new DomainError(
      'FORBIDDEN',
      `Only the named ${ROLE_LABELS[approver]} demo reviewer can approve this step.`,
    );
  if (change.clientId !== client.id) {
    throw new DomainError('CONFLICT', 'This address change belongs to another client.');
  }
  const status =
    approver === 'SUPERVISING_PRINCIPAL'
      ? 'PENDING_TAX_APPROVAL'
      : change.source?.channel === 'email' && !change.phoneConfirmedAt
        ? 'PENDING_PHONE_CONFIRMATION'
        : 'EFFECTIVE';
  return {
    client:
      status === 'EFFECTIVE' ? { ...client, effectiveAddress: change.proposedAddress } : client,
    change: {
      ...change,
      status,
      history: [
        ...change.history,
        {
          at: now,
          actor: actor.name,
          role: actor.role,
          action: 'Approved',
          detail: `${ROLE_LABELS[approver]} approved the change.`,
        },
        ...(status === 'EFFECTIVE'
          ? [
              {
                at: now,
                actor: 'System',
                role: 'SYSTEM' as const,
                action: 'Address effective',
                detail: 'The new address is effective.',
              },
            ]
          : []),
      ],
    },
  };
}

export function confirmAddressChangeByPhone(
  client: Client,
  change: AddressChange,
  options: { actor: Actor; now: string },
): { client: Client; change: AddressChange } {
  requireRole(options.actor, 'ADVISOR', 'record phone confirmation');
  if (!isPending(change) || change.source?.channel !== 'email' || change.phoneConfirmedAt)
    throw new DomainError('CONFLICT', 'Phone confirmation is not available for this change.');
  const effective = change.status === 'PENDING_PHONE_CONFIRMATION';
  return {
    client: effective ? { ...client, effectiveAddress: change.proposedAddress } : client,
    change: {
      ...change,
      phoneConfirmedAt: options.now,
      status: effective ? 'EFFECTIVE' : change.status,
      history: [
        ...change.history,
        {
          at: options.now,
          actor: options.actor.name,
          role: options.actor.role,
          action: 'Phone confirmation recorded',
          detail: 'Confirmed with the client by phone.',
        },
        ...(effective
          ? [
              {
                at: options.now,
                actor: 'System',
                role: 'SYSTEM' as const,
                action: 'Address effective',
                detail: 'The new address is effective.',
              },
            ]
          : []),
      ],
    },
  };
}
