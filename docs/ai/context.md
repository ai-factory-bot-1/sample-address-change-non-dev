# Technical context: ai-factory-bot-1/sample-app-address-change

For agents and developers changing this codebase. Generated from the code; see [the index](../index.md) for the capabilities.

## Summary

Advisor Workstation is a small wealth-management sample app. Advisors change a client's mailing address. A move to another state waits for Supervising Principal approval and flags two tax documents. Advisors also submit new-account applications, and Operations approves them, which opens the account and creates the client. There is no login: the user picks a role (Advisor, Supervising Principal or Operations) in the top bar. The app also has a client list, an application list and a Cmd/Ctrl+K search.

## Stack

- TypeScript ~6.0.3 (strict, ES2022, noUncheckedIndexedAccess)
- React ^19.3.1 and react-dom ^19.3.1
- Vite ^8.3.8 with @vitejs/plugin-react ^6.3.0; the dev and preview servers also serve the API
- Zod ^4.6.7 for validation
- Vitest ^5.1.1, jsdom ^31.0.1, @testing-library/react ^16.3.3, @testing-library/user-event ^14.6.1, @testing-library/jest-dom ^8.0.0
- ESLint ^10.15.0 with typescript-eslint ^8.73.0 (type-aware) and eslint-plugin-react-hooks ^7.1.1
- Prettier ^3.10.1
- @fontsource/ibm-plex-sans and @fontsource/ibm-plex-mono ^5.3.0
- Node >=22.13.0, ES modules
- Plain CSS with design tokens (src/styles/tokens.css, src/styles/app.css)

## Architecture

A single-page React app and a small HTTP API run on one port. The API is mounted as Vite middleware under /api on both the dev and preview servers (server/apiPlugin.ts). createApi in server/api.ts is a plain function (method, path, JSON body) returning (status, JSON body). It matches routes with regexes, validates input with Zod, and calls pure domain functions in src/domain/. JsonStore in server/store.ts keeps all data in one JSON file (data/db.json, created from seed/db.json on first use). Writes are queued one at a time and saved atomically through a temp file and rename. The browser client (src/api/client.ts) calls the API with fetch and uses the types in src/api/contract.ts. Pages load data through useResource. A small custom router (src/router.tsx) picks the page from the URL path. Tests run the API in-process with a temp copy of the seed, and UI tests route fetch to it (server/testing.ts).

## Modules

- `src/domain/`: Business rules as pure functions, with no UI or I/O: address changes, account opening, roles, validation, types, errors
- `src/domain/types.ts`: Data model: Client, AddressChange, AccountApplication, Db, Actor, Role, AuditEvent
- `src/domain/address.ts`: addressSchema, same-state vs state-change rules, propose and approve address change, approver checks
- `src/domain/accountOpening.ts`: applicationSchema, age-18 check, submitApplication, approveApplication, label maps, approver checks
- `src/domain/roles.ts`: ROLE_LABELS, DEMO_USERS, requireRole
- `src/domain/errors.ts`: DomainError with codes VALIDATION, FORBIDDEN, CONFLICT, NOT_FOUND
- `src/domain/validation.ts`: toFieldErrors: turns Zod issues into one message per dotted field path
- `server/api.ts`: API routes, actor parsing, role checks, DomainError to HTTP status mapping (400, 403, 404, 409; 500 for others)
- `server/store.ts`: JsonStore: JSON file storage with seeding, a serialized write queue and atomic saves
- `server/apiPlugin.ts`: Vite plugin that mounts /api; requires JSON content type on POST/PUT/PATCH (415), limits body to 100,000 bytes (413), returns 400 for bad JSON
- `server/testing.ts`: createTestApi and fetchFor helpers for API and UI tests
- `src/api/`: Browser API client (client.ts with ApiError), response types (contract.ts), and useResource data-loading hook
- `src/pages/`: One file per screen: ClientsPage, ClientPage, ApplicationsPage, NewApplicationPage, ApplicationPage, NotFoundPage
- `src/components/`: Shared UI: Shell, SearchPalette, ListToolbar, Field/Select/Checkbox, AddressFields, StatusBadge, Steps, History, Summary, Avatar, Notice, Toast, PageState, Icon, openRow
- `src/session.tsx`: ActorProvider and useSession: the current role, kept in localStorage
- `src/router.tsx`: Tiny client-side router: navigate, usePath, Link
- `src/App.tsx`: Root: wraps providers and Shell, picks the page for the URL, sets the document title
- `src/format.ts`: formatDate and formatDateTime (en-US)
- `src/styles/`: tokens.css (design tokens) and app.css (all classes)
- `scripts/reset-data.mjs`: npm run reset: copies seed/db.json to the data file
- `vite.config.ts`: Vite config: PORT (default 5180), DATA_FILE (default data/db.json), apiPlugin, Vitest config (jsdom)

