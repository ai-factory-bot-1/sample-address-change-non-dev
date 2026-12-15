import { z } from 'zod';
import { DomainError } from './errors.ts';
import { requireRole } from './roles.ts';
import type {
  Actor,
  Address,
  AddressChange,
  AddressChangeStatus,
  Client,
  RequestDetails,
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
export function approverRole(change: AddressChange): Role | undefined {
  return APPROVER_FOR_STATUS[change.status];
}

/** True when `actor` is the one who can approve this change now. */
export function canApproveAddressChange(change: AddressChange, actor: Actor): boolean {
  return approverRole(change) === actor.role;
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
 * - Different state: the change waits for Supervising Principal and Tax Operations
 *   approvals, and the state tax documents are flagged for both reviewers.
 */
export function proposeAddressChange(
  client: Client,
  proposedAddress: Address,
  hasPendingChange: boolean,
  options: { id: string; actor: Actor; now: string; requestDetails?: RequestDetails },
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
    ...(options.requestDetails && { requestDetails: options.requestDetails }),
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
      flaggedDocuments: [...STATE_CHANGE_DOCUMENTS],
      status: 'PENDING_PRINCIPAL_APPROVAL',
      history: [
        requested,
        {
          at: now,
          actor: 'System',
          role: 'SYSTEM',
          action: 'Sent for approval',
          detail: `State changes from ${client.effectiveAddress.state} to ${proposedAddress.state}. Supervising Principal and then Tax Operations approval required.`,
        },
      ],
    },
  };
}

/** Record the next approval, applying the address only after Tax Operations approval. */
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
  if (change.clientId !== client.id) {
    throw new DomainError('CONFLICT', 'This address change belongs to another client.');
  }
  const final = actor.role === 'TAX_OPERATIONS';
  if (
    final &&
    change.history.some(
      (event) =>
        event.action === 'Approved' &&
        event.actor.trim().toLowerCase() === actor.name.trim().toLowerCase(),
    )
  ) {
    throw new DomainError('CONFLICT', 'The two approvals must be given by different people.');
  }
  if (
    final &&
    change.requestDetails?.channel === 'EMAIL' &&
    !change.requestDetails.phoneConfirmed
  ) {
    throw new DomainError(
      'CONFLICT',
      'Client phone confirmation is required before final approval.',
    );
  }
  const approval = {
    at: now,
    actor: actor.name,
    role: actor.role,
    action: 'Approved',
    detail: final
      ? 'Tax Operations approved the change.'
      : 'Supervising Principal approved the change.',
  };
  return {
    client: final ? { ...client, effectiveAddress: change.proposedAddress } : client,
    change: {
      ...change,
      status: final ? 'EFFECTIVE' : 'PENDING_TAX_APPROVAL',
      history: [
        ...change.history,
        approval,
        ...(final
          ? [
              {
                at: now,
                actor: actor.name,
                role: actor.role,
                action: 'Address effective',
                detail: `${formatAddress(change.previousAddress)} → ${formatAddress(change.proposedAddress)}`,
              },
            ]
          : []),
      ],
    },
  };
}
