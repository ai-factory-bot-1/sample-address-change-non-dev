---
id: CAP-ROLES
title: Acting as a role
description: There is no login. Users pick Advisor, Supervising Principal or Operations in the top bar. The app remembers the choice in the browser. The chosen role decides which actions the user can take.
sources:
  - server/api.ts
  - src/components/Avatar.tsx
  - src/components/Field.tsx
  - src/components/Shell.tsx
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/domain/types.ts
  - src/session.tsx
behaviors:
  - id: CAP-ROLES-B01
    description: 'The system shows an "Acting as" picker in the top bar with the three roles: Advisor, Supervising Principal and Operations.'
    criteria:
      - given: The app is open on any page
        when: The user looks at the top bar
        then: A select labelled "Acting as" shows the current role and has the options Advisor, Supervising Principal and Operations.
      - given: The app is open
        when: The user picks a different role in the "Acting as" select
        then: The app switches to that role at once, with no page reload.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/components/Field.tsx
          symbols:
            - Select
        - path: src/domain/roles.ts
          symbols:
            - ROLE_LABELS
        - path: src/domain/types.ts
          symbols:
            - Role
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ROLES-B02
    description: The system starts as Advisor when no role has been saved, or when the saved value is not a known role.
    criteria:
      - given: Nothing is stored under the browser key "advisor-workstation.role"
        when: The app loads
        then: The role is Advisor and the picker shows Advisor.
      - given: The stored value is not Advisor, Supervising Principal or Operations (by role key)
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
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B03
    description: The system remembers the chosen role in the browser's local storage and restores it on the next visit.
    criteria:
      - given: The user picks Operations in the "Acting as" select
        when: The user reloads the app in the same browser
        then: The app starts as Operations.
      - given: The user picks a role
        when: The pick is applied
        then: The role key is written to local storage under "advisor-workstation.role".
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - initialRole
            - STORAGE_KEY
            - SessionContext
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B04
    description: The system maps each role to one fixed demo user (Alex Morgan, Priya Shah, Sam Rivera). That user is the acting person for every action and shows in the audit trail.
    criteria:
      - given: The role is Advisor
        when: The user submits an application or an address change
        then: The actor sent is Alex Morgan with role ADVISOR, and the record shows Alex Morgan as the submitter.
      - given: The role is Supervising Principal or Operations
        when: The user approves a record
        then: The actor is Priya Shah (Supervising Principal) or Sam Rivera (Operations).
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
        - path: src/domain/types.ts
          symbols:
            - Actor
            - Role
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - useSession
            - Session
      tests:
        - path: src/domain/accountOpening.test.ts
          name: submits for Operations review
    provenance: inferred
  - id: CAP-ROLES-B05
    description: The system shows the current user as a chip in the top bar, with a round initials mark and the user's name.
    criteria:
      - given: The role is Advisor
        when: The top bar renders
        then: The chip shows the initials "AM" and the name "Alex Morgan".
      - given: The user switches role
        when: The new role applies
        then: The chip shows the initials and name of the new demo user.
      - given: The chip is shown
        when: A screen reader reads the page
        then: The initials mark is hidden from it, and only the name is read.
    evidence:
      code:
        - path: src/components/Shell.tsx
          symbols:
            - Shell
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
            - initials
        - path: src/domain/roles.ts
          symbols:
            - DEMO_USERS
      tests: []
    provenance: inferred
  - id: CAP-ROLES-B06
    description: The system makes the current actor available to every screen. Screens use it to decide which actions they offer, and they send it with each write request.
    criteria:
      - given: A client has an address change waiting for approval and the role is Advisor
        when: The user switches to Supervising Principal
        then: The "Approve address change" button appears without a reload.
      - given: A component calls the session hook outside the actor provider
        when: It renders
        then: It throws the error "useSession must be used inside ActorProvider".
    evidence:
      code:
        - path: src/session.tsx
          symbols:
            - ActorProvider
            - useSession
            - SessionContext
        - path: src/components/Shell.tsx
          symbols:
            - Shell
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ROLES-B07
    description: The system rejects an action when the actor does not have the required role. It returns a FORBIDDEN error that names the missing role and the action.
    criteria:
      - given: The actor is a Supervising Principal
        when: The actor proposes an address change
        then: The system fails with the message "You need the Advisor role to propose an address change."
      - given: The actor is an Advisor
        when: The actor approves an address change
        then: The system fails with the message "You need the Supervising Principal role to approve an address change." and the API answers 403.
      - given: The actor is an Advisor
        when: The actor approves an account application
        then: The system fails with the message "You need the Operations role to approve an account application."
      - given: The actor has the wrong role and the address in the request is also invalid
        when: The actor proposes an address change through the API
        then: The API answers 403, not 400, because the role is checked before the address.
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
        - path: server/api.ts
          symbols:
            - createApi
            - STATUS
        - path: src/domain/errors.ts
          symbols:
            - DomainError
            - DomainErrorCode
      tests:
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
    provenance: inferred
  - id: CAP-ROLES-B08
    description: The system checks the shape of the actor in each write request. The name must be 1 to 80 characters after trimming, and the role must be one of the three known roles.
    criteria:
      - given: A POST request body has no actor, an empty actor name or an unknown role
        when: The API reads the actor
        then: The API answers 400 with code VALIDATION and the message "Check the highlighted fields."
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - actorSchema
            - actorBodySchema
            - createApi
            - STATUS
        - path: src/domain/roles.ts
          symbols:
            - ROLE_LABELS
        - path: src/domain/types.ts
          symbols:
            - Actor
            - Role
      tests: []
    provenance: inferred
