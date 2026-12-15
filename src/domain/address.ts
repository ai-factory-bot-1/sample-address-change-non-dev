import { z } from 'zod';
import { DomainError } from './errors.ts';
import { DEMO_USERS, requireRole } from './roles.ts';
import type { Actor, Address, AddressChange, AddressChangeStatus, Client, Role } from './types.ts';

// prettier-ignore
export const US_STATES = [
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'DC', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ', 'NM',
  'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT', 'VA', 'WA',
  'WV', 'WI', 'WY',
] as const;

/** Documents flagged for the Supervising Principal when a client moves to another state. */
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
  return (
    approverRole(change) === actor.role &&
    (actor.role !== 'SUPERVISING_PRINCIPAL' ||
      actor.name === DEMO_USERS.SUPERVISING_PRINCIPAL.name) &&
    (actor.role !== 'TAX_OPERATIONS' ||
      !change.history.some(
        (e) =>
          e.action === 'Approved' &&
          e.role === 'SUPERVISING_PRINCIPAL' &&
          e.actor.trim().toLowerCase() === actor.name.trim().toLowerCase(),
      ))
  );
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
  options: { id: string; actor: Actor; now: string },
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
      flaggedDocuments: [...STATE_CHANGE_DOCUMENTS],
      status: 'PENDING_PRINCIPAL_APPROVAL',
      history: [
        requested,
        {
          at: now,
          actor: 'System',
          role: 'SYSTEM',
          action: 'Sent for approval',
          detail: `State changes from ${client.effectiveAddress.state} to ${proposedAddress.state}. Supervising Principal and Tax Operations approval required.`,
        },
      ],
    },
  };
}

/** Record the next approval; only tax review makes the address effective. */
export function approveAddressChange(
  client: Client,
  change: AddressChange,
  options: { actor: Actor; now: string; documentReviewConfirmed?: boolean | undefined },
): { client: Client; change: AddressChange } {
  const { actor, now } = options;
  const approver = approverRole(change);
  if (!approver) {
    throw new DomainError(
      'CONFLICT',
      'This address change is already effective and is not waiting for approval.',
    );
  }
  if (actor.role === 'TAX_OPERATIONS' && approver === 'SUPERVISING_PRINCIPAL') {
    throw new DomainError('CONFLICT', 'Supervising Principal approval must be recorded first.');
  }
  requireRole(actor, approver, 'approve an address change');
  if (
    approver === 'SUPERVISING_PRINCIPAL' &&
    actor.name !== DEMO_USERS.SUPERVISING_PRINCIPAL.name
  ) {
    throw new DomainError('FORBIDDEN', 'Only the named demo Supervising Principal may approve.');
  }
  const firstApproval = change.history.find(
    (event) => event.action === 'Approved' && event.role === 'SUPERVISING_PRINCIPAL',
  );
  if (approver === 'TAX_OPERATIONS') {
    if (!firstApproval)
      throw new DomainError('CONFLICT', 'Supervising Principal approval must be recorded first.');
    if (firstApproval.actor.trim().toLowerCase() === actor.name.trim().toLowerCase()) {
      throw new DomainError(
        'FORBIDDEN',
        'The Tax Operations reviewer must be different from the first reviewer.',
      );
    }
    if (!options.documentReviewConfirmed)
      throw new DomainError('VALIDATION', 'Confirm the tax document review before approval.');
  }
  if (change.clientId !== client.id) {
    throw new DomainError('CONFLICT', 'This address change belongs to another client.');
  }
  const taxApproval = approver === 'TAX_OPERATIONS';
  return {
    client: taxApproval ? { ...client, effectiveAddress: change.proposedAddress } : client,
    change: {
      ...change,
      status: taxApproval ? 'EFFECTIVE' : 'PENDING_TAX_APPROVAL',
      history: [
        ...change.history,
        {
          at: now,
          actor: actor.name,
          role: actor.role,
          action: 'Approved',
          detail: taxApproval
            ? 'Tax Operations approved the change and confirmed tax document review.'
            : 'Supervising Principal approved the change.',
        },
        ...(taxApproval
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
