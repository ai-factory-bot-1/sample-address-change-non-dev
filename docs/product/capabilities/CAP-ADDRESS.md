---
id: CAP-ADDRESS
title: Address changes
description: An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and needs Supervising Principal and then Tax Operations approval.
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
        then: The API returns 201, the change is EFFECTIVE with no flagged documents, and the effective address is the new address.
      - given: A same-state change was just submitted
        when: The client list is loaded
        then: The client has no pending change status.
      - given: A same-state change is submitted
        when: The history is read
        then: It holds 'Address change requested' and a System entry 'Address effective'.
      - given: A same-state change was submitted on the client page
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
        then: The API returns 201, the change status is PENDING_PRINCIPAL_APPROVAL and the effective address is still NJ.
      - given: A state-change request is accepted
        when: The change is read
        then: flaggedDocuments holds 'State tax residency certification' and 'State withholding election form', and history holds 'Address change requested' and a System entry 'Sent for approval'.
      - given: The request is pending
        when: Any reviewer views the change
        then: Both flagged documents are shown to the reviewer.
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
      tests:
        - path: src/domain/address.test.ts
          name: holds a change of state for Supervising Principal approval and flags tax documents
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B03
    description: The system makes the proposed address effective only after the Supervising Principal and then Tax Operations approve, and records each approval in the history.
    criteria:
      - given: A change waits for the Supervising Principal
        when: The principal approves
        then: The status becomes PENDING_TAX_APPROVAL and the effective address does not change.
      - given: A change waits for Tax Operations
        when: The Tax Operations reviewer approves and no phone verification is outstanding
        then: The status becomes EFFECTIVE and the effective address equals the proposed address.
      - given: Both approvals are given
        when: The history is read
        then: Actions are 'Address change requested', 'Sent for approval', 'Approved', 'Approved', 'Address effective', each approval with the demo reviewer's name, role and time.
      - given: A reviewer approves on the card
        when: The first approval succeeds
        then: A notice says the change now waits for a Tax Operations reviewer.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
            - canApproveAddressChange
            - isPending
            - APPROVER_FOR_STATUS
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/address.test.ts
          name: makes the new address effective only after both approvals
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
    description: The system lets only the Supervising Principal give the first approval and only Tax Operations the second, with the fixed demo reviewer name. Other roles are refused and see a note.
    criteria:
      - given: A change is pending and the actor has the wrong role
        when: They post to the approve endpoint
        then: The API returns 403 naming the change ID and the change stays unchanged.
      - given: The actor has the right role but not the fixed demo name
        when: They approve
        then: The API returns 403 'Invalid reviewer identity for address change <id>.'
      - given: A card is shown to a role whose step it is not
        when: The card renders
        then: There is no approve button and a note says who the change is waiting for.
      - given: The role is the one whose step it is
        when: The card renders
        then: It shows 'Approve this change?' and an 'Approve address change' button.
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
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
        - path: src/components/PageState.tsx
          symbols:
            - Locked
      tests:
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system refuses an approval that is out of order, repeated, for a change not waiting, or for an unknown change, with a message that carries the record ID.
    criteria:
      - given: A change is no longer waiting for approval
        when: Approval is requested
        then: The domain throws CONFLICT 'Address change <id> is not waiting for approval.' and the API returns 409.
      - given: An unknown change ID
        when: Approval is posted
        then: The API returns 404 'Address change <id> not found.'
      - given: The Supervising Principal already approved
        when: The principal approves again
        then: It is refused with an error naming Tax Operations and nothing changes.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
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
    description: The system allows only one open address change per client while it waits at either approval stage, and shows the form locked.
    criteria:
      - given: A client has a change waiting at either stage
        when: An advisor posts another change
        then: The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'
      - given: A client has a pending change and the role is Advisor
        when: The client page is shown
        then: The form is locked and the mailing address card says the current address stays in effect until both approvals are recorded.
      - given: Tax Operations has not approved
        when: The page is read
        then: The move stays pending and the old address stays in effect.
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
    description: The system tells the advisor before submit whether the change takes effect at once or needs Supervising Principal and Tax Operations approval.
    criteria:
      - given: No state is chosen
        when: The advisor looks at the form
        then: The hint reads 'A move to another state needs Supervising Principal and Tax Operations approval.'
      - given: A different state is chosen
        when: The hint updates
        then: It reads 'Moves from X to Y. This change needs Supervising Principal and Tax Operations approval before it takes effect.'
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
        - path: src/components/AddressFields.tsx
          symbols:
            - AddressFields
      tests: []
    provenance: inferred
  - id: CAP-ADDRESS-B12
    description: The system shows each address change as a card with status, steps for both approvals, old and new address, flagged documents and history.
    criteria:
      - given: A client has address changes
        when: The page loads
        then: Each change is an article 'Address change AC-n' with a status badge, a Was/New pair and a History list.
      - given: A same-state change
        when: Steps are shown
        then: They are Requested and In effect ('No approval needed').
      - given: A move to another state
        when: Steps are shown
        then: They are Supervising Principal approval, Tax Operations approval and In effect; the current step is the stage the change waits at, captioned 'Needs you' for the reviewer whose step it is.
      - given: No address changes
        when: The page loads
        then: An empty state 'No address changes yet' shows.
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
            - BADGES
        - path: src/domain/types.ts
          symbols:
            - AddressChange
            - AddressChangeStatus
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B13
    description: The system confirms each submit or approval with a toast and a page notice, and shows API errors in a notice without losing the form.
    criteria:
      - given: A change request needs approval
        when: It is submitted
        then: A toast says 'Change AC-n submitted', the form is cleared, and the page scrolls to the top.
      - given: The submit or approve call fails
        when: The error returns
        then: An error notice shows the server message. The form values remain.
      - given: A request is in flight
        when: The button is shown
        then: It is disabled and marked aria-busy.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
            - AddressChangeCard
            - ClientPage
        - path: src/components/Toast.tsx
          symbols:
            - ToastProvider
            - useToast
        - path: src/components/Notice.tsx
          symbols:
            - Notice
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
    description: The system keeps the request record (who asked, how received, who entered it); an interstate email request does not take effect until phone verification is recorded.
    criteria:
      - given: An advisor submits with requested by and received by Phone or Email
        when: The change is saved
        then: The request keeps requestedBy, receivedVia and enteredBy, shown on the card.
      - given: An email request has both approvals
        when: Tax Operations approves
        then: The status is PENDING_PHONE_VERIFICATION and the address is unchanged.
      - given: An Advisor records phone verification
        when: POST verify-phone succeeds
        then: The history gets 'Phone verification recorded' and the address becomes effective.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - proposeBodySchema
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - approveAddressChange
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
            - AddressChangeCard
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: server/api.test.ts
          name: holds email requests until phone verification, even after both approvals
    provenance: inferred
