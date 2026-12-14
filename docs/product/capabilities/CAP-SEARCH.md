---
id: CAP-SEARCH
title: Global search
description: A search box that opens from the top bar or with Cmd/Ctrl+K. It jumps to a page, a client or an account application. It matches on name, ID, email, account number, account type or address.
sources:
  - server/api.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/components/Avatar.tsx
  - src/components/ListToolbar.tsx
  - src/components/SearchPalette.tsx
  - src/components/Shell.tsx
  - src/domain/accountOpening.ts
  - src/domain/address.ts
  - src/domain/types.ts
behaviors:
  - id: CAP-SEARCH-B01
    description: The system opens the search box from a Search button in the top bar.
    criteria:
      - given: Any page is open and the search box is closed
        when: The user clicks the Search button in the top bar
        then: A modal dialog named "Search" opens. Its input is focused and has the placeholder "Search by name, ID or city".
      - given: The top bar is shown
        when: The user looks at the Search button
        then: The button shows the shortcut hint "⌘K" on Mac, iPhone or iPad, and "Ctrl K" on other systems.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
            - SHORTCUT
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B02
    description: The system opens and closes the search box with Cmd+K (Mac) or Ctrl+K from anywhere in the app.
    criteria:
      - given: The search box is closed
        when: The user presses Cmd+K or Ctrl+K
        then: The browser's default action is prevented and the search box opens.
      - given: The search box is open
        when: The user presses Cmd+K or Ctrl+K again
        then: The search box closes.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B03
    description: The system loads all clients and applications each time the search box opens, so the results are current.
    criteria:
      - given: The search box has just opened
        when: The component mounts
        then: It requests the client list and the application list together and builds searchable rows from them.
      - given: A client or application changed since the box was last opened
        when: The user opens the search box again
        then: The results reflect the latest data.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - loadRecords
            - Result
        - path: src/api/client.ts
          symbols:
            - api
        - path: src/api/contract.ts
          symbols:
            - ClientsResponse
            - ApplicationsResponse
            - ClientSummary
        - path: server/api.ts
          symbols:
            - createApi
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B04
    description: The system always offers three page shortcuts (Clients, Account opening, New account application) under the "Go to" heading, and lists them first.
    criteria:
      - given: The search box is open with an empty query
        when: The results show
        then: The "Go to" group lists Clients, Account opening and New account application. Clients and applications follow once they have loaded.
      - given: The user types "start"
        when: The results filter
        then: '"New account application" is listed, because its search text includes "start".'
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - PAGES
            - SearchPalette
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B05
    description: The system finds clients by name, client ID, account number, email or address (including city and state).
    criteria:
      - given: A client record exists
        when: The user types part of the client's name, ID (for example "C-1001"), account number, email or city
        then: The client appears under "Clients" with the name as the title, the formatted address as the subtitle and the client ID as the code.
      - given: The user opens a client result
        when: The result is chosen
        then: The app goes to /clients/{id}.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - loadRecords
            - SearchPalette
        - path: src/domain/address.ts
          symbols:
            - formatAddress
        - path: src/domain/types.ts
          symbols:
            - Client
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B06
    description: The system finds applications by applicant name, application ID, applicant email, account type label or account number.
    criteria:
      - given: An application exists
        when: The user types the applicant's name, an ID such as "APP-1", the email, a label such as "Roth IRA", or an account number
        then: The application appears under "Applications" with the title "First Last", the subtitle "<account type label> application" and the application ID as the code.
      - given: The user opens an application result
        when: The result is chosen
        then: The app goes to /applications/{id}.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - loadRecords
            - SearchPalette
        - path: src/domain/accountOpening.ts
          symbols:
            - ACCOUNT_TYPE_LABELS
        - path: src/domain/types.ts
          symbols:
            - AccountApplication
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B07
    description: The system matches a query when every word in it appears, in any order and in any case, in a result's title, subtitle or search text.
    criteria:
      - given: A client named "Jordan Lee" lives in Princeton
        when: The user types "lee princeton"
        then: The client is listed.
      - given: The user types a word that appears in none of the result's text
        when: The results filter
        then: That result is not listed.
      - given: The query is empty or only spaces
        when: The results filter
        then: Every page, client and application is listed.
    evidence:
      code:
        - path: src/components/ListToolbar.tsx
          symbols:
            - matchesQuery
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B08
    description: The system groups results under the headings "Go to", "Clients" and "Applications" and shows an icon or initials beside each row.
    criteria:
      - given: Results from more than one kind match
        when: The list shows
        then: Each kind sits under its own group heading, in the order the results come in.
      - given: A result is a page
        when: The row shows
        then: It has an icon tile.
      - given: A result is a client or an application
        when: The row shows
        then: It has an initials avatar built from the title.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - Result
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B09
    description: The system marks a record that is waiting for a person with an orange dot, and explains it in the footer as "Waiting for someone".
    criteria:
      - given: A client has an address change waiting for approval
        when: The client row shows
        then: It has the dot.
      - given: An application has status SUBMITTED
        when: The application row shows
        then: It has the dot.
      - given: A client has no pending change, or an application is APPROVED
        when: The row shows
        then: It has no dot.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - loadRecords
            - SearchPalette
        - path: src/api/contract.ts
          symbols:
            - ClientSummary
        - path: server/api.ts
          symbols:
            - createApi
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B10
    description: The system lets the user move through results and open one with the keyboard or the mouse.
    criteria:
      - given: The search box is open with results
        when: The user presses ArrowDown or ArrowUp
        then: The highlighted row moves by one and wraps from last to first and first to last. It is scrolled into view.
      - given: A row is highlighted
        when: The user presses Enter
        then: The app goes to that result's page and the search box closes.
      - given: The user changes the query text
        when: The results update
        then: The first row is highlighted.
      - given: The mouse pointer moves over a row
        when: The pointer position has changed
        then: That row becomes highlighted. A pointer that has not moved does not change the highlight.
      - given: The user clicks a row
        when: The click happens
        then: The app goes to that result and the search box closes. Focus stays in the input.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B11
    description: The system closes the search box with Escape or a click outside it, and returns focus sensibly.
    criteria:
      - given: The search box is open
        when: The user presses Escape or clicks the dimmed area outside the dialog
        then: The box closes.
      - given: The search box was opened while another control had focus, or from the Search button
        when: It is dismissed
        then: Focus returns to that control. If the control is gone, focus goes to the Search button.
      - given: The user opened a result
        when: The app navigates
        then: The search box closes and focus moves to the main content area, not back to the trigger.
      - given: The search box is open
        when: The user presses Tab
        then: Focus stays in the search input.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
        - path: src/components/Shell.tsx
          symbols:
            - Shell
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B12
    description: The system shows loading, empty and error states in the search box.
    criteria:
      - given: The records have not loaded and no page matches the query
        when: The box shows
        then: It says "Loading…".
      - given: The records loaded and nothing matches the query
        when: The box shows
        then: It says "Nothing matches “<query>”." and the result list is hidden.
      - given: Loading the records failed and some page shortcuts still match
        when: The box shows
        then: It shows the alert "Could not load clients and applications. Showing pages only." above the page results.
      - given: Loading the records failed and nothing matches
        when: The box shows
        then: It shows the error message "Could not load clients and applications." in error style.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
            - loadRecords
      tests: []
    provenance: inferred
  - id: CAP-SEARCH-B13
    description: The system exposes the search box to assistive technology as a modal dialog with a combobox input and a listbox of options.
    criteria:
      - given: The search box is open
        when: A screen reader inspects it
        then: The dialog is named "Search" and the input is a combobox named "Search clients and applications". The input points at the highlighted option via aria-activedescendant, and the results form a listbox named "Results" with grouped options.
      - given: The status text changes
        when: The results become empty or an error occurs
        then: The message is announced through a polite live region, and the load-error bar has role alert.
    evidence:
      code:
        - path: src/components/SearchPalette.tsx
          symbols:
            - SearchPalette
      tests: []
    provenance: inferred
