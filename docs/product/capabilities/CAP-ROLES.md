---
id: CAP-ROLES
title: Acting-as role selection
description: There is no login. Users pick Advisor, Supervising Principal, Operations or Tax Operations in the top bar. The browser remembers the choice, and the chosen role decides which actions the app allows.
sources:
  - server/api.ts
  - src/components/Avatar.tsx
  - src/components/Shell.tsx
  - src/domain/address.ts
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/session.tsx
behaviors:
  - id: CAP-ROLES-B01
    description: The top-bar 'Acting as' picker offers four roles.
    criteria:
      - given: Any page is open
        when: The user opens the 'Acting as' picker
        then: It offers Advisor, Supervising Principal, Operations and Tax Operations, with the current role selected.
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
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ROLES-B02
    description: The system starts as Advisor when no valid role has been saved in the browser.
    criteria:
      - given: Nothing is stored under the browser key advisor-workstation.role
        when: The app loads
        then: The acting role is Advisor and the user is Alex Morgan.
      - given: The stored value is not a known demo-user role
        when: The app loads
        then: The role falls back to Advisor.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - initialRole
            - STORAGE_KEY
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
      tests:
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
    provenance: inferred
  - id: CAP-ROLES-B03
    description: The system saves the chosen role in local storage and restores it on the next visit.
    criteria:
      - given: The user is acting as Advisor
        when: They choose Operations or Tax Operations
        then: The chosen role is written under advisor-workstation.role.
      - given: A valid role, including Tax Operations, is stored
        when: The app is reloaded
        then: The app opens with that role selected.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - setRole
            - initialRole
            - STORAGE_KEY
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B04
    description: A role change takes effect at once without a reload.
    criteria:
      - given: A client page has a change waiting for principal approval
        when: The user switches to Supervising Principal
        then: The page re-renders with the 'Approve address change' button.
      - given: A client page has a change waiting for tax review
        when: The user switches to Tax Operations
        then: The page re-renders with the 'Approve address change' button.
      - given: An application waiting for approval is open
        when: The user switches to Operations
        then: The 'Approve and open account' button is available.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - SessionContext
            - useSession
            - Session
        - path: src/components/Shell.tsx
          symbols:
            - Shell
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ROLES-B05
    description: The top bar shows the name and initials of the fixed demo user for each role.
    criteria:
      - given: The role is Advisor, Supervising Principal, Operations or Tax Operations
        when: The top bar renders
        then: The user chip shows Alex Morgan, Priya Shah, Sam Rivera or Taylor Brooks respectively, with an initials avatar.
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
            - initials
        - path: src/session.tsx
          symbols:
            - ActorProvider
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B06
    description: The system refuses role-restricted actions from the wrong role, with a conflict for an address approver acting at the wrong stage.
    criteria:
      - given: An actor lacks the role required by a role-restricted action
        when: The action checks the role
        then: It raises FORBIDDEN with 'You need the <Role label> role to <action>.'
      - given: An Advisor tries to approve an address change
        when: The API receives the request
        then: It answers 403.
      - given: A Supervising Principal tries to propose an invalid address
        when: The request is sent
        then: The API answers 403, not 400, because the role is checked before address validation.
      - given: A principal or tax approver requests an address approval at the other approver's stage
        when: The API receives the request
        then: It answers 409 CONFLICT.
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: src/domain/errors.ts
          symbols:
            - DomainError
            - DomainErrorCode
        - path: server/api.ts
          symbols:
            - createApi
            - STATUS
      tests:
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
    provenance: inferred
  - id: CAP-ROLES-B07
    description: The system validates the actor's name and known role on write requests.
    criteria:
      - given: A POST actor has an empty name or an unknown role
        when: The API parses the request
        then: It answers 400 VALIDATION with 'Check the highlighted fields.'
      - given: A POST actor has a trimmed name of 1 to 80 characters and a known role, including TAX_OPERATIONS
        when: The API parses the request
        then: The actor is accepted for further action-specific checks.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - actorSchema
            - actorBodySchema
            - parse
            - createApi
        - path: src/domain/roles.ts
          symbols:
            - ROLE_LABELS
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ROLES-B08
    description: The system throws an error if a component reads the session outside the session provider.
    criteria:
      - given: A component calls useSession without ActorProvider above it
        when: It renders
        then: An error "useSession must be used inside ActorProvider" is thrown.
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - useSession
            - ActorProvider
            - SessionContext
      tests: []
    provenance: inferred
