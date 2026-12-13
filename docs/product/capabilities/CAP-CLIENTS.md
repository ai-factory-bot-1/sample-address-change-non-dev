---
id: CAP-CLIENTS
title: Client list and profile
description: Users browse and filter clients, identify address changes awaiting approval, and inspect a client's account, mailing address and address-change history.
sources:
  - server/api.ts
  - server/apiPlugin.ts
  - server/store.ts
  - src/App.tsx
  - src/api/client.ts
  - src/api/contract.ts
  - src/api/useResource.ts
  - src/components/Avatar.tsx
  - src/components/History.tsx
  - src/components/ListToolbar.tsx
  - src/components/Notice.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Steps.tsx
  - src/components/Summary.tsx
  - src/components/openRow.ts
  - src/domain/accountOpening.ts
  - src/domain/address.ts
  - src/domain/errors.ts
  - src/domain/types.ts
  - src/format.ts
  - src/pages/ClientPage.tsx
  - src/pages/ClientsPage.tsx
  - src/router.tsx
  - src/session.tsx
behaviors:
  - id: CAP-CLIENTS-B01
    description: The system lists clients and marks clients whose address changes are awaiting a named approval step.
    criteria:
      - given: A client has an address change awaiting its first approval
        when: A user requests the client list
        then: The client is included with pendingChangeStatus indicating it is awaiting Supervising Principal approval.
      - given: A client has an address change awaiting its second approval
        when: A user requests the client list
        then: The client is included with pendingChangeStatus indicating it is awaiting Tax Operations approval.
      - given: A client has no address change awaiting approval
        when: A user requests the client list
        then: The client is included without pendingChangeStatus.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/domain/address.ts
          symbols:
            - isPending
        - path: src/api/contract.ts
          symbols:
            - ClientSummary
            - ClientsResponse
        - path: server/store.ts
          symbols:
            - JsonStore
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: server/api.test.ts
          name: makes a same-state change effective at once and leaves nothing pending
    provenance: inferred
  - id: CAP-CLIENTS-B02
    description: The client list summarizes client and pending-change counts, naming whose approval the changes wait for.
    criteria:
      - given: The client list has loaded
        when: The user views the summary
        then: It shows the number of clients, the number of distinct states in their current addresses, the number with changes to approve, and the number with no open change.
      - given: At least one address change is waiting for its first approval
        when: The user views the summary as a Supervising Principal
        then: The waiting count says it is waiting for the user.
      - given: At least one address change is waiting for its second approval
        when: The user views the summary as Tax Operations
        then: The waiting count says it is waiting for the user.
      - given: At least one address change is waiting
        when: The signed-in role is not the approver of the step the changes are waiting for
        then: The summary names the role those changes are with, Supervising Principal or Tax Operations.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/Summary.tsx
          symbols:
            - Summary
            - SummaryItem
        - path: src/session.tsx
          symbols:
            - useSession
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B03
    description: The client table shows identifying, account, address and open-change information, naming the awaited approval.
    criteria:
      - given: The client list has loaded and contains clients
        when: The user views a client row
        then: The row shows the client's name, email, client ID, account number and type, current mailing address, and either the pending change status or 'None open'.
      - given: A client has an address change awaiting its first approval
        when: The user views its row
        then: The change status says it awaits Supervising Principal approval.
      - given: A client has an address change awaiting its second approval
        when: The user views its row
        then: The change status says it awaits Tax Operations approval.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/domain/accountOpening.ts
          symbols:
            - ACCOUNT_TYPE_LABELS
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B04
    description: The user filters loaded clients by search text and whether a change is awaiting approval.
    criteria:
      - given: The client list has loaded
        when: The user enters search text
        then: The table shows clients for which every search word occurs, ignoring case, somewhere in the name, client ID, account number, email or formatted current address.
      - given: The client list has loaded
        when: The user selects 'To approve'
        then: Only clients with a pending address change remain, and the search text continues to apply.
      - given: The list is filtered
        when: The user selects 'All' or clears the search
        then: The selected filter is removed while the other filter remains in effect.
      - given: No clients match the active filters
        when: The user selects 'Show all clients'
        then: The search and waiting-only filter are cleared and focus returns to the search box.
      - given: The client list has loaded
        when: The user changes the search or waiting filter
        then: The page filters the already loaded rows and shows the resulting count.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
            - matchesQuery
        - path: src/domain/address.ts
          symbols:
            - formatAddress
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B05
    description: The client list shows loading, error and empty states.
    criteria:
      - given: The client list request is in progress
        when: The user views the page
        then: A loading placeholder is shown.
      - given: The client list request fails
        when: The page receives the failure
        then: An error notice is shown.
      - given: The client list loads with no clients
        when: The user views the page
        then: A 'No clients yet' empty state is shown; an Advisor also sees a link to start an application.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
            - loadClients
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/components/PageState.tsx
          symbols:
            - ListLoading
            - EmptyState
        - path: src/components/Notice.tsx
          symbols:
            - Notice
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B06
    description: The user opens a client profile from the client table.
    criteria:
      - given: A client row is visible
        when: The user activates the client name link or clicks a non-interactive part of the row
        then: The client profile opens.
      - given: A client row is visible
        when: The user clicks an interactive control, uses a modified or non-primary click, or clicks while text is selected
        then: The row-click handler does not navigate.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/openRow.ts
          symbols:
            - openRow
            - INTERACTIVE
        - path: src/router.tsx
          symbols:
            - Link
            - navigate
        - path: src/App.tsx
          symbols:
            - Page
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B07
    description: The system returns a client and their address changes, newest recorded first.
    criteria:
      - given: A client ID exists
        when: A user requests that client
        then: The response contains the client and only that client's address changes, in reverse stored order.
      - given: A client ID does not exist
        when: A user requests that client
        then: The API returns 404 with a client-not-found error.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
            - errorResponse
        - path: src/api/contract.ts
          symbols:
            - ClientView
        - path: src/domain/errors.ts
          symbols:
            - DomainError
      tests:
        - path: server/api.test.ts
          name: returns 404 for an unknown client
        - path: server/api.test.ts
          name: returns field errors for an invalid address and saves nothing
    provenance: inferred
  - id: CAP-CLIENTS-B08
    description: The client profile displays the client's account and contact details.
    criteria:
      - given: A client profile loads
        when: The user views its header
        then: It shows the client's name and initials, client ID, account number, account type, email and client-since date.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
            - initials
        - path: src/domain/accountOpening.ts
          symbols:
            - ACCOUNT_TYPE_LABELS
        - path: src/format.ts
          symbols:
            - formatDate
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B09
    description: The client profile shows the effective mailing address and identifies which approval a waiting change awaits.
    criteria:
      - given: A client profile loads
        when: The user views the mailing-address card
        then: It shows the current effective mailing address.
      - given: The client has an address change awaiting approval
        when: The user views the mailing-address card
        then: It identifies the pending change, says whether it is waiting for Supervising Principal approval or Tax Operations approval, and says that the current address remains in effect until then.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
        - path: src/domain/address.ts
          symbols:
            - formatAddress
            - isPending
        - path: src/api/useResource.ts
          symbols:
            - useResource
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-CLIENTS-B10
    description: The client profile shows out-of-state address-change cards with two approval steps and their history.
    criteria:
      - given: A client has address changes
        when: The user views the profile
        then: The changes appear in reverse stored order with a count, and each card shows its ID, requestor, request time, change type and status saying which approval it awaits.
      - given: An out-of-state address-change card is shown
        when: The user views its details
        then: It shows progress through Requested, Supervising Principal approval, Tax Operations approval and In effect, with the previous and proposed addresses and any flagged tax documents.
      - given: An address-change card has history events
        when: The user views its history
        then: The events appear in their stored order with action, time, detail and actor or System, including both approvals with approver name, role and time and the date the new address took effect.
      - given: A client has no address changes
        when: The user views the address-change section
        then: A 'No address changes yet' empty state is shown.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeCard
            - changeSteps
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/components/Steps.tsx
          symbols:
            - Steps
            - Step
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
        - path: src/format.ts
          symbols:
            - formatDateTime
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/domain/address.test.ts
          name: makes the new address effective when Tax Operations approves
    provenance: inferred
  - id: CAP-CLIENTS-B11
    description: The client profile shows loading and error states.
    criteria:
      - given: A client profile request is in progress
        when: The user views the page
        then: A loading placeholder is shown.
      - given: A client profile cannot be loaded
        when: The request fails
        then: The page shows the error and a link back to clients.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/components/PageState.tsx
          symbols:
            - PageLoading
            - PageError
        - path: src/components/Notice.tsx
          symbols:
            - Notice
      tests: []
    provenance: inferred
