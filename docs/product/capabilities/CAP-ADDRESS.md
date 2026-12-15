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
    description: The system holds a move to another state for Supervising Principal approval, then Tax Operations approval, and flags two tax documents. The current address stays in effect.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor who gave a requester and a request channel
        when: The advisor submits a valid NY address
        then: The API returns 201, the change status is PENDING_PRINCIPAL_APPROVAL, and the client's effective address is still the NJ address.
      - given: A state-change request is accepted
        when: The change is read
        then: flaggedDocuments holds 'State tax residency certification' and 'State withholding election form'. The history holds 'Address change requested' and a System entry 'Sent for approval' that names both approvals.
      - given: A state-change request is pending at either approval step
        when: The client list is loaded
        then: The client shows pendingChangeStatus PENDING_PRINCIPAL_APPROVAL or PENDING_TAX_APPROVAL.
      - given: The advisor submits a move to NY on the client page
        when: The page updates
        then: A notice says the change waits for Supervising Principal approval and then Tax Operations approval, and the current address stays effective. The card shows 'Awaiting approval' and the flagged documents.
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
    description: A Supervising Principal approves a move waiting for that step. The approval is recorded in the history and the request moves to Tax Operations. The address does not change yet.
    criteria:
      - given: A change is PENDING_PRINCIPAL_APPROVAL and the actor is a Supervising Principal
        when: The principal approves it
        then: The API returns 200, the status is PENDING_TAX_APPROVAL, and the client's effective address is unchanged.
      - given: The principal approved
        when: The history is read
        then: An 'Approved' entry is appended with the reviewer's name, role and time. Earlier entries are kept and unchanged.
      - given: A change waits for the Supervising Principal and the role is Supervising Principal
        when: The principal opens the card
        then: The card shows the current and proposed addresses, the flagged documents and the history, with an 'Approve address change' button. No tax document confirmation is asked.
      - given: The principal clicks 'Approve address change'
        when: The call succeeds
        then: A toast says 'Change AC-n approved' and a notice says the change now waits for a Tax Operations reviewer. The mailing address is unchanged.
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
            - approvalBodySchema
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/address.test.ts
          name: requires both approvals and email phone confirmation
        - path: src/domain/address.test.ts
          name: names the Supervising Principal as the approver of a pending move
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
    description: The system lets only a Supervising Principal approve the first step. Other roles are refused and see a locked note.
    criteria:
      - given: A change is waiting and the actor is an Advisor or Operations
        when: They post to the approve endpoint
        then: The API returns 403 naming the required role, and the change stays pending.
      - given: A change waits for the Supervising Principal and a Tax Operations user approves
        when: The request is posted
        then: It is refused with 'Supervising Principal approval is required before Tax Operations approval.'
      - given: A waiting card is shown to a role that cannot approve its current step
        when: The card renders
        then: It shows no approve button, only a locked note.
      - given: The role is Supervising Principal and the change waits for that step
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
    description: The system refuses Supervising Principal approval when the change is not waiting for that step, explains why, and leaves the address and history unchanged.
    criteria:
      - given: A change is already EFFECTIVE or waits for Tax Operations
        when: A Supervising Principal approves it
        then: The domain throws a CONFLICT 'This address change is not waiting for Supervising Principal approval.' and the API returns 409.
      - given: An approval request names an unknown change ID
        when: It is posted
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
      - given: A client has a pending address change
        when: An advisor posts another change
        then: The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'
      - given: A client has a pending change and the role is Advisor
        when: The client page is shown
        then: The change form is replaced by a locked note saying the change 'is waiting for approval', and the mailing address card says the address stays in effect until then.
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
    description: The system shows the advisor, before they submit, whether the change takes effect at once or waits for two approvals.
    criteria:
      - given: The form has no state chosen
        when: The advisor looks at the form
        then: The hint reads 'A move to another state needs Supervising Principal approval and then Tax Operations approval.'
      - given: A state different from the current one is chosen
        when: The hint updates
        then: It reads 'Moves from X to Y. This change waits for Supervising Principal approval and then Tax Operations approval before it takes effect.'
      - given: The current state is chosen
        when: The hint updates
        then: It reads 'Stays in X. This change takes effect as soon as you submit and needs no approval.'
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
    description: The change card shows both approval steps with the current step, the request details, and any phone confirmation requirement.
    criteria:
      - given: A same-state change
        when: Its steps are shown
        then: The steps are Requested and In effect ('No approval needed'), with no approval steps.
      - given: A move waiting for the Supervising Principal
        when: Its steps are shown
        then: Principal approval is current ('Needs you' for a Supervising Principal, otherwise 'Waiting for Supervising Principal') and Tax Operations approval is upcoming.
      - given: A move waiting for Tax Operations
        when: Its steps are shown
        then: Principal approval is done with the reviewer's name, and Tax Operations approval is current ('Needs you' for Tax Operations, otherwise 'Waiting for Tax Operations').
      - given: A move with a request channel
        when: The card is shown
        then: A line shows the requester, the request channel and who entered it. An Email request adds that phone confirmation with the client is required before the change takes effect.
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
    description: The system confirms each submit or approval with a toast and a notice, and shows the reason for a refusal in a notice while keeping the entered address.
    criteria:
      - given: A move is submitted
        when: The call succeeds
        then: A toast says 'Change AC-n submitted', the form is cleared, and a notice says the change waits for Supervising Principal approval and then Tax Operations approval.
      - given: The submit or approve call fails
        when: The error returns
        then: The server message is shown in an error notice or beside the field, and the entered address remains.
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
    description: For a move to another state the advisor must give who requested it and the channel, and the system records both with who entered it.
    criteria:
      - given: The advisor chose a state different from the current one
        when: The form is shown
        then: A 'Requester' select (Client or Advisor on the client's behalf) and a 'Request channel' select (Phone, Signed form, Client portal, Email) appear.
      - given: A move to another state without a requester or channel
        when: It is submitted
        then: It is refused with a VALIDATION error with messages 'Choose a requester' and 'Choose a request channel'.
      - given: A move is accepted
        when: The history is read
        then: The 'Address change requested' entry holds the previous and proposed addresses, the requester, the channel and who entered it.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
        - path: server/api.ts
          symbols:
            - proposeBodySchema
            - createApi
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/domain/types.ts
          symbols:
            - AddressChange
            - Requester
            - RequestChannel
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B16
    description: The system marks a move requested by email as needing phone confirmation with the client before it can take effect.
    criteria:
      - given: A move was requested by Email
        when: The card is shown
        then: It says phone confirmation with the client is required before the change takes effect.
      - given: An Email request waits for Tax Operations and the role is Tax Operations
        when: The card is shown
        then: A checkbox 'I confirm the client was reached by phone to verify the request' appears.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: src/components/Field.tsx
          symbols:
            - Checkbox
      tests:
        - path: src/domain/address.test.ts
          name: requires both approvals and email phone confirmation
    provenance: inferred
  - id: CAP-ADDRESS-B17
    description: A Tax Operations reviewer approves a move waiting for that step after confirming the tax document review. The approval makes the new address effective.
    criteria:
      - given: A change is PENDING_TAX_APPROVAL and the actor is Tax Operations
        when: The reviewer opens the card
        then: The card shows the request, the Supervising Principal's approval and the flagged documents, with the checkbox 'I confirm the flagged tax documents were reviewed'.
      - given: The reviewer confirmed the document review (and phone contact for an Email request)
        when: They approve
        then: The status is EFFECTIVE and the client's effective address is the proposed address.
      - given: The approval succeeded
        when: The history is read
        then: It holds both 'Approved' entries with name, role and time, then a System 'Address effective' entry. Earlier entries are unchanged.
      - given: The approval succeeded on the page
        when: The page updates
        then: The notice 'Approved. The new address is effective.' shows.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - canApproveAddressChange
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
        - path: server/api.ts
          symbols:
            - createApi
            - approvalBodySchema
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/domain/address.test.ts
          name: requires both approvals and email phone confirmation
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B18
    description: The system refuses Tax Operations approval when a precondition is missing, explains it, and leaves the request pending with the current address in effect.
    criteria:
      - given: The change is not waiting for Tax Operations, or no Supervising Principal approval is recorded
        when: Tax Operations approves
        then: A CONFLICT is returned (409) saying what is missing.
      - given: The Tax Operations actor has the same name as the Supervising Principal who approved
        when: They approve
        then: The request is refused with FORBIDDEN 'The Tax Operations reviewer must be a different person.'
      - given: The tax document review is not confirmed
        when: Tax Operations approves
        then: The request is refused with VALIDATION 'Confirm that the flagged tax documents were reviewed.'
      - given: An Email request has no phone confirmation
        when: Tax Operations approves
        then: The request is refused with 'Phone confirmation with the client is required.'
      - given: The actor is not Tax Operations or Supervising Principal
        when: They approve
        then: The request is refused with 403 naming the required role.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
        - path: src/domain/errors.ts
          symbols:
            - DomainError
        - path: server/api.ts
          symbols:
            - createApi
            - STATUS
      tests:
        - path: src/domain/address.test.ts
          name: requires both approvals and email phone confirmation
    provenance: inferred
---

# Address changes

An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval, then Tax Operations approval.

## Purpose

Advisors use it to update a client's mailing address. Supervising Principals and Tax Operations reviewers approve moves to another state in two steps, so the affected tax documents get a human review before the new address takes effect.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a new valid NJ address that differs from the current one, **then** The API returns 201, the change has status EFFECTIVE and an empty flagged-documents list, and the client's effective address is the new address..
- **Given** A same-state change was just submitted, **when** The client list is loaded, **then** The client has no pending change status..
- **Given** A same-state change is submitted, **when** The change history is read, **then** It holds 'Address change requested' and a System entry 'Address effective'..
- **Given** A same-state change was just submitted on the client page, **when** The page updates, **then** A toast says 'Address updated' and a notice says 'The new address is effective.'.

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B02: The system holds a move to another state for Supervising Principal approval, then Tax Operations approval, and flags two tax documents. The current address stays in effect.

- **Given** A client lives in NJ and the actor is an Advisor who gave a requester and a request channel, **when** The advisor submits a valid NY address, **then** The API returns 201, the change status is PENDING_PRINCIPAL_APPROVAL, and the client's effective address is still the NJ address..
- **Given** A state-change request is accepted, **when** The change is read, **then** flaggedDocuments holds 'State tax residency certification' and 'State withholding election form'. The history holds 'Address change requested' and a System entry 'Sent for approval' that names both approvals..
- **Given** A state-change request is pending at either approval step, **when** The client list is loaded, **then** The client shows pendingChangeStatus PENDING_PRINCIPAL_APPROVAL or PENDING_TAX_APPROVAL..
- **Given** The advisor submits a move to NY on the client page, **when** The page updates, **then** A notice says the change waits for Supervising Principal approval and then Tax Operations approval, and the current address stays effective. The card shows 'Awaiting approval' and the flagged documents..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/api/contract.ts` (`ClientView`, `ClientSummary`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: A Supervising Principal approves a move waiting for that step. The approval is recorded in the history and the request moves to Tax Operations. The address does not change yet.

- **Given** A change is PENDING_PRINCIPAL_APPROVAL and the actor is a Supervising Principal, **when** The principal approves it, **then** The API returns 200, the status is PENDING_TAX_APPROVAL, and the client's effective address is unchanged..
- **Given** The principal approved, **when** The history is read, **then** An 'Approved' entry is appended with the reviewer's name, role and time. Earlier entries are kept and unchanged..
- **Given** A change waits for the Supervising Principal and the role is Supervising Principal, **when** The principal opens the card, **then** The card shows the current and proposed addresses, the flagged documents and the history, with an 'Approve address change' button. No tax document confirmation is asked..
- **Given** The principal clicks 'Approve address change', **when** The call succeeds, **then** A toast says 'Change AC-n approved' and a notice says the change now waits for a Tax Operations reviewer. The mailing address is unchanged..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`, `isPending`), `server/api.ts` (`createApi`, `clientView`, `approvalBodySchema`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "requires both approvals and email phone confirmation"; `src/domain/address.test.ts`: "names the Supervising Principal as the approver of a pending move"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system lets only an Advisor propose an address change, and checks the role before it validates the address.

- **Given** The actor is a Supervising Principal or Operations, **when** They post an address change, **then** The API returns 403 with the message 'You need the Advisor role to propose an address change.'.
- **Given** The actor is not an Advisor and the address is invalid, **when** They post the change, **then** The API returns 403, not 400..
- **Given** The role picker is set to anything but Advisor, **when** A client page is opened, **then** The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: The system lets only a Supervising Principal approve the first step. Other roles are refused and see a locked note.

- **Given** A change is waiting and the actor is an Advisor or Operations, **when** They post to the approve endpoint, **then** The API returns 403 naming the required role, and the change stays pending..
- **Given** A change waits for the Supervising Principal and a Tax Operations user approves, **when** The request is posted, **then** It is refused with 'Supervising Principal approval is required before Tax Operations approval.'.
- **Given** A waiting card is shown to a role that cannot approve its current step, **when** The card renders, **then** It shows no approve button, only a locked note..
- **Given** The role is Supervising Principal and the change waits for that step, **when** The card renders, **then** It shows 'Approve this change?' and an 'Approve address change' button..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`), `src/domain/roles.ts` (`requireRole`), `server/api.ts` (`createApi`, `readActor`), `src/pages/ClientPage.tsx` (`AddressChangeCard`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"

### CAP-ADDRESS-B06: The system refuses Supervising Principal approval when the change is not waiting for that step, explains why, and leaves the address and history unchanged.

- **Given** A change is already EFFECTIVE or waits for Tax Operations, **when** A Supervising Principal approves it, **then** The domain throws a CONFLICT 'This address change is not waiting for Supervising Principal approval.' and the API returns 409..
- **Given** An approval request names an unknown change ID, **when** It is posted, **then** The API returns 404 'Address change not found.'.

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

### CAP-ADDRESS-B09: The system allows only one address change waiting for approval per client at a time.

- **Given** A client has a pending address change, **when** An advisor posts another change, **then** The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'.
- **Given** A client has a pending change and the role is Advisor, **when** The client page is shown, **then** The change form is replaced by a locked note saying the change 'is waiting for approval', and the mailing address card says the address stays in effect until then..

Code: `src/domain/address.ts` (`proposeAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"

### CAP-ADDRESS-B10: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.

- **Given** A client has several address changes, **when** GET /api/clients/:id is called, **then** The response holds the client and their changes with the newest first..
- **Given** A client ID that does not exist, **when** GET /api/clients/:id is called, or an address change is posted for it, **then** The API returns 404 NOT_FOUND..
- **Given** The client page is opened for an ID that does not exist, **when** The load fails, **then** The page shows the error and a 'Back to clients' link..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`), `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`, `EmptyState`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The system shows the advisor, before they submit, whether the change takes effect at once or waits for two approvals.

- **Given** The form has no state chosen, **when** The advisor looks at the form, **then** The hint reads 'A move to another state needs Supervising Principal approval and then Tax Operations approval.'.
- **Given** A state different from the current one is chosen, **when** The hint updates, **then** It reads 'Moves from X to Y. This change waits for Supervising Principal approval and then Tax Operations approval before it takes effect.'.
- **Given** The current state is chosen, **when** The hint updates, **then** It reads 'Stays in X. This change takes effect as soon as you submit and needs no approval.'.

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`), `src/components/AddressFields.tsx` (`AddressFields`)

