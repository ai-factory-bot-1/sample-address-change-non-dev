---
id: CAP-ADDRESS
title: Client address changes
description: An advisor changes a client's mailing address. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval. Each change keeps an append-only history.
sources:
  - server/api.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/api/useResource.ts
  - src/components/AddressFields.tsx
  - src/components/Avatar.tsx
  - src/components/Field.tsx
  - src/components/History.tsx
  - src/components/Notice.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Steps.tsx
  - src/domain/address.ts
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/domain/types.ts
  - src/domain/validation.ts
  - src/format.ts
  - src/pages/ClientPage.tsx
behaviors:
  - id: CAP-ADDRESS-B01
    description: The system makes a same-state address change effective immediately when an Advisor submits it, and it flags no documents.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The Advisor submits a valid new NJ address
        then: The API returns 201. The client's effective address is the new address. The change has status EFFECTIVE, changesState false and no flagged documents. No change is pending for the client.
      - given: A same-state change was just submitted on the client page
        when: The server responds
        then: The page shows the toast "Address updated" and the notice "The new address is effective.". The form is cleared.
      - given: A same-state change has been recorded
        when: The change history is read
        then: 'It holds two entries: "Address change requested" by the Advisor and "Address effective" by System, with the detail "Same-state change. The new address is effective immediately."'
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - changesState
            - formatAddress
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
      tests:
        - path: server/api.test.ts
          name: makes a same-state change effective at once and leaves nothing pending
        - path: src/domain/address.test.ts
          name: makes a same-state address effective immediately
    provenance: inferred
  - id: CAP-ADDRESS-B02
    description: The system holds a move to another state as PENDING_PRINCIPAL_APPROVAL, flags two tax documents, and keeps the current address in effect until approval.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The Advisor submits a valid NY address
        then: The API returns 201. The change (for example AC-2) has status PENDING_PRINCIPAL_APPROVAL and changesState true. Its flagged documents are "State tax residency certification" and "State withholding election form". The client's effective address is still the NJ address.
      - given: A state change is pending
        when: The client list is requested
        then: That client carries pendingChangeStatus PENDING_PRINCIPAL_APPROVAL. A client with no pending change has no pendingChangeStatus.
      - given: A state change was just submitted on the client page
        when: The server responds
        then: The page shows the toast "Change AC-n submitted" and the info notice "The state changes, so a Supervising Principal must approve this change. The current address stays effective until then."
      - given: A state change has been recorded
        when: The change history is read
        then: It holds "Address change requested" by the Advisor and "Sent for approval" by System, with the detail "State changes from NJ to NY. Supervising Principal approval required."
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - STATE_CHANGE_DOCUMENTS
            - changesState
            - isPending
            - approverRole
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/api/contract.ts
          symbols:
            - ClientSummary
            - ClientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
            - approverLabel
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/domain/address.test.ts
          name: holds a change of state for Supervising Principal approval and flags tax documents
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B03
    description: The system lets the Supervising Principal approve a pending change, which makes the proposed address effective and adds to the history.
    criteria:
      - given: A change is PENDING_PRINCIPAL_APPROVAL and the actor is a Supervising Principal
        when: The Principal approves it
        then: The API returns 200. The change status is EFFECTIVE and the client's effective address is the proposed address.
      - given: A pending change is approved
        when: The history is read
        then: 'The actions in order are: "Address change requested", "Sent for approval", "Approved", "Address effective".'
      - given: The Principal clicks "Approve address change" on the client page
        when: The approval succeeds
        then: The page shows the toast "Change AC-n approved", the notice "Approved. The new address is effective." and the new address in the mailing address card.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
            - isPending
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - ClientPage
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/address.test.ts
          name: makes the new address effective when the Supervising Principal approves
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B04
    description: The system rejects a proposed address that fails validation and returns one message per field. Nothing is saved.
    criteria:
      - given: An Advisor submits an address whose ZIP code is not 5 digits
        when: The API validates the body
        then: It returns 400 VALIDATION with the field "proposedAddress.postalCode" set to "Enter a 5-digit ZIP code". The client has no new address change.
      - given: An address has an unknown state and a ZIP code that is not 5 digits
        when: It is validated with addressSchema
        then: Both state and postalCode are reported. The messages include "Choose a US state". An empty street gives "Enter the street address" and an empty city gives "Enter the city".
      - given: A lowercase state such as "ny" is submitted
        when: It is validated
        then: The state is trimmed and stored in upper case ("NY").
      - given: An Advisor submits the empty address form on the client page
        when: The server returns field errors
        then: The messages "Enter the street address" and "Enter a 5-digit ZIP code" show next to their fields. Focus moves to the first invalid field.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - addressSchema
            - US_STATES
        - path: src/domain/validation.ts
          symbols:
            - toFieldErrors
        - path: src/domain/errors.ts
          symbols:
            - DomainError
            - DomainErrorCode
        - path: server/api.ts
          symbols:
            - parse
            - proposeBodySchema
            - errorResponse
            - STATUS
        - path: src/components/AddressFields.tsx
          symbols:
            - AddressFields
            - EMPTY_ADDRESS
        - path: src/components/Field.tsx
          symbols:
            - Field
            - Select
            - describedBy
            - useFocusFirstError
        - path: src/api/client.ts
          symbols:
            - ApiError
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
      tests:
        - path: server/api.test.ts
          name: returns field errors for an invalid address and saves nothing
        - path: src/domain/address.test.ts
          name: accepts a US address and upper-cases the state
        - path: src/domain/address.test.ts
          name: rejects an unknown state and a non 5-digit ZIP
        - path: src/App.test.tsx
          name: shows field errors from the server
    provenance: inferred
  - id: CAP-ADDRESS-B05
    description: The system rejects a change to the address the client already has, ignoring case and extra spaces.
    criteria:
      - given: A client's effective address is 41 Nassau Street, Princeton, NJ 08542
        when: An Advisor submits the same address with different case or spacing, such as city " princeton "
        then: The request fails with a VALIDATION error "This is already the client’s mailing address." and nothing is saved.
      - given: A proposed state differs from the current state only in case or spaces, such as " nj " and "NJ"
        when: The states are compared
        then: They count as the same state, so the change is not a state change.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - sameAddress
            - changesState
            - proposeAddressChange
      tests:
        - path: src/domain/address.test.ts
          name: rejects a change to the address the client already has
        - path: src/domain/address.test.ts
          name: compares states without case or spaces
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system lets only an Advisor propose an address change, and it checks the role before it validates the address.
    criteria:
      - given: The actor is a Supervising Principal
        when: They post an address change, even with an invalid address
        then: The API returns 403 FORBIDDEN with "You need the Advisor role to propose an address change." It does not return 400.
      - given: The actor on the client page is not an Advisor
        when: The page renders
        then: "The form is replaced by a locked note: \"Only an Advisor can change a client's address. Switch to Advisor in the top bar.\""
    evidence:
      code:
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
            - DEMO_USERS
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - readActor
            - actorSchema
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/components/PageState.tsx
          symbols:
            - Locked
      tests:
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
    provenance: inferred
  - id: CAP-ADDRESS-B07
    description: The system lets only a Supervising Principal approve an address change, and it shows the approve action only to that role.
    criteria:
      - given: A change is pending and the actor is an Advisor
        when: They post the approval
        then: The API returns 403 FORBIDDEN with "You need the Supervising Principal role to approve an address change." The change stays pending.
      - given: A change is pending and the current role is not Supervising Principal
        when: The change card shows
        then: There is no approve button. A locked note reads "Waiting for a Supervising Principal. Switch role in the top bar to approve." The Principal-approval step caption is "Waiting for approval".
      - given: A change is pending and the current role is Supervising Principal
        when: The change card shows
        then: The card shows "Approve this change?" and the button "Approve address change". The step caption is "Needs you".
      - given: An approval request fails
        when: The server returns an error
        then: The error message shows in an error notice on the card.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - canApproveAddressChange
            - approverRole
            - approveAddressChange
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - changeSteps
            - approverLabel
        - path: src/components/PageState.tsx
          symbols:
            - Locked
        - path: src/components/Notice.tsx
          symbols:
            - Notice
      tests:
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: src/domain/address.test.ts
          name: names the Supervising Principal as the approver of a pending move
    provenance: inferred
  - id: CAP-ADDRESS-B08
    description: The system allows one waiting address change per client and refuses to approve a change that is not waiting.
    criteria:
      - given: A client already has a change waiting for approval
        when: An Advisor submits another change
        then: 'The API returns 409 CONFLICT: "This client already has an address change waiting for approval."'
      - given: A change is already EFFECTIVE
        when: A Supervising Principal approves it again
        then: The request fails with CONFLICT "This address change is not waiting for approval." and the history does not change.
      - given: A client has a pending change and the actor is an Advisor on the client page
        when: The page renders
        then: The form is replaced by a locked note naming the pending change. The mailing address card shows "Change AC-n is waiting for approval. This address stays in effect until then."
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - approveAddressChange
            - isPending
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
      tests:
        - path: server/api.test.ts
          name: refuses a second change while one is pending (409)
        - path: src/domain/address.test.ts
          name: refuses a second change while one is pending
        - path: src/domain/address.test.ts
          name: refuses to approve a change twice
    provenance: inferred
  - id: CAP-ADDRESS-B09
    description: The system returns 404 for an unknown client or address change, and the client page shows an error with a way back.
    criteria:
      - given: No client has the ID C-9999
        when: GET /api/clients/C-9999 is called
        then: The API returns 404 NOT_FOUND.
      - given: No address change has the ID in an approve request
        when: The approval is posted
        then: The API returns 404 with "Address change not found."
      - given: The client page cannot load a client
        when: The page renders
        then: It shows the error message and a "Back to clients" link. While loading it shows the placeholder "Loading client…".
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - clientView
            - createApi
            - errorResponse
            - STATUS
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/components/PageState.tsx
          symbols:
            - PageError
            - PageLoading
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
      tests:
        - path: server/api.test.ts
          name: returns 404 for an unknown client
    provenance: inferred
  - id: CAP-ADDRESS-B10
    description: The system shows a client's profile, current mailing address and address changes, newest first, with progress steps, was/new addresses, flagged documents and history.
    criteria:
      - given: A client has address changes
        when: The client page opens
        then: It shows the client ID, account number, account type, email and client-since date. It shows the effective address (testid "effective-address"). The "Address changes" section lists each change as an article named "Address change AC-n", newest first, with a count.
      - given: A change moves the client to another state
        when: Its card shows
        then: The title is "Move to another state". It shows the "Requested", "Principal approval" and "In effect" steps, the "Was" and "New" addresses, the flagged document names under "Tax documents that may be affected", the "Awaiting approval" badge while pending, and the audit history oldest first.
      - given: A same-state change is effective
        when: Its card shows
        then: The title is "Same-state change". It has no Principal approval step, and the In effect caption is "No approval needed".
      - given: A client has no address changes
        when: The page renders
        then: It shows the empty state "No address changes yet".
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeCard
            - changeSteps
        - path: src/components/Steps.tsx
          symbols:
            - Steps
            - Step
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/components/Avatar.tsx
          symbols:
            - Avatar
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
        - path: src/format.ts
          symbols:
            - formatDate
            - formatDateTime
        - path: src/api/contract.ts
          symbols:
            - ClientView
        - path: src/domain/types.ts
          symbols:
            - Client
            - AddressChange
            - AddressChangeStatus
            - AuditEvent
        - path: server/api.ts
          symbols:
            - clientView
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ADDRESS-B11
    description: The system tells the Advisor what will happen to a change before they submit it.
    criteria:
      - given: No state is chosen in the address form
        when: The form shows
        then: The hint reads "A move to another state needs Supervising Principal approval."
      - given: The chosen state differs from the current state
        when: The hint updates
        then: It reads "Moves from <current> to <new>. This change waits for approval before it takes effect."
      - given: The chosen state equals the current state
        when: The hint updates
        then: It reads "Stays in <state>. This change takes effect as soon as you submit."
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/domain/address.ts
          symbols:
            - changesState
        - path: src/components/AddressFields.tsx
          symbols:
            - AddressFields
      tests: []
    provenance: inferred
