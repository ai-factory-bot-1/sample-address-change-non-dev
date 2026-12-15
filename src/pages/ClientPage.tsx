import { useState } from 'react';
import { api, ApiError } from '../api/client.ts';
import type { ClientView } from '../api/contract.ts';
import { useResource } from '../api/useResource.ts';
import { AddressFields, EMPTY_ADDRESS } from '../components/AddressFields.tsx';
import { Avatar } from '../components/Avatar.tsx';
import { Checkbox, Field, Select, describedBy, useFocusFirstError } from '../components/Field.tsx';
import { History } from '../components/History.tsx';
import { Icon } from '../components/Icon.tsx';
import { Notice } from '../components/Notice.tsx';
import { EmptyState, Locked, PageError, PageLoading } from '../components/PageState.tsx';
import { StatusBadge } from '../components/StatusBadge.tsx';
import { Steps, type Step } from '../components/Steps.tsx';
import { useToast } from '../components/Toast.tsx';
import { ACCOUNT_TYPE_LABELS } from '../domain/accountOpening.ts';
import {
  approverRole,
  CHANNEL_LABELS,
  REFUSAL_REASON_MAX,
  canApproveAddressChange,
  changesState,
  formatAddress,
  isPending,
} from '../domain/address.ts';
import { ROLE_LABELS } from '../domain/roles.ts';
import type { Address, AddressChange, FieldErrors, RequestChannel } from '../domain/types.ts';
import { formatDate, formatDateTime } from '../format.ts';
import { Link } from '../router.tsx';
import { useSession } from '../session.tsx';

/** Client profile: current mailing address, the address-change form, and past changes. */
export function ClientPage({ clientId }: { clientId: string }) {
  const { data, error, setData } = useResource(clientId, api.getClient);
  const [message, setMessage] = useState<string>();

  const onChanged = (view: ClientView, text: string) => {
    setData(view);
    setMessage(text);
    // The outcome (the notice and the address now in effect) is at the top of the page.
    window.scrollTo(0, 0);
  };
  const latest = data?.addressChanges[0];
  const latestPending = latest ? isPending(latest) : false;

  if (error) return <PageError message={error} backTo="/clients" backLabel="Back to clients" />;
  if (!data) return <PageLoading label="Loading client…" />;

  const { client, addressChanges } = data;
  const pending = addressChanges.find(isPending);

  return (
    <div className="page">
      <nav className="crumb" aria-label="Breadcrumb">
        <Link to="/clients">Clients</Link> <span aria-hidden="true">/</span> <b>{client.name}</b>
      </nav>
      <header className="card profile">
        <div className="profile-main">
          <Avatar name={client.name} size="lg" />
          <div className="page-hd-text">
            <p className="label">Client servicing</p>
            <h1 className="h1">{client.name}</h1>
          </div>
        </div>
        <dl className="facts">
          <div>
            <dt className="label">Client ID</dt>
            <dd className="code">{client.id}</dd>
          </div>
          <div>
            <dt className="label">Account</dt>
            <dd className="code">{client.accountNumber}</dd>
          </div>
          <div>
            <dt className="label">Account type</dt>
            <dd>{ACCOUNT_TYPE_LABELS[client.accountType]}</dd>
          </div>
          <div>
            <dt className="label">Email</dt>
            <dd>{client.email}</dd>
          </div>
          <div>
            <dt className="label">Client since</dt>
            <dd>{formatDate(client.openedAt)}</dd>
          </div>
        </dl>
      </header>

      {message && <Notice tone={latestPending ? 'info' : 'success'}>{message}</Notice>}

      <div className="layout">
        <div className="stack-lg">
          <section className="card" aria-label="Mailing address">
            <div className="card-bd address-card">
              <span className="icon-tile">
                <Icon name="map-pin" size={18} />
              </span>
              <div className="address-text">
                <p className="label">Mailing address</p>
                <p className="address" data-testid="effective-address">
                  {formatAddress(client.effectiveAddress)}
                </p>
              </div>
            </div>
            {pending && (
              <p className="card-foot pending-note">
                <i className="dot" aria-hidden="true" />
                <span>
                  Change <span className="code">{pending.id}</span> is waiting for approval. This
                  address stays in effect until then.
                </span>
              </p>
            )}
          </section>
          <AddressChangeForm
            clientId={client.id}
            current={client.effectiveAddress}
            pending={pending}
            onChanged={onChanged}
          />
        </div>
        <section className="stack" aria-label="Address changes">
          <div className="section-hd">
            <h2 className="h2">Address changes</h2>
            {addressChanges.length > 0 && <span className="count">{addressChanges.length}</span>}
          </div>
          {addressChanges.length === 0 && (
            <EmptyState icon="inbox" title="No address changes yet">
              When this client's address changes, the request and its approval history show up here.
            </EmptyState>
          )}
          {addressChanges.map((change) => (
            <AddressChangeCard key={change.id} change={change} onChanged={onChanged} />
          ))}
        </section>
      </div>
    </div>
  );
}

