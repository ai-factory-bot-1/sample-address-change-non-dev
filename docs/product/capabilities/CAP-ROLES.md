---
id: CAP-ROLES
title: "CAP-ROLES: Acting-as role selection"
description: Users select a demo role in the top bar. The selection is remembered in the browser and controls role-dependent actions.
sources:
  - server/api.ts
  - src/components/Avatar.tsx
  - src/components/Shell.tsx
  - src/domain/accountOpening.ts
  - src/domain/address.ts
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/domain/types.ts
  - src/pages/ApplicationPage.tsx
  - src/pages/ApplicationsPage.tsx
  - src/pages/ClientPage.tsx
  - src/pages/ClientsPage.tsx
  - src/pages/NewApplicationPage.tsx
  - src/session.tsx
behaviors:
  - id: CAP-ROLES-B01
    description: The system shows an Acting as picker with four demo roles.
    criteria:
      - given: The application is open
        when: The user opens the Acting as picker in the top bar
        then: The choices are Advisor, Supervising Principal, Operations and Tax Operations.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/domain/roles.ts
          symbols:
            - ROLE_LABELS
        - path: src/session.tsx
          symbols:
            - useSession
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B02
    description: The system starts as Advisor when no role or an unrecognized role is saved.
    criteria:
      - given: There is no saved role in local storage
        when: The application starts
        then: Acting as is set to Advisor.
      - given: Local storage contains an unrecognized role value that is not an inherited property name
        when: The application starts
        then: Acting as is set to Advisor.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - initialRole
            - ActorProvider
            - STORAGE_KEY
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B03
    description: The system saves the selected role locally and restores it on a later visit.
    criteria:
      - given: The application is open
        when: The user selects Operations and later reloads the application in the same browser
        then: Acting as is set to Operations.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - initialRole
            - STORAGE_KEY
        - path: src/components/Shell.tsx
          symbols:
            - Shell
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B04
    description: The system applies a role selection immediately to role-dependent controls.
    criteria:
      - given: A submitted application is open while acting as Advisor
        when: The user selects Operations without reloading
        then: The approval control becomes available.
      - given: An address change awaiting approval is open while acting as Advisor
        when: The user selects Supervising Principal without reloading
        then: The address-change approval control becomes available.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - useSession
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
      tests:
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ROLES-B05
    description: The top bar shows the fixed demo user's name and initials for the selected role.
    criteria:
      - given: The user selects Advisor, Supervising Principal, Operations or Tax Operations
        when: The top bar displays the selected user
        then: It shows Alex Morgan, Priya Shah, Sam Rivera or Taylor Brooks respectively, with the corresponding initials.
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
        - path: src/session.tsx
          symbols:
            - ActorProvider
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
            - initials
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B09
    description: Only the Advisor role can start an application or request an address change.
    criteria:
      - given: A user is acting as Advisor and a client has no pending address change
        when: The user opens the client or account-opening page
        then: The address-change form or the option to start an application is available.
      - given: A user is acting as Supervising Principal or Operations
        when: The user opens a client or the new-application page
        then: The page says that an Advisor is required instead of offering the corresponding form.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/domain/roles.ts
          symbols:
            - requireRole
      tests:
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
    provenance: inferred
  - id: CAP-ROLES-B10
    description: Only the current stage's approver can approve a pending address change.
    criteria:
      - given: An address change waits for Supervising Principal approval
        when: The user acts as Supervising Principal
        then: The page offers Approve address change.
      - given: An address change waits for Tax Operations
        when: The user acts as Tax Operations
        then: The page offers approval and a refusal control with a reason field.
      - given: An address change is waiting for either approver
        when: The user acts as another role
        then: The page names the required approver in a locked note instead of offering approval.
      - given: A valid approval or refusal request targets a pending change
        when: The actor does not have the current approver role
        then: The API returns 403 without changing the record.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: src/domain/address.ts
          symbols:
            - approverRole
            - canApproveAddressChange
            - approveAddressChange
            - refuseAddressChange
            - APPROVER_FOR_STATUS
        - path: server/api.ts
          symbols:
            - createApi
      tests:
        - path: src/domain/address.test.ts
          name: names the Supervising Principal as the approver of a pending move
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve first
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ROLES-B11
    description: Only Operations can approve a submitted account application.
    criteria:
      - given: An application is waiting for approval
        when: The user acts as Operations
        then: The page offers Approve and open account.
      - given: An application is waiting for approval
        when: The user acts as Advisor or Supervising Principal
        then: The page says it is waiting for Operations instead of offering approval.
    evidence:
      code:
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
        - path: src/domain/accountOpening.ts
          symbols:
            - APPLICATION_APPROVER
            - canApproveApplication
            - approveApplication
        - path: server/api.ts
          symbols:
            - createApi
      tests:
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ROLES-B12
    description: The list summaries identify work waiting for the selected approver.
    criteria:
      - given: At least one address change waits for the selected user's role
        when: The user views the Clients summary
        then: The approval count is described as waiting for the user, even if other changes wait for another role.
      - given: Address changes are waiting but none waits for the selected user's role
        when: The user views the Clients summary
        then: The note names the approver role or roles for the waiting stages.
      - given: At least one application is awaiting approval
        when: The user views the Account opening summary as Operations
        then: The review count is described as waiting for the user; other roles see it described as with Operations.
    evidence:
      code:
        - path: src/pages/ClientsPage.tsx
          symbols:
            - ClientsPage
            - approverRoleFor
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/session.tsx
          symbols:
            - useSession
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B06
    description: The API refuses a role-restricted action by the wrong role with a FORBIDDEN error naming the required role.
    criteria:
      - given: A valid actor has the wrong role for an action and the action is otherwise eligible for a role check
        when: The actor sends the write request
        then: The API returns HTTP 403 with code FORBIDDEN and a message naming the required role.
      - given: A valid non-Advisor actor sends an address-change request with an invalid address
        when: The API checks the request
        then: It returns HTTP 403 for the role rather than an address-validation error.
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
        - path: src/domain/errors.ts
          symbols:
            - DomainError
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - approveAddressChange
            - refuseAddressChange
        - path: src/domain/accountOpening.ts
          symbols:
            - submitApplication
            - approveApplication
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
            - STATUS
      tests:
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve first
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
    provenance: inferred
  - id: CAP-ROLES-B07
    description: The API validates the actor supplied with a role-restricted write request.
    criteria:
      - given: A write request has an absent actor, a blank or over-80-character trimmed name, or an unknown role
        when: The API parses the actor
        then: It rejects the request with HTTP 400 and a VALIDATION error.
      - given: A write request has an actor with a nonblank name of at most 80 characters after trimming and a known role
        when: The API parses the actor
        then: It accepts the actor for subsequent role and action checks.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - actorSchema
            - actorBodySchema
            - readActor
            - parse
            - errorResponse
            - createApi
        - path: src/domain/roles.ts
          symbols:
            - ROLE_LABELS
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B08
    description: A component cannot read the acting session outside its provider.
    criteria:
      - given: A component is rendered outside ActorProvider
        when: It calls useSession
        then: The call throws an error stating that useSession must be used inside ActorProvider.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - useSession
            - SessionContext
      tests: []
    provenance: inferred