---

# Client list and profile

Users browse and filter clients, identify address changes awaiting approval, and inspect a client's account, mailing address and address-change history.

## Purpose

Advisors and back-office staff use the client list and profile to find a client and understand their account and mailing-address status.

## Behaviors

### CAP-CLIENTS-B01: The system lists clients and marks clients whose address changes are awaiting a named approval step.

- **Given** A client has an address change awaiting its first approval, **when** A user requests the client list, **then** The client is included with pendingChangeStatus indicating it is awaiting Supervising Principal approval..
- **Given** A client has an address change awaiting its second approval, **when** A user requests the client list, **then** The client is included with pendingChangeStatus indicating it is awaiting Tax Operations approval..
- **Given** A client has no address change awaiting approval, **when** A user requests the client list, **then** The client is included without pendingChangeStatus..

Code: `server/api.ts` (`createApi`), `src/domain/address.ts` (`isPending`), `src/api/contract.ts` (`ClientSummary`, `ClientsResponse`), `server/store.ts` (`JsonStore`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"

### CAP-CLIENTS-B02: The client list summarizes client and pending-change counts, naming whose approval the changes wait for.

- **Given** The client list has loaded, **when** The user views the summary, **then** It shows the number of clients, the number of distinct states in their current addresses, the number with changes to approve, and the number with no open change..
- **Given** At least one address change is waiting for its first approval, **when** The user views the summary as a Supervising Principal, **then** The waiting count says it is waiting for the user..
- **Given** At least one address change is waiting for its second approval, **when** The user views the summary as Tax Operations, **then** The waiting count says it is waiting for the user..
- **Given** At least one address change is waiting, **when** The signed-in role is not the approver of the step the changes are waiting for, **then** The summary names the role those changes are with, Supervising Principal or Tax Operations..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/Summary.tsx` (`Summary`, `SummaryItem`), `src/session.tsx` (`useSession`)

Tests: none yet

### CAP-CLIENTS-B03: The client table shows identifying, account, address and open-change information, naming the awaited approval.

- **Given** The client list has loaded and contains clients, **when** The user views a client row, **then** The row shows the client's name, email, client ID, account number and type, current mailing address, and either the pending change status or 'None open'..
- **Given** A client has an address change awaiting its first approval, **when** The user views its row, **then** The change status says it awaits Supervising Principal approval..
- **Given** A client has an address change awaiting its second approval, **when** The user views its row, **then** The change status says it awaits Tax Operations approval..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/domain/accountOpening.ts` (`ACCOUNT_TYPE_LABELS`)

Tests: none yet

### CAP-CLIENTS-B04: The user filters loaded clients by search text and whether a change is awaiting approval.

- **Given** The client list has loaded, **when** The user enters search text, **then** The table shows clients for which every search word occurs, ignoring case, somewhere in the name, client ID, account number, email or formatted current address..
- **Given** The client list has loaded, **when** The user selects 'To approve', **then** Only clients with a pending address change remain, and the search text continues to apply..
- **Given** The list is filtered, **when** The user selects 'All' or clears the search, **then** The selected filter is removed while the other filter remains in effect..
- **Given** No clients match the active filters, **when** The user selects 'Show all clients', **then** The search and waiting-only filter are cleared and focus returns to the search box..
- **Given** The client list has loaded, **when** The user changes the search or waiting filter, **then** The page filters the already loaded rows and shows the resulting count..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/ListToolbar.tsx` (`ListToolbar`, `matchesQuery`), `src/domain/address.ts` (`formatAddress`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-CLIENTS-B05: The client list shows loading, error and empty states.

- **Given** The client list request is in progress, **when** The user views the page, **then** A loading placeholder is shown..
- **Given** The client list request fails, **when** The page receives the failure, **then** An error notice is shown..
- **Given** The client list loads with no clients, **when** The user views the page, **then** A 'No clients yet' empty state is shown; an Advisor also sees a link to start an application..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`, `loadClients`), `src/api/useResource.ts` (`useResource`), `src/components/PageState.tsx` (`ListLoading`, `EmptyState`), `src/components/Notice.tsx` (`Notice`)