## Conventions

- Make small edits to existing files; don't reformat or move code without need.
- Put business rules in src/domain/ as pure functions. Pages call the API and the API calls the domain; don't put rules in React components.
- Ask the domain who may act (approverRole, canApproveAddressChange, isPending, isPendingApplication, canApproveApplication); don't compare roles or statuses in pages.
- Validate every API input with Zod. Field errors use dotted paths such as applicant.address.postalCode.
- Reuse Field, Select, Checkbox, describedBy and useFocusFirstError from components/Field.tsx for forms.
- To add a field: types.ts, then the Zod schema, then the form, then the detail screen, then seed/db.json if needed.
- Keep IDs, labels and button names stable; browser tests find controls by visible label.
- Every audit-worthy action appends to the record's history; never edit or remove past entries.
- Use only the tokens in tokens.css and classes in app.css. Orange (flag) means a person needs to act. Copy is second person, sentence case.
- No new dependencies unless unavoidable.
- TypeScript imports use .ts/.tsx extensions and `import type` (consistent-type-imports is an ESLint error); no-floating-promises is an error.
- Tests sit next to the code: src/domain/*.test.ts, server/api.test.ts, src/App.test.tsx.
- IDs are sequential (C-1005, AC-2, APP-2, WS-400105) from counters in the Db.

## Cross-cutting rules

- Validation: Zod schemas (addressSchema, applicationSchema, emailSchema, phoneSchema, actor schema) run on the server. toFieldErrors keeps the first message per path. The API returns 400 VALIDATION with fields. Forms show the messages next to the matching field and focus the first error.
- Errors: DomainError (VALIDATION, FORBIDDEN, CONFLICT, NOT_FOUND) maps to 400, 403, 404 and 409. Error body is { error: { code, message, fields? } }. Unknown errors are logged with console.error and return 500 INTERNAL. Unknown routes return 404.
- Authorization: there is no login. The client sends actor { name, role } in each POST body and the domain checks it with requireRole. The role check runs before address validation (403, not 400). This is a demo with no real authentication.
- State: server data lives in one JSON file with an append-only history per record. Mutations run one at a time through JsonStore.mutate, and nothing is saved if the change throws. In the browser, the current role is in React context and localStorage ('advisor-workstation.role'). The sidebar collapsed state is in localStorage ('advisor-workstation.sidebar'). Page data comes from useResource.
- Logging: only console.error and console.warn are allowed by lint; no logging framework.
- Audit: address changes and applications record history events (actor, role, action, detail, time); system steps use role SYSTEM.
- Concurrency: only one pending address change per client (409 otherwise). An application or change can't be approved twice (409).
- Time is injectable: createApi takes a clock function, and createTestApi fixes it at 2026-11-23T15:00:00Z.

## Frontend

React 19 single-page app in src/, started from src/main.tsx. App wraps ActorProvider, ToastProvider and Shell, and picks a page from the path: / and /clients (ClientsPage), /clients/:id (ClientPage), /applications (ApplicationsPage), /applications/new (NewApplicationPage), /applications/:id (ApplicationPage), anything else (NotFoundPage). The custom router uses pushState and popstate. Shell provides the top bar (search button, 'Acting as' role select, user chip), a collapsible sidebar (an icon rail below 1320px) and the main area. A Cmd/Ctrl+K search palette (SearchPalette) loads clients and applications each time it opens. List pages have a ListToolbar with a text filter and a waiting-only switch, applied to the rows already loaded. Forms use uncontrolled-validation (noValidate) with server field errors. Toasts confirm actions, Notices show state, and Locked shows actions unavailable to the current role. Styling is plain CSS with design tokens and IBM Plex fonts.

## Run

- `nvm use   # Node >=22.13 (README suggests 26)`
- `npm install`
- `npm run dev   # UI + API at http://localhost:5180; set PORT to change it, DATA_FILE to change the data file`
- `npm run preview   # serve the production build (UI + API)`
- `npm run reset   # restore data/db.json from seed/db.json`

## Test, lint and build

- `npm test   # vitest run: domain, API and UI tests`
- `npm run lint   # eslint .`
- `npm run typecheck   # tsc --noEmit`
- `npm run format:check   # prettier --check .`
- `npm run build   # tsc --noEmit && vite build`
- `npm run check   # typecheck, lint, format:check, test and build`

## Data model

```mermaid
erDiagram
    Client {
        string id
        string name
        string email
        string accountNumber
        AccountType accountType
        Address effectiveAddress
        string openedAt
    }
    Address {
        string line1
        string city
        string state
        string postalCode
    }
    AddressChange {
        string id
        string clientId
        Address previousAddress
        Address proposedAddress
        boolean changesState
        string flaggedDocuments
        AddressChangeStatus status
        string requestedBy
        string requestedAt
        AuditEvent history
    }
    AccountApplication {
        string id
        AccountApplicationStatus status
        Applicant applicant
        AccountType accountType
        InvestmentObjective investmentObjective
        RiskTolerance riskTolerance
        string submittedBy
        string submittedAt
        string clientId
        string accountNumber
        AuditEvent history
    }
    Applicant {
        string firstName
        string lastName
        string dateOfBirth
        string email
        string phone
        Address address
    }
    AuditEvent {
        string at
        string actor
        Role_SYSTEM role
        string action
        string detail
    }
    Actor {
        string name
        Role role
    }
    Db {
        Client clients
        AddressChange addressChanges
        AccountApplication applications
        client_addressChange_application_account counters
    }
    ClientSummary {
        AddressChangeStatus pendingChangeStatus
    }
    ClientView {
        Client client
        AddressChange addressChanges
    }
    Client ||--|| Address : "has current mailing address"
    Client ||--o{ AddressChange : "has address changes"
    AddressChange ||--o{ Client : "belongs to client (clientId)"
    AddressChange ||--o{ Address : "previous and proposed address"
    AddressChange ||--o{ AuditEvent : "history"
    AccountApplication ||--|| Applicant : "is for applicant"
    AccountApplication ||--|| Client : "creates client on approval (clientId)"
    AccountApplication ||--o{ AuditEvent : "history"
    Applicant ||--|| Address : "residential address"
    Db ||--o{ Client : "stores clients"
    Db ||--o{ AddressChange : "stores address changes"
    Db ||--o{ AccountApplication : "stores applications"
    ClientSummary ||--|| Client : "extends Client"
    ClientView ||--|| Client : "the client"
    ClientView ||--o{ AddressChange : "changes, newest first"
```

- **Client**: `Client` in `src/domain/types.ts`
- **Address**: `Address` in `src/domain/types.ts`
- **AddressChange**: `AddressChange` in `src/domain/types.ts`
- **AccountApplication**: `AccountApplication` in `src/domain/types.ts`
- **Applicant**: `Applicant` in `src/domain/types.ts`
- **AuditEvent**: `AuditEvent` in `src/domain/types.ts`
- **Actor**: `Actor` in `src/domain/types.ts`
- **Db**: `Db` in `src/domain/types.ts`
- **ClientSummary**: `ClientSummary` in `src/api/contract.ts`
- **ClientView**: `ClientView` in `src/api/contract.ts`