Tests: none yet

### CAP-ADDRESS-B12: The change card shows both approval steps with the current step, the request details, and any phone confirmation requirement.

- **Given** A same-state change, **when** Its steps are shown, **then** The steps are Requested and In effect ('No approval needed'), with no approval steps..
- **Given** A move waiting for the Supervising Principal, **when** Its steps are shown, **then** Principal approval is current ('Needs you' for a Supervising Principal, otherwise 'Waiting for Supervising Principal') and Tax Operations approval is upcoming..
- **Given** A move waiting for Tax Operations, **when** Its steps are shown, **then** Principal approval is done with the reviewer's name, and Tax Operations approval is current ('Needs you' for Tax Operations, otherwise 'Waiting for Tax Operations')..
- **Given** A move with a request channel, **when** The card is shown, **then** A line shows the requester, the request channel and who entered it. An Email request adds that phone confirmation with the client is required before the change takes effect..
- **Given** A client has no address changes, **when** The page loads, **then** An empty state 'No address changes yet' shows..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `ClientPage`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`), `src/domain/types.ts` (`AddressChange`, `AddressChangeStatus`, `AuditEvent`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B13: The system confirms each submit or approval with a toast and a notice, and shows the reason for a refusal in a notice while keeping the entered address.

- **Given** A move is submitted, **when** The call succeeds, **then** A toast says 'Change AC-n submitted', the form is cleared, and a notice says the change waits for Supervising Principal approval and then Tax Operations approval..
- **Given** The submit or approve call fails, **when** The error returns, **then** The server message is shown in an error notice or beside the field, and the entered address remains..
- **Given** A request is in flight, **when** The button is shown, **then** It is disabled and marked aria-busy..

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`, `AddressChangeCard`, `ClientPage`), `src/components/Toast.tsx` (`ToastProvider`, `useToast`), `src/components/Notice.tsx` (`Notice`), `src/api/client.ts` (`ApiError`, `api`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B14: The system maps domain errors to HTTP statuses and returns a generic message for unexpected failures.

- **Given** A VALIDATION, FORBIDDEN, NOT_FOUND or CONFLICT domain error, **when** The API responds, **then** The status is 400, 403, 404 or 409 and the body is { error: { code, message, fields? } }..
- **Given** An unexpected error occurs, **when** The API responds, **then** The status is 500 with code INTERNAL and 'Something went wrong. Try again.'.
- **Given** An unknown /api route, **when** It is called, **then** The API returns 404 'No such API route.'.

Code: `server/api.ts` (`errorResponse`, `STATUS`, `createApi`, `ApiResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `src/api/contract.ts` (`ApiErrorBody`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "refuses a second change while one is pending (409)"; `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B15: For a move to another state the advisor must give who requested it and the channel, and the system records both with who entered it.

- **Given** The advisor chose a state different from the current one, **when** The form is shown, **then** A 'Requester' select (Client or Advisor on the client's behalf) and a 'Request channel' select (Phone, Signed form, Client portal, Email) appear..
- **Given** A move to another state without a requester or channel, **when** It is submitted, **then** It is refused with a VALIDATION error with messages 'Choose a requester' and 'Choose a request channel'..
- **Given** A move is accepted, **when** The history is read, **then** The 'Address change requested' entry holds the previous and proposed addresses, the requester, the channel and who entered it..

Code: `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`proposeBodySchema`, `createApi`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/types.ts` (`AddressChange`, `Requester`, `RequestChannel`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B16: The system marks a move requested by email as needing phone confirmation with the client before it can take effect.

- **Given** A move was requested by Email, **when** The card is shown, **then** It says phone confirmation with the client is required before the change takes effect..
- **Given** An Email request waits for Tax Operations and the role is Tax Operations, **when** The card is shown, **then** A checkbox 'I confirm the client was reached by phone to verify the request' appears..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`), `src/domain/address.ts` (`approveAddressChange`), `src/components/Field.tsx` (`Checkbox`)

Tests: `src/domain/address.test.ts`: "requires both approvals and email phone confirmation"

### CAP-ADDRESS-B17: A Tax Operations reviewer approves a move waiting for that step after confirming the tax document review. The approval makes the new address effective.

- **Given** A change is PENDING_TAX_APPROVAL and the actor is Tax Operations, **when** The reviewer opens the card, **then** The card shows the request, the Supervising Principal's approval and the flagged documents, with the checkbox 'I confirm the flagged tax documents were reviewed'..
- **Given** The reviewer confirmed the document review (and phone contact for an Email request), **when** They approve, **then** The status is EFFECTIVE and the client's effective address is the proposed address..
- **Given** The approval succeeded, **when** The history is read, **then** It holds both 'Approved' entries with name, role and time, then a System 'Address effective' entry. Earlier entries are unchanged..
- **Given** The approval succeeded on the page, **when** The page updates, **then** The notice 'Approved. The new address is effective.' shows..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`), `src/pages/ClientPage.tsx` (`AddressChangeCard`), `server/api.ts` (`createApi`, `approvalBodySchema`), `src/api/client.ts` (`api`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/domain/address.test.ts`: "requires both approvals and email phone confirmation"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B18: The system refuses Tax Operations approval when a precondition is missing, explains it, and leaves the request pending with the current address in effect.

- **Given** The change is not waiting for Tax Operations, or no Supervising Principal approval is recorded, **when** Tax Operations approves, **then** A CONFLICT is returned (409) saying what is missing..
- **Given** The Tax Operations actor has the same name as the Supervising Principal who approved, **when** They approve, **then** The request is refused with FORBIDDEN 'The Tax Operations reviewer must be a different person.'.
- **Given** The tax document review is not confirmed, **when** Tax Operations approves, **then** The request is refused with VALIDATION 'Confirm that the flagged tax documents were reviewed.'.
- **Given** An Email request has no phone confirmation, **when** Tax Operations approves, **then** The request is refused with 'Phone confirmation with the client is required.'.
- **Given** The actor is not Tax Operations or Supervising Principal, **when** They approve, **then** The request is refused with 403 naming the required role..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`), `src/domain/errors.ts` (`DomainError`), `server/api.ts` (`createApi`, `STATUS`)

Tests: `src/domain/address.test.ts`: "requires both approvals and email phone confirmation"

## Business rules

- Only an Advisor can propose an address change (requireRole 'ADVISOR').
- A change is a state change when the trimmed, upper-cased state codes differ. Otherwise it is same-state.
- A same-state change has status EFFECTIVE, no flagged documents, no approval and needs no requester or channel.
- A state change needs a requester (Client or Advisor on the client's behalf) and a request channel (Phone, Signed form, Client portal, Email). It starts as PENDING_PRINCIPAL_APPROVAL and flags 'State tax residency certification' and 'State withholding election form'. The client's address does not change until Tax Operations approves.
- A Supervising Principal approves first and moves the change to PENDING_TAX_APPROVAL. Only a Tax Operations approval makes the address effective.
- Tax Operations approval needs a recorded Supervising Principal approval, a reviewer with a different name, and confirmation that the tax documents were reviewed. An Email request also needs phone confirmation.
- A change that is not EFFECTIVE counts as pending (isPending). APPROVER_FOR_STATUS names the role for each waiting status.
- A client can have only one pending change at a time. Proposing another gives CONFLICT.
- A proposed address equal to the current one (ignoring case and repeated spaces) is rejected with VALIDATION.
- Address rules: street 1–100 chars; city 1–60 chars; state must be one of the 50 states plus DC (stored upper-case); ZIP exactly 5 digits. All fields are trimmed.
- The check order on propose is: role, body validation, client exists, pending change, same address.
- Every request and approval appends entries to the change's history, with reviewer name, role and time. Past entries are never edited. System-made entries carry the actor 'System'.
- Approval checks that the change belongs to the client, otherwise CONFLICT.
- IDs come from a counter, so new changes are AC-<n> in sequence.
- Mailing addresses are US-only.

## Workflows

### Same-state address change

1. The advisor opens /clients/:id and sees the current mailing address.
2. The advisor fills Street address, City, State and ZIP code. The hint says the change takes effect as soon as they submit and needs no approval.
3. The advisor clicks 'Submit address change'.
4. The API validates and stores a change with status EFFECTIVE and updates the client's address.
5. The page shows the toast 'Address updated' and the notice 'The new address is effective.'

### Move to another state with two approvals

1. The advisor enters an address in a different state and sees the hint that it waits for two approvals.
2. The advisor chooses the Requester and the Request channel, then clicks 'Submit address change'.
3. The API stores a change with status PENDING_PRINCIPAL_APPROVAL and the two flagged tax documents. The effective address is unchanged.
4. The page shows a notice that the change waits for Supervising Principal approval and then Tax Operations approval.
5. A Supervising Principal reviews the card and clicks 'Approve address change'. The status becomes PENDING_TAX_APPROVAL.
6. A Tax Operations user confirms the tax document review (and phone contact for an Email request) and clicks 'Approve address change'.
7. The API sets the change EFFECTIVE, updates the client's address and appends the second 'Approved' and 'Address effective' entries.
8. The page shows the toast 'Change AC-n approved' and the notice 'Approved. The new address is effective.'

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } with changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress, requester?, requestChannel? }. Advisor only. Requester and channel are required for a move to another state. Returns 201 with the client view. Errors: 400, 403, 404, 409. |
| POST | `/api/address-changes/:id/approve` | Body { actor, taxDocumentsReviewed?, phoneConfirmed? }. Supervising Principal for the first step, Tax Operations for the second. Returns 200 with the client view. Errors: 400, 403, 404, 409. |

## Security

- There is no login. The actor (name and role) comes from the request body and is trusted. The role is chosen in the top bar.
- Role checks run on the server in the domain functions (requireRole) and in the API. The UI also hides or locks actions the role cannot use.
- The actor is validated: name 1–80 trimmed characters, role one of the known roles.
- The role check runs before the address is validated, so a wrong role gets 403 and learns nothing about field errors.
- Each write runs one at a time and is saved atomically. If a rule fails, nothing is saved.
- Error messages from domain errors are safe to show. Unexpected errors return a generic message and are logged on the server.

## Known issues

- TODO-VERIFY: GET /api/clients (the list with pendingChangeStatus) is shared with the client-list capability and is not described in full here.
- The actor identity is not authenticated, so any caller can claim any role by sending it in the body. The Tax Operations 'different person' check compares names only.
- TODO-VERIFY: that the seed data and demo reviewer names used for address changes are synthetic only; the seed file was not provided.
- The requester and channel are optional in the API schema. The domain requires them only for a move to another state.
- No test covers the locked form for non-Advisor roles, the locked form while a change is pending, or 404 on approving an unknown change.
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