---

# Global search

A search box that opens from the top bar or with Cmd/Ctrl+K. It jumps to a page, a client or an account application. It matches on name, ID, email, account number, account type or address.

## Purpose

Advisors, Supervising Principals and Operations staff use it to reach a page, client or application from any screen without browsing the lists. It also marks records that are waiting for a person.

## Behaviors

### CAP-SEARCH-B01: The system opens the search box from a Search button in the top bar.

- **Given** Any page is open and the search box is closed, **when** The user clicks the Search button in the top bar, **then** A modal dialog named "Search" opens. Its input is focused and has the placeholder "Search by name, ID or city"..
- **Given** The top bar is shown, **when** The user looks at the Search button, **then** The button shows the shortcut hint "⌘K" on Mac, iPhone or iPad, and "Ctrl K" on other systems..

Code: `src/components/Shell.tsx` (`Shell`, `SHORTCUT`), `src/components/SearchPalette.tsx` (`SearchPalette`)

Tests: none yet

### CAP-SEARCH-B02: The system opens and closes the search box with Cmd+K (Mac) or Ctrl+K from anywhere in the app.

- **Given** The search box is closed, **when** The user presses Cmd+K or Ctrl+K, **then** The browser's default action is prevented and the search box opens..
- **Given** The search box is open, **when** The user presses Cmd+K or Ctrl+K again, **then** The search box closes..

Code: `src/components/Shell.tsx` (`Shell`)

Tests: none yet