---

# Client address changes

An advisor changes a client's mailing address. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval. Each change keeps an append-only history.

## Purpose

Advisors use it to keep a client's mailing address current. Supervising Principals use it to approve moves to another state before the new address takes effect. It shows who requested and approved each change and which tax documents may be affected.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately when an Advisor submits it, and it flags no documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The Advisor submits a valid new NJ address, **then** The API returns 201. The client's effective address is the new address. The change has status EFFECTIVE, changesState false and no flagged documents. No change is pending for the client..
- **Given** A same-state change was just submitted on the client page, **when** The server responds, **then** The page shows the toast "Address updated" and the notice "The new address is effective.". The form is cleared..
- **Given** A same-state change has been recorded, **when** The change history is read, **then** It holds two entries: "Address change requested" by the Advisor and "Address effective" by System, with the detail "Same-state change. The new address is effective immediately.".

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "makes a same-state address effective immediately"

### CAP-ADDRESS-B02: The system holds a move to another state as PENDING_PRINCIPAL_APPROVAL, flags two tax documents, and keeps the current address in effect until approval.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The Advisor submits a valid NY address, **then** The API returns 201. The change (for example AC-2) has status PENDING_PRINCIPAL_APPROVAL and changesState true. Its flagged documents are "State tax residency certification" and "State withholding election form". The client's effective address is still the NJ address..
- **Given** A state change is pending, **when** The client list is requested, **then** That client carries pendingChangeStatus PENDING_PRINCIPAL_APPROVAL. A client with no pending change has no pendingChangeStatus..
- **Given** A state change was just submitted on the client page, **when** The server responds, **then** The page shows the toast "Change AC-n submitted" and the info notice "The state changes, so a Supervising Principal must approve this change. The current address stays effective until then.".
- **Given** A state change has been recorded, **when** The change history is read, **then** It holds "Address change requested" by the Advisor and "Sent for approval" by System, with the detail "State changes from NJ to NY. Supervising Principal approval required.".

