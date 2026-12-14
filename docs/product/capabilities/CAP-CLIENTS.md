---
id: CAP-CLIENTS
title: Client list
description: A page at /clients that lists every client with their mailing address and any address change waiting for approval. Users can search it, filter it to the clients to approve, and open a client.
sources:
  - server/api.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/api/useResource.ts
  - src/components/Avatar.tsx
  - src/components/ListToolbar.tsx
  - src/components/Notice.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Summary.tsx
  - src/components/openRow.ts
  - src/domain/accountOpening.ts
  - src/domain/address.ts
  - src/domain/types.ts
  - src/pages/ClientsPage.tsx
behaviors:
  - id: CAP-CLIENTS-B01
    description: The system lists every client in a table with name, email, client ID, account number, account type and mailing address.
    criteria:
      - given: The data holds clients
        when: A user opens /clients (or /)
        then: The table shows one row per client. Each row has the name with an avatar and email, the client ID, the account number with the account type label, the street line, and city, state and ZIP.
      - given: Operations has approved an account application
        when: A user opens the client list
        then: The new client is in the list, because the list is read from the stored clients.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
            - loadClients
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/api/client.ts
          symbols:
            - api
        - path: src/api/contract.ts
          symbols:
            - ClientsResponse
            - ClientSummary
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/domain/accountOpening.ts
          symbols:
            - ACCOUNT_TYPE_LABELS
        - path: src/domain/types.ts
          symbols:
            - Client
      tests:
        - path: server/api.test.ts
          name: creates the data file once when the first requests arrive together
    provenance: inferred
  - id: CAP-CLIENTS-B02
    description: The system shows, for each client, the status of an address change that is waiting for approval, or "None open" when there is none.
    criteria:
      - given: A client has an address change in status PENDING_PRINCIPAL_APPROVAL
        when: The client list loads
        then: The API returns pendingChangeStatus for that client. The row shows an "Awaiting approval" badge and is marked as needing a person.
      - given: A client has no address change waiting
        when: The client list loads
        then: The row shows "None open" and the client has no pendingChangeStatus.
      - given: An advisor changes the address within the same state
        when: The client list loads
        then: The client has no pendingChangeStatus, because that change is effective at once.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/domain/address.ts
          symbols:
            - isPending
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/api/contract.ts
          symbols:
            - ClientSummary
        - path: src/domain/types.ts
          symbols:
            - AddressChangeStatus
            - AddressChange
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: server/api.test.ts
          name: makes a same-state change effective at once and leaves nothing pending
    provenance: inferred
  - id: CAP-CLIENTS-B03
    description: The system shows a summary strip with the number of clients, the number of address changes to approve, and the number of clients with no open change.
    criteria:
      - given: The list has loaded
        when: The page renders
        then: The strip shows "Clients" (the count, with a note "In N state(s)" for the distinct states), "Address changes to approve" (clients with a pending change) and "No open changes" (clients minus pending).
      - given: No change is waiting
        when: The summary renders
        then: The "Address changes to approve" note reads "Nothing is waiting" and the figure is not highlighted.
      - given: At least one change is waiting and the acting role is Supervising Principal
        when: The summary renders
        then: The note reads "Waiting for you" and the figure is highlighted as needing a person.
      - given: At least one change is waiting and the acting role is not Supervising Principal
        when: The summary renders
        then: The note reads "With the Supervising Principal".
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/Summary.tsx
          symbols:
            - Summary
            - SummaryItem
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B04
    description: The system writes a page subtitle that says how many address changes need approval.
    criteria:
      - given: One or more clients have a pending change
        when: The page renders
        then: The subtitle reads "N address change needs/changes need approval. The current address stays in effect until then."
      - given: No client has a pending change
        when: The page renders
        then: The subtitle reads "Open a client to view or change their mailing address."
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B05
    description: The system narrows the rows by a search text. Every word must appear in the client's name, ID, account number, email or formatted address.
    criteria:
      - given: The list is loaded
        when: The user types words in the "Filter clients" box
        then: Only clients whose name, client ID, account number, email or address contain every word (case-insensitive) are shown.
      - given: A search filters the rows
        when: The toolbar count renders
        then: It reads "X of Y clients". Without a filter it reads "Y client(s)".
      - given: The search box has text
        when: The user clicks "Clear search"
        then: The text is cleared and focus returns to the search box.
    evidence:
      code:
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
            - matchesQuery
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/domain/address.ts
          symbols:
            - formatAddress
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B06
    description: The system lets the user switch between "All" and "To approve" to show only clients with an address change waiting.
    criteria:
      - given: The list is loaded
        when: The user presses "To approve"
        then: Only clients with a pending change are shown. The button carries the pending count when it is above zero, and "To approve" is marked as pressed.
      - given: '"To approve" is on'
        when: The user presses "All"
        then: All clients that match the search are shown again.
      - given: '"To approve" is on and nothing is pending'
        when: The list renders
        then: The page shows "Nothing to approve" with the text "No address change is waiting for approval."
    evidence:
      code:
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B07
    description: The system shows an empty-result message with a "Show all clients" button when the search or filter matches nothing.
    criteria:
      - given: Clients exist but none match the search
        when: The list renders
        then: The page shows "No clients match" with the hint "Try a name, a client ID or a city.". The table is hidden.
      - given: The empty-result message is shown
        when: The user clicks "Show all clients"
        then: The search is cleared, the "To approve" switch is turned off and focus moves to the search box.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B08
    description: The system shows an empty state when there are no clients. Only an Advisor sees a "Start new application" action in it.
    criteria:
      - given: There are no clients and the acting role is Advisor
        when: The list renders
        then: '"No clients yet" appears with the text "A client shows up here once Operations approves their account application." and a "Start new application" link to /applications/new.'
      - given: There are no clients and the acting role is not Advisor
        when: The list renders
        then: The same empty state appears without the action.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-CLIENTS-B09
    description: The system opens a client's page (/clients/:id) from the name link or by clicking anywhere on the row.
    criteria:
      - given: The list is shown
        when: The user clicks a row, or activates the client's name link
        then: The app goes to /clients/<client ID>.
      - given: The list is shown
        when: The user clicks with Cmd, Ctrl, Shift or Alt held, uses a non-primary mouse button, clicks a link, button, input, select, textarea or label, or has text selected
        then: The row does not navigate by itself. The browser or the control handles the click.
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
  - id: CAP-CLIENTS-B10
    description: The system shows a loading placeholder while the list loads, and an error message if the load fails.
    criteria:
      - given: The request for clients is in flight
        when: The page renders
        then: A placeholder named "Loading clients" is shown in place of the summary and table.
      - given: The request fails
        when: The page renders
        then: An error notice shows the message from the API (or "Could not load."). No summary or table is shown.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/components/PageState.tsx
          symbols:
            - ListLoading
            - Placeholder
        - path: src/components/Notice.tsx
          symbols:
            - Notice
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/api/client.ts
          symbols:
            - ApiError
            - api
      tests: []
    provenance: inferred
