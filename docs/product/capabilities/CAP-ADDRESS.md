---
id: CAP-ADDRESS
title: Address changes
description: An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval, then Tax Operations approval.
sources:
  - server/api.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/components/AddressFields.tsx
  - src/components/Field.tsx
  - src/components/History.tsx
  - src/components/Notice.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Steps.tsx
  - src/components/Toast.tsx
  - src/domain/address.ts
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/domain/types.ts
  - src/domain/validation.ts
  - src/format.ts
  - src/pages/ClientPage.tsx
behaviors:
  - id: CAP-ADDRESS-B01
    description: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The advisor submits a new valid NJ address that differs from the current one
        then: The API returns 201, the change has status EFFECTIVE and an empty flagged-documents list, and the client's effective address is the new address.
      - given: A same-state change was just submitted
        when: The client list is loaded
        then: The client has no pending change status.
      - given: A same-state change is submitted
        when: The change history is read
        then: It holds 'Address change requested' and a System entry 'Address effective'.
      - given: A same-state change was just submitted on the client page
        when: The page updates
        then: A toast says 'Address updated' and a notice says 'The new address is effective.'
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
        - path: src/domain/address.test.ts
          name: makes a same-state address effective immediately
        - path: server/api.test.ts
          name: makes a same-state change effective at once and leaves nothing pending
        - path: src/domain/address.test.ts
          name: compares states without case or spaces
    provenance: inferred
  - id: CAP-ADDRESS-B02
    description: The system holds a move to another state for Supervising Principal approval, flags two tax documents and keeps the current address in effect.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The advisor submits a valid NY address
        then: The API returns 201, the change status is PENDING_PRINCIPAL_APPROVAL and the effective address is still the NJ address.
      - given: A state-change request is accepted
        when: The change is read
        then: flaggedDocuments holds 'State tax residency certification' and 'State withholding election form', and the history holds 'Address change requested' and 'Sent for approval'.
      - given: The advisor submits a move to NY on the client page
        when: The page updates
        then: A notice says the change waits for Supervising Principal approval and the current address stays effective. The card shows 'Awaiting approval' and the flagged documents.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - changesState
            - STATE_CHANGE_DOCUMENTS
            - isPending
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
            - AddressChangeCard
            - approverLabel
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
      tests:
        - path: src/domain/address.test.ts
          name: holds a change of state for Supervising Principal approval and flags tax documents
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B03
    description: The system records the Supervising Principal's first approval, moves the change to waiting for Tax Operations and keeps the current address in effect.
    criteria:
      - given: A change is waiting at the Supervising Principal step
        when: The named demo Supervising Principal approves
        then: The API returns 200, the status is PENDING_TAX_OPERATIONS_APPROVAL and the effective address is unchanged.
      - given: The first approval is recorded
        when: The history is read
        then: An 'Approved' entry with the approver's name, role and time is appended after earlier entries, which stay unchanged.
      - given: The principal clicks 'Approve address change'
        when: The page updates
        then: A toast says 'Change AC-n approved' and a notice says the change waits for Tax Operations and the current address remains in effect.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
            - canApproveAddressChange
            - isPending
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/address.test.ts
          name: holds the address until Tax Operations approves
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B04
    description: The system lets only an Advisor propose an address change, and checks the role before it validates the address.
    criteria:
      - given: The actor is a Supervising Principal or Operations
        when: They post an address change
        then: The API returns 403 with the message 'You need the Advisor role to propose an address change.'
      - given: The actor is not an Advisor and the address is invalid
        when: They post the change
        then: The API returns 403, not 400.
      - given: The role picker is set to anything but Advisor
        when: A client page is opened
        then: "The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form."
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
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
    provenance: inferred
  - id: CAP-ADDRESS-B05
    description: The system accepts the first approval only from the named demo Supervising Principal and refuses other roles and names, without client data in messages.
    criteria:
      - given: A pending change and an Advisor actor
        when: They post to the approve endpoint
        then: The API returns 403 and the change is unchanged.
      - given: The actor has the Supervising Principal role but not the demo name
        when: They approve
        then: The system refuses with 'First approval requires the named demo Supervising Principal.'
      - given: A pending card shown to another role
        when: The card renders
        then: It shows no approve button and a locked note naming the current approver.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - canApproveAddressChange
            - approverRole
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - DEMO_USERS
        - path: server/api.ts
          symbols:
            - createApi
            - readActor
            - errorResponse
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
      tests:
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: src/domain/address.test.ts
          name: rejects an unnamed principal and a repeated reviewer
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system refuses a first approval for a change not waiting at the Supervising Principal step, and leaves it unchanged.
    criteria:
      - given: A change is waiting for Tax Operations or is effective
        when: A first approval is posted
        then: The API returns 409 'This address change is not waiting for Supervising Principal approval.'
      - given: An unknown change ID
        when: Approval is posted
        then: The API returns 404 'Address change not found.'
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - STATUS
            - errorResponse
        - path: src/domain/errors.ts
          symbols:
            - DomainError
            - DomainErrorCode
      tests:
        - path: src/domain/address.test.ts
          name: refuses to approve a change twice
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ADDRESS-B07
    description: The system validates the proposed address and returns one message per field. Nothing is saved when the address is invalid.
    criteria:
      - given: A proposed address with ZIP 'ABCDE'
        when: It is posted
        then: "The API returns 400 with fields {'proposedAddress.postalCode': 'Enter a 5-digit ZIP code'} and the client has no address changes."
      - given: A state that is not a US state code and a ZIP that is not 5 digits
        when: The address is validated
        then: Both the state and postalCode fields fail.
      - given: A valid address with a lower-case state such as 'ny'
        when: It is validated
        then: The state is stored upper-case ('NY'). Street, city and ZIP are trimmed.
      - given: An empty form on the client page
        when: The advisor clicks 'Submit address change'
        then: The messages 'Enter the street address' and 'Enter a 5-digit ZIP code' show next to their fields and focus moves to the first field with an error.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - addressSchema
            - US_STATES
        - path: src/domain/validation.ts
          symbols:
            - toFieldErrors
        - path: server/api.ts
          symbols:
            - parse
            - proposeBodySchema
            - createApi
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
            - api
      tests:
        - path: src/domain/address.test.ts
          name: accepts a US address and upper-cases the state
        - path: src/domain/address.test.ts
          name: rejects an unknown state and a non 5-digit ZIP
        - path: server/api.test.ts
          name: returns field errors for an invalid address and saves nothing
        - path: src/App.test.tsx
          name: shows field errors from the server
    provenance: inferred
  - id: CAP-ADDRESS-B08
    description: The system rejects a proposed address that matches the client's current address, ignoring case and extra spaces.
    criteria:
      - given: A client's current address is 41 Nassau Street, Princeton, NJ 08542
        when: An advisor proposes the same address with ' princeton ' as the city
        then: The request fails with VALIDATION 'This is already the client’s mailing address.'
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - sameAddress
            - proposeAddressChange
        - path: src/domain/errors.ts
          symbols:
            - DomainError
      tests:
        - path: src/domain/address.test.ts
          name: rejects a change to the address the client already has
    provenance: inferred
  - id: CAP-ADDRESS-B09
    description: The system allows only one pending address change per client, including while it waits for Tax Operations.
    criteria:
      - given: A client has a change waiting for either approval
        when: An advisor posts another change
        then: The API returns 409 CONFLICT.
      - given: The role is Advisor and a change is pending
        when: The client page is shown
        then: The form is replaced by a locked note that the change is waiting for approval from the current approver.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - isPending
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
      tests:
        - path: src/domain/address.test.ts
          name: refuses a second change while one is pending
        - path: server/api.test.ts
          name: refuses a second change while one is pending (409)
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ADDRESS-B10
    description: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.
    criteria:
      - given: A client has several address changes
        when: GET /api/clients/:id is called
        then: The response holds the client and their changes with the newest first.
      - given: A client ID that does not exist
        when: GET /api/clients/:id is called, or an address change is posted for it
        then: The API returns 404 NOT_FOUND.
      - given: The client page is opened for an ID that does not exist
        when: The load fails
        then: The page shows the error and a 'Back to clients' link.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
            - errorResponse
            - STATUS
        - path: src/api/contract.ts
          symbols:
            - ClientView
            - ApiErrorBody
        - path: src/api/client.ts
          symbols:
            - api
            - ApiError
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
        - path: src/components/PageState.tsx
          symbols:
            - PageError
            - PageLoading
            - EmptyState
      tests:
        - path: server/api.test.ts
          name: returns 404 for an unknown client
    provenance: inferred
  - id: CAP-ADDRESS-B11
    description: The system shows the advisor, before submitting, whether the change takes effect at once or waits for approvals.
    criteria:
      - given: No state is chosen
        when: The advisor looks at the form
        then: The hint reads 'A move to another state needs Supervising Principal approval, then Tax Operations review.'
      - given: A different state is chosen
        when: The hint updates
        then: It says the change waits for Supervising Principal approval and Tax Operations review.
      - given: The current state is chosen
        when: The hint updates
        then: It reads 'Stays in X. This change takes effect as soon as you submit.'
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/domain/address.ts
          symbols:
            - changesState
      tests: []
    provenance: inferred
  - id: CAP-ADDRESS-B12
    description: The system shows each change as a card with status, steps, old and new address, flagged documents and history, with both approval steps for a move.
    criteria:
      - given: A client has address changes
        when: The page loads
        then: Each is an article 'Address change AC-n' with badge, Was/New addresses and a History list.
      - given: A same-state change
        when: Steps are shown
        then: Requested and In effect ('No approval needed') only.
      - given: A move to another state
        when: Steps are shown
        then: Requested, Supervising Principal approval, Tax Operations review and In effect appear, the current one is marked and names who it waits for.
      - given: A move with both approvals done
        when: The history is shown
        then: Both approvals appear in order.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - changeSteps
            - ClientPage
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
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B13
    description: The system confirms each submit or approval with a toast and notice naming the next approver, and shows API errors without losing the form.
    criteria:
      - given: A move is submitted
        when: The page updates
        then: A toast says 'Change AC-n submitted' and the notice says it waits for the Supervising Principal.
      - given: The first approval succeeds
        when: The page updates
        then: The notice says the change waits for Tax Operations and the current address remains in effect.
      - given: A call fails
        when: The error returns
        then: An error notice shows the server message and form values remain.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
            - AddressChangeCard
            - ClientPage
        - path: src/components/Toast.tsx
          symbols:
            - useToast
        - path: src/api/client.ts
          symbols:
            - ApiError
            - api
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B14
    description: The system maps domain errors to HTTP statuses and returns a generic message for unexpected failures.
    criteria:
      - given: A VALIDATION, FORBIDDEN, NOT_FOUND or CONFLICT domain error
        when: The API responds
        then: "The status is 400, 403, 404 or 409 and the body is { error: { code, message, fields? } }."
      - given: An unexpected error occurs
        when: The API responds
        then: The status is 500 with code INTERNAL and 'Something went wrong. Try again.'
      - given: An unknown /api route
        when: It is called
        then: The API returns 404 'No such API route.'
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - errorResponse
            - STATUS
            - createApi
            - ApiResponse
        - path: src/domain/errors.ts
          symbols:
            - DomainError
            - DomainErrorCode
        - path: src/api/contract.ts
          symbols:
            - ApiErrorBody
      tests:
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: server/api.test.ts
          name: refuses a second change while one is pending (409)
        - path: server/api.test.ts
          name: returns 404 for an unknown client
    provenance: inferred
  - id: CAP-ADDRESS-B15
    description: The system lets the Tax Operations reviewer give the second approval, which makes the new address effective.
    criteria:
      - given: A change waits for Tax Operations and the actor is Tax Operations
        when: They tick 'I have reviewed the flagged tax documents' and click 'Confirm review and approve address change'
        then: The API returns 200, the status is EFFECTIVE and the address is the new one.
      - given: The second approval is made
        when: The history is read
        then: It holds both 'Approved' entries with name, role and time, then 'Address effective'; earlier entries are unchanged.
      - given: The page updates
        when: The approval succeeds
        then: A notice says 'Approved. The new address is effective.'
      - given: The review box is not ticked
        when: The card is shown
        then: The approve button is disabled.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/api/client.ts
          symbols:
            - api
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
      tests:
        - path: src/domain/address.test.ts
          name: holds the address until Tax Operations approves
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B16
    description: The system allows the second approval only from Tax Operations, on a change waiting for Tax Operations, from a reviewer different from the first approver.
    criteria:
      - given: Any role other than Tax Operations
        when: They post to tax-approve
        then: The API returns 403 and the move stays pending.
      - given: The change is not waiting for Tax Operations
        when: Second approval is posted
        then: The API returns 409 and nothing changes.
      - given: The Tax Operations actor has the same name as the first approver
        when: They approve
        then: The system refuses with 'Tax Operations must be a different reviewer from the Supervising Principal.'
      - given: Any refusal
        when: The message and logs are read
        then: They contain no client personal data.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
      tests:
        - path: src/domain/address.test.ts
          name: rejects an unnamed principal and a repeated reviewer
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
---