function AddressChangeForm({
  clientId,
  current,
  pending,
  onChanged,
}: {
  clientId: string;
  current: Address;
  pending: AddressChange | undefined;
  onChanged: (view: ClientView, message: string) => void;
}) {
  const { actor } = useSession();
  const [address, setAddress] = useState<Address>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [requestedFor, setRequestedFor] = useState('');
  const [channel, setChannel] = useState<RequestChannel | ''>('');
  const [phoneConfirmed, setPhoneConfirmed] = useState(false);
  const form = useFocusFirstError(errors);
  const toast = useToast();

  if (actor.role !== 'ADVISOR') {
    return (
      <section className="card card-bd" aria-label="Change mailing address">
        <h2 className="h2">Change mailing address</h2>
        <Locked>
          Only an Advisor can change a client's address. Switch to Advisor in the top bar.
        </Locked>
      </section>
    );
  }
  if (pending) {
    return (
      <section className="card card-bd" aria-label="Change mailing address">
        <h2 className="h2">Change mailing address</h2>
        <Locked>
          Address change <span className="code">{pending.id}</span> is waiting for approval. You can
          request another change once it is approved.
        </Locked>
      </section>
    );
  }

  const submit = async () => {
    setBusy(true);
    setErrors({});
    setError(undefined);
    try {
      const view = await api.proposeAddressChange(clientId, actor, address, {
        requestedFor,
        channel,
        phoneConfirmed,
      });
      const latest = view.addressChanges[0];
      setAddress(EMPTY_ADDRESS);
      setRequestedFor('');
      setChannel('');
      setPhoneConfirmed(false);
      toast(latest?.status === 'EFFECTIVE' ? 'Address updated' : `Change ${latest?.id} submitted`);
      onChanged(
        view,
        latest?.status === 'EFFECTIVE'
          ? 'The new address is effective.'
          : 'The state changes, so a Supervising Principal must approve this change, then Tax Operations. The current address stays effective until then.',
      );
    } catch (cause) {
      if (cause instanceof ApiError) setErrors(cause.fields);
      setError(cause instanceof Error ? cause.message : 'Could not submit the change.');
    } finally {
      setBusy(false);
    }
  };

  // Tells the advisor what will happen before they submit. The rule itself is in domain/address.ts.
  const route = !address.state
    ? 'A move to another state needs approval from the Supervising Principal and then Tax Operations.'
    : changesState(current, address)
      ? `Moves from ${current.state} to ${address.state}. This change waits for both the Supervising Principal and then Tax Operations before it takes effect.`
      : `Stays in ${current.state}. This change takes effect as soon as you submit.`;

  return (
    <section className="card" aria-label="Change mailing address">
      <header className="card-hd">
        <h2 className="h2">Change mailing address</h2>
        <p className="card-hd-sub">Enter the client's new mailing address.</p>
      </header>
      <form
        ref={form}
        className="card-bd"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {error && <Notice tone="error">{error}</Notice>}
        <AddressFields
          idPrefix="new-address"
          value={address}
          onChange={setAddress}
          errors={errors}
          errorPath="proposedAddress"
        />
        <div className="stack">
          <Field
            id="new-address-requestedFor"
            label="Who asked for the change"
            error={errors.requestedFor}
          >
            <input
              className="input"
              id="new-address-requestedFor"
              value={requestedFor}
              onChange={(event) => setRequestedFor(event.target.value)}
              {...describedBy('new-address-requestedFor', errors.requestedFor)}
            />
          </Field>
          <Field id="new-address-channel" label="How the request arrived" error={errors.channel}>
            <Select
              id="new-address-channel"
              value={channel}
              onChange={(event) => setChannel(event.target.value as RequestChannel | '')}
              {...describedBy('new-address-channel', errors.channel)}
            >
              <option value="">Choose…</option>
              {(Object.keys(CHANNEL_LABELS) as RequestChannel[]).map((key) => (
                <option key={key} value={key}>
                  {CHANNEL_LABELS[key]}
                </option>
              ))}
            </Select>
          </Field>
          {channel === 'EMAIL' && (
            <Checkbox
              id="new-address-phoneConfirmed"
              label="Confirmed with the client by phone"
              checked={phoneConfirmed}
              onChange={setPhoneConfirmed}
              error={errors.phoneConfirmed}
              hint="An email request must be confirmed with the client by phone before it can be sent for approval."
            />
          )}
        </div>
        <p className="route-hint" aria-live="polite">
          <Icon name="info" />
          <span>{route}</span>
        </p>
        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={busy} aria-busy={busy}>
            Submit address change
          </button>
        </div>
      </form>
    </section>
  );
}