---

# Address changes

An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and needs Supervising Principal and then Tax Operations approval.

## Purpose

Advisors use it to update a client's mailing address. Supervising Principals use it to approve moves to another state, so the tax documents that may be affected get a human review before the new address takes effect.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a new valid NJ address that differs from the current one, **then** The API returns 201, the change is EFFECTIVE with no flagged documents, and the effective address is the new address..
- **Given** A same-state change was just submitted, **when** The client list is loaded, **then** The client has no pending change status..
- **Given** A same-state change is submitted, **when** The history is read, **then** It holds 'Address change requested' and a System entry 'Address effective'..
- **Given** A same-state change was submitted on the client page, **when** The page updates, **then** A toast says 'Address updated' and a notice says 'The new address is effective.'.

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B02: The system holds a move to another state for Supervising Principal approval, flags two tax documents and keeps the current address in effect.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a valid NY address, **then** The API returns 201, the change status is PENDING_PRINCIPAL_APPROVAL and the effective address is still NJ..
- **Given** A state-change request is accepted, **when** The change is read, **then** flaggedDocuments holds 'State tax residency certification' and 'State withholding election form', and history holds 'Address change requested' and a System entry 'Sent for approval'..
- **Given** The request is pending, **when** Any reviewer views the change, **then** Both flagged documents are shown to the reviewer..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`, `approverLabel`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: The system makes the proposed address effective only after the Supervising Principal and then Tax Operations approve, and records each approval in the history.

- **Given** A change waits for the Supervising Principal, **when** The principal approves, **then** The status becomes PENDING_TAX_APPROVAL and the effective address does not change..
- **Given** A change waits for Tax Operations, **when** The Tax Operations reviewer approves and no phone verification is outstanding, **then** The status becomes EFFECTIVE and the effective address equals the proposed address..
- **Given** Both approvals are given, **when** The history is read, **then** Actions are 'Address change requested', 'Sent for approval', 'Approved', 'Approved', 'Address effective', each approval with the demo reviewer's name, role and time..
- **Given** A reviewer approves on the card, **when** The first approval succeeds, **then** A notice says the change now waits for a Tax Operations reviewer..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`, `isPending`, `APPROVER_FOR_STATUS`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "makes the new address effective only after both approvals"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system lets only an Advisor propose an address change, and checks the role before it validates the address.