---

# Acting-as role selection

There is no login. Users pick Advisor, Supervising Principal, Operations or Tax Operations in the top bar. The browser remembers the choice, and the chosen role decides which actions the app allows.

## Purpose

Lets demo users act as an Advisor, Supervising Principal, Operations or Tax Operations without signing in. The chosen role is sent as the actor on every write, so each role only gets the actions it is allowed.

## Behaviors

### CAP-ROLES-B01: The top-bar 'Acting as' picker offers four roles.

- **Given** Any page is open, **when** The user opens the 'Acting as' picker, **then** It offers Advisor, Supervising Principal, Operations and Tax Operations, with the current role selected..

Code: `src/components/Shell.tsx` (`Shell`), `src/domain/roles.ts` (`ROLE_LABELS`), `src/session.tsx` (`useSession`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B02: The system starts as Advisor when no valid role has been saved in the browser.

- **Given** Nothing is stored under the browser key advisor-workstation.role, **when** The app loads, **then** The acting role is Advisor and the user is Alex Morgan..
- **Given** The stored value is not a known demo-user role, **when** The app loads, **then** The role falls back to Advisor..

Code: `src/session.tsx` (`ActorProvider`, `initialRole`, `STORAGE_KEY`), `src/domain/roles.ts` (`DEMO_USERS`)

Tests: `src/App.test.tsx`: "lets an advisor submit a new application"

### CAP-ROLES-B03: The system saves the chosen role in local storage and restores it on the next visit.

- **Given** The user is acting as Advisor, **when** They choose Operations or Tax Operations, **then** The chosen role is written under advisor-workstation.role..
- **Given** A valid role, including Tax Operations, is stored, **when** The app is reloaded, **then** The app opens with that role selected..

Code: `src/session.tsx` (`ActorProvider`, `setRole`, `initialRole`, `STORAGE_KEY`), `src/components/Shell.tsx` (`Shell`), `src/domain/roles.ts` (`DEMO_USERS`)

Tests: none yet

### CAP-ROLES-B04: A role change takes effect at once without a reload.

- **Given** A client page has a change waiting for principal approval, **when** The user switches to Supervising Principal, **then** The page re-renders with the 'Approve address change' button..
- **Given** A client page has a change waiting for tax review, **when** The user switches to Tax Operations, **then** The page re-renders with the 'Approve address change' button..
- **Given** An application waiting for approval is open, **when** The user switches to Operations, **then** The 'Approve and open account' button is available..

Code: `src/session.tsx` (`ActorProvider`, `SessionContext`, `useSession`, `Session`), `src/components/Shell.tsx` (`Shell`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B05: The top bar shows the name and initials of the fixed demo user for each role.

- **Given** The role is Advisor, Supervising Principal, Operations or Tax Operations, **when** The top bar renders, **then** The user chip shows Alex Morgan, Priya Shah, Sam Rivera or Taylor Brooks respectively, with an initials avatar..

Code: `src/domain/roles.ts` (`DEMO_USERS`), `src/components/Shell.tsx` (`Shell`), `src/components/Avatar.tsx` (`Avatar`, `initials`), `src/session.tsx` (`ActorProvider`)

Tests: none yet

### CAP-ROLES-B06: The system refuses role-restricted actions from the wrong role, with a conflict for an address approver acting at the wrong stage.

- **Given** An actor lacks the role required by a role-restricted action, **when** The action checks the role, **then** It raises FORBIDDEN with 'You need the <Role label> role to <action>.'.
- **Given** An Advisor tries to approve an address change, **when** The API receives the request, **then** It answers 403..
- **Given** A Supervising Principal tries to propose an invalid address, **when** The request is sent, **then** The API answers 403, not 400, because the role is checked before address validation..
- **Given** A principal or tax approver requests an address approval at the other approver's stage, **when** The API receives the request, **then** It answers 409 CONFLICT..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`), `src/domain/address.ts` (`approveAddressChange`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `server/api.ts` (`createApi`, `STATUS`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `src/domain/accountOpening.test.ts`: "only lets Operations approve"

### CAP-ROLES-B07: The system validates the actor's name and known role on write requests.

- **Given** A POST actor has an empty name or an unknown role, **when** The API parses the request, **then** It answers 400 VALIDATION with 'Check the highlighted fields.'.
- **Given** A POST actor has a trimmed name of 1 to 80 characters and a known role, including TAX_OPERATIONS, **when** The API parses the request, **then** The actor is accepted for further action-specific checks..

Code: `server/api.ts` (`actorSchema`, `actorBodySchema`, `parse`, `createApi`), `src/domain/roles.ts` (`ROLE_LABELS`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ROLES-B08: The system throws an error if a component reads the session outside the session provider.

- **Given** A component calls useSession without ActorProvider above it, **when** It renders, **then** An error "useSession must be used inside ActorProvider" is thrown..

Code: `src/session.tsx` (`useSession`, `ActorProvider`, `SessionContext`)

Tests: none yet

## Business rules

- There are four roles: ADVISOR (Advisor), SUPERVISING_PRINCIPAL (Supervising Principal), OPERATIONS (Operations) and TAX_OPERATIONS (Tax Operations).
- Each role has one demo user: Alex Morgan (Advisor), Priya Shah (Supervising Principal), Sam Rivera (Operations) and Taylor Brooks (Tax Operations).
- The default role is Advisor.
- The role is kept in local storage under advisor-workstation.role. The sidebar-collapsed setting in Shell uses a separate key and is not part of this capability.
- Action-specific role checks live in the relevant capabilities. Address approval distinguishes an approver acting at the wrong stage from other wrong roles.
- The role check runs before field validation on role-restricted submissions.

## Workflows

### Switch the acting role

1. The user opens the 'Acting as' select in the top bar.
2. The user chooses Advisor, Supervising Principal, Operations or Tax Operations.
3. The session saves the role in local storage and updates the acting user.
4. The top bar shows the new user's name and avatar.
5. Pages re-render and show or lock their actions for the new role.

### First visit

1. The app loads and reads advisor-workstation.role from local storage.
2. If the value is missing or not a demo-user role, the role is Advisor.
3. The picker shows the current role.

## API

None identified.

## Security

- There is no authentication. The role is picked in the browser and sent in the request body as actor { name, role }. This is demo behavior only.
- The server enforces roles per action with requireRole and answers 403 FORBIDDEN on a mismatch, but it trusts the role and name the client sends.
- The actor name is only checked for length (1 to 80 characters after trimming). It is not matched to the role.
- Actor and role checks happen on the server, so hiding a button in the UI is not the only protection.

## Known issues

- The role is client-asserted: anyone can send any actor in an API request. TODO-VERIFY: whether this is accepted for the demo only.
- initialRole uses `stored in DEMO_USERS`, which also matches inherited object keys such as "toString". A tampered local-storage value could set an invalid role and break DEMO_USERS lookups.
- Reading and writing local storage in session.tsx and Shell.tsx has no error handling, so a browser that blocks storage could fail.
- There are no tests aimed directly at the picker, its persistence or the default role. It is only exercised indirectly in src/App.test.tsx.

## Sources

- `server/api.ts`
- `src/components/Avatar.tsx`
- `src/components/Shell.tsx`
- `src/domain/address.ts`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/session.tsx`