---

# Acting as a role

There is no login. Users pick Advisor, Supervising Principal or Operations in the top bar. The app remembers the choice in the browser. The chosen role decides which actions the user can take.

## Purpose

Lets advisors, supervising principals and operations staff try the app without signing in. Each role has a fixed demo user. Business rules and API calls use that user as the acting person.

## Behaviors

### CAP-ROLES-B01: The system shows an "Acting as" picker in the top bar with the three roles: Advisor, Supervising Principal and Operations.

- **Given** The app is open on any page, **when** The user looks at the top bar, **then** A select labelled "Acting as" shows the current role and has the options Advisor, Supervising Principal and Operations..
- **Given** The app is open, **when** The user picks a different role in the "Acting as" select, **then** The app switches to that role at once, with no page reload..

Code: `src/components/Shell.tsx` (`Shell`), `src/components/Field.tsx` (`Select`), `src/domain/roles.ts` (`ROLE_LABELS`), `src/domain/types.ts` (`Role`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B02: The system starts as Advisor when no role has been saved, or when the saved value is not a known role.

- **Given** Nothing is stored under the browser key "advisor-workstation.role", **when** The app loads, **then** The role is Advisor and the picker shows Advisor..
- **Given** The stored value is not Advisor, Supervising Principal or Operations (by role key), **when** The app loads, **then** The role falls back to Advisor..

Code: `src/session.tsx` (`ActorProvider`, `initialRole`, `STORAGE_KEY`), `src/domain/roles.ts` (`DEMO_USERS`)

Tests: none yet

### CAP-ROLES-B03: The system remembers the chosen role in the browser's local storage and restores it on the next visit.

- **Given** The user picks Operations in the "Acting as" select, **when** The user reloads the app in the same browser, **then** The app starts as Operations..
- **Given** The user picks a role, **when** The pick is applied, **then** The role key is written to local storage under "advisor-workstation.role"..

Code: `src/session.tsx` (`ActorProvider`, `initialRole`, `STORAGE_KEY`, `SessionContext`)

Tests: none yet

### CAP-ROLES-B04: The system maps each role to one fixed demo user (Alex Morgan, Priya Shah, Sam Rivera). That user is the acting person for every action and shows in the audit trail.

- **Given** The role is Advisor, **when** The user submits an application or an address change, **then** The actor sent is Alex Morgan with role ADVISOR, and the record shows Alex Morgan as the submitter..
- **Given** The role is Supervising Principal or Operations, **when** The user approves a record, **then** The actor is Priya Shah (Supervising Principal) or Sam Rivera (Operations)..

Code: `src/domain/roles.ts` (`DEMO_USERS`), `src/domain/types.ts` (`Actor`, `Role`), `src/session.tsx` (`ActorProvider`, `useSession`, `Session`)

Tests: `src/domain/accountOpening.test.ts`: "submits for Operations review"

### CAP-ROLES-B05: The system shows the current user as a chip in the top bar, with a round initials mark and the user's name.

- **Given** The role is Advisor, **when** The top bar renders, **then** The chip shows the initials "AM" and the name "Alex Morgan"..
- **Given** The user switches role, **when** The new role applies, **then** The chip shows the initials and name of the new demo user..
- **Given** The chip is shown, **when** A screen reader reads the page, **then** The initials mark is hidden from it, and only the name is read..

Code: `src/components/Shell.tsx` (`Shell`), `src/components/Avatar.tsx` (`Avatar`, `initials`), `src/domain/roles.ts` (`DEMO_USERS`)

Tests: none yet

### CAP-ROLES-B06: The system makes the current actor available to every screen. Screens use it to decide which actions they offer, and they send it with each write request.

- **Given** A client has an address change waiting for approval and the role is Advisor, **when** The user switches to Supervising Principal, **then** The "Approve address change" button appears without a reload..
- **Given** A component calls the session hook outside the actor provider, **when** It renders, **then** It throws the error "useSession must be used inside ActorProvider"..

Code: `src/session.tsx` (`ActorProvider`, `useSession`, `SessionContext`), `src/components/Shell.tsx` (`Shell`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ROLES-B07: The system rejects an action when the actor does not have the required role. It returns a FORBIDDEN error that names the missing role and the action.

- **Given** The actor is a Supervising Principal, **when** The actor proposes an address change, **then** The system fails with the message "You need the Advisor role to propose an address change.".
- **Given** The actor is an Advisor, **when** The actor approves an address change, **then** The system fails with the message "You need the Supervising Principal role to approve an address change." and the API answers 403..
- **Given** The actor is an Advisor, **when** The actor approves an account application, **then** The system fails with the message "You need the Operations role to approve an account application.".
- **Given** The actor has the wrong role and the address in the request is also invalid, **when** The actor proposes an address change through the API, **then** The API answers 403, not 400, because the role is checked before the address..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`), `server/api.ts` (`createApi`, `STATUS`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `src/domain/accountOpening.test.ts`: "only lets Operations approve"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ROLES-B08: The system checks the shape of the actor in each write request. The name must be 1 to 80 characters after trimming, and the role must be one of the three known roles.

- **Given** A POST request body has no actor, an empty actor name or an unknown role, **when** The API reads the actor, **then** The API answers 400 with code VALIDATION and the message "Check the highlighted fields.".

Code: `server/api.ts` (`actorSchema`, `actorBodySchema`, `createApi`, `STATUS`), `src/domain/roles.ts` (`ROLE_LABELS`), `src/domain/types.ts` (`Actor`, `Role`)

Tests: none yet

## Business rules

- There are exactly three roles: ADVISOR (Advisor), SUPERVISING_PRINCIPAL (Supervising Principal) and OPERATIONS (Operations).
- Each role has one demo user: Alex Morgan (Advisor), Priya Shah (Supervising Principal), Sam Rivera (Operations).
- The default role is Advisor.
- The role is stored in the browser under the key "advisor-workstation.role". Only the role is stored, not the user name.
- The role check message has the form "You need the <Role label> role to <action>."
- The role mismatch error code is FORBIDDEN, which the API maps to HTTP 403.
- Pages are meant to ask the domain who may act, not compare roles themselves (rule in AGENTS.md). Some pages still compare the role directly, for example to show a locked message to non-advisors.

## Workflows

### Switch the acting role

1. The user opens the app. It starts as the stored role, or as Advisor.
2. The user picks another role in the "Acting as" select in the top bar.
3. The app saves the role to local storage and updates the acting user.
4. The user chip shows the new name and initials.
5. Screens re-render and show the actions the new role can take, or a locked note.

### Role-checked write request

1. A screen sends the current actor with a write request.
2. The API checks that the actor has a valid name and role.
3. The domain function checks that the role is the one the action needs.
4. If the role is wrong, the API answers 403 FORBIDDEN and saves nothing.
5. If the role is right, the action runs and the actor name goes into the record's history.

## API

None identified.

## Security

- There is no authentication. The role is chosen by the user in the browser, so it is a demo switch and not a security control.
- The server trusts the actor (name and role) in each POST body. Any client can claim any role.
- The server checks the role on every write action through requireRole. A request with the wrong role gets 403 and nothing is saved.
- The role is stored in local storage, which is not secret and can be edited by the user.

## Known issues

- The server never verifies the actor's name or role against a login. A caller can send any name with any valid role.
- The stored role is only checked against the DEMO_USERS keys. TODO-VERIFY: whether other code reads the stored value without this check.
- No test covers the default role, saving the role to local storage, restoring it on reload, the user chip, or the API's check of the actor body.

## Sources

- `server/api.ts`
- `src/components/Avatar.tsx`
- `src/components/Field.tsx`
- `src/components/Shell.tsx`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/domain/types.ts`
- `src/session.tsx`