### CAP-SEARCH-B03: The system loads all clients and applications each time the search box opens, so the results are current.

- **Given** The search box has just opened, **when** The component mounts, **then** It requests the client list and the application list together and builds searchable rows from them..
- **Given** A client or application changed since the box was last opened, **when** The user opens the search box again, **then** The results reflect the latest data..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `loadRecords`, `Result`), `src/api/client.ts` (`api`), `src/api/contract.ts` (`ClientsResponse`, `ApplicationsResponse`, `ClientSummary`), `server/api.ts` (`createApi`)

Tests: none yet

### CAP-SEARCH-B04: The system always offers three page shortcuts (Clients, Account opening, New account application) under the "Go to" heading, and lists them first.

- **Given** The search box is open with an empty query, **when** The results show, **then** The "Go to" group lists Clients, Account opening and New account application. Clients and applications follow once they have loaded..
- **Given** The user types "start", **when** The results filter, **then** "New account application" is listed, because its search text includes "start"..

Code: `src/components/SearchPalette.tsx` (`PAGES`, `SearchPalette`)

Tests: none yet

### CAP-SEARCH-B05: The system finds clients by name, client ID, account number, email or address (including city and state).

- **Given** A client record exists, **when** The user types part of the client's name, ID (for example "C-1001"), account number, email or city, **then** The client appears under "Clients" with the name as the title, the formatted address as the subtitle and the client ID as the code..
- **Given** The user opens a client result, **when** The result is chosen, **then** The app goes to /clients/{id}..

Code: `src/components/SearchPalette.tsx` (`loadRecords`, `SearchPalette`), `src/domain/address.ts` (`formatAddress`), `src/domain/types.ts` (`Client`)

Tests: none yet

### CAP-SEARCH-B06: The system finds applications by applicant name, application ID, applicant email, account type label or account number.

- **Given** An application exists, **when** The user types the applicant's name, an ID such as "APP-1", the email, a label such as "Roth IRA", or an account number, **then** The application appears under "Applications" with the title "First Last", the subtitle "<account type label> application" and the application ID as the code..
- **Given** The user opens an application result, **when** The result is chosen, **then** The app goes to /applications/{id}..

Code: `src/components/SearchPalette.tsx` (`loadRecords`, `SearchPalette`), `src/domain/accountOpening.ts` (`ACCOUNT_TYPE_LABELS`), `src/domain/types.ts` (`AccountApplication`)

Tests: none yet

### CAP-SEARCH-B07: The system matches a query when every word in it appears, in any order and in any case, in a result's title, subtitle or search text.

- **Given** A client named "Jordan Lee" lives in Princeton, **when** The user types "lee princeton", **then** The client is listed..
- **Given** The user types a word that appears in none of the result's text, **when** The results filter, **then** That result is not listed..
- **Given** The query is empty or only spaces, **when** The results filter, **then** Every page, client and application is listed..

Code: `src/components/ListToolbar.tsx` (`matchesQuery`), `src/components/SearchPalette.tsx` (`SearchPalette`)

Tests: none yet

### CAP-SEARCH-B08: The system groups results under the headings "Go to", "Clients" and "Applications" and shows an icon or initials beside each row.

- **Given** Results from more than one kind match, **when** The list shows, **then** Each kind sits under its own group heading, in the order the results come in..
- **Given** A result is a page, **when** The row shows, **then** It has an icon tile..
- **Given** A result is a client or an application, **when** The row shows, **then** It has an initials avatar built from the title..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `Result`), `src/components/Avatar.tsx` (`Avatar`)

Tests: none yet

### CAP-SEARCH-B09: The system marks a record that is waiting for a person with an orange dot, and explains it in the footer as "Waiting for someone".

- **Given** A client has an address change waiting for approval, **when** The client row shows, **then** It has the dot..
- **Given** An application has status SUBMITTED, **when** The application row shows, **then** It has the dot..
- **Given** A client has no pending change, or an application is APPROVED, **when** The row shows, **then** It has no dot..

Code: `src/components/SearchPalette.tsx` (`loadRecords`, `SearchPalette`), `src/api/contract.ts` (`ClientSummary`), `server/api.ts` (`createApi`)

Tests: none yet

### CAP-SEARCH-B10: The system lets the user move through results and open one with the keyboard or the mouse.