Tests: none yet

### CAP-CLIENTS-B06: The user opens a client profile from the client table.

- **Given** A client row is visible, **when** The user activates the client name link or clicks a non-interactive part of the row, **then** The client profile opens..
- **Given** A client row is visible, **when** The user clicks an interactive control, uses a modified or non-primary click, or clicks while text is selected, **then** The row-click handler does not navigate..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/openRow.ts` (`openRow`, `INTERACTIVE`), `src/router.tsx` (`Link`, `navigate`), `src/App.tsx` (`Page`)

Tests: none yet

### CAP-CLIENTS-B07: The system returns a client and their address changes, newest recorded first.

- **Given** A client ID exists, **when** A user requests that client, **then** The response contains the client and only that client's address changes, in reverse stored order..
- **Given** A client ID does not exist, **when** A user requests that client, **then** The API returns 404 with a client-not-found error..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`), `src/api/contract.ts` (`ClientView`), `src/domain/errors.ts` (`DomainError`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"; `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"

### CAP-CLIENTS-B08: The client profile displays the client's account and contact details.

- **Given** A client profile loads, **when** The user views its header, **then** It shows the client's name and initials, client ID, account number, account type, email and client-since date..

Code: `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/Avatar.tsx` (`Avatar`, `initials`), `src/domain/accountOpening.ts` (`ACCOUNT_TYPE_LABELS`), `src/format.ts` (`formatDate`)

Tests: none yet

### CAP-CLIENTS-B09: The client profile shows the effective mailing address and identifies which approval a waiting change awaits.

- **Given** A client profile loads, **when** The user views the mailing-address card, **then** It shows the current effective mailing address..
- **Given** The client has an address change awaiting approval, **when** The user views the mailing-address card, **then** It identifies the pending change, says whether it is waiting for Supervising Principal approval or Tax Operations approval, and says that the current address remains in effect until then..

Code: `src/pages/ClientPage.tsx` (`ClientPage`), `src/domain/address.ts` (`formatAddress`, `isPending`), `src/api/useResource.ts` (`useResource`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-CLIENTS-B10: The client profile shows out-of-state address-change cards with two approval steps and their history.

- **Given** A client has address changes, **when** The user views the profile, **then** The changes appear in reverse stored order with a count, and each card shows its ID, requestor, request time, change type and status saying which approval it awaits..
- **Given** An out-of-state address-change card is shown, **when** The user views its details, **then** It shows progress through Requested, Supervising Principal approval, Tax Operations approval and In effect, with the previous and proposed addresses and any flagged tax documents..
- **Given** An address-change card has history events, **when** The user views its history, **then** The events appear in their stored order with action, time, detail and actor or System, including both approvals with approver name, role and time and the date the new address took effect..
- **Given** A client has no address changes, **when** The user views the address-change section, **then** A 'No address changes yet' empty state is shown..

Code: `server/api.ts` (`clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeCard`, `changeSteps`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/PageState.tsx` (`EmptyState`), `src/format.ts` (`formatDateTime`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/domain/address.test.ts`: "makes the new address effective when Tax Operations approves"

### CAP-CLIENTS-B11: The client profile shows loading and error states.

- **Given** A client profile request is in progress, **when** The user views the page, **then** A loading placeholder is shown..
- **Given** A client profile cannot be loaded, **when** The request fails, **then** The page shows the error and a link back to clients..

Code: `src/pages/ClientPage.tsx` (`ClientPage`), `src/api/useResource.ts` (`useResource`), `src/components/PageState.tsx` (`PageLoading`, `PageError`), `src/components/Notice.tsx` (`Notice`)

Tests: none yet

## Business rules

- A client counts as needing approval when an address change is pending at either the Supervising Principal or Tax Operations step; the list counts clients with a pending status and reports which step is awaited.
- The client summary's state count uses distinct states in effective mailing addresses.
- List search is case-insensitive and requires every whitespace-separated search word to occur in the combined searchable client values.
- Client detail returns address changes in reverse stored order, not by an explicit timestamp sort.
- Address-change history is displayed in its stored order.

## Workflows

### Find and inspect a client

1. Open Clients and review the summary and client table.
2. Optionally search or select 'To approve' to narrow the loaded list.
3. Open a client by name or by clicking a non-interactive part of the row.
4. Review the account details, effective mailing address and address-change cards.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients` | Returns all clients, adding pendingChangeStatus for clients with a pending address change. |
| GET | `/api/clients/:id` | Returns a client and their address changes in reverse stored order, or 404 if the client is not found. |

## Security

- The client list and profile GET endpoints do not check an actor or enforce authentication or authorization.
- The acting role affects some list text and available links, but does not restrict reading clients.

## Known issues

- The client list and profile endpoints expose client data without authentication or authorization checks.
- No supplied tests directly cover client-list filtering, summary counts, row navigation, or list and profile loading and error states.

## Sources

- `server/api.ts`
- `server/apiPlugin.ts`
- `server/store.ts`
- `src/App.tsx`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/api/useResource.ts`
- `src/components/Avatar.tsx`
- `src/components/History.tsx`
- `src/components/ListToolbar.tsx`
- `src/components/Notice.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Steps.tsx`
- `src/components/Summary.tsx`
- `src/components/openRow.ts`
- `src/domain/accountOpening.ts`
- `src/domain/address.ts`
- `src/domain/errors.ts`
- `src/domain/types.ts`
- `src/format.ts`
- `src/pages/ClientPage.tsx`
- `src/pages/ClientsPage.tsx`
- `src/router.tsx`
- `src/session.tsx`
