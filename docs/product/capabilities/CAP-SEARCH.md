---
id: CAP-SEARCH
title: "CAP-SEARCH: Global search"
description: Search for pages, clients and applications from a global palette, or filter the client and application lists.
sources:
  - server/api.ts
  - server/apiPlugin.ts
  - server/store.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/components/Avatar.tsx
  - src/components/ListToolbar.tsx
  - src/components/SearchPalette.tsx
  - src/components/Shell.tsx
  - src/domain/accountOpening.ts
  - src/domain/address.ts
  - src/pages/ApplicationsPage.tsx
  - src/pages/ClientsPage.tsx
  - src/router.tsx
behaviors:
  - id: CAP-SEARCH-B01
    description: The system opens and closes the search palette from the top bar or keyboard shortcut.
    criteria:
      - given: The palette is closed
        when: The user selects Search or presses Cmd+K or Ctrl+K
        then: The search palette opens.
      - given: The palette is open
        when: The user presses Cmd+K or Ctrl+K again
        then: The palette closes.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
            - openSearch
            - closeSearch
            - onKeyDown
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B02
    description: The palette offers shortcuts to Clients, Account opening and New account application.
    criteria:
      - given: The palette is open with an empty query
        when: Records are loading, have loaded or have failed to load
        then: The three page shortcuts are available.
      - given: The palette has a search query
        when: A page shortcut matches the query
        then: The shortcut remains available among the matching results.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - PAGES
            - SearchPalette
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B03
    description: The system reloads clients and applications whenever the palette opens.
    criteria:
      - given: The palette is closed
        when: The user opens it
        then: The system requests the client and application lists and adds their records to the palette if both requests succeed.
      - given: Records change while the palette is closed
        when: The user opens the palette again
        then: The system requests both lists again.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - loadRecords
        - path: src/api/client.ts
          symbols:
            - api
            - request
        - path: server/api.ts
          symbols:
            - createApi
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B04
    description: The palette filters results as the user types, matching every query word without regard to case or order.
    criteria:
      - given: The palette is open
        when: The user enters words separated by whitespace
        then: A result remains if every word appears somewhere in its combined title, subtitle and search text; words may appear in any order and match parts of values.
      - given: Client and application records have loaded
        when: The user searches
        then: Client search includes name, ID, account number, email and formatted address; application search includes applicant name, application ID, email, account type and account number when present.
      - given: No result matches
        when: Records have loaded successfully
        then: The palette displays a no-match message containing the query.
      - given: No page shortcut matches while records are still loading
        when: The user views the results area
        then: The palette displays a loading message.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - loadRecords
            - PAGES
        - path: src/components/ListToolbar.tsx
          symbols:
            - matchesQuery
        - path: src/domain/address.ts
          symbols:
            - formatAddress
        - path: src/domain/accountOpening.ts
          symbols:
            - ACCOUNT_TYPE_LABELS
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B05
    description: The palette groups matching results by page, client and application.
    criteria:
      - given: There are matching results in multiple groups
        when: The palette displays them
        then: Nonempty groups appear in the order Go to, Clients and Applications.
      - given: The palette displays matching results
        when: The user examines the rows
        then: Page rows show icons; client and applicant rows show initials and record IDs.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - Result
            - PAGES
            - loadRecords
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
            - initials
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B06
    description: The palette marks records waiting for a person with a dot.
    criteria:
      - given: A client has an address change waiting for Supervising Principal or Tax Operations approval, or an application is submitted
        when: The record appears in palette results
        then: Its row shows a dot, and the palette footer explains the dot as 'Waiting for someone'.
      - given: A client has no pending address change, including after refusal, or an application is approved
        when: The record appears in palette results
        then: Its row has no waiting dot.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - loadRecords
            - Result
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/domain/address.ts
          symbols:
            - isPending
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B07
    description: The user can navigate and open palette results with the keyboard.
    criteria:
      - given: The palette has results
        when: The user presses the up or down arrow
        then: The highlighted result moves, wraps at either end and is scrolled into view.
      - given: A result is highlighted
        when: The user presses Enter
        then: The result opens and the palette closes.
      - given: The palette is open
        when: The user presses Tab or Escape
        then: Tab keeps focus in the search box; Escape dismisses the palette.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - onKeyDown
            - open
        - path: src/router.tsx
          symbols:
            - navigate
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B08
    description: The user can select palette results with the pointer or dismiss the palette from its backdrop.
    criteria:
      - given: The palette shows results
        when: The user moves the pointer over a row and clicks it
        then: The row is highlighted and its destination opens.
      - given: The palette is open
        when: The user presses the mouse inside the palette outside the input
        then: The search box retains focus.
      - given: The palette is open
        when: The user presses the backdrop outside the dialog
        then: The palette closes.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - onOptionMouseMove
            - open
        - path: src/router.tsx
          symbols:
            - navigate
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B09
    description: The system restores or moves focus when the palette closes.
    criteria:
      - given: The user opens a palette result
        when: The palette closes after navigation
        then: Focus moves to the main content.
      - given: The user dismisses the palette without opening a result
        when: The palette closes
        then: Focus returns to the element that opened it if that element is still connected; otherwise it moves to the Search button.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
            - openSearch
            - closeSearch
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - open
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B10
    description: The palette keeps page shortcuts usable when record loading fails and reports the failure.
    criteria:
      - given: Either client or application loading fails
        when: The palette displays matching page shortcuts
        then: The shortcuts remain usable and an alert says clients and applications could not be loaded and only pages are shown.
      - given: Record loading fails and no page shortcut matches the query
        when: The user views the results area
        then: The palette reports that clients and applications could not be loaded.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - loadRecords
            - PAGES
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B11
    description: The palette exposes its search controls and selection to assistive technology.
    criteria:
      - given: The palette is open
        when: A user inspects it with assistive technology
        then: It is a modal dialog named Search containing a combobox named Search clients and applications and a results listbox.
      - given: The palette has an active result
        when: The highlighted result changes
        then: The combobox identifies the active option and the option exposes its selected state.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B12
    description: The client and application lists provide search, waiting filters and counts.
    criteria:
      - given: A nonempty client or application list has loaded
        when: The user views its toolbar
        then: The toolbar offers a text filter, All and a waiting-only switch, and shows the result count.
      - given: There are records waiting for approval
        when: The user views the waiting switch
        then: It shows the total waiting count for the loaded list.
      - given: The text filter is not empty
        when: The user selects Clear search
        then: The query clears and focus returns to the filter input.
    evidence:
      code:
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B13
    description: The system filters loaded client and application rows in the browser and offers a way to clear filters.
    criteria:
      - given: The Clients list has loaded
        when: The user enters a query or selects To approve
        then: Rows are filtered locally by name, client ID, account number, email or formatted address, and optionally limited to clients with pending address changes.
      - given: The Account opening list has loaded
        when: The user enters a query or selects In review
        then: Rows are filtered locally by applicant name, application ID, email or account type, and optionally limited to submitted applications.
      - given: A list has no rows matching its active filters
        when: The user selects Show all clients or Show all applications
        then: The query and waiting filter clear, all loaded rows are shown and focus returns to the filter input.
      - given: A list is filtered
        when: The user views the toolbar
        then: The count shows how many records are displayed out of the total loaded.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
            - matchesQuery
      tests: []
    provenance: inferred