- **Given** The actor is a Supervising Principal or Operations, **when** They post an address change, **then** The API returns 403 with the message 'You need the Advisor role to propose an address change.'.
- **Given** The actor is not an Advisor and the address is invalid, **when** They post the change, **then** The API returns 403, not 400..
- **Given** The role picker is set to anything but Advisor, **when** A client page is opened, **then** The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: The system lets only the Supervising Principal give the first approval and only Tax Operations the second, with the fixed demo reviewer name. Other roles are refused and see a note.

- **Given** A change is pending and the actor has the wrong role, **when** They post to the approve endpoint, **then** The API returns 403 naming the change ID and the change stays unchanged..
- **Given** The actor has the right role but not the fixed demo name, **when** They approve, **then** The API returns 403 'Invalid reviewer identity for address change <id>.'.
- **Given** A card is shown to a role whose step it is not, **when** The card renders, **then** There is no approve button and a note says who the change is waiting for..
- **Given** The role is the one whose step it is, **when** The card renders, **then** It shows 'Approve this change?' and an 'Approve address change' button..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`), `src/domain/roles.ts` (`requireRole`, `DEMO_USERS`), `server/api.ts` (`createApi`, `readActor`), `src/pages/ClientPage.tsx` (`AddressChangeCard`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"

### CAP-ADDRESS-B06: The system refuses an approval that is out of order, repeated, for a change not waiting, or for an unknown change, with a message that carries the record ID.

- **Given** A change is no longer waiting for approval, **when** Approval is requested, **then** The domain throws CONFLICT 'Address change <id> is not waiting for approval.' and the API returns 409..
- **Given** An unknown change ID, **when** Approval is posted, **then** The API returns 404 'Address change <id> not found.'.
- **Given** The Supervising Principal already approved, **when** The principal approves again, **then** It is refused with an error naming Tax Operations and nothing changes..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`), `server/api.ts` (`createApi`, `STATUS`, `errorResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`)

Tests: `src/domain/address.test.ts`: "refuses to approve a change twice"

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

### CAP-ADDRESS-B09: The system allows only one open address change per client while it waits at either approval stage, and shows the form locked.

- **Given** A client has a change waiting at either stage, **when** An advisor posts another change, **then** The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'.
- **Given** A client has a pending change and the role is Advisor, **when** The client page is shown, **then** The form is locked and the mailing address card says the current address stays in effect until both approvals are recorded..
- **Given** Tax Operations has not approved, **when** The page is read, **then** The move stays pending and the old address stays in effect..

Code: `src/domain/address.ts` (`proposeAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"

### CAP-ADDRESS-B10: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.

- **Given** A client has several address changes, **when** GET /api/clients/:id is called, **then** The response holds the client and their changes with the newest first..
- **Given** A client ID that does not exist, **when** GET /api/clients/:id is called, or an address change is posted for it, **then** The API returns 404 NOT_FOUND..
- **Given** The client page is opened for an ID that does not exist, **when** The load fails, **then** The page shows the error and a 'Back to clients' link..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`), `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`, `EmptyState`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The system tells the advisor before submit whether the change takes effect at once or needs Supervising Principal and Tax Operations approval.

