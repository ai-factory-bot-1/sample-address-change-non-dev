# Technical context: ai-factory-bot-1/sample-app-address-change

For agents and developers changing this codebase. Generated from the code; see [the index](../index.md) for the capabilities.

## Summary

Advisor Workstation is a sample wealth-management app for advisors, Supervising Principals and Operations staff. It supports client address changes and account opening, with client and application lists and global search.

## Stack

- Node.js >=22.13.0; TypeScript ~6.0.3
- React ^19.3.1 and React DOM ^19.3.1
- Vite ^8.3.8 and @vitejs/plugin-react ^6.0.1
- Zod ^4.6.7
- Vitest ^5.1.1, jsdom ^31.0.1 and Testing Library React ^16.3.2
- ESLint ^10.15.0, typescript-eslint ^8.73.0 and Prettier ^3.10.1
- IBM Plex Sans and IBM Plex Mono ^5.3.0

## Architecture

A React single-page app calls a JSON API served by a Vite plugin in development and preview. server/api.ts declares createApi, which validates requests, applies domain rules and reads or mutates a JSON file through JsonStore in server/store.ts. Business rules in src/domain are separate from React and file I/O. JsonStore initializes missing data from a seed, serializes mutations and saves through a temporary file and rename. The API and UI share domain types and API contracts.

## Modules

- `src/domain/`: Business rules, validation schemas, roles, errors and shared data types.
- `server/api.ts`: Defines API routes, request parsing, role checks and error responses.
- `server/apiPlugin.ts`: Mounts the API on Vite development and preview servers and parses HTTP JSON bodies.
- `server/store.ts`: Initializes and persists the JSON database and serializes mutations.
- `server/testing.ts`: Creates isolated test APIs and a fetch adapter for UI tests.
- `src/api/`: Browser API client, response contracts and resource-loading hook.
- `src/pages/`: Client and application lists, record pages, application form and unknown-route fallback.
- `src/components/`: Shared shell, search, forms, lists, status, history and presentation components.
- `src/App.tsx`: Composes providers and shell and selects pages from the URL.
- `src/router.tsx`: Provides client-side navigation, links and path subscription.
- `src/session.tsx`: Stores the selected demo role and exposes the current actor.
- `src/styles/`: Contains shared application styles and design tokens.
- `src/main.tsx`: Bootstraps React and imports fonts and styles.
- `src/test/setup.ts`: Sets up UI test matchers, cleanup and a scroll stub.
- `scripts/reset-data.mjs`: Restores the configured data file from the seed.
- `vite.config.ts`: Configures Vite, the API plugin, port, data file and Vitest.
- `eslint.config.js`: Configures type-aware TypeScript and React Hooks linting.
- `index.html`: Provides the application root and browser entry document.

## Conventions

- Place business rules in src/domain and call them from server/api.ts; pages use the browser API client.
- Use Zod schemas for API inputs and dotted field paths for form errors. Reuse addressSchema, emailSchema and phoneSchema where applicable.
- Use shared Field, Select, describedBy and useFocusFirstError from src/components/Field.tsx for form controls and errors.
- Use the role and status helpers in src/domain/address.ts and src/domain/accountOpening.ts for approval decisions.
- Keep audit history append-only. History in src/components/History.tsx displays events in stored order.
- Use shared CSS tokens and components; tests locate controls by visible labels and roles.
- Keep changes small and add relevant domain, API or UI tests alongside existing tests.

## Cross-cutting rules

- Validation: addressSchema in src/domain/address.ts requires street, city, a recognized state or DC, and a five-digit ZIP; applicationSchema and validateApplication in src/domain/accountOpening.ts also validate applicant and account fields and age. Tests: src/domain/address.test.ts, "rejects an unknown state and a non 5-digit ZIP"; src/domain/accountOpening.test.ts, "reports an under-age applicant together with other field errors".
- Errors: DomainError in src/domain/errors.ts carries a code, message and optional field errors. errorResponse in server/api.ts maps validation, forbidden, not-found and conflict errors to 400, 403, 404 and 409; unexpected errors are logged with console.error and return 500.
- HTTP input: readJson and apiPlugin in server/apiPlugin.ts require JSON content type for POST, PUT and PATCH, reject malformed JSON and limit bodies to 100,000 bytes. No dedicated middleware tests are present in the supplied test files.
- Authentication: there is no login. ActorProvider in src/session.tsx selects a predefined demo actor and persists the role in localStorage; createApi in server/api.ts accepts the actor in the request body. Role checks are not authentication and callers can supply actor details.
- Authorization: requireRole in src/domain/roles.ts enforces action roles. Tests: src/domain/address.test.ts, "only lets an Advisor propose a change" and "only lets a Supervising Principal approve"; src/domain/accountOpening.test.ts, "only lets Operations approve".
- State and persistence: useResource in src/api/useResource.ts loads page data; JsonStore in server/store.ts persists mutations and does not save when a mutation throws. Test: server/api.test.ts, "creates the data file once when the first requests arrive together".
- Audit: proposeAddressChange and approveAddressChange in src/domain/address.ts and submitApplication and approveApplication in src/domain/accountOpening.ts create or append history events. Test: src/domain/address.test.ts, "makes the new address effective when the Supervising Principal approves".

