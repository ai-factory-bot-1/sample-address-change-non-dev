import type { AccountApplicationStatus, AddressChangeStatus } from '../domain/types.ts';

type Status = AddressChangeStatus | AccountApplicationStatus;

// Orange (flag) means a person has to act. Green (ok) means done. Red (stop) means refused.
const BADGES: Record<Status, { label: string; tone: 'flag' | 'ok' | 'stop' }> = {
  PENDING_PRINCIPAL_APPROVAL: { label: 'Awaiting approval', tone: 'flag' },
  PENDING_TAX_APPROVAL: { label: 'Waiting for Tax Operations', tone: 'flag' },
  EFFECTIVE: { label: 'Effective', tone: 'ok' },
  REFUSED: { label: 'Refused', tone: 'stop' },
  SUBMITTED: { label: 'Awaiting approval', tone: 'flag' },
  APPROVED: { label: 'Account opened', tone: 'ok' },
};

export function StatusBadge({ status }: { status: Status }) {
  const badge = BADGES[status];
  return (
    <span className={`badge badge-${badge.tone}`}>
      <i className="dot" aria-hidden="true" />
      {badge.label}
    </span>
  );
}