---

# Client list

A page at /clients that lists every client with their mailing address and any address change waiting for approval. Users can search it, filter it to the clients to approve, and open a client.

## Purpose

Advisors, Supervising Principals and Operations use it to find a client and see which address changes are waiting for approval. It is the starting page of the app.

## Behaviors

### CAP-CLIENTS-B01: The system lists every client in a table with name, email, client ID, account number, account type and mailing address.

- **Given** The data holds clients, **when** A user opens /clients (or /), **then** The table shows one row per client. Each row has the name with an avatar and email, the client ID, the account number with the account type label, the street line, and city, state and ZIP..
- **Given** Operations has approved an account application, **when** A user opens the client list, **then** The new client is in the list, because the list is read from the stored clients..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`, `loadClients`), `src/components/Avatar.tsx` (`Avatar`), `src/api/useResource.ts` (`useResource`), `src/api/client.ts` (`api`), `src/api/contract.ts` (`ClientsResponse`, `ClientSummary`), `server/api.ts` (`createApi`), `src/domain/accountOpening.ts` (`ACCOUNT_TYPE_LABELS`), `src/domain/types.ts` (`Client`)

Tests: `server/api.test.ts`: "creates the data file once when the first requests arrive together"

### CAP-CLIENTS-B02: The system shows, for each client, the status of an address change that is waiting for approval, or "None open" when there is none.

- **Given** A client has an address change in status PENDING_PRINCIPAL_APPROVAL, **when** The client list loads, **then** The API returns pendingChangeStatus for that client. The row shows an "Awaiting approval" badge and is marked as needing a person..
- **Given** A client has no address change waiting, **when** The client list loads, **then** The row shows "None open" and the client has no pendingChangeStatus..
- **Given** An advisor changes the address within the same state, **when** The client list loads, **then** The client has no pendingChangeStatus, because that change is effective at once..

Code: `server/api.ts` (`createApi`), `src/domain/address.ts` (`isPending`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/api/contract.ts` (`ClientSummary`), `src/domain/types.ts` (`AddressChangeStatus`, `AddressChange`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"

### CAP-CLIENTS-B03: The system shows a summary strip with the number of clients, the number of address changes to approve, and the number of clients with no open change.

- **Given** The list has loaded, **when** The page renders, **then** The strip shows "Clients" (the count, with a note "In N state(s)" for the distinct states), "Address changes to approve" (clients with a pending change) and "No open changes" (clients minus pending)..
- **Given** No change is waiting, **when** The summary renders, **then** The "Address changes to approve" note reads "Nothing is waiting" and the figure is not highlighted..
- **Given** At least one change is waiting and the acting role is Supervising Principal, **when** The summary renders, **then** The note reads "Waiting for you" and the figure is highlighted as needing a person..
- **Given** At least one change is waiting and the acting role is not Supervising Principal, **when** The summary renders, **then** The note reads "With the Supervising Principal"..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/Summary.tsx` (`Summary`, `SummaryItem`)

Tests: none yet

### CAP-CLIENTS-B04: The system writes a page subtitle that says how many address changes need approval.

- **Given** One or more clients have a pending change, **when** The page renders, **then** The subtitle reads "N address change needs/changes need approval. The current address stays in effect until then.".
- **Given** No client has a pending change, **when** The page renders, **then** The subtitle reads "Open a client to view or change their mailing address.".

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`)

