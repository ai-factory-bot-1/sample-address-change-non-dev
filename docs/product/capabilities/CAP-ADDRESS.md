---
id: CAP-ADDRESS
title: Address changes
description: An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval followed by Tax Operations approval.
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
    description: The system holds a move to another state for sequential approvals and flags two tax documents. The current address stays in effect.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The advisor submits a valid NY address
        then: The API returns 201, the change has status PENDING_PRINCIPAL_APPROVAL, and the client's effective address remains the NJ address.
      - given: A state-change request is accepted
        when: The change is read
        then: The flagged documents are 'State tax residency certification' and 'State withholding election form'. History records the requester's name, role and time, followed by a System entry 'Sent for approval'; earlier entries are kept.
      - given: A state-change request is pending principal approval
        when: The client list is loaded
        then: The client shows pendingChangeStatus PENDING_PRINCIPAL_APPROVAL.
      - given: The advisor submits a move to NY on the client page
        when: The page updates
        then: The notice says the Supervising Principal and then Tax Operations must approve and the current address stays in effect. The card shows 'Awaiting approval' and the affected tax documents.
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
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/api/contract.ts
          symbols:
            - ClientView
            - ClientSummary
      tests:
        - path: src/domain/address.test.ts
          name: holds a change of state for Supervising Principal approval and flags tax documents
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B03
    description: A Supervising Principal's approval sends a pending move to tax review without changing the effective address.
    criteria:
      - given: A state change waits for principal approval
        when: A Supervising Principal approves it
        then: The API returns 200, the status becomes PENDING_TAX_REVIEW, and the client's effective address remains unchanged.
      - given: The principal approves a pending change
        when: The history is read
        then: An 'Approved' entry records the principal's name, role and time and says the change now waits for tax review. Earlier entries remain.
      - given: The principal is viewing a pending change card
        when: They click 'Approve address change'
        then: The page says the change now waits for Tax Operations and the old mailing address remains effective.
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
          name: makes the new address effective when the Supervising Principal approves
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
    description: The system permits approval only by the role responsible for the current stage and hides the control from other roles.
    criteria:
      - given: A change waits for principal approval
        when: A Supervising Principal views its card
        then: The card offers 'Approve address change'. Other roles do not see the button and see a locked note naming the Supervising Principal.
      - given: A change waits for tax review
        when: Tax Operations views its card
        then: The card offers 'Approve address change'. Other roles do not see the button and see a locked note naming Tax Operations.
      - given: A change is waiting for either approval
        when: An Advisor or Operations requests approval
        then: The API returns 403 FORBIDDEN and names the required role.
      - given: A change waits for one approval stage
        when: The approver for the other stage requests approval
        then: The API returns 409 CONFLICT rather than 403.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - canApproveAddressChange
            - approverRole
            - APPROVER_FOR_STATUS
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: src/components/PageState.tsx
          symbols:
            - Locked
      tests:
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system refuses an approval when the change is not waiting for that approval.
    criteria:
      - given: A change is already EFFECTIVE
        when: It is approved again
        then: The API returns 409 CONFLICT with 'This address change is not waiting for approval.'
      - given: A change waits for principal approval
        when: Tax Operations requests approval
        then: The API returns 409 CONFLICT with 'This address change is not waiting for your approval.'
      - given: A change waits for tax review
        when: A Supervising Principal requests approval again
        then: The API returns 409 CONFLICT with 'This address change is not waiting for your approval.'
      - given: An unknown change ID
        when: An approval request is posted
        then: The API returns 404 'Address change not found.'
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
    description: The system allows only one address change waiting for approval per client at a time.
    criteria:
      - given: A client has a change waiting for principal approval or tax review
        when: An advisor posts another change
        then: The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'
      - given: A client has a pending change and the role is Advisor
        when: The client page is shown
        then: The change form is replaced by a locked note saying the change is waiting for approval, and the mailing address card says the address stays in effect until then.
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
    description: The system tells the advisor before submission whether the change takes effect at once or waits for two approvals.
    criteria:
      - given: No state is chosen
        when: The advisor looks at the form
        then: The hint reads 'A move to another state waits for the Supervising Principal and then Tax Operations before it takes effect.'
      - given: A state different from the current one is chosen
        when: The hint updates
        then: It reads 'Moves from X to Y. This change waits for the Supervising Principal and then Tax Operations before it takes effect.'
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
    description: The system shows each address change as a card with status, progress steps, addresses, flagged documents and audit history.
    criteria:
      - given: A client has address changes
        when: The client page loads
        then: Each change is an article named 'Address change AC-n' with a status badge, Was and New addresses, and history with actor, role and time.
      - given: A same-state change
        when: Its steps are shown
        then: The steps are Requested and In effect, with 'No approval needed' and no approval steps.
      - given: A move to another state
        when: Its steps are shown
        then: The steps are Requested, Principal approval, Tax review and In effect.
      - given: A change waits for principal approval
        when: Its steps are shown
        then: Principal approval is current, captioned 'Needs you' for a Supervising Principal and 'Waiting for approval' for other roles. Tax review and In effect are upcoming.
      - given: A change waits for tax review
        when: Its card is shown
        then: The badge says 'Awaiting tax review', Principal approval is done, Tax review is current and In effect is upcoming. Tax review says 'Needs you' for Tax Operations and 'Waiting for tax review' for other roles.
      - given: A client has no address changes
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
        - path: src/format.ts
          symbols:
            - formatDateTime
            - formatDate
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
        - path: src/domain/types.ts
          symbols:
            - AddressChange
            - AddressChangeStatus
            - AuditEvent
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
    description: Tax Operations approves a move waiting for tax review, making the proposed address effective.
    criteria:
      - given: A move is waiting for tax review and the user acts as Tax Operations
        when: They click 'Approve address change' on its card
        then: The change becomes EFFECTIVE, the client's mailing address becomes the proposed address, and the card marks the change in effect. The notice says 'Approved. The new address is effective.'
      - given: Tax Operations approves a move
        when: The history is read
        then: An 'Approved' entry records the approver's name, role and time, followed by an 'Address effective' entry. Earlier entries remain.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
            - canApproveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - changeSteps
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
      tests:
        - path: src/domain/address.test.ts
          name: makes the new address effective when the Supervising Principal approves
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
---