## Frontend

App in src/App.tsx selects client and application pages from the path and wraps them in ActorProvider, ToastProvider and Shell. Shell in src/components/Shell.tsx provides navigation, the acting-as picker and global search. SearchPalette in src/components/SearchPalette.tsx loads clients and applications when opened; Cmd/Ctrl+K toggles it. ClientsPage and ApplicationsPage filter loaded lists locally. AddressFields and Field provide labeled controls and field errors. Test coverage includes src/App.test.tsx: "sends a move to another state for approval, then applies it once approved", "shows field errors from the server", "lets an advisor submit a new application" and "lets Operations approve a submitted application and adds the client".

## Run

- `npm install — install dependencies.`
- `npm run dev — start the Vite development server and API; default port 5180.`
- `npm run preview — serve the production build with the API.`
- `PORT=5190 npm run dev — choose a different port.`
- `DATA_FILE=path/to/db.json npm run dev — choose a data file.`
- `npm run reset — restore the configured data file from the seed.`

## Test, lint and build

- `npm test — run Vitest.`
- `npm run typecheck — run TypeScript without emitting files.`
- `npm run lint — run ESLint.`
- `npm run format:check — check Prettier formatting.`
- `npm run build — typecheck and build the production frontend.`
- `npm run check — run typecheck, lint, format check, tests and build.`

## Data model

```mermaid
erDiagram
    Db {
        Client clients
        AddressChange addressChanges
        AccountApplication applications
        object counters
    }
    Actor {
        string name
        Role role
    }
    Address {
        string line1
        string city
        string state
        string postalCode
    }
    AuditEvent {
        string at
        string actor
        Role_SYSTEM role
        string action
        string detail
    }
    Client {
        string id
        string name
        string email
        string accountNumber
        AccountType accountType
        Address effectiveAddress
        string openedAt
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
    Applicant {
        string firstName
        string lastName
        string dateOfBirth
        string email
        string phone
        Address address
    }
    AccountApplication {
        string id
        Applicant applicant
        AccountType accountType
        InvestmentObjective investmentObjective
        RiskTolerance riskTolerance
        AccountApplicationStatus status
        string submittedBy
        string submittedAt
        string_undefined clientId
        string_undefined accountNumber
        AuditEvent history
    }
    Db ||--o{ Client : "contains clients"
    Db ||--o{ AddressChange : "contains address changes"
    Db ||--o{ AccountApplication : "contains applications"
    Client ||--|| Address : "has effective address"
    Client ||--o{ AddressChange : "has address changes"
    AddressChange ||--|| Address : "has previous address"
    AddressChange ||--|| Address : "has proposed address"
    AddressChange ||--o{ AuditEvent : "has history events"
    Applicant ||--|| Address : "has residential address"
    AccountApplication ||--|| Applicant : "contains applicant"
    AccountApplication ||--|| Client : "creates client on approval"
    AccountApplication ||--o{ AuditEvent : "has history events"
```

- **Db**: `Db` in `src/domain/types.ts`
- **Actor**: `Actor` in `src/domain/types.ts`
- **Address**: `Address` in `src/domain/types.ts`
- **AuditEvent**: `AuditEvent` in `src/domain/types.ts`
- **Client**: `Client` in `src/domain/types.ts`
- **AddressChange**: `AddressChange` in `src/domain/types.ts`
- **Applicant**: `Applicant` in `src/domain/types.ts`
- **AccountApplication**: `AccountApplication` in `src/domain/types.ts`