- **Given** The search box is open with results, **when** The user presses ArrowDown or ArrowUp, **then** The highlighted row moves by one and wraps from last to first and first to last. It is scrolled into view..
- **Given** A row is highlighted, **when** The user presses Enter, **then** The app goes to that result's page and the search box closes..
- **Given** The user changes the query text, **when** The results update, **then** The first row is highlighted..
- **Given** The mouse pointer moves over a row, **when** The pointer position has changed, **then** That row becomes highlighted. A pointer that has not moved does not change the highlight..
- **Given** The user clicks a row, **when** The click happens, **then** The app goes to that result and the search box closes. Focus stays in the input..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`)

Tests: none yet

### CAP-SEARCH-B11: The system closes the search box with Escape or a click outside it, and returns focus sensibly.

- **Given** The search box is open, **when** The user presses Escape or clicks the dimmed area outside the dialog, **then** The box closes..
- **Given** The search box was opened while another control had focus, or from the Search button, **when** It is dismissed, **then** Focus returns to that control. If the control is gone, focus goes to the Search button..
- **Given** The user opened a result, **when** The app navigates, **then** The search box closes and focus moves to the main content area, not back to the trigger..
- **Given** The search box is open, **when** The user presses Tab, **then** Focus stays in the search input..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`), `src/components/Shell.tsx` (`Shell`)

Tests: none yet

### CAP-SEARCH-B12: The system shows loading, empty and error states in the search box.

- **Given** The records have not loaded and no page matches the query, **when** The box shows, **then** It says "Loading…"..
- **Given** The records loaded and nothing matches the query, **when** The box shows, **then** It says "Nothing matches “<query>”." and the result list is hidden..
- **Given** Loading the records failed and some page shortcuts still match, **when** The box shows, **then** It shows the alert "Could not load clients and applications. Showing pages only." above the page results..
- **Given** Loading the records failed and nothing matches, **when** The box shows, **then** It shows the error message "Could not load clients and applications." in error style..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`, `loadRecords`)

Tests: none yet

### CAP-SEARCH-B13: The system exposes the search box to assistive technology as a modal dialog with a combobox input and a listbox of options.

- **Given** The search box is open, **when** A screen reader inspects it, **then** The dialog is named "Search" and the input is a combobox named "Search clients and applications". The input points at the highlighted option via aria-activedescendant, and the results form a listbox named "Results" with grouped options..
- **Given** The status text changes, **when** The results become empty or an error occurs, **then** The message is announced through a polite live region, and the load-error bar has role alert..

Code: `src/components/SearchPalette.tsx` (`SearchPalette`)

Tests: none yet

## Business rules

- Search runs in the browser. The server has no search endpoint, and the palette filters the full client and application lists.
- A query matches only when every whitespace-separated word is found, case-insensitively, in the title, subtitle or extra search text of a result.
- Page shortcuts are fixed (Clients, Account opening, New account application) and are searched by title, subtitle and a few keywords: "applications" for Account opening, and "start" and "open" for New account application.
- Client search text is the client ID, account number, email and formatted address. Application search text is the application ID, applicant email, account type label and account number. Application titles are the applicant's full name.
- The orange dot (needsPerson) means an address change is pending for a client, or an application has status SUBMITTED.
- Search results do not depend on the acting role. Every role sees the same results.
- The footer hints are "↑ ↓ to move", "↵ to open" and "Waiting for someone".

## Workflows

### Jump to a record with search

1. The user presses Cmd/Ctrl+K or clicks Search in the top bar.
2. The palette opens, focuses the input and loads clients and applications.
3. The user types words from a name, ID, email, account number or city.
4. The list filters live and groups results under Go to, Clients and Applications.
5. The user moves with the arrow keys or the mouse and presses Enter or clicks a row.
6. The app navigates to the page, the client page or the application page. The palette closes and focus moves to the main content.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients` | Returns all clients, with pendingChangeStatus when an address change awaits approval. The palette uses it to build client results and the waiting dot. |
| GET | `/api/applications` | Returns all applications, newest first. The palette uses it to build application results and the waiting dot. |

## Security

- The two list endpoints used by search take no actor and run no role check. Any caller can read the full client and application lists.
- The palette is available to every role, and no client or application is hidden from any role.
- The palette sends no user-supplied query to the server. Matching happens in the browser.

## Known issues

- No test covers the search box, the Cmd/Ctrl+K shortcut or the matching rules. src/App.test.tsx and the other test files do not exercise SearchPalette.
- The palette downloads the full client and application lists each time it opens. There is no paging or server-side search, so it may not scale to large data.
- The two lists load together. If either request fails, no client or application results show, only the page shortcuts.
- The input placeholder says "Search by name, ID or city", but applications are not searchable by the applicant's city or address. Only client addresses are searched.
- TODO-VERIFY: that the palette's focus handling and Tab trapping behave correctly in a real browser. jsdom tests guard scrollIntoView, which suggests it is not fully exercised there.

## Sources

- `server/api.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/components/Avatar.tsx`
- `src/components/ListToolbar.tsx`
- `src/components/SearchPalette.tsx`
- `src/components/Shell.tsx`
- `src/domain/accountOpening.ts`
- `src/domain/address.ts`
- `src/domain/types.ts`