# Address changes

An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval followed by Tax Operations approval.

## Purpose

Advisors use it to update a client's mailing address. Supervising Principals and Tax Operations review moves to another state before the new address takes effect.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a new valid NJ address that differs from the current one, **then** The API returns 201, the change has status EFFECTIVE and an empty flagged-documents list, and the client's effective address is the new address..
- **Given** A same-state change was just submitted, **when** The client list is loaded, **then** The client has no pending change status..
- **Given** A same-state change is submitted, **when** The change history is read, **then** It holds 'Address change requested' and a System entry 'Address effective'..
- **Given** A same-state change was just submitted on the client page, **when** The page updates, **then** A toast says 'Address updated' and a notice says 'The new address is effective.'.

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B02: The system holds a move to another state for sequential approvals and flags two tax documents. The current address stays in effect.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a valid NY address, **then** The API returns 201, the change has status PENDING_PRINCIPAL_APPROVAL, and the client's effective address remains the NJ address..
- **Given** A state-change request is accepted, **when** The change is read, **then** The flagged documents are 'State tax residency certification' and 'State withholding election form'. History records the requester's name, role and time, followed by a System entry 'Sent for approval'; earlier entries are kept..
- **Given** A state-change request is pending principal approval, **when** The client list is loaded, **then** The client shows pendingChangeStatus PENDING_PRINCIPAL_APPROVAL..
- **Given** The advisor submits a move to NY on the client page, **when** The page updates, **then** The notice says the Supervising Principal and then Tax Operations must approve and the current address stays in effect. The card shows 'Awaiting approval' and the affected tax documents..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/api/contract.ts` (`ClientView`, `ClientSummary`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: A Supervising Principal's approval sends a pending move to tax review without changing the effective address.

- **Given** A state change waits for principal approval, **when** A Supervising Principal approves it, **then** The API returns 200, the status becomes PENDING_TAX_REVIEW, and the client's effective address remains unchanged..
- **Given** The principal approves a pending change, **when** The history is read, **then** An 'Approved' entry records the principal's name, role and time and says the change now waits for tax review. Earlier entries remain..
- **Given** The principal is viewing a pending change card, **when** They click 'Approve address change', **then** The page says the change now waits for Tax Operations and the old mailing address remains effective..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "makes the new address effective when the Supervising Principal approves"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system lets only an Advisor propose an address change, and checks the role before it validates the address.

- **Given** The actor is a Supervising Principal or Operations, **when** They post an address change, **then** The API returns 403 with the message 'You need the Advisor role to propose an address change.'.
- **Given** The actor is not an Advisor and the address is invalid, **when** They post the change, **then** The API returns 403, not 400..
- **Given** The role picker is set to anything but Advisor, **when** A client page is opened, **then** The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: The system permits approval only by the role responsible for the current stage and hides the control from other roles.

- **Given** A change waits for principal approval, **when** A Supervising Principal views its card, **then** The card offers 'Approve address change'. Other roles do not see the button and see a locked note naming the Supervising Principal..
- **Given** A change waits for tax review, **when** Tax Operations views its card, **then** The card offers 'Approve address change'. Other roles do not see the button and see a locked note naming Tax Operations..
- **Given** A change is waiting for either approval, **when** An Advisor or Operations requests approval, **then** The API returns 403 FORBIDDEN and names the required role..
- **Given** A change waits for one approval stage, **when** The approver for the other stage requests approval, **then** The API returns 409 CONFLICT rather than 403..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`, `APPROVER_FOR_STATUS`), `src/domain/roles.ts` (`requireRole`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ADDRESS-B06: The system refuses an approval when the change is not waiting for that approval.

- **Given** A change is already EFFECTIVE, **when** It is approved again, **then** The API returns 409 CONFLICT with 'This address change is not waiting for approval.'.
- **Given** A change waits for principal approval, **when** Tax Operations requests approval, **then** The API returns 409 CONFLICT with 'This address change is not waiting for your approval.'.
- **Given** A change waits for tax review, **when** A Supervising Principal requests approval again, **then** The API returns 409 CONFLICT with 'This address change is not waiting for your approval.'.
- **Given** An unknown change ID, **when** An approval request is posted, **then** The API returns 404 'Address change not found.'.

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`), `server/api.ts` (`createApi`, `STATUS`, `errorResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`)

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

### CAP-ADDRESS-B09: The system allows only one address change waiting for approval per client at a time.

- **Given** A client has a change waiting for principal approval or tax review, **when** An advisor posts another change, **then** The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'.
- **Given** A client has a pending change and the role is Advisor, **when** The client page is shown, **then** The change form is replaced by a locked note saying the change is waiting for approval, and the mailing address card says the address stays in effect until then..

Code: `src/domain/address.ts` (`proposeAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"

### CAP-ADDRESS-B10: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.

- **Given** A client has several address changes, **when** GET /api/clients/:id is called, **then** The response holds the client and their changes with the newest first..
- **Given** A client ID that does not exist, **when** GET /api/clients/:id is called, or an address change is posted for it, **then** The API returns 404 NOT_FOUND..
- **Given** The client page is opened for an ID that does not exist, **when** The load fails, **then** The page shows the error and a 'Back to clients' link..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`), `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`, `EmptyState`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The system tells the advisor before submission whether the change takes effect at once or waits for two approvals.

- **Given** No state is chosen, **when** The advisor looks at the form, **then** The hint reads 'A move to another state waits for the Supervising Principal and then Tax Operations before it takes effect.'.
- **Given** A state different from the current one is chosen, **when** The hint updates, **then** It reads 'Moves from X to Y. This change waits for the Supervising Principal and then Tax Operations before it takes effect.'.
- **Given** The current state is chosen, **when** The hint updates, **then** It reads 'Stays in X. This change takes effect as soon as you submit.'.

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`), `src/components/AddressFields.tsx` (`AddressFields`)