---

# CAP-ROLES: Acting-as role selection

Users select a demo role in the top bar. The selection is remembered in the browser and controls role-dependent actions.

## Purpose

Advisors, Supervising Principals, Operations and Tax Operations staff use the role selector to act as a demo user without logging in. It lets them use and review the actions available to each role.

## Behaviors

### CAP-ROLES-B01: The system shows an Acting as picker with four demo roles.

- **Given** The application is open, **when** The user opens the Acting as picker in the top bar, **then** The choices are Advisor, Supervising Principal, Operations and Tax Operations..

Code: `src/components/Shell.tsx` (`Shell`), `src/domain/roles.ts` (`ROLE_LABELS`), `src/session.tsx` (`useSession`)

Tests: none yet

### CAP-ROLES-B02: The system starts as Advisor when no role or an unrecognized role is saved.

- **Given** There is no saved role in local storage, **when** The application starts, **then** Acting as is set to Advisor..
- **Given** Local storage contains an unrecognized role value that is not an inherited property name, **when** The application starts, **then** Acting as is set to Advisor..

Code: `src/session.tsx` (`initialRole`, `ActorProvider`, `STORAGE_KEY`), `src/domain/roles.ts` (`DEMO_USERS`)

Tests: none yet

### CAP-ROLES-B03: The system saves the selected role locally and restores it on a later visit.

- **Given** The application is open, **when** The user selects Operations and later reloads the application in the same browser, **then** Acting as is set to Operations..

Code: `src/session.tsx` (`ActorProvider`, `initialRole`, `STORAGE_KEY`), `src/components/Shell.tsx` (`Shell`)