/** The name of the role that must approve this change next. */
function approverLabel(change: AddressChange): string {
  const role = approverRole(change);
  return role ? (role === 'SUPERVISING_PRINCIPAL' ? 'the ' : '') + ROLE_LABELS[role] : 'a reviewer';
}

/**
 * The steps an address change goes through. A same-state change has no approval step.
 * The step waiting for a person is `current`.
 */
function changeSteps(change: AddressChange, canApprove: boolean): Step[] {
  const waiting = isPending(change);
  const refused = change.status === 'REFUSED';
  const approvals = change.history.filter((event) => event.action === 'Approved');
  const last = change.history[change.history.length - 1];
  const steps: Step[] = [
    { label: 'Requested', caption: formatDateTime(change.requestedAt), state: 'done' },
  ];
  if (change.changesState) {
    const principalWaiting = change.status === 'PENDING_PRINCIPAL_APPROVAL';
    steps.push({
      label: 'Principal approval',
      caption: principalWaiting
        ? canApprove
          ? 'Needs you'
          : 'Waiting for approval'
        : approvals[0]?.actor,
      state: principalWaiting ? 'current' : 'done',
    });
    const taxWaiting = change.status === 'PENDING_TAX_APPROVAL';
    steps.push({
      label: 'Tax Operations approval',
      caption: taxWaiting
        ? canApprove
          ? 'Needs you'
          : 'Waiting for approval'
        : refused
          ? `Refused by ${last?.actor ?? 'Tax Operations'}`
          : principalWaiting
            ? 'After principal approval'
            : approvals[1]?.actor,
      state: taxWaiting ? 'current' : waiting || refused ? 'upcoming' : 'done',
    });
  }
  steps.push({
    label: 'In effect',
    caption: refused
      ? 'Never took effect'
      : waiting
        ? 'After approval'
        : change.changesState && last
          ? formatDateTime(last.at)
          : 'No approval needed',
    state: waiting || refused ? 'upcoming' : 'done',
  });
  return steps;
}