# Address changes

An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval, then Tax Operations approval.

## Purpose

Advisors use it to update a client's mailing address. Supervising Principals use it to approve moves to another state, so the tax documents that may be affected get a human review before the new address takes effect.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a new valid NJ address that differs from the current one, **then** The API returns 201, the change has status EFFECTIVE and an empty flagged-documents list, and the client's effective address is the new address..
- **Given** A same-state change was just submitted, **when** The client list is loaded, **then** The client has no pending change status..
- **Given** A same-state change is submitted, **when** The change history is read, **then** It holds 'Address change requested' and a System entry 'Address effective'..
- **Given** A same-state change was just submitted on the client page, **when** The page updates, **then** A toast says 'Address updated' and a notice says 'The new address is effective.'.

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B02: The system holds a move to another state for Supervising Principal approval, flags two tax documents and keeps the current address in effect.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a valid NY address, **then** The API returns 201, the change status is PENDING_PRINCIPAL_APPROVAL and the effective address is still the NJ address..
- **Given** A state-change request is accepted, **when** The change is read, **then** flaggedDocuments holds 'State tax residency certification' and 'State withholding election form', and the history holds 'Address change requested' and 'Sent for approval'..
- **Given** The advisor submits a move to NY on the client page, **when** The page updates, **then** A notice says the change waits for Supervising Principal approval and the current address stays effective. The card shows 'Awaiting approval' and the flagged documents..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`, `approverLabel`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: The system records the Supervising Principal's first approval, moves the change to waiting for Tax Operations and keeps the current address in effect.

- **Given** A change is waiting at the Supervising Principal step, **when** The named demo Supervising Principal approves, **then** The API returns 200, the status is PENDING_TAX_OPERATIONS_APPROVAL and the effective address is unchanged..
- **Given** The first approval is recorded, **when** The history is read, **then** An 'Approved' entry with the approver's name, role and time is appended after earlier entries, which stay unchanged..
- **Given** The principal clicks 'Approve address change', **when** The page updates, **then** A toast says 'Change AC-n approved' and a notice says the change waits for Tax Operations and the current address remains in effect..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "holds the address until Tax Operations approves"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system lets only an Advisor propose an address change, and checks the role before it validates the address.

- **Given** The actor is a Supervising Principal or Operations, **when** They post an address change, **then** The API returns 403 with the message 'You need the Advisor role to propose an address change.'.
- **Given** The actor is not an Advisor and the address is invalid, **when** They post the change, **then** The API returns 403, not 400..
- **Given** The role picker is set to anything but Advisor, **when** A client page is opened, **then** The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: The system accepts the first approval only from the named demo Supervising Principal and refuses other roles and names, without client data in messages.

- **Given** A pending change and an Advisor actor, **when** They post to the approve endpoint, **then** The API returns 403 and the change is unchanged..
- **Given** The actor has the Supervising Principal role but not the demo name, **when** They approve, **then** The system refuses with 'First approval requires the named demo Supervising Principal.'.
- **Given** A pending card shown to another role, **when** The card renders, **then** It shows no approve button and a locked note naming the current approver..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`), `src/domain/roles.ts` (`requireRole`, `DEMO_USERS`), `server/api.ts` (`createApi`, `readActor`, `errorResponse`), `src/pages/ClientPage.tsx` (`AddressChangeCard`)