Tests: none yet

### CAP-ROLES-B04: The system applies a role selection immediately to role-dependent controls.

- **Given** A submitted application is open while acting as Advisor, **when** The user selects Operations without reloading, **then** The approval control becomes available..
- **Given** An address change awaiting approval is open while acting as Advisor, **when** The user selects Supervising Principal without reloading, **then** The address-change approval control becomes available..

Code: `src/session.tsx` (`ActorProvider`, `useSession`), `src/components/Shell.tsx` (`Shell`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`), `src/pages/ClientPage.tsx` (`AddressChangeCard`)

Tests: `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ROLES-B05: The top bar shows the fixed demo user's name and initials for the selected role.

- **Given** The user selects Advisor, Supervising Principal, Operations or Tax Operations, **when** The top bar displays the selected user, **then** It shows Alex Morgan, Priya Shah, Sam Rivera or Taylor Brooks respectively, with the corresponding initials..

Code: `src/domain/roles.ts` (`DEMO_USERS`), `src/session.tsx` (`ActorProvider`), `src/components/Shell.tsx` (`Shell`), `src/components/Avatar.tsx` (`Avatar`, `initials`)

Tests: none yet

### CAP-ROLES-B09: Only the Advisor role can start an application or request an address change.

- **Given** A user is acting as Advisor and a client has no pending address change, **when** The user opens the client or account-opening page, **then** The address-change form or the option to start an application is available..
- **Given** A user is acting as Supervising Principal or Operations, **when** The user opens a client or the new-application page, **then** The page says that an Advisor is required instead of offering the corresponding form..

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/pages/ClientsPage.tsx` (`ClientsPage`), `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`), `server/api.ts` (`createApi`), `src/domain/roles.ts` (`requireRole`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"; `src/App.test.tsx`: "lets an advisor submit a new application"

### CAP-ROLES-B10: Only the current stage's approver can approve a pending address change.

- **Given** An address change waits for Supervising Principal approval, **when** The user acts as Supervising Principal, **then** The page offers Approve address change..
- **Given** An address change waits for Tax Operations, **when** The user acts as Tax Operations, **then** The page offers approval and a refusal control with a reason field..
- **Given** An address change is waiting for either approver, **when** The user acts as another role, **then** The page names the required approver in a locked note instead of offering approval..
- **Given** A valid approval or refusal request targets a pending change, **when** The actor does not have the current approver role, **then** The API returns 403 without changing the record..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/domain/address.ts` (`approverRole`, `canApproveAddressChange`, `approveAddressChange`, `refuseAddressChange`, `APPROVER_FOR_STATUS`), `server/api.ts` (`createApi`)

Tests: `src/domain/address.test.ts`: "names the Supervising Principal as the approver of a pending move"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve first"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ROLES-B11: Only Operations can approve a submitted account application.

- **Given** An application is waiting for approval, **when** The user acts as Operations, **then** The page offers Approve and open account..
- **Given** An application is waiting for approval, **when** The user acts as Advisor or Supervising Principal, **then** The page says it is waiting for Operations instead of offering approval..

Code: `src/pages/ApplicationPage.tsx` (`ApplicationPage`), `src/domain/accountOpening.ts` (`APPLICATION_APPROVER`, `canApproveApplication`, `approveApplication`), `server/api.ts` (`createApi`)

Tests: `src/domain/accountOpening.test.ts`: "only lets Operations approve"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B12: The list summaries identify work waiting for the selected approver.

- **Given** At least one address change waits for the selected user's role, **when** The user views the Clients summary, **then** The approval count is described as waiting for the user, even if other changes wait for another role..
- **Given** Address changes are waiting but none waits for the selected user's role, **when** The user views the Clients summary, **then** The note names the approver role or roles for the waiting stages..
- **Given** At least one application is awaiting approval, **when** The user views the Account opening summary as Operations, **then** The review count is described as waiting for the user; other roles see it described as with Operations..

Code: `src/pages/ClientsPage.tsx` (`ClientsPage`, `approverRoleFor`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/session.tsx` (`useSession`)

Tests: none yet

### CAP-ROLES-B06: The API refuses a role-restricted action by the wrong role with a FORBIDDEN error naming the required role.

- **Given** A valid actor has the wrong role for an action and the action is otherwise eligible for a role check, **when** The actor sends the write request, **then** The API returns HTTP 403 with code FORBIDDEN and a message naming the required role..
- **Given** A valid non-Advisor actor sends an address-change request with an invalid address, **when** The API checks the request, **then** It returns HTTP 403 for the role rather than an address-validation error..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`), `src/domain/errors.ts` (`DomainError`), `src/domain/address.ts` (`proposeAddressChange`, `approveAddressChange`, `refuseAddressChange`), `src/domain/accountOpening.ts` (`submitApplication`, `approveApplication`), `server/api.ts` (`createApi`, `errorResponse`, `STATUS`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"; `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve first"; `src/domain/accountOpening.test.ts`: "only lets Operations approve"

### CAP-ROLES-B07: The API validates the actor supplied with a role-restricted write request.

- **Given** A write request has an absent actor, a blank or over-80-character trimmed name, or an unknown role, **when** The API parses the actor, **then** It rejects the request with HTTP 400 and a VALIDATION error..
- **Given** A write request has an actor with a nonblank name of at most 80 characters after trimming and a known role, **when** The API parses the actor, **then** It accepts the actor for subsequent role and action checks..

Code: `server/api.ts` (`actorSchema`, `actorBodySchema`, `readActor`, `parse`, `errorResponse`, `createApi`), `src/domain/roles.ts` (`ROLE_LABELS`)

Tests: none yet

### CAP-ROLES-B08: A component cannot read the acting session outside its provider.

- **Given** A component is rendered outside ActorProvider, **when** It calls useSession, **then** The call throws an error stating that useSession must be used inside ActorProvider..

Code: `src/session.tsx` (`ActorProvider`, `useSession`, `SessionContext`)

Tests: none yet

## Business rules

- The available roles are Advisor, Supervising Principal, Operations and Tax Operations, each mapped to one fixed demo user.
- Advisor is the default when there is no saved role or the saved value is unrecognized, subject to the inherited-property issue noted below.
- Only an Advisor can submit an account application or propose an address change.
- An interstate address change requires Supervising Principal approval followed by Tax Operations approval; a submitted application requires Operations.
- The address-change API allows the current stage's approver to refuse a pending change, while the card offers refusal at the Tax Operations stage.
- Role eligibility does not override the record's state: an action may remain unavailable when the record is not awaiting that action.
- Role-restricted writes require an actor with a trimmed, nonempty name of at most 80 characters and a known role.

## Workflows

### Select and restore a role

1. Open the Acting as picker and select a role.
2. The top bar and role-dependent controls update to the corresponding demo user.
3. The browser saves the role and restores it when the application next starts.

### Act in an approval role

1. Open a record awaiting approval.
2. Select Supervising Principal or Tax Operations for the current address-change stage, or Operations for a submitted application.
3. Use the available approval or refusal control; the server checks the actor and required role.

## API

| Method | Path | Description |
| --- | --- | --- |
| POST | `/api/clients/:id/address-changes` | Shared address-change endpoint; requires an actor with the Advisor role. |
| POST | `/api/address-changes/:id/approve` | Shared address-change endpoint; approval requires the role for the current pending stage. |
| POST | `/api/address-changes/:id/refuse` | Shared address-change endpoint; refusal requires the role for the current pending stage and a reason. |
| POST | `/api/applications` | Shared account-opening endpoint; requires an actor with the Advisor role. |
| POST | `/api/applications/:id/approve` | Shared account-opening endpoint; requires an actor with the Operations role. |

## Security

- There is no login. The browser user can select any of the four demo roles.
- The API checks the role supplied in each write request but does not authenticate the actor or verify that the supplied name belongs to the role.
- A caller can construct an actor with any valid role and nonblank name; the role picker is not an authorization boundary.

## Known issues

- The saved-role check uses the in operator, which also accepts inherited property names such as toString. Such a value can produce an invalid session actor instead of falling back to Advisor.
- Role selection, persistence, actor validation and role-specific list summaries have no direct tests in the supplied test files.

## Sources

- `server/api.ts`
- `src/components/Avatar.tsx`
- `src/components/Shell.tsx`
- `src/domain/accountOpening.ts`
- `src/domain/address.ts`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/domain/types.ts`
- `src/pages/ApplicationPage.tsx`
- `src/pages/ApplicationsPage.tsx`
- `src/pages/ClientPage.tsx`
- `src/pages/ClientsPage.tsx`
- `src/pages/NewApplicationPage.tsx`
- `src/session.tsx`