Tests: none yet

### CAP-CLIENTS-B05: The system narrows the rows by a search text. Every word must appear in the client's name, ID, account number, email or formatted address.

- **Given** The list is loaded, **when** The user types words in the "Filter clients" box, **then** Only clients whose name, client ID, account number, email or address contain every word (case-insensitive) are shown..
- **Given** A search filters the rows, **when** The toolbar count renders, **then** It reads "X of Y clients". Without a filter it reads "Y client(s)"..
- **Given** The search box has text, **when** The user clicks "Clear search", **then** The text is cleared and focus returns to the search box..

Code: `src/components/ListToolbar.tsx` (`ListToolbar`, `matchesQuery`), `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/domain/address.ts` (`formatAddress`)

Tests: none yet

### CAP-CLIENTS-B06: The system lets the user switch between "All" and "To approve" to show only clients with an address change waiting.

- **Given** The list is loaded, **when** The user presses "To approve", **then** Only clients with a pending change are shown. The button carries the pending count when it is above zero, and "To approve" is marked as pressed..
- **Given** "To approve" is on, **when** The user presses "All", **then** All clients that match the search are shown again..
- **Given** "To approve" is on and nothing is pending, **when** The list renders, **then** The page shows "Nothing to approve" with the text "No address change is waiting for approval.".

Code: `src/components/ListToolbar.tsx` (`ListToolbar`), `src/pages/ClientsPage.tsx` (`ClientsPage`)

Tests: none yet

### CAP-CLIENTS-B07: The system shows an empty-result message with a "Show all clients" button when the search or filter matches nothing.

- **Given** Clients exist but none match the search, **when** The list renders, **then** The page shows "No clients match" with the hint "Try a name, a client ID or a city.". The table is hidden..
- **Given** The empty-result message is shown, **when** The user clicks "Show all clients", **then** The search is cleared, the "To approve" switch is turned off and focus moves to the search box..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-CLIENTS-B08: The system shows an empty state when there are no clients. Only an Advisor sees a "Start new application" action in it.