Tests: none yet

### CAP-ADDRESS-B12: The system shows each address change as a card with status, progress steps, addresses, flagged documents and audit history.

- **Given** A client has address changes, **when** The client page loads, **then** Each change is an article named 'Address change AC-n' with a status badge, Was and New addresses, and history with actor, role and time..
- **Given** A same-state change, **when** Its steps are shown, **then** The steps are Requested and In effect, with 'No approval needed' and no approval steps..
- **Given** A move to another state, **when** Its steps are shown, **then** The steps are Requested, Principal approval, Tax review and In effect..
- **Given** A change waits for principal approval, **when** Its steps are shown, **then** Principal approval is current, captioned 'Needs you' for a Supervising Principal and 'Waiting for approval' for other roles. Tax review and In effect are upcoming..
- **Given** A change waits for tax review, **when** Its card is shown, **then** The badge says 'Awaiting tax review', Principal approval is done, Tax review is current and In effect is upcoming. Tax review says 'Needs you' for Tax Operations and 'Waiting for tax review' for other roles..
- **Given** A client has no address changes, **when** The page loads, **then** An empty state 'No address changes yet' shows..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `ClientPage`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/format.ts` (`formatDateTime`, `formatDate`), `src/components/PageState.tsx` (`EmptyState`), `src/domain/types.ts` (`AddressChange`, `AddressChangeStatus`, `AuditEvent`)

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

### CAP-ADDRESS-B15: Tax Operations approves a move waiting for tax review, making the proposed address effective.

- **Given** A move is waiting for tax review and the user acts as Tax Operations, **when** They click 'Approve address change' on its card, **then** The change becomes EFFECTIVE, the client's mailing address becomes the proposed address, and the card marks the change in effect. The notice says 'Approved. The new address is effective.'.
- **Given** Tax Operations approves a move, **when** The history is read, **then** An 'Approved' entry records the approver's name, role and time, followed by an 'Address effective' entry. Earlier entries remain..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`)