Tests: `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `src/domain/address.test.ts`: "rejects an unnamed principal and a repeated reviewer"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"

### CAP-ADDRESS-B06: The system refuses a first approval for a change not waiting at the Supervising Principal step, and leaves it unchanged.

- **Given** A change is waiting for Tax Operations or is effective, **when** A first approval is posted, **then** The API returns 409 'This address change is not waiting for Supervising Principal approval.'.
- **Given** An unknown change ID, **when** Approval is posted, **then** The API returns 404 'Address change not found.'.

Code: `src/domain/address.ts` (`approveAddressChange`), `server/api.ts` (`createApi`, `STATUS`, `errorResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`)

Tests: `src/domain/address.test.ts`: "refuses to approve a change twice"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ADDRESS-B07: The system validates the proposed address and returns one message per field. Nothing is saved when the address is invalid.

- **Given** A proposed address with ZIP 'ABCDE', **when** It is posted, **then** The API returns 400 with fields {'proposedAddress.postalCode': 'Enter a 5-digit ZIP code'} and the client has no address changes..
- **Given** A state that is not a US state code and a ZIP that is not 5 digits, **when** The address is validated, **then** Both the state and postalCode fields fail..
- **Given** A valid address with a lower-case state such as 'ny', **when** It is validated, **then** The state is stored upper-case ('NY'). Street, city and ZIP are trimmed..
- **Given** An empty form on the client page, **when** The advisor clicks 'Submit address change', **then** The messages 'Enter the street address' and 'Enter a 5-digit ZIP code' show next to their fields and focus moves to the first field with an error..

Code: `src/domain/address.ts` (`addressSchema`, `US_STATES`), `src/domain/validation.ts` (`toFieldErrors`), `server/api.ts` (`parse`, `proposeBodySchema`, `createApi`), `src/components/AddressFields.tsx` (`AddressFields`, `EMPTY_ADDRESS`), `src/components/Field.tsx` (`Field`, `Select`, `describedBy`, `useFocusFirstError`), `src/api/client.ts` (`ApiError`, `api`)

Tests: `src/domain/address.test.ts`: "accepts a US address and upper-cases the state"; `src/domain/address.test.ts`: "rejects an unknown state and a non 5-digit ZIP"; `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"; `src/App.test.tsx`: "shows field errors from the server"