- **Given** There are no clients and the acting role is Advisor, **when** The list renders, **then** "No clients yet" appears with the text "A client shows up here once Operations approves their account application." and a "Start new application" link to /applications/new..
- **Given** There are no clients and the acting role is not Advisor, **when** The list renders, **then** The same empty state appears without the action..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-CLIENTS-B09: The system opens a client's page (/clients/:id) from the name link or by clicking anywhere on the row.

- **Given** The list is shown, **when** The user clicks a row, or activates the client's name link, **then** The app goes to /clients/<client ID>..
- **Given** The list is shown, **when** The user clicks with Cmd, Ctrl, Shift or Alt held, uses a non-primary mouse button, clicks a link, button, input, select, textarea or label, or has text selected, **then** The row does not navigate by itself. The browser or the control handles the click..

Code: `src/components/openRow.ts` (`openRow`, `INTERACTIVE`), `src/pages/ClientsPage.tsx` (`ClientsPage`)

Tests: none yet

### CAP-CLIENTS-B10: The system shows a loading placeholder while the list loads, and an error message if the load fails.

- **Given** The request for clients is in flight, **when** The page renders, **then** A placeholder named "Loading clients" is shown in place of the summary and table..
- **Given** The request fails, **when** The page renders, **then** An error notice shows the message from the API (or "Could not load."). No summary or table is shown..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/components/PageState.tsx` (`ListLoading`, `Placeholder`), `src/components/Notice.tsx` (`Notice`), `src/api/useResource.ts` (`useResource`), `src/api/client.ts` (`ApiError`, `api`)

Tests: none yet

## Business rules

- An address change counts as pending while its status is not EFFECTIVE (isPending). Today the only waiting status is PENDING_PRINCIPAL_APPROVAL.
- The API adds pendingChangeStatus to a client only when that client has a pending address change.
- Search and the "To approve" switch work only on the rows already loaded. They do not call the API again.
- A search matches when every whitespace-separated word is found, in any order and any case, in the name, client ID, account number, email or formatted address.
- The number of states in the summary is the count of distinct effectiveAddress.state values among all clients, not only the filtered ones.
- "No open changes" is the number of clients minus the number with a pending change.
- Clients appear in the order the data file stores them. The page does not sort them.
- Orange (needs-person) marks only rows and figures where a change is waiting for a person.

## Workflows

### Find a client and open it

1. The user opens /clients.
2. The page shows a loading placeholder, then the summary strip and the table.
3. The user types part of a name, ID, account number, email or city in the filter box.
4. The table narrows and the count reads "X of Y clients".
5. The user clicks the row or the name link and the client page opens.

### Review the address changes waiting for approval

1. The user opens /clients and reads the subtitle and the "Address changes to approve" figure.
2. The user presses "To approve".
3. The table shows only clients with an "Awaiting approval" badge.
4. The user opens a client to approve the change (covered in CAP-ADDRESS).

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients` | Returns { clients } with every client. A client has pendingChangeStatus when an address change is waiting for approval. |

## Security

- GET /api/clients has no authentication and no role check. Every role, and any caller who can reach the server, can read all clients including email and address.
- The list is read-only. It does not change any data.
- The "Acting as" role changes only the wording of the notes in the summary and the empty-state action. It does not limit which clients are shown.
- The server sets cache-control: no-store on API responses.

## Known issues

- No test covers the client list page itself: search, the "To approve" switch, empty states or row click. Only the API tests cover pendingChangeStatus.
- The list has no pagination or server-side filtering. All clients load at once and are filtered in the browser.
- The list loads once when the page opens. It does not refresh when another user changes data or while the page stays open.
- Search text and the "To approve" switch reset when the user leaves the page, because the page state is not stored.
- The summary "With the Supervising Principal" note is written for the one approver role. A new approver role would need a copy change in ClientsPage.
- TODO-VERIFY: whether the list order is meant to be newest first. The API returns clients in stored order, unlike the applications list.

## Sources

- `server/api.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/api/useResource.ts`
- `src/components/Avatar.tsx`
- `src/components/ListToolbar.tsx`
- `src/components/Notice.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Summary.tsx`
- `src/components/openRow.ts`
- `src/domain/accountOpening.ts`
- `src/domain/address.ts`
- `src/domain/types.ts`
- `src/pages/ClientsPage.tsx`