- **Given** No state is chosen, **when** The advisor looks at the form, **then** The hint reads 'A move to another state needs Supervising Principal and Tax Operations approval.'.
- **Given** A different state is chosen, **when** The hint updates, **then** It reads 'Moves from X to Y. This change needs Supervising Principal and Tax Operations approval before it takes effect.'.
- **Given** The current state is chosen, **when** The hint updates, **then** It reads 'Stays in X. This change takes effect as soon as you submit.'.

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`), `src/components/AddressFields.tsx` (`AddressFields`)

Tests: none yet

### CAP-ADDRESS-B12: The system shows each address change as a card with status, steps for both approvals, old and new address, flagged documents and history.

- **Given** A client has address changes, **when** The page loads, **then** Each change is an article 'Address change AC-n' with a status badge, a Was/New pair and a History list..
- **Given** A same-state change, **when** Steps are shown, **then** They are Requested and In effect ('No approval needed')..
- **Given** A move to another state, **when** Steps are shown, **then** They are Supervising Principal approval, Tax Operations approval and In effect; the current step is the stage the change waits at, captioned 'Needs you' for the reviewer whose step it is..
- **Given** No address changes, **when** The page loads, **then** An empty state 'No address changes yet' shows..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `ClientPage`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/domain/types.ts` (`AddressChange`, `AddressChangeStatus`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B13: The system confirms each submit or approval with a toast and a page notice, and shows API errors in a notice without losing the form.

- **Given** A change request needs approval, **when** It is submitted, **then** A toast says 'Change AC-n submitted', the form is cleared, and the page scrolls to the top..
- **Given** The submit or approve call fails, **when** The error returns, **then** An error notice shows the server message. The form values remain..
- **Given** A request is in flight, **when** The button is shown, **then** It is disabled and marked aria-busy..

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`, `AddressChangeCard`, `ClientPage`), `src/components/Toast.tsx` (`ToastProvider`, `useToast`), `src/components/Notice.tsx` (`Notice`), `src/api/client.ts` (`ApiError`, `api`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B14: The system maps domain errors to HTTP statuses and returns a generic message for unexpected failures.

- **Given** A VALIDATION, FORBIDDEN, NOT_FOUND or CONFLICT domain error, **when** The API responds, **then** The status is 400, 403, 404 or 409 and the body is { error: { code, message, fields? } }..
- **Given** An unexpected error occurs, **when** The API responds, **then** The status is 500 with code INTERNAL and 'Something went wrong. Try again.'.
- **Given** An unknown /api route, **when** It is called, **then** The API returns 404 'No such API route.'.

Code: `server/api.ts` (`errorResponse`, `STATUS`, `createApi`, `ApiResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `src/api/contract.ts` (`ApiErrorBody`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "refuses a second change while one is pending (409)"; `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B15: The system keeps the request record (who asked, how received, who entered it); an interstate email request does not take effect until phone verification is recorded.

- **Given** An advisor submits with requested by and received by Phone or Email, **when** The change is saved, **then** The request keeps requestedBy, receivedVia and enteredBy, shown on the card..
- **Given** An email request has both approvals, **when** Tax Operations approves, **then** The status is PENDING_PHONE_VERIFICATION and the address is unchanged..
- **Given** An Advisor records phone verification, **when** POST verify-phone succeeds, **then** The history gets 'Phone verification recorded' and the address becomes effective..

Code: `server/api.ts` (`createApi`, `proposeBodySchema`), `src/domain/address.ts` (`proposeAddressChange`, `approveAddressChange`), `src/pages/ClientPage.tsx` (`AddressChangeForm`, `AddressChangeCard`), `src/api/client.ts` (`api`)

Tests: `server/api.test.ts`: "holds email requests until phone verification, even after both approvals"

## Business rules

- Only an Advisor can propose an address change (requireRole 'ADVISOR').
- A change is a state change when the trimmed, upper-cased state codes differ. Otherwise it is same-state.
- A same-state change has status EFFECTIVE and no flagged documents. It takes effect at once.
- A state change starts as PENDING_PRINCIPAL_APPROVAL and flags 'State tax residency certification' and 'State withholding election form'. The client's address does not change until both approvals.
- The Supervising Principal gives the first approval, moving the change to PENDING_TAX_APPROVAL. Tax Operations gives the second. Approver per status is set in APPROVER_FOR_STATUS, and the actor name must be the fixed demo name of the role.
- An interstate email request is not effective, even after both approvals, until phone verification is recorded (PENDING_PHONE_VERIFICATION).
- A change that is not EFFECTIVE counts as pending (isPending).
- A client can have only one pending change at a time. Proposing another gives CONFLICT.
- A proposed address equal to the current one (ignoring case and repeated spaces) is rejected with VALIDATION.
- Address rules: street 1–100 chars; city 1–60 chars; state one of the 50 states plus DC (upper-case); ZIP exactly 5 digits. All fields are trimmed.
- The check order on propose is: role, body validation, client exists, pending change, same address.
- Every request and approval appends entries to the history. Past entries are never edited. System entries carry the actor 'System'.
- Approval refusal messages carry record IDs, not client personal data.
- IDs come from a counter, so new changes are AC-<n> in sequence.
- Mailing addresses are US-only.

## Workflows

### Same-state address change

1. The advisor opens /clients/:id and sees the current mailing address.
2. The advisor fills Street address, City, State and ZIP code.
3. The advisor clicks 'Submit address change'.
4. The API stores a change with status EFFECTIVE and updates the client's address.
5. The page shows 'Address updated' and 'The new address is effective.'

### Move to another state with two approvals

1. The advisor enters an address in another state and sees the hint that it needs Supervising Principal and Tax Operations approval.
2. The advisor submits. The API stores a PENDING_PRINCIPAL_APPROVAL change with two flagged documents; the address is unchanged and the form is locked.
3. The Supervising Principal approves; the status becomes PENDING_TAX_APPROVAL.
4. The Tax Operations reviewer approves.
5. If the request came by email and phone verification is not recorded, the status becomes PENDING_PHONE_VERIFICATION until an Advisor records it.
6. Otherwise the change becomes EFFECTIVE, the address updates and the history shows both approvals.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } with changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress, request? }. Advisor only. Returns 201 with the updated client view. Errors: 400, 403, 404, 409 pending change. |
| POST | `/api/address-changes/:id/approve` | Body { actor }. Supervising Principal first, then Tax Operations, with the fixed demo name. Returns 200 with the client view. Errors: 403, 404, 409. |
| POST | `/api/address-changes/:id/verify-phone` | Body { actor }. Advisor only. Records phone verification; makes an approved email request effective. Errors: 403, 404, 409 not needed. |

## Security

- There is no login. The actor (name and role) comes from the request body. The role is chosen in the top bar.
- Approval requires the right role and the fixed demo name for it; other identities get 403.
- Role checks run on the server in the domain functions (requireRole) and in the API. The UI also hides or locks actions the role cannot use.
- The actor is validated: name 1–80 trimmed characters, role one of the known roles.
- The role check runs before the address is validated.
- Each write runs one at a time and is saved atomically. If a rule fails, nothing is saved.
- Refusal messages use record IDs, not client personal data. Unexpected errors return a generic message and are logged.

## Known issues

- TODO-VERIFY: GET /api/clients (the list with pendingChangeStatus) is shared with the client-list capability.
- The actor identity is not authenticated, so any caller can claim any role; the fixed-name check only blocks mistakes.
- The server `pad` helper in api.ts only converts a number to a string; it does not pad.
- TODO-VERIFY: Whether a missing request object is treated as a phone-received, verified request (the domain defaults it so).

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