### CAP-ADDRESS-B08: The system rejects a proposed address that matches the client's current address, ignoring case and extra spaces.

- **Given** A client's current address is 41 Nassau Street, Princeton, NJ 08542, **when** An advisor proposes the same address with ' princeton ' as the city, **then** The request fails with VALIDATION 'This is already the client’s mailing address.'.

Code: `src/domain/address.ts` (`sameAddress`, `proposeAddressChange`), `src/domain/errors.ts` (`DomainError`)

Tests: `src/domain/address.test.ts`: "rejects a change to the address the client already has"

### CAP-ADDRESS-B09: The system allows only one pending address change per client, including while it waits for Tax Operations.

- **Given** A client has a change waiting for either approval, **when** An advisor posts another change, **then** The API returns 409 CONFLICT..
- **Given** The role is Advisor and a change is pending, **when** The client page is shown, **then** The form is replaced by a locked note that the change is waiting for approval from the current approver..

Code: `src/domain/address.ts` (`proposeAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ADDRESS-B10: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.

- **Given** A client has several address changes, **when** GET /api/clients/:id is called, **then** The response holds the client and their changes with the newest first..
- **Given** A client ID that does not exist, **when** GET /api/clients/:id is called, or an address change is posted for it, **then** The API returns 404 NOT_FOUND..
- **Given** The client page is opened for an ID that does not exist, **when** The load fails, **then** The page shows the error and a 'Back to clients' link..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`), `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`, `EmptyState`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The system shows the advisor, before submitting, whether the change takes effect at once or waits for approvals.

