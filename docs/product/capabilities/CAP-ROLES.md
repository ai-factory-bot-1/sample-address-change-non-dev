---
id: CAP-ROLES
title: Acting-as role selection
description: There is no login. Users pick Advisor, Supervising Principal, Operations or Tax Operations in the top bar. The browser remembers the choice, and the chosen role decides which actions the app allows.
sources:
  - server/api.ts
  - src/components/Avatar.tsx
  - src/components/Shell.tsx
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/session.tsx
behaviors:
  - id: CAP-ROLES-B01
    description: The system shows an 'Acting as' picker with Advisor, Supervising Principal, Operations and Tax Operations.
    criteria:
      - given: Any page is open
        when: The user looks at the top bar
        then: The 'Acting as' select offers all four roles and shows the current selection.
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
    description: The system starts as Advisor when no valid role has been saved.
    criteria:
      - given: Nothing is stored under advisor-workstation.role
        when: The app loads
        then: The acting role is Advisor and the user is Alex Morgan.
      - given: The stored value is not an own role key in the demo-user table, including an inherited object key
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
    description: The system saves the chosen role in local storage and restores it on reload.
    criteria:
      - given: The role picker is available
        when: The user chooses Tax Operations or another valid role
        then: The choice is written under advisor-workstation.role.
      - given: A valid role is stored
        when: The app reloads
        then: That role is selected.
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
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B04
    description: The system applies a role change at once, without a reload, and every page reads the new role from the session.
    criteria:
      - given: A client page with a pending address change is open as Advisor
        when: The user picks Supervising Principal
        then: The page re-renders and the "Approve address change" button is available.
      - given: An application waiting for approval is open as Advisor
        when: The user picks Operations
        then: The "Approve and open account" button is available.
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
    description: The top bar shows the fixed demo user's name and initials for the acting role.
    criteria:
      - given: The acting role is Advisor, Supervising Principal, Operations or Tax Operations
        when: The top bar renders
        then: It shows Alex Morgan, Priya Shah, Sam Rivera or Taylor Brooks respectively, with an initials avatar.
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
    description: The system refuses an action when the acting role is not the one the action requires, with a FORBIDDEN error that names the needed role.
    criteria:
      - given: The actor's role is not the required role
        when: A role-restricted action runs
        then: A FORBIDDEN error is raised with the message "You need the <Role label> role to <action>."
      - given: An Advisor tries to approve an address change through the API
        when: The request is sent
        then: The API answers 403.
      - given: A Supervising Principal tries to propose an address change with an invalid address
        when: The request is sent
        then: The API answers 403, not 400, because the role is checked before the address is validated.
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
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
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
    provenance: inferred
  - id: CAP-ROLES-B07
    description: The system checks that an actor sent with a write has a name and a known role.
    criteria:
      - given: A POST body has an actor with an empty name or an unknown role
        when: The API parses the request
        then: It returns 400 VALIDATION with 'Check the highlighted fields.'.
      - given: A POST body has a trimmed actor name of 1 to 80 characters and one of the four known roles
        when: The API parses the request
        then: The actor is accepted for subsequent action checks.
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
      tests: []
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

Lets demo users act as an Advisor, Supervising Principal, Operations or Tax Operations without signing in. The chosen role is sent as the actor on writes, so each role only gets the actions it is allowed.

## Behaviors

### CAP-ROLES-B01: The system shows an 'Acting as' picker with Advisor, Supervising Principal, Operations and Tax Operations.

- **Given** Any page is open, **when** The user looks at the top bar, **then** The 'Acting as' select offers all four roles and shows the current selection..