function AddressChangeCard({
  change,
  onChanged,
}: {
  change: AddressChange;
  onChanged: (view: ClientView, message: string) => void;
}) {
  const { actor } = useSession();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string>();
  const waiting = isPending(change);
  const canApprove = canApproveAddressChange(change, actor);
  const toast = useToast();

  const approve = async () => {
    setBusy(true);
    setError(undefined);
    try {
      const view = await api.approveAddressChange(change.id, actor);
      const updated = view.addressChanges.find((c) => c.id === change.id);
      toast(`Change ${change.id} approved`);
      onChanged(
        view,
        updated && isPending(updated)
          ? `Approved. The change now waits for ${approverLabel(updated)}.`
          : 'Approved. The new address is effective.',
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not approve the change.');
    } finally {
      setBusy(false);
    }
  };

  const refuse = async () => {
    setBusy(true);
    setError(undefined);
    setReasonError(undefined);
    try {
      const view = await api.refuseAddressChange(change.id, actor, reason);
      toast(`Change ${change.id} refused`);
      onChanged(view, 'Refused. The new address did not take effect.');
    } catch (cause) {
      if (cause instanceof ApiError && cause.fields.reason) setReasonError(cause.fields.reason);
      setError(cause instanceof Error ? cause.message : 'Could not refuse the change.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <article
      className={waiting ? 'card needs-person' : 'card'}
      aria-label={`Address change ${change.id}`}
    >
      <header className="card-hd card-hd-split">
        <div>
          <div className="change-title">
            <span className="id-chip">{change.id}</span>
            <h3 className="h3">
              {change.changesState ? 'Move to another state' : 'Same-state change'}
            </h3>
          </div>
          <p className="meta">
            Requested by {change.requestedBy} · {formatDateTime(change.requestedAt)}
          </p>
          <p className="meta">
            Asked for by {change.requestedFor} · Received by {CHANNEL_LABELS[change.channel]}
            {change.channel === 'EMAIL' && change.phoneConfirmed
              ? ' · Confirmed with the client by phone'
              : ''}
          </p>
        </div>
        <StatusBadge status={change.status} />
      </header>

      <div className="card-section">
        <Steps steps={changeSteps(change, canApprove)} />
      </div>

      <div className="card-section">
        <dl className="diff">
          <div className="diff-row diff-was">
            <dt className="label">Was</dt>
            <dd>{formatAddress(change.previousAddress)}</dd>
          </div>
          <div className="diff-row diff-new">
            <dt className="label">New</dt>
            <dd>{formatAddress(change.proposedAddress)}</dd>
          </div>
        </dl>

        {change.flaggedDocuments.length > 0 && (
          <div className="docs">
            <p className="label">Tax documents that may be affected</p>
            <ul className="doc-list">
              {change.flaggedDocuments.map((doc) => (
                <li key={doc}>
                  <Icon name="file-text" />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {change.status === 'REFUSED' && (
        <div className="card-section">
          <Notice tone="error">Refused by Tax Operations. Reason: {change.refusalReason}</Notice>
        </div>
      )}

      {waiting && (
        <div className="card-section approval">
          {canApprove ? (
            <div className="approval-ask">
              <div>
                <p className="approval-title">Approve this change?</p>
                <p className="body-sm">
                  {change.status === 'PENDING_TAX_APPROVAL'
                    ? 'The new address takes effect as soon as you approve.'
                    : 'After you approve, the change still needs Tax Operations approval.'}
                </p>
              </div>
              <button
                className="btn btn-primary"
                type="button"
                disabled={busy}
                aria-busy={busy}
                onClick={() => void approve()}
              >
                Approve address change
              </button>
              {change.status === 'PENDING_TAX_APPROVAL' && (
                <div className="stack">
                  <Field id={`refuse-${change.id}`} label="Reason for refusing" error={reasonError}>
                    <textarea
                      className="input"
                      id={`refuse-${change.id}`}
                      value={reason}
                      onChange={(event) => setReason(event.target.value)}
                      {...describedBy(`refuse-${change.id}`, reasonError)}
                    />
                  </Field>
                  <p className="meta" id={`refuse-${change.id}-hint`}>
                    Up to {REFUSAL_REASON_MAX} characters.
                  </p>
                  <button
                    className="btn"
                    type="button"
                    disabled={busy}
                    aria-busy={busy}
                    onClick={() => void refuse()}
                  >
                    Refuse address change
                  </button>
                </div>
              )}
              {error && <Notice tone="error">{error}</Notice>}
            </div>
          ) : (
            <Locked>
              Waiting for {approverLabel(change)}. Switch role in the top bar to approve.
            </Locked>
          )}
        </div>
      )}

      <div className="card-section">
        <History events={change.history} />
      </div>
    </article>
  );
}