Code: `src/domain/address.ts` (`proposeAddressChange`, `STATE_CHANGE_DOCUMENTS`, `changesState`, `isPending`, `approverRole`), `server/api.ts` (`createApi`, `clientView`), `src/api/contract.ts` (`ClientSummary`, `ClientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `approverLabel`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: The system lets the Supervising Principal approve a pending change, which makes the proposed address effective and adds to the history.

- **Given** A change is PENDING_PRINCIPAL_APPROVAL and the actor is a Supervising Principal, **when** The Principal approves it, **then** The API returns 200. The change status is EFFECTIVE and the client's effective address is the proposed address..
- **Given** A pending change is approved, **when** The history is read, **then** The actions in order are: "Address change requested", "Sent for approval", "Approved", "Address effective"..
- **Given** The Principal clicks "Approve address change" on the client page, **when** The approval succeeds, **then** The page shows the toast "Change AC-n approved", the notice "Approved. The new address is effective." and the new address in the mailing address card..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `ClientPage`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "makes the new address effective when the Supervising Principal approves"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system rejects a proposed address that fails validation and returns one message per field. Nothing is saved.

- **Given** An Advisor submits an address whose ZIP code is not 5 digits, **when** The API validates the body, **then** It returns 400 VALIDATION with the field "proposedAddress.postalCode" set to "Enter a 5-digit ZIP code". The client has no new address change..
- **Given** An address has an unknown state and a ZIP code that is not 5 digits, **when** It is validated with addressSchema, **then** Both state and postalCode are reported. The messages include "Choose a US state". An empty street gives "Enter the street address" and an empty city gives "Enter the city"..
- **Given** A lowercase state such as "ny" is submitted, **when** It is validated, **then** The state is trimmed and stored in upper case ("NY")..
- **Given** An Advisor submits the empty address form on the client page, **when** The server returns field errors, **then** The messages "Enter the street address" and "Enter a 5-digit ZIP code" show next to their fields. Focus moves to the first invalid field..

Code: `src/domain/address.ts` (`addressSchema`, `US_STATES`), `src/domain/validation.ts` (`toFieldErrors`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `server/api.ts` (`parse`, `proposeBodySchema`, `errorResponse`, `STATUS`), `src/components/AddressFields.tsx` (`AddressFields`, `EMPTY_ADDRESS`), `src/components/Field.tsx` (`Field`, `Select`, `describedBy`, `useFocusFirstError`), `src/api/client.ts` (`ApiError`), `src/pages/ClientPage.tsx` (`AddressChangeForm`)

Tests: `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"; `src/domain/address.test.ts`: "accepts a US address and upper-cases the state"; `src/domain/address.test.ts`: "rejects an unknown state and a non 5-digit ZIP"; `src/App.test.tsx`: "shows field errors from the server"

### CAP-ADDRESS-B05: The system rejects a change to the address the client already has, ignoring case and extra spaces.

- **Given** A client's effective address is 41 Nassau Street, Princeton, NJ 08542, **when** An Advisor submits the same address with different case or spacing, such as city " princeton ", **then** The request fails with a VALIDATION error "This is already the client’s mailing address." and nothing is saved..
- **Given** A proposed state differs from the current state only in case or spaces, such as " nj " and "NJ", **when** The states are compared, **then** They count as the same state, so the change is not a state change..

Code: `src/domain/address.ts` (`sameAddress`, `changesState`, `proposeAddressChange`)

Tests: `src/domain/address.test.ts`: "rejects a change to the address the client already has"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B06: The system lets only an Advisor propose an address change, and it checks the role before it validates the address.

- **Given** The actor is a Supervising Principal, **when** They post an address change, even with an invalid address, **then** The API returns 403 FORBIDDEN with "You need the Advisor role to propose an address change." It does not return 400..
- **Given** The actor on the client page is not an Advisor, **when** The page renders, **then** The form is replaced by a locked note: "Only an Advisor can change a client's address. Switch to Advisor in the top bar.".

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `server/api.test.ts`: "checks the role before validating the address (403, not 400)"; `src/domain/address.test.ts`: "only lets an Advisor propose a change"

### CAP-ADDRESS-B07: The system lets only a Supervising Principal approve an address change, and it shows the approve action only to that role.

- **Given** A change is pending and the actor is an Advisor, **when** They post the approval, **then** The API returns 403 FORBIDDEN with "You need the Supervising Principal role to approve an address change." The change stays pending..
- **Given** A change is pending and the current role is not Supervising Principal, **when** The change card shows, **then** There is no approve button. A locked note reads "Waiting for a Supervising Principal. Switch role in the top bar to approve." The Principal-approval step caption is "Waiting for approval"..
- **Given** A change is pending and the current role is Supervising Principal, **when** The change card shows, **then** The card shows "Approve this change?" and the button "Approve address change". The step caption is "Needs you"..
- **Given** An approval request fails, **when** The server returns an error, **then** The error message shows in an error notice on the card..

Code: `src/domain/address.ts` (`canApproveAddressChange`, `approverRole`, `approveAddressChange`), `src/domain/roles.ts` (`requireRole`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `approverLabel`), `src/components/PageState.tsx` (`Locked`), `src/components/Notice.tsx` (`Notice`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `src/domain/address.test.ts`: "names the Supervising Principal as the approver of a pending move"

### CAP-ADDRESS-B08: The system allows one waiting address change per client and refuses to approve a change that is not waiting.

- **Given** A client already has a change waiting for approval, **when** An Advisor submits another change, **then** The API returns 409 CONFLICT: "This client already has an address change waiting for approval.".
- **Given** A change is already EFFECTIVE, **when** A Supervising Principal approves it again, **then** The request fails with CONFLICT "This address change is not waiting for approval." and the history does not change..
- **Given** A client has a pending change and the actor is an Advisor on the client page, **when** The page renders, **then** The form is replaced by a locked note naming the pending change. The mailing address card shows "Change AC-n is waiting for approval. This address stays in effect until then.".

Code: `src/domain/address.ts` (`proposeAddressChange`, `approveAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `server/api.test.ts`: "refuses a second change while one is pending (409)"; `src/domain/address.test.ts`: "refuses a second change while one is pending"; `src/domain/address.test.ts`: "refuses to approve a change twice"

### CAP-ADDRESS-B09: The system returns 404 for an unknown client or address change, and the client page shows an error with a way back.

- **Given** No client has the ID C-9999, **when** GET /api/clients/C-9999 is called, **then** The API returns 404 NOT_FOUND..
- **Given** No address change has the ID in an approve request, **when** The approval is posted, **then** The API returns 404 with "Address change not found.".
- **Given** The client page cannot load a client, **when** The page renders, **then** It shows the error message and a "Back to clients" link. While loading it shows the placeholder "Loading client…"..

Code: `server/api.ts` (`clientView`, `createApi`, `errorResponse`, `STATUS`), `src/api/useResource.ts` (`useResource`), `src/components/PageState.tsx` (`PageError`, `PageLoading`), `src/pages/ClientPage.tsx` (`ClientPage`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B10: The system shows a client's profile, current mailing address and address changes, newest first, with progress steps, was/new addresses, flagged documents and history.

- **Given** A client has address changes, **when** The client page opens, **then** It shows the client ID, account number, account type, email and client-since date. It shows the effective address (testid "effective-address"). The "Address changes" section lists each change as an article named "Address change AC-n", newest first, with a count..
- **Given** A change moves the client to another state, **when** Its card shows, **then** The title is "Move to another state". It shows the "Requested", "Principal approval" and "In effect" steps, the "Was" and "New" addresses, the flagged document names under "Tax documents that may be affected", the "Awaiting approval" badge while pending, and the audit history oldest first..
- **Given** A same-state change is effective, **when** Its card shows, **then** The title is "Same-state change". It has no Principal approval step, and the In effect caption is "No approval needed"..
- **Given** A client has no address changes, **when** The page renders, **then** It shows the empty state "No address changes yet"..

Code: `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeCard`, `changeSteps`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/components/Avatar.tsx` (`Avatar`), `src/components/PageState.tsx` (`EmptyState`), `src/format.ts` (`formatDate`, `formatDateTime`), `src/api/contract.ts` (`ClientView`), `src/domain/types.ts` (`Client`, `AddressChange`, `AddressChangeStatus`, `AuditEvent`), `server/api.ts` (`clientView`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ADDRESS-B11: The system tells the Advisor what will happen to a change before they submit it.

- **Given** No state is chosen in the address form, **when** The form shows, **then** The hint reads "A move to another state needs Supervising Principal approval.".
- **Given** The chosen state differs from the current state, **when** The hint updates, **then** It reads "Moves from <current> to <new>. This change waits for approval before it takes effect.".
- **Given** The chosen state equals the current state, **when** The hint updates, **then** It reads "Stays in <state>. This change takes effect as soon as you submit.".

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`), `src/components/AddressFields.tsx` (`AddressFields`)

Tests: none yet

## Business rules

- Only an Advisor can propose an address change. Only the role returned by approverRole for the change's status can approve it. Today that is the Supervising Principal for PENDING_PRINCIPAL_APPROVAL.
- A proposed address must have a street (1 to 100 characters), a city (1 to 60 characters), a US state code from US_STATES (trimmed and upper-cased) and a 5-digit ZIP code.
- A change that keeps the same state (compared without case or spaces) is EFFECTIVE at once and flags no documents.
- A change of state is PENDING_PRINCIPAL_APPROVAL and flags "State tax residency certification" and "State withholding election form". The client's effective address does not change until approval.
- A client can have only one change that is not EFFECTIVE at a time.
- A proposal equal to the current address (ignoring case and extra spaces) is rejected.
- Checks run in this order: valid actor, Advisor role, valid address, client exists, pending change (CONFLICT), same address (VALIDATION).
- Approving a change that is not waiting is a CONFLICT. This check runs before the role check, so any role gets 409 for an EFFECTIVE change.
- The history of a change is append-only. Each entry records time, actor name, role (or SYSTEM), action and detail.
- Address change IDs are sequential (AC-n), taken from the counter in the data store.
- A failed request saves nothing, because JsonStore.mutate saves only when the change function does not throw.
- API errors map as VALIDATION 400, FORBIDDEN 403, NOT_FOUND 404, CONFLICT 409. Any other error gives 500 INTERNAL with "Something went wrong. Try again."
- The API returns a client's address changes newest first.

## Workflows

### Same-state address change

1. An Advisor opens /clients/:id.
2. The Advisor fills Street address, City, State and ZIP code, using the same state as the current address.
3. The hint says the change takes effect when submitted.
4. The Advisor clicks "Submit address change".
5. The system records the change as EFFECTIVE and updates the mailing address.
6. The page shows the toast "Address updated" and the notice "The new address is effective."

### Move to another state with approval

1. An Advisor opens /clients/:id and enters an address in a different state.
2. The Advisor clicks "Submit address change".
3. The system creates a change in PENDING_PRINCIPAL_APPROVAL and flags the two tax documents.
4. The current address stays in effect. The page shows the notice that a Supervising Principal must approve, and the form is locked while the change is pending.
5. A user switches to Supervising Principal in the top bar.
6. The Principal reviews the card (was/new addresses, flagged documents, history) and clicks "Approve address change".
7. The system sets the change to EFFECTIVE, applies the new address and adds the "Approved" and "Address effective" history entries.
8. The page shows the toast "Change AC-n approved" and the notice "Approved. The new address is effective."

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } for one client, with the changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress }. Advisor only. Returns 201 with the client view. A same-state change is EFFECTIVE. A change of state is PENDING_PRINCIPAL_APPROVAL. Can return 400, 403, 404 or 409. |
| POST | `/api/address-changes/:id/approve` | Body { actor }. Supervising Principal only. Returns 200 with the client view after the new address becomes effective. Can return 403, 404 or 409. |
| GET | `/api/clients` | Lists clients. A client with a change waiting for approval carries pendingChangeStatus. This capability produces that field, and the list screen belongs to another capability. |

## Security

- There is no login. The actor (name and role) comes from the request body and the "Acting as" picker, so the server trusts the role the caller sends. The role checks guard business flow, not identity.
- The server checks the actor with actorSchema (name 1 to 80 characters after trimming, role one of the known roles) on every POST.
- The server checks the Advisor role for proposing and the Supervising Principal role for approving, using requireRole. The UI also hides the controls for other roles, but the server enforces the rule.
- Error messages from DomainError are written to be safe to show to the user. Unexpected errors return a generic 500 message and are logged with console.error.

## Known issues

- TODO-VERIFY: The approval history entry always says "Supervising Principal approved the change." and the card text says "Principal", even though approval roles are read from APPROVER_FOR_STATUS. They would need an update if another approval status is added.
- The branch in ClientPage that shows "Approved. The change now waits for a ..." after an approval cannot happen today, because approval always makes the change EFFECTIVE.
- The check that a change belongs to the client ("This address change belongs to another client.") cannot be reached through the API, because the API looks up the client from the change.
- The form's route hint compares only the state. It does not warn when the address equals the current address, and the server rejects that case after submit.
- The role is sent by the browser with no authentication (see security).

## Sources

- `server/api.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/api/useResource.ts`
- `src/components/AddressFields.tsx`
- `src/components/Avatar.tsx`
- `src/components/Field.tsx`
- `src/components/History.tsx`
- `src/components/Notice.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Steps.tsx`
- `src/domain/address.ts`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/domain/types.ts`
- `src/domain/validation.ts`
- `src/format.ts`
- `src/pages/ClientPage.tsx`