- **Given** No state is chosen, **when** The advisor looks at the form, **then** The hint reads 'A move to another state needs Supervising Principal approval, then Tax Operations review.'.
- **Given** A different state is chosen, **when** The hint updates, **then** It says the change waits for Supervising Principal approval and Tax Operations review..
- **Given** The current state is chosen, **when** The hint updates, **then** It reads 'Stays in X. This change takes effect as soon as you submit.'.

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`)

Tests: none yet

### CAP-ADDRESS-B12: The system shows each change as a card with status, steps, old and new address, flagged documents and history, with both approval steps for a move.

- **Given** A client has address changes, **when** The page loads, **then** Each is an article 'Address change AC-n' with badge, Was/New addresses and a History list..
- **Given** A same-state change, **when** Steps are shown, **then** Requested and In effect ('No approval needed') only..
- **Given** A move to another state, **when** Steps are shown, **then** Requested, Supervising Principal approval, Tax Operations review and In effect appear, the current one is marked and names who it waits for..
- **Given** A move with both approvals done, **when** The history is shown, **then** Both approvals appear in order..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `ClientPage`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B13: The system confirms each submit or approval with a toast and notice naming the next approver, and shows API errors without losing the form.

- **Given** A move is submitted, **when** The page updates, **then** A toast says 'Change AC-n submitted' and the notice says it waits for the Supervising Principal..
- **Given** The first approval succeeds, **when** The page updates, **then** The notice says the change waits for Tax Operations and the current address remains in effect..
- **Given** A call fails, **when** The error returns, **then** An error notice shows the server message and form values remain..

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`, `AddressChangeCard`, `ClientPage`), `src/components/Toast.tsx` (`useToast`), `src/api/client.ts` (`ApiError`, `api`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B14: The system maps domain errors to HTTP statuses and returns a generic message for unexpected failures.

- **Given** A VALIDATION, FORBIDDEN, NOT_FOUND or CONFLICT domain error, **when** The API responds, **then** The status is 400, 403, 404 or 409 and the body is { error: { code, message, fields? } }..
- **Given** An unexpected error occurs, **when** The API responds, **then** The status is 500 with code INTERNAL and 'Something went wrong. Try again.'.
- **Given** An unknown /api route, **when** It is called, **then** The API returns 404 'No such API route.'.

Code: `server/api.ts` (`errorResponse`, `STATUS`, `createApi`, `ApiResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `src/api/contract.ts` (`ApiErrorBody`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "refuses a second change while one is pending (409)"; `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B15: The system lets the Tax Operations reviewer give the second approval, which makes the new address effective.

- **Given** A change waits for Tax Operations and the actor is Tax Operations, **when** They tick 'I have reviewed the flagged tax documents' and click 'Confirm review and approve address change', **then** The API returns 200, the status is EFFECTIVE and the address is the new one..
- **Given** The second approval is made, **when** The history is read, **then** It holds both 'Approved' entries with name, role and time, then 'Address effective'; earlier entries are unchanged..
- **Given** The page updates, **when** The approval succeeds, **then** A notice says 'Approved. The new address is effective.'.
- **Given** The review box is not ticked, **when** The card is shown, **then** The approve button is disabled..

Code: `src/domain/address.ts` (`approveAddressChange`), `server/api.ts` (`createApi`), `src/api/client.ts` (`api`), `src/pages/ClientPage.tsx` (`AddressChangeCard`)

Tests: `src/domain/address.test.ts`: "holds the address until Tax Operations approves"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B16: The system allows the second approval only from Tax Operations, on a change waiting for Tax Operations, from a reviewer different from the first approver.

- **Given** Any role other than Tax Operations, **when** They post to tax-approve, **then** The API returns 403 and the move stays pending..
- **Given** The change is not waiting for Tax Operations, **when** Second approval is posted, **then** The API returns 409 and nothing changes..
- **Given** The Tax Operations actor has the same name as the first approver, **when** They approve, **then** The system refuses with 'Tax Operations must be a different reviewer from the Supervising Principal.'.
- **Given** Any refusal, **when** The message and logs are read, **then** They contain no client personal data..

Code: `src/domain/address.ts` (`approveAddressChange`), `server/api.ts` (`createApi`, `errorResponse`)

Tests: `src/domain/address.test.ts`: "rejects an unnamed principal and a repeated reviewer"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

## Business rules

- Only an Advisor can propose an address change (requireRole 'ADVISOR').
- A change is a state change when the trimmed, upper-cased state codes differ. Otherwise it is same-state.
- A same-state change has status EFFECTIVE and no flagged documents. It takes effect at once.
- A state change starts as PENDING_PRINCIPAL_APPROVAL and flags 'State tax residency certification' and 'State withholding election form'. The client's address does not change until the second approval.
- First approval: only the named demo Supervising Principal, on a change in PENDING_PRINCIPAL_APPROVAL. It moves the change to PENDING_TAX_OPERATIONS_APPROVAL.
- Second approval: only Tax Operations, on a change in PENDING_TAX_OPERATIONS_APPROVAL, with a recorded Supervising Principal approval from a different named reviewer. It makes the change EFFECTIVE and updates the address.
- A change that is not EFFECTIVE counts as pending (isPending).
- A client can have only one pending change at a time. Proposing another gives CONFLICT.
- A proposed address equal to the current one (ignoring case and repeated spaces) is rejected with VALIDATION.
- Address rules: street 1–100 chars; city 1–60 chars; state one of the 50 states plus DC (upper-case); ZIP exactly 5 digits. All fields are trimmed.
- The check order on propose is: role, body validation, client exists, pending change, same address.
- Every request and approval appends entries to the change's history. Past entries are never edited. System entries carry the actor 'System'.
- Approval checks that the change belongs to the client, otherwise CONFLICT.
- IDs come from a counter, so new changes are AC-<n> in sequence.
- Mailing addresses are US-only.
- Unexpected errors are logged with a generic message only.

## Workflows

### Same-state address change

1. The advisor opens /clients/:id.
2. The advisor fills the address and clicks 'Submit address change'.
3. The API stores a change with status EFFECTIVE and updates the client's address.
4. The page shows 'Address updated' and 'The new address is effective.'

### Move to another state with two approvals

1. The advisor enters an address in a different state and submits.
2. The API stores a change PENDING_PRINCIPAL_APPROVAL with two flagged documents. The address is unchanged.
3. The user acts as the Supervising Principal and clicks 'Approve address change'.
4. The change moves to PENDING_TAX_OPERATIONS_APPROVAL. The current address stays in effect.
5. The user acts as Tax Operations, ticks 'I have reviewed the flagged tax documents' and clicks 'Confirm review and approve address change'.
6. The API sets the change EFFECTIVE, updates the address and appends 'Approved' and 'Address effective'.
7. The page shows 'Approved. The new address is effective.'

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } with changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress }. Advisor only. Returns 201 with the updated client view. Errors: 400, 403, 404, 409. |
| POST | `/api/address-changes/:id/approve` | Body { actor }. First approval by the named demo Supervising Principal. Returns 200 with the client view. Errors: 403, 404, 409. |
| POST | `/api/address-changes/:id/tax-approve` | Body { actor }. Second approval by Tax Operations. Returns 200 with the client view. Errors: 403, 404, 409. |