---

# CAP-SEARCH: Global search

Search for pages, clients and applications from a global palette, or filter the client and application lists.

## Purpose

Users find and open pages and records from anywhere in the app. They can also narrow the client and application lists to find records or items awaiting action.

## Behaviors

### CAP-SEARCH-B01: The system opens and closes the search palette from the top bar or keyboard shortcut.

- **Given** The palette is closed, **when** The user selects Search or presses Cmd+K or Ctrl+K, **then** The search palette opens..
- **Given** The palette is open, **when** The user presses Cmd+K or Ctrl+K again, **then** The palette closes..

Code: `src/components/Shell.tsx` (`Shell`, `openSearch`, `closeSearch`, `onKeyDown`)

Tests: none yet

### CAP-SEARCH-B02: The palette offers shortcuts to Clients, Account opening and New account application.

- **Given** The palette is open with an empty query, **when** Records are loading, have loaded or have failed to load, **then** The three page shortcuts are available..
- **Given** The palette has a search query, **when** A page shortcut matches the query, **then** The shortcut remains available among the matching results..

Code: `src/components/SearchPalette.tsx` (`PAGES`, `SearchPalette`)

Tests: none yet

### CAP-SEARCH-B03: The system reloads clients and applications whenever the palette opens.

- **Given** The palette is closed, **when** The user opens it, **then** The system requests the client and application lists and adds their records to the palette if both requests succeed..
- **Given** Records change while the palette is closed, **when** The user opens the palette again, **then** The system requests both lists again..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `loadRecords`), `src/api/client.ts` (`api`, `request`), `server/api.ts` (`createApi`)

