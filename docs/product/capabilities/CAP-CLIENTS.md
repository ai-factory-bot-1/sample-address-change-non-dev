---
id: CAP-CLIENTS
title: Client list and profile
description: Users browse clients, filter them, and see which have an address change waiting for approval. A client page shows the profile, the current mailing address and the history of address changes.
sources:
  - server/api.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/api/useResource.ts
  - src/components/Avatar.tsx
  - src/components/History.tsx
  - src/components/ListToolbar.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Summary.tsx
  - src/components/openRow.ts
  - src/domain/address.ts
  - src/domain/types.ts
  - src/format.ts
  - src/pages/ClientPage.tsx
  - src/pages/ClientsPage.tsx
behaviors:
  - id: CAP-CLIENTS-B01
    description: The system lists all clients through the API, and marks a client with the stage of its address change waiting for approval.
    criteria:
      - given: A client has a change waiting for the Principal
        when: GET /api/clients is called
        then: That entry has pendingChangeStatus 'PENDING_PRINCIPAL_APPROVAL'.
      - given: A client has a change waiting for Tax Operations
        when: GET /api/clients is called
        then: That entry has pendingChangeStatus 'PENDING_TAX_OPERATIONS_APPROVAL'.
      - given: A client has no waiting change
        when: GET /api/clients is called
        then: That entry has no pendingChangeStatus.
      - given: The data file does not exist yet and several requests arrive together
        when: The list endpoints are called
        then: All return 200.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - ApiResponse
        - path: src/api/contract.ts
          symbols:
            - ClientsResponse
            - ClientSummary
        - path: src/api/client.ts
          symbols:
            - api
        - path: src/domain/types.ts
          symbols:
            - Client
            - AddressChangeStatus
            - Db
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: server/api.test.ts
          name: makes a same-state change effective at once and leaves nothing pending
        - path: server/api.test.ts
          name: creates the data file once when the first requests arrive together
    provenance: inferred
  - id: CAP-CLIENTS-B02
    description: The Clients summary and subtitle count moves at either stage as changes to approve, with a breakdown by stage and a note for the next approver.
    criteria:
      - given: Moves wait at either stage
        when: The Clients page is shown
        then: "'Address changes to approve' counts both. The subtitle gives the count and 'N waiting for Supervising Principal; M waiting for Tax Operations'."
      - given: The role is Supervising Principal or Tax Operations and changes wait at that role's stage
        when: The summary renders
        then: The note reads '<n> waiting for you' followed by the breakdown.
      - given: The role is another one
        when: The summary renders
        then: The note shows only the breakdown.
      - given: No client has a pending change
        when: The page is shown
        then: The note reads 'Nothing is waiting' and the subtitle reads 'Open a client to view or change their mailing address.'
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
            - loadClients
        - path: src/components/Summary.tsx
          symbols:
            - Summary
            - SummaryItem
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B03
    description: The client list is a table whose last column shows which stage the open address change is waiting at.
    criteria:
      - given: Clients exist
        when: The page is shown
        then: Each row shows avatar, name link, email, client ID, account number and type, and address.
      - given: A client has a change waiting
        when: The row is shown
        then: The row is marked as needing a person and the badge reads 'Waiting for Supervising Principal' or 'Waiting for Tax Operations'.
      - given: A client has no pending change
        when: The row is shown
        then: The last column shows 'None open'.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B04
    description: The user can filter the client list by text and by a 'To approve' switch that includes moves at either stage.
    criteria:
      - given: The list is loaded
        when: The user types words into 'Filter clients'
        then: Only clients where every word appears in the name, ID, account number, email or address are shown.
      - given: Clients wait at either stage
        when: The user presses 'To approve'
        then: All clients with a waiting change are shown and the button shows that count.
      - given: The filter matches nothing
        when: The list is shown
        then: A 'No clients match' empty state (or 'Nothing to approve') appears with a 'Show all clients' button.
    evidence:
      code:
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
            - matchesQuery
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B05
    description: The client list shows a loading placeholder, an error notice, or an empty state when there is nothing to show.
    criteria:
      - given: The list request has not finished
        when: The Clients page is shown
        then: A placeholder with the label 'Loading clients' appears.
      - given: The list request fails
        when: The Clients page is shown
        then: An error notice shows the error message.
      - given: There are no clients
        when: The Clients page is shown
        then: The 'No clients yet' empty state says a client appears once Operations approves an application. Only an Advisor sees a 'Start new application' button.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/PageState.tsx
          symbols:
            - ListLoading
            - EmptyState
        - path: src/api/useResource.ts
          symbols:
            - useResource
            - ResourceState
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B06
    description: The user opens a client from the list by clicking the name link or anywhere on the row.
    criteria:
      - given: The list is shown
        when: The user clicks a plain area of a row
        then: The app goes to /clients/<id>.
      - given: The user holds Cmd, Ctrl, Shift or Alt, uses a non-primary button, has text selected, or clicks a link, button, input, select, textarea or label
        when: The click happens on a row
        then: The row does not navigate by itself, and the control or browser handles the click.
    evidence:
      code:
        - path: src/components/openRow.ts
          symbols:
            - openRow
            - INTERACTIVE
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B07
    description: The system returns one client with their address changes, newest first, through the API, and answers 404 when the client does not exist.
    criteria:
      - given: A client has address changes
        when: A caller requests GET /api/clients/:id
        then: The response has the client and addressChanges for that client in reverse order of creation.
      - given: The client ID does not exist
        when: A caller requests GET /api/clients/C-9999
        then: The response is status 404 with code NOT_FOUND and the message 'Client not found.'
      - given: A client was created by approving an application
        when: A caller requests GET /api/clients/C-1005
        then: The response is status 200.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
            - errorResponse
            - STATUS
        - path: src/api/contract.ts
          symbols:
            - ClientView
            - ApiErrorBody
        - path: src/api/client.ts
          symbols:
            - api
            - ApiError
      tests:
        - path: server/api.test.ts
          name: returns 404 for an unknown client
        - path: server/api.test.ts
          name: returns field errors for an invalid address and saves nothing
        - path: server/api.test.ts
          name: submits an application and opens the account on Operations approval
    provenance: inferred
  - id: CAP-CLIENTS-B08
    description: The client page shows a profile header with the avatar, name, client ID, account number, account type, email and the date the client was opened.
    criteria:
      - given: A client exists
        when: The user opens /clients/<id>
        then: The page shows a breadcrumb 'Clients / <name>', the name as the heading, and the facts Client ID, Account, Account type label, Email and 'Client since' as a medium-style date.
      - given: The client was opened by an approved application
        when: The user follows 'View client C-1005' from the application
        then: The client page shows the address from the application.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
        - path: src/format.ts
          symbols:
            - formatDate
            - formatDateTime
        - path: src/api/useResource.ts
          symbols:
            - useResource
      tests:
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-CLIENTS-B09
    description: The client page shows the current address and names the reviewer a pending change is waiting for, until both approvals are recorded.
    criteria:
      - given: A client has an address
        when: The page loads
        then: The 'Mailing address' card shows it (test id effective-address).
      - given: The client has a pending change
        when: The page is shown
        then: The card says the change is waiting for the next reviewer and the address stays in effect until both approvals are recorded.
      - given: Both approvals are recorded
        when: The page updates
        then: The card shows the new address.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - approverLabel
        - path: src/domain/address.ts
          symbols:
            - formatAddress
            - isPending
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-CLIENTS-B10
    description: The client page lists address changes as cards with status, separate approval steps, addresses, flagged documents and history including both approvals and the effective time.
    criteria:
      - given: The client has changes
        when: The page is shown
        then: Each is an article 'Address change <id>' with title, requester, status badge, 'Was' and 'New' addresses, and a History timeline.
      - given: A change moves the client to another state
        when: Its card is shown
        then: It lists the flagged tax documents and has 'Principal approval' and 'Tax Operations approval' steps in order.
      - given: A change is waiting
        when: The card is shown
        then: The card is marked as needing a person and the current stage is the current step.
      - given: A change stays in the same state
        when: The card is shown
        then: It has no approval step.
      - given: No address changes exist
        when: The page is shown
        then: "'No address changes yet' appears."
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeCard
            - changeSteps
            - approverLabel
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
        - path: src/domain/types.ts
          symbols:
            - AddressChange
            - AuditEvent
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-CLIENTS-B11
    description: The client page shows a loading placeholder while it loads, and an error with a way back when the client cannot be loaded.
    criteria:
      - given: The request is in progress
        when: The user opens a client page
        then: A placeholder with the label 'Loading client…' appears.
      - given: The client ID does not exist or the request fails
        when: The page tries to load
        then: An error notice shows the server message and a 'Back to clients' link goes to /clients.
      - given: The user moves from one client page to another
        when: The new client ID is used
        then: The old data is not shown and the page loads again for the new ID.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
        - path: src/components/PageState.tsx
          symbols:
            - PageLoading
            - PageError
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/api/client.ts
          symbols:
            - api
            - ApiError
      tests: []
    provenance: inferred