## Security

- There is no login. The actor (name and role) comes from the request body and is trusted. The role is chosen in the top bar.
- Role checks run on the server in the domain functions (requireRole) and in the API. The UI also hides or locks actions the role cannot use.
- The actor is validated: name 1–80 trimmed characters, role one of the known roles.
- The role check runs before the address is validated, so a wrong role gets 403 and learns nothing about field errors.
- Each write runs one at a time and is saved atomically. If a rule fails, nothing is saved.
- Error messages from domain errors are safe to show. Unexpected errors return a generic message and are logged on the server.

## Known issues

- TODO-VERIFY: GET /api/clients (the list with pendingChangeStatus) is shared with the client-list capability and is not described in full here.
- The actor identity is not authenticated, so any caller can claim any role by sending it in the body.
- The second-approval check compares names case-insensitively against the first recorded approval.
- No test covers the locked form for non-Advisor roles, the locked form while a change is pending, the pre-submit routing hint, or 404 on approving an unknown change.
- The server `pad` helper in api.ts only converts a number to a string; it does not pad.

## Sources

- `server/api.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/components/AddressFields.tsx`
- `src/components/Field.tsx`
- `src/components/History.tsx`
- `src/components/Notice.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Steps.tsx`
- `src/components/Toast.tsx`
- `src/domain/address.ts`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/domain/types.ts`
- `src/domain/validation.ts`
- `src/format.ts`
- `src/pages/ClientPage.tsx`