Tests: none yet

### CAP-SEARCH-B04: The palette filters results as the user types, matching every query word without regard to case or order.

- **Given** The palette is open, **when** The user enters words separated by whitespace, **then** A result remains if every word appears somewhere in its combined title, subtitle and search text; words may appear in any order and match parts of values..
- **Given** Client and application records have loaded, **when** The user searches, **then** Client search includes name, ID, account number, email and formatted address; application search includes applicant name, application ID, email, account type and account number when present..
- **Given** No result matches, **when** Records have loaded successfully, **then** The palette displays a no-match message containing the query..
- **Given** No page shortcut matches while records are still loading, **when** The user views the results area, **then** The palette displays a loading message..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `loadRecords`, `PAGES`), `src/components/ListToolbar.tsx` (`matchesQuery`), `src/domain/address.ts` (`formatAddress`), `src/domain/accountOpening.ts` (`ACCOUNT_TYPE_LABELS`)

Tests: none yet

### CAP-SEARCH-B05: The palette groups matching results by page, client and application.

- **Given** There are matching results in multiple groups, **when** The palette displays them, **then** Nonempty groups appear in the order Go to, Clients and Applications..
- **Given** The palette displays matching results, **when** The user examines the rows, **then** Page rows show icons; client and applicant rows show initials and record IDs..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `Result`, `PAGES`, `loadRecords`), `src/components/Avatar.tsx` (`Avatar`, `initials`)

Tests: none yet

### CAP-SEARCH-B06: The palette marks records waiting for a person with a dot.

- **Given** A client has an address change waiting for Supervising Principal or Tax Operations approval, or an application is submitted, **when** The record appears in palette results, **then** Its row shows a dot, and the palette footer explains the dot as 'Waiting for someone'..
- **Given** A client has no pending address change, including after refusal, or an application is approved, **when** The record appears in palette results, **then** Its row has no waiting dot..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `loadRecords`, `Result`), `server/api.ts` (`createApi`), `src/domain/address.ts` (`isPending`)

Tests: none yet

### CAP-SEARCH-B07: The user can navigate and open palette results with the keyboard.

- **Given** The palette has results, **when** The user presses the up or down arrow, **then** The highlighted result moves, wraps at either end and is scrolled into view..
- **Given** A result is highlighted, **when** The user presses Enter, **then** The result opens and the palette closes..
- **Given** The palette is open, **when** The user presses Tab or Escape, **then** Tab keeps focus in the search box; Escape dismisses the palette..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `onKeyDown`, `open`), `src/router.tsx` (`navigate`)

Tests: none yet

### CAP-SEARCH-B08: The user can select palette results with the pointer or dismiss the palette from its backdrop.

- **Given** The palette shows results, **when** The user moves the pointer over a row and clicks it, **then** The row is highlighted and its destination opens..
- **Given** The palette is open, **when** The user presses the mouse inside the palette outside the input, **then** The search box retains focus..
- **Given** The palette is open, **when** The user presses the backdrop outside the dialog, **then** The palette closes..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `onOptionMouseMove`, `open`), `src/router.tsx` (`navigate`)

Tests: none yet

### CAP-SEARCH-B09: The system restores or moves focus when the palette closes.

- **Given** The user opens a palette result, **when** The palette closes after navigation, **then** Focus moves to the main content..
- **Given** The user dismisses the palette without opening a result, **when** The palette closes, **then** Focus returns to the element that opened it if that element is still connected; otherwise it moves to the Search button..

Code: `src/components/Shell.tsx` (`Shell`, `openSearch`, `closeSearch`), `src/components/SearchPalette.tsx` (`SearchPalette`, `open`)

Tests: none yet

### CAP-SEARCH-B10: The palette keeps page shortcuts usable when record loading fails and reports the failure.