Code: `src/components/Shell.tsx` (`Shell`), `src/domain/roles.ts` (`ROLE_LABELS`), `src/session.tsx` (`useSession`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B02: The system starts as Advisor when no valid role has been saved.

- **Given** Nothing is stored under advisor-workstation.role, **when** The app loads, **then** The acting role is Advisor and the user is Alex Morgan..
- **Given** The stored value is not an own role key in the demo-user table, including an inherited object key, **when** The app loads, **then** The role falls back to Advisor..

Code: `src/session.tsx` (`ActorProvider`, `initialRole`, `STORAGE_KEY`), `src/domain/roles.ts` (`DEMO_USERS`)

Tests: `src/App.test.tsx`: "lets an advisor submit a new application"

### CAP-ROLES-B03: The system saves the chosen role in local storage and restores it on reload.

- **Given** The role picker is available, **when** The user chooses Tax Operations or another valid role, **then** The choice is written under advisor-workstation.role..
- **Given** A valid role is stored, **when** The app reloads, **then** That role is selected..

Code: `src/session.tsx` (`ActorProvider`, `setRole`, `initialRole`, `STORAGE_KEY`), `src/components/Shell.tsx` (`Shell`)

Tests: none yet

### CAP-ROLES-B04: The system applies a role change at once, without a reload, and every page reads the new role from the session.

- **Given** A client page with a pending address change is open as Advisor, **when** The user picks Supervising Principal, **then** The page re-renders and the "Approve address change" button is available..
- **Given** An application waiting for approval is open as Advisor, **when** The user picks Operations, **then** The "Approve and open account" button is available..

Code: `src/session.tsx` (`ActorProvider`, `SessionContext`, `useSession`, `Session`), `src/components/Shell.tsx` (`Shell`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B05: The top bar shows the fixed demo user's name and initials for the acting role.

- **Given** The acting role is Advisor, Supervising Principal, Operations or Tax Operations, **when** The top bar renders, **then** It shows Alex Morgan, Priya Shah, Sam Rivera or Taylor Brooks respectively, with an initials avatar..

Code: `src/domain/roles.ts` (`DEMO_USERS`), `src/components/Shell.tsx` (`Shell`), `src/components/Avatar.tsx` (`Avatar`, `initials`), `src/session.tsx` (`ActorProvider`)

Tests: none yet

### CAP-ROLES-B06: The system refuses an action when the acting role is not the one the action requires, with a FORBIDDEN error that names the needed role.

- **Given** The actor's role is not the required role, **when** A role-restricted action runs, **then** A FORBIDDEN error is raised with the message "You need the <Role label> role to <action>.".
- **Given** An Advisor tries to approve an address change through the API, **when** The request is sent, **then** The API answers 403..
- **Given** A Supervising Principal tries to propose an address change with an invalid address, **when** The request is sent, **then** The API answers 403, not 400, because the role is checked before the address is validated..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `server/api.ts` (`createApi`, `STATUS`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"; `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `src/domain/accountOpening.test.ts`: "only lets Operations approve"

### CAP-ROLES-B07: The system checks that an actor sent with a write has a name and a known role.

- **Given** A POST body has an actor with an empty name or an unknown role, **when** The API parses the request, **then** It returns 400 VALIDATION with 'Check the highlighted fields.'..
- **Given** A POST body has a trimmed actor name of 1 to 80 characters and one of the four known roles, **when** The API parses the request, **then** The actor is accepted for subsequent action checks..

Code: `server/api.ts` (`actorSchema`, `actorBodySchema`, `parse`, `createApi`), `src/domain/roles.ts` (`ROLE_LABELS`)

Tests: none yet

### CAP-ROLES-B08: The system throws an error if a component reads the session outside the session provider.

- **Given** A component calls useSession without ActorProvider above it, **when** It renders, **then** An error "useSession must be used inside ActorProvider" is thrown..

Code: `src/session.tsx` (`useSession`, `ActorProvider`, `SessionContext`)

Tests: none yet

## Business rules

- There are four roles: ADVISOR, SUPERVISING_PRINCIPAL, OPERATIONS and TAX_OPERATIONS.
- Each role has one demo user: Alex Morgan, Priya Shah, Sam Rivera and Taylor Brooks respectively.
- The default role is Advisor.
- The role is kept in local storage under advisor-workstation.role. The sidebar-collapsed setting uses a separate key.
- Role-restricted actions are checked by domain role helpers. The relevant capabilities describe which roles can act.
- The role check runs before field validation on role-restricted writes.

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
- Reading and writing local storage in session.tsx and Shell.tsx has no error handling, so a browser that blocks storage could fail.
- There are no tests aimed directly at the picker, its persistence or the default role. It is exercised indirectly in src/App.test.tsx.

## Sources

- `server/api.ts`
- `src/components/Avatar.tsx`
- `src/components/Shell.tsx`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/session.tsx`