---

# Client list and profile

Users browse clients, filter them, and see which have an address change waiting for approval. A client page shows the profile, the current mailing address and the history of address changes.

## Purpose

Advisors, Supervising Principals and Operations use it to find a client and check their mailing address. It also shows which clients have an address change waiting for approval, and the audit history of past changes. Proposing and approving address changes belong to CAP-ADDRESS.

## Behaviors

### CAP-CLIENTS-B01: The system lists all clients through the API, and marks a client with the stage of its address change waiting for approval.

- **Given** A client has a change waiting for the Principal, **when** GET /api/clients is called, **then** That entry has pendingChangeStatus 'PENDING_PRINCIPAL_APPROVAL'..
- **Given** A client has a change waiting for Tax Operations, **when** GET /api/clients is called, **then** That entry has pendingChangeStatus 'PENDING_TAX_OPERATIONS_APPROVAL'..
- **Given** A client has no waiting change, **when** GET /api/clients is called, **then** That entry has no pendingChangeStatus..
- **Given** The data file does not exist yet and several requests arrive together, **when** The list endpoints are called, **then** All return 200..

Code: `server/api.ts` (`createApi`, `ApiResponse`), `src/api/contract.ts` (`ClientsResponse`, `ClientSummary`), `src/api/client.ts` (`api`), `src/domain/types.ts` (`Client`, `AddressChangeStatus`, `Db`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `server/api.test.ts`: "creates the data file once when the first requests arrive together"

### CAP-CLIENTS-B02: The Clients summary and subtitle count moves at either stage as changes to approve, with a breakdown by stage and a note for the next approver.

- **Given** Moves wait at either stage, **when** The Clients page is shown, **then** 'Address changes to approve' counts both. The subtitle gives the count and 'N waiting for Supervising Principal; M waiting for Tax Operations'..
- **Given** The role is Supervising Principal or Tax Operations and changes wait at that role's stage, **when** The summary renders, **then** The note reads '<n> waiting for you' followed by the breakdown..
- **Given** The role is another one, **when** The summary renders, **then** The note shows only the breakdown..
- **Given** No client has a pending change, **when** The page is shown, **then** The note reads 'Nothing is waiting' and the subtitle reads 'Open a client to view or change their mailing address.'.

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`, `loadClients`), `src/components/Summary.tsx` (`Summary`, `SummaryItem`)

Tests: none yet

### CAP-CLIENTS-B03: The client list is a table whose last column shows which stage the open address change is waiting at.

- **Given** Clients exist, **when** The page is shown, **then** Each row shows avatar, name link, email, client ID, account number and type, and address..
- **Given** A client has a change waiting, **when** The row is shown, **then** The row is marked as needing a person and the badge reads 'Waiting for Supervising Principal' or 'Waiting for Tax Operations'..
- **Given** A client has no pending change, **when** The row is shown, **then** The last column shows 'None open'..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/Avatar.tsx` (`Avatar`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`)

Tests: none yet

### CAP-CLIENTS-B04: The user can filter the client list by text and by a 'To approve' switch that includes moves at either stage.

- **Given** The list is loaded, **when** The user types words into 'Filter clients', **then** Only clients where every word appears in the name, ID, account number, email or address are shown..
- **Given** Clients wait at either stage, **when** The user presses 'To approve', **then** All clients with a waiting change are shown and the button shows that count..
- **Given** The filter matches nothing, **when** The list is shown, **then** A 'No clients match' empty state (or 'Nothing to approve') appears with a 'Show all clients' button..

Code: `src/components/ListToolbar.tsx` (`ListToolbar`, `matchesQuery`), `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-CLIENTS-B05: The client list shows a loading placeholder, an error notice, or an empty state when there is nothing to show.

- **Given** The list request has not finished, **when** The Clients page is shown, **then** A placeholder with the label 'Loading clients' appears..
- **Given** The list request fails, **when** The Clients page is shown, **then** An error notice shows the error message..
- **Given** There are no clients, **when** The Clients page is shown, **then** The 'No clients yet' empty state says a client appears once Operations approves an application. Only an Advisor sees a 'Start new application' button..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/PageState.tsx` (`ListLoading`, `EmptyState`), `src/api/useResource.ts` (`useResource`, `ResourceState`)

Tests: none yet

### CAP-CLIENTS-B06: The user opens a client from the list by clicking the name link or anywhere on the row.

- **Given** The list is shown, **when** The user clicks a plain area of a row, **then** The app goes to /clients/<id>..
- **Given** The user holds Cmd, Ctrl, Shift or Alt, uses a non-primary button, has text selected, or clicks a link, button, input, select, textarea or label, **when** The click happens on a row, **then** The row does not navigate by itself, and the control or browser handles the click..

Code: `src/components/openRow.ts` (`openRow`, `INTERACTIVE`), `src/pages/ClientsPage.tsx` (`ClientsPage`)

Tests: none yet

### CAP-CLIENTS-B07: The system returns one client with their address changes, newest first, through the API, and answers 404 when the client does not exist.

- **Given** A client has address changes, **when** A caller requests GET /api/clients/:id, **then** The response has the client and addressChanges for that client in reverse order of creation..
- **Given** The client ID does not exist, **when** A caller requests GET /api/clients/C-9999, **then** The response is status 404 with code NOT_FOUND and the message 'Client not found.'.
- **Given** A client was created by approving an application, **when** A caller requests GET /api/clients/C-1005, **then** The response is status 200..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"; `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"; `server/api.test.ts`: "submits an application and opens the account on Operations approval"

### CAP-CLIENTS-B08: The client page shows a profile header with the avatar, name, client ID, account number, account type, email and the date the client was opened.

- **Given** A client exists, **when** The user opens /clients/<id>, **then** The page shows a breadcrumb 'Clients / <name>', the name as the heading, and the facts Client ID, Account, Account type label, Email and 'Client since' as a medium-style date..
- **Given** The client was opened by an approved application, **when** The user follows 'View client C-1005' from the application, **then** The client page shows the address from the application..

Code: `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/Avatar.tsx` (`Avatar`), `src/format.ts` (`formatDate`, `formatDateTime`), `src/api/useResource.ts` (`useResource`)

Tests: `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-CLIENTS-B09: The client page shows the current address and names the reviewer a pending change is waiting for, until both approvals are recorded.

- **Given** A client has an address, **when** The page loads, **then** The 'Mailing address' card shows it (test id effective-address)..
- **Given** The client has a pending change, **when** The page is shown, **then** The card says the change is waiting for the next reviewer and the address stays in effect until both approvals are recorded..
- **Given** Both approvals are recorded, **when** The page updates, **then** The card shows the new address..

Code: `src/pages/ClientPage.tsx` (`ClientPage`, `approverLabel`), `src/domain/address.ts` (`formatAddress`, `isPending`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-CLIENTS-B10: The client page lists address changes as cards with status, separate approval steps, addresses, flagged documents and history including both approvals and the effective time.

- **Given** The client has changes, **when** The page is shown, **then** Each is an article 'Address change <id>' with title, requester, status badge, 'Was' and 'New' addresses, and a History timeline..
- **Given** A change moves the client to another state, **when** Its card is shown, **then** It lists the flagged tax documents and has 'Principal approval' and 'Tax Operations approval' steps in order..
- **Given** A change is waiting, **when** The card is shown, **then** The card is marked as needing a person and the current stage is the current step..
- **Given** A change stays in the same state, **when** The card is shown, **then** It has no approval step..
- **Given** No address changes exist, **when** The page is shown, **then** 'No address changes yet' appears..

Code: `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeCard`, `changeSteps`, `approverLabel`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/components/PageState.tsx` (`EmptyState`), `src/domain/types.ts` (`AddressChange`, `AuditEvent`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-CLIENTS-B11: The client page shows a loading placeholder while it loads, and an error with a way back when the client cannot be loaded.

- **Given** The request is in progress, **when** The user opens a client page, **then** A placeholder with the label 'Loading client…' appears..
- **Given** The client ID does not exist or the request fails, **when** The page tries to load, **then** An error notice shows the server message and a 'Back to clients' link goes to /clients..
- **Given** The user moves from one client page to another, **when** The new client ID is used, **then** The old data is not shown and the page loads again for the new ID..

Code: `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageLoading`, `PageError`), `src/api/useResource.ts` (`useResource`), `src/api/client.ts` (`api`, `ApiError`)

Tests: none yet

## Business rules

- A client's pendingChangeStatus is set only while an address change is not EFFECTIVE (isPending). A client has at most one such change, because a second change is refused (see CAP-ADDRESS).
- The client list keeps the order of the data file and has no sorting.
- A client's address changes are returned newest first.
- The list search matches when every word of the query appears in the joined text of the name, client ID, account number, email and formatted address, ignoring case.
- Filtering only narrows the rows already loaded in the browser. No server-side search is used.
- The 'Address changes to approve' figure counts clients with pendingChangeStatus. 'No open changes' is the number of clients minus that figure.
- The Supervising Principal sees 'Waiting for you' on pending changes. Other roles see 'With the Supervising Principal'.
- The effective mailing address is the one stored on the client. A pending change does not alter it until approved.
- The orange 'needs a person' style marks pending rows, pending cards and the pending count when above zero.

## Workflows

### Find a client and open the profile

1. Open Clients from the sidebar (the root path / also shows it).
2. Read the summary strip for how many address changes await approval.
3. Type in 'Filter clients' or press 'To approve' to narrow the list.
4. Click the name or the row to open /clients/<id>.
5. Read the profile, the mailing address and the address change cards.

### Check what is waiting for approval

1. Open Clients.
2. Press 'To approve' to see only clients with an 'Awaiting approval' badge.
3. Open a client.
4. Read the pending note on the mailing address card and the card for the pending change, including its flagged documents.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients` | Lists clients. Each has pendingChangeStatus when an address change is waiting for approval. |
| GET | `/api/clients/:id` | Returns one client and their address changes, newest first. Returns 404 NOT_FOUND if the client does not exist. |

## Security

- The two read endpoints check no role and no actor. Anyone who can reach the server can read all clients, their emails, account numbers and addresses.
- There is no login. The acting role comes from the top-bar picker and only affects what the UI shows.

## Known issues

- TODO-VERIFY: The list endpoints have no pagination, and the browser filters all rows. This may be slow with many clients.
- GET /api/clients/:id uses the pattern [\w-]+. IDs with other characters return the generic 404 'No such API route.' instead of 'Client not found.'
- The History component uses the array index as the React key. Events are append-only, so this is probably harmless.
- Unexpected server errors return 500 INTERNAL. The client page shows the message only as a generic error notice with no retry.

## Sources

- `server/api.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/api/useResource.ts`
- `src/components/Avatar.tsx`
- `src/components/History.tsx`
- `src/components/ListToolbar.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Summary.tsx`
- `src/components/openRow.ts`
- `src/domain/address.ts`
- `src/domain/types.ts`
- `src/format.ts`
- `src/pages/ClientPage.tsx`
- `src/pages/ClientsPage.tsx`