- **Given** Either client or application loading fails, **when** The palette displays matching page shortcuts, **then** The shortcuts remain usable and an alert says clients and applications could not be loaded and only pages are shown..
- **Given** Record loading fails and no page shortcut matches the query, **when** The user views the results area, **then** The palette reports that clients and applications could not be loaded..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `loadRecords`, `PAGES`)

Tests: none yet

### CAP-SEARCH-B11: The palette exposes its search controls and selection to assistive technology.

- **Given** The palette is open, **when** A user inspects it with assistive technology, **then** It is a modal dialog named Search containing a combobox named Search clients and applications and a results listbox..
- **Given** The palette has an active result, **when** The highlighted result changes, **then** The combobox identifies the active option and the option exposes its selected state..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`)

Tests: none yet

### CAP-SEARCH-B12: The client and application lists provide search, waiting filters and counts.

- **Given** A nonempty client or application list has loaded, **when** The user views its toolbar, **then** The toolbar offers a text filter, All and a waiting-only switch, and shows the result count..
- **Given** There are records waiting for approval, **when** The user views the waiting switch, **then** It shows the total waiting count for the loaded list..
- **Given** The text filter is not empty, **when** The user selects Clear search, **then** The query clears and focus returns to the filter input..

Code: `src/components/ListToolbar.tsx` (`ListToolbar`), `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`)

Tests: none yet

### CAP-SEARCH-B13: The system filters loaded client and application rows in the browser and offers a way to clear filters.

- **Given** The Clients list has loaded, **when** The user enters a query or selects To approve, **then** Rows are filtered locally by name, client ID, account number, email or formatted address, and optionally limited to clients with pending address changes..
- **Given** The Account opening list has loaded, **when** The user enters a query or selects In review, **then** Rows are filtered locally by applicant name, application ID, email or account type, and optionally limited to submitted applications..
- **Given** A list has no rows matching its active filters, **when** The user selects Show all clients or Show all applications, **then** The query and waiting filter clear, all loaded rows are shown and focus returns to the filter input..
- **Given** A list is filtered, **when** The user views the toolbar, **then** The count shows how many records are displayed out of the total loaded..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/components/ListToolbar.tsx` (`ListToolbar`, `matchesQuery`)

Tests: none yet

## Business rules

- Search is case-insensitive. Every whitespace-separated query word must occur as a substring somewhere in the combined searchable values; word order does not matter.
- The global palette searches page shortcuts and the complete client and application lists returned when it opens.
- A client is marked as waiting when its list record has a pending address-change status. An application is marked as waiting when its status is SUBMITTED.
- List text and waiting filters combine: a row must satisfy both active filters. Waiting counts represent the whole loaded list, not just text matches.
- The palette's client and application requests are combined: if either fails, no record results are shown for that opening.

## Workflows

### Find and open a page or record

1. Select Search in the top bar or press Cmd+K or Ctrl+K.
2. Enter search words and review matching page, client and application results.
3. Use the arrow keys and Enter, or click a result, to open it.
4. Alternatively, dismiss the palette with Escape, the shortcut or the backdrop.

### Filter a list

1. Open Clients or Account opening.
2. Enter search words, select the waiting-only switch, or use both.
3. Open a matching row, clear the search, or use the no-match state's Show all action to reset both filters.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients` | Returns clients, including a pending change status when an address change awaits approval. Used by the palette and client list. |
| GET | `/api/applications` | Returns applications newest first. Used by the palette and application list. |

## Security

- The client and application list GET routes do not check an actor, role or authentication in server/api.ts.
- The palette exposes matching records and page shortcuts without filtering them by the selected role. Destination pages may enforce their own action restrictions.

## Known issues

- No supplied tests directly cover the palette or list-filter behaviors.
- If either record-list request fails, the palette discards both record lists and shows only matching page shortcuts.
- Records are refreshed when the palette opens, not while it remains open; results can become stale during an open session.
- Both list endpoints return full records without an authentication or role check, including personal data.

## Sources

- `server/api.ts`
- `server/apiPlugin.ts`
- `server/store.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/components/Avatar.tsx`
- `src/components/ListToolbar.tsx`
- `src/components/SearchPalette.tsx`
- `src/components/Shell.tsx`
- `src/domain/accountOpening.ts`
- `src/domain/address.ts`
- `src/pages/ApplicationsPage.tsx`
- `src/pages/ClientsPage.tsx`
- `src/router.tsx`