Tests: `src/domain/address.test.ts`: "makes the new address effective when the Supervising Principal approves"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

## Business rules

- Only an Advisor can propose an address change (requireRole 'ADVISOR').
- A change is a state change when the trimmed, upper-cased state codes differ. Otherwise it is same-state.
- A same-state change has status EFFECTIVE and no flagged documents. It takes effect at once.
- A state change starts with status PENDING_PRINCIPAL_APPROVAL and flags 'State tax residency certification' and 'State withholding election form'.
- A Supervising Principal approves first, changing the status to PENDING_TAX_REVIEW without changing the client's address. Tax Operations then approves, making the change EFFECTIVE and updating the address.
- The approver for each waiting status is set in APPROVER_FOR_STATUS. An approver acting at the wrong stage receives CONFLICT; other wrong roles receive FORBIDDEN.
- A change that is not EFFECTIVE counts as pending (isPending).
- A client can have only one pending change at a time. Proposing another gives CONFLICT.
- A proposed address equal to the current one (ignoring case and repeated spaces) is rejected with VALIDATION.
- Address rules: street 1–100 chars; city 1–60 chars; state must be one of the 50 states plus DC (stored upper-case); ZIP exactly 5 digits. All fields are trimmed.
- The check order on propose is: role, body validation, client exists, pending change, same address.
- Every request and approval appends entries to the change's history. Past entries are never edited. System-made entries carry the actor 'System'.
- Approval checks that the change belongs to the client, otherwise CONFLICT.
- IDs come from a counter, so new changes are AC-<n> in sequence.
- Mailing addresses are US-only.

## Workflows

### Same-state address change

1. The advisor opens /clients/:id and sees the current mailing address.
2. The advisor fills Street address, City, State and ZIP code. The hint says the change takes effect as soon as they submit.
3. The advisor clicks 'Submit address change'.
4. The API validates and stores a change with status EFFECTIVE and updates the client's address.
5. The page shows the toast 'Address updated' and the notice 'The new address is effective.'

### Move to another state with two approvals

1. The advisor enters an address in a different state and sees that it waits for the Supervising Principal and then Tax Operations.
2. The advisor clicks 'Submit address change'.
3. The API stores a PENDING_PRINCIPAL_APPROVAL change with two flagged tax documents. The effective address remains unchanged.
4. The notice describes both approvals. The form is locked while the change is pending, and the client list shows 'Awaiting approval'.
5. The user switches to Supervising Principal, reviews the change and clicks 'Approve address change'.
6. The API records the principal's approval and sets PENDING_TAX_REVIEW without changing the effective address. The card and client list show 'Awaiting tax review'.
7. The user switches to Tax Operations and clicks 'Approve address change'.
8. The API records the tax approval, sets the change EFFECTIVE, updates the address and appends an 'Address effective' history entry.
9. The page shows 'Approved. The new address is effective.'

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } with changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress }. Advisor only. Returns 201 with the updated client view. Errors: 400 validation, 403 role, 404 client, 409 pending change. |
| POST | `/api/address-changes/:id/approve` | Body { actor }. Supervising Principal approves the principal stage; Tax Operations approves the tax stage. Returns 200 with the updated client view. Errors: 403 role, 404 change or client, 409 wrong stage or not waiting. |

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
- No test covers the locked form for non-Advisor roles, the locked form while a change is pending, the pre-submit routing hint, or 404 on approving an unknown change.
- The server pad helper in api.ts only converts a number to a string; it does not pad.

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
