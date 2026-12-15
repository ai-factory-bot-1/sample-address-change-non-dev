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
    description: The system holds a move to another state until the Supervising Principal and then Tax Operations approve, and flags two tax documents. The current address stays in effect meanwhile.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The advisor submits a valid NY address
        then: The API returns 201, the change has status PENDING_PRINCIPAL_APPROVAL and the client's effective address is still the NJ address.
      - given: A state-change request is accepted
        when: The change is read
        then: flaggedDocuments holds 'State tax residency certification' and 'State withholding election form'. History holds 'Address change requested' and a System entry 'Sent for approval' saying Supervising Principal and Tax Operations approval is required.
      - given: The advisor submits a move to NY on the client page
        when: The page updates
        then: The change card shows 'Awaiting approval' and the flagged documents under 'Tax documents that may be affected'. The current address stays effective.
      - given: The move has the first approval but not the Tax Operations approval
        when: The client is read
        then: The effective address is still the old one.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - changesState
            - STATE_CHANGE_DOCUMENTS
            - isPending
            - APPROVER_FOR_STATUS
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
    description: When the named demo Supervising Principal approves a pending move, the system records the first approval in the history and moves the change to Tax Operations. The new address does not take effect yet.
    criteria:
      - given: A change is PENDING_PRINCIPAL_APPROVAL and the actor is the Supervising Principal demo user
        when: They approve it
        then: The API returns 200 and the status becomes PENDING_TAX_APPROVAL. The client's effective address is unchanged.
      - given: The first approval is recorded
        when: The history is read
        then: A new 'Approved' entry holds the reviewer's name, role SUPERVISING_PRINCIPAL and time. Earlier entries are kept.
      - given: A change is PENDING_PRINCIPAL_APPROVAL and the role is Supervising Principal
        when: The principal clicks 'Approve address change'
        then: A toast says 'Change AC-n approved' and a notice says the change now waits for Tax Operations. The mailing address still shows the old address.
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
          name: waits for tax review after principal approval and then makes the address effective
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
    description: The system lets only the named demo Supervising Principal give the first approval. Other roles are refused with a clear message, the record is unchanged, and they see a locked note.
    criteria:
      - given: A change is PENDING_PRINCIPAL_APPROVAL and the actor is an Advisor or Operations
        when: They post to the approve endpoint
        then: The API returns 403 and the change record is not altered.
      - given: The actor has the Supervising Principal role but not the demo user's name
        when: They approve
        then: The domain throws FORBIDDEN 'Only the named demo Supervising Principal may approve.' and nothing is saved.
      - given: A change is waiting for the Supervising Principal and the viewer has another role
        when: The card renders
        then: It shows no approve button and a locked note 'Waiting for Supervising Principal approval. Switch role in the top bar to approve.'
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
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system refuses a repeat first approval, or any approval that does not match the change's current stage, explains why and leaves the record unchanged.
    criteria:
      - given: A change is EFFECTIVE
        when: Anyone approves it
        then: The domain throws CONFLICT 'This address change is already effective and is not waiting for approval.' and the API returns 409.
      - given: A change is PENDING_TAX_APPROVAL
        when: The Supervising Principal approves again
        then: The request is refused with 403 because the stage needs the Tax Operations role, and nothing changes.
      - given: A change is PENDING_PRINCIPAL_APPROVAL
        when: A Tax Operations actor approves
        then: The request fails with CONFLICT 'Supervising Principal approval must be recorded first.'
      - given: An approval names an unknown change ID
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
        - path: src/domain/address.test.ts
          name: waits for tax review after principal approval and then makes the address effective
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
    description: The system blocks a second address change for a client while either the Supervising Principal or the Tax Operations approval is still pending.
    criteria:
      - given: A client has a change in PENDING_PRINCIPAL_APPROVAL or PENDING_TAX_APPROVAL
        when: An advisor posts another change
        then: The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'
      - given: A client has a pending change and the role is Advisor
        when: The client page is shown
        then: The form is replaced by a locked note that the change is waiting. The mailing address card says the address stays in effect and names the role the move waits for.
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
            - approverLabel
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
    description: The system shows the advisor, before they submit, whether the change takes effect at once or waits for approval.
    criteria:
      - given: The form has no state chosen
        when: The advisor looks at the form
        then: The hint reads 'A move to another state needs Supervising Principal and Tax Operations approval.'
      - given: A state different from the current one is chosen
        when: The hint updates
        then: It reads 'Moves from X to Y. This change waits for approval before it takes effect.'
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
    description: The system shows each change as a card with status, progress steps (Supervising Principal then Tax Operations approval for moves), addresses, flagged documents and history.
    criteria:
      - given: A client has address changes
        when: The client page loads
        then: Each change is an article 'Address change AC-n' with a status badge, a Was/New address pair and a History list with actor, role and time.
      - given: A same-state change
        when: Its steps are shown
        then: The steps are Requested and In effect ('No approval needed'), with no approval steps.
      - given: A move waiting for the Supervising Principal
        when: Its steps are shown
        then: Principal approval is current ('Needs you' for an allowed approver, else 'Waiting for Supervising Principal'). Tax Operations approval is upcoming ('After Principal approval').
      - given: A move waiting for Tax Operations
        when: Its steps are shown
        then: Principal approval shows reviewer name, role and time. Tax Operations approval is current ('Needs you' or 'Waiting for Tax Operations').
      - given: Both approvals are recorded
        when: Its steps are shown
        then: Both steps show reviewer name, role and time in order, and the history lists both 'Approved' entries.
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
    description: A Tax Operations reviewer sees the flagged documents on a move with the first approval, confirms the document review, and gives the second approval, which is recorded with name, role and time.
    criteria:
      - given: A change is PENDING_TAX_APPROVAL and the actor is a Tax Operations reviewer other than the first approver
        when: They tick 'I confirm I reviewed the flagged tax documents' and click 'Approve address change'
        then: The API returns 200 and the status becomes EFFECTIVE.
      - given: The second approval is recorded
        when: The history is read
        then: An 'Approved' entry holds the reviewer's name, role TAX_OPERATIONS and time, with the detail that tax document review was confirmed.
      - given: The card is shown to a Tax Operations user
        when: The change is PENDING_TAX_APPROVAL
        then: The flagged documents, the review checkbox and the approve button are shown.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - canApproveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - approvalBodySchema
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
        - path: src/components/Field.tsx
          symbols:
            - Checkbox
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/address.test.ts
          name: waits for tax review after principal approval and then makes the address effective
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B16
    description: The system refuses the Tax Operations approval when the stage, role, reviewer or document confirmation is wrong. Each refusal gives a reason without client data, and the move stays pending.
    criteria:
      - given: No Supervising Principal approval is recorded
        when: A Tax Operations actor approves
        then: The request fails with CONFLICT 'Supervising Principal approval must be recorded first.'
      - given: The actor has another role, including Operations
        when: They approve a change in PENDING_TAX_APPROVAL
        then: The API returns 403 'You need the Tax Operations role to approve an address change.'
      - given: The Tax Operations actor has the same name as the first approver
        when: They approve
        then: The request fails with FORBIDDEN 'The Tax Operations reviewer must be different from the first reviewer.'
      - given: The document review is not confirmed
        when: A Tax Operations actor approves
        then: The API returns 400 VALIDATION 'Confirm the tax document review before approval.'
      - given: Any refusal
        when: The client is read
        then: The status is unchanged and the current address is still in effect.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - canApproveAddressChange
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: server/api.ts
          symbols:
            - createApi
            - approvalBodySchema
      tests:
        - path: src/domain/address.test.ts
          name: waits for tax review after principal approval and then makes the address effective
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ADDRESS-B17
    description: Only after both approvals and the tax document review are recorded does the system make the new address effective and append the final entries to the change history.
    criteria:
      - given: The Tax Operations approval succeeds
        when: The client is read
        then: The client's effective address equals the proposed address and the change status is EFFECTIVE.
      - given: The move completes
        when: The history is read
        then: The actions are, in order, 'Address change requested', 'Sent for approval', 'Approved', 'Approved', 'Address effective'. The change keeps the previous and proposed address and the requester.
      - given: The move is effective
        when: The client page is shown
        then: The mailing address card shows the new address and the change is no longer marked as waiting.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeCard
      tests:
        - path: src/domain/address.test.ts
          name: waits for tax review after principal approval and then makes the address effective
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
---

# Address changes

An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval, then Tax Operations approval.

## Purpose

Advisors update a client's mailing address. The Supervising Principal and Tax Operations approve moves to another state in order, so the affected tax documents get a human review before the new address takes effect.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a new valid NJ address that differs from the current one, **then** The API returns 201, the change has status EFFECTIVE and an empty flagged-documents list, and the client's effective address is the new address..
- **Given** A same-state change was just submitted, **when** The client list is loaded, **then** The client has no pending change status..
- **Given** A same-state change is submitted, **when** The change history is read, **then** It holds 'Address change requested' and a System entry 'Address effective'..
- **Given** A same-state change was just submitted on the client page, **when** The page updates, **then** A toast says 'Address updated' and a notice says 'The new address is effective.'.

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B02: The system holds a move to another state until the Supervising Principal and then Tax Operations approve, and flags two tax documents. The current address stays in effect meanwhile.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a valid NY address, **then** The API returns 201, the change has status PENDING_PRINCIPAL_APPROVAL and the client's effective address is still the NJ address..
- **Given** A state-change request is accepted, **when** The change is read, **then** flaggedDocuments holds 'State tax residency certification' and 'State withholding election form'. History holds 'Address change requested' and a System entry 'Sent for approval' saying Supervising Principal and Tax Operations approval is required..
- **Given** The advisor submits a move to NY on the client page, **when** The page updates, **then** The change card shows 'Awaiting approval' and the flagged documents under 'Tax documents that may be affected'. The current address stays effective..
- **Given** The move has the first approval but not the Tax Operations approval, **when** The client is read, **then** The effective address is still the old one..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `isPending`, `APPROVER_FOR_STATUS`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`, `approverLabel`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: When the named demo Supervising Principal approves a pending move, the system records the first approval in the history and moves the change to Tax Operations. The new address does not take effect yet.

- **Given** A change is PENDING_PRINCIPAL_APPROVAL and the actor is the Supervising Principal demo user, **when** They approve it, **then** The API returns 200 and the status becomes PENDING_TAX_APPROVAL. The client's effective address is unchanged..
- **Given** The first approval is recorded, **when** The history is read, **then** A new 'Approved' entry holds the reviewer's name, role SUPERVISING_PRINCIPAL and time. Earlier entries are kept..
- **Given** A change is PENDING_PRINCIPAL_APPROVAL and the role is Supervising Principal, **when** The principal clicks 'Approve address change', **then** A toast says 'Change AC-n approved' and a notice says the change now waits for Tax Operations. The mailing address still shows the old address..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`, `isPending`, `APPROVER_FOR_STATUS`), `server/api.ts` (`createApi`, `clientView`, `approvalBodySchema`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "waits for tax review after principal approval and then makes the address effective"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system lets only an Advisor propose an address change, and checks the role before it validates the address.

- **Given** The actor is a Supervising Principal or Operations, **when** They post an address change, **then** The API returns 403 with the message 'You need the Advisor role to propose an address change.'.
- **Given** The actor is not an Advisor and the address is invalid, **when** They post the change, **then** The API returns 403, not 400..
- **Given** The role picker is set to anything but Advisor, **when** A client page is opened, **then** The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: The system lets only the named demo Supervising Principal give the first approval. Other roles are refused with a clear message, the record is unchanged, and they see a locked note.

- **Given** A change is PENDING_PRINCIPAL_APPROVAL and the actor is an Advisor or Operations, **when** They post to the approve endpoint, **then** The API returns 403 and the change record is not altered..
- **Given** The actor has the Supervising Principal role but not the demo user's name, **when** They approve, **then** The domain throws FORBIDDEN 'Only the named demo Supervising Principal may approve.' and nothing is saved..
- **Given** A change is waiting for the Supervising Principal and the viewer has another role, **when** The card renders, **then** It shows no approve button and a locked note 'Waiting for Supervising Principal approval. Switch role in the top bar to approve.'.

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`), `src/domain/roles.ts` (`requireRole`, `DEMO_USERS`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"

### CAP-ADDRESS-B06: The system refuses a repeat first approval, or any approval that does not match the change's current stage, explains why and leaves the record unchanged.

- **Given** A change is EFFECTIVE, **when** Anyone approves it, **then** The domain throws CONFLICT 'This address change is already effective and is not waiting for approval.' and the API returns 409..
- **Given** A change is PENDING_TAX_APPROVAL, **when** The Supervising Principal approves again, **then** The request is refused with 403 because the stage needs the Tax Operations role, and nothing changes..
- **Given** A change is PENDING_PRINCIPAL_APPROVAL, **when** A Tax Operations actor approves, **then** The request fails with CONFLICT 'Supervising Principal approval must be recorded first.'.
- **Given** An approval names an unknown change ID, **when** It is posted, **then** The API returns 404 'Address change not found.'.

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`), `server/api.ts` (`createApi`, `STATUS`, `errorResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`)

Tests: `src/domain/address.test.ts`: "refuses to approve a change twice"; `src/domain/address.test.ts`: "waits for tax review after principal approval and then makes the address effective"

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

### CAP-ADDRESS-B09: The system blocks a second address change for a client while either the Supervising Principal or the Tax Operations approval is still pending.

- **Given** A client has a change in PENDING_PRINCIPAL_APPROVAL or PENDING_TAX_APPROVAL, **when** An advisor posts another change, **then** The API returns 409 CONFLICT 'This client already has an address change waiting for approval.'.
- **Given** A client has a pending change and the role is Advisor, **when** The client page is shown, **then** The form is replaced by a locked note that the change is waiting. The mailing address card says the address stays in effect and names the role the move waits for..

Code: `src/domain/address.ts` (`proposeAddressChange`, `isPending`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `approverLabel`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"

### CAP-ADDRESS-B10: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.

- **Given** A client has several address changes, **when** GET /api/clients/:id is called, **then** The response holds the client and their changes with the newest first..
- **Given** A client ID that does not exist, **when** GET /api/clients/:id is called, or an address change is posted for it, **then** The API returns 404 NOT_FOUND..
- **Given** The client page is opened for an ID that does not exist, **when** The load fails, **then** The page shows the error and a 'Back to clients' link..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`), `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`, `EmptyState`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The system shows the advisor, before they submit, whether the change takes effect at once or waits for approval.

- **Given** The form has no state chosen, **when** The advisor looks at the form, **then** The hint reads 'A move to another state needs Supervising Principal and Tax Operations approval.'.
- **Given** A state different from the current one is chosen, **when** The hint updates, **then** It reads 'Moves from X to Y. This change waits for approval before it takes effect.'.
- **Given** The current state is chosen, **when** The hint updates, **then** It reads 'Stays in X. This change takes effect as soon as you submit.'.

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`), `src/components/AddressFields.tsx` (`AddressFields`)

Tests: none yet

### CAP-ADDRESS-B12: The system shows each change as a card with status, progress steps (Supervising Principal then Tax Operations approval for moves), addresses, flagged documents and history.

- **Given** A client has address changes, **when** The client page loads, **then** Each change is an article 'Address change AC-n' with a status badge, a Was/New address pair and a History list with actor, role and time..
- **Given** A same-state change, **when** Its steps are shown, **then** The steps are Requested and In effect ('No approval needed'), with no approval steps..
- **Given** A move waiting for the Supervising Principal, **when** Its steps are shown, **then** Principal approval is current ('Needs you' for an allowed approver, else 'Waiting for Supervising Principal'). Tax Operations approval is upcoming ('After Principal approval')..
- **Given** A move waiting for Tax Operations, **when** Its steps are shown, **then** Principal approval shows reviewer name, role and time. Tax Operations approval is current ('Needs you' or 'Waiting for Tax Operations')..
- **Given** Both approvals are recorded, **when** Its steps are shown, **then** Both steps show reviewer name, role and time in order, and the history lists both 'Approved' entries..
- **Given** A client has no address changes, **when** The page loads, **then** An empty state 'No address changes yet' shows..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `ClientPage`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/domain/types.ts` (`AddressChange`, `AddressChangeStatus`, `AuditEvent`)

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

### CAP-ADDRESS-B15: A Tax Operations reviewer sees the flagged documents on a move with the first approval, confirms the document review, and gives the second approval, which is recorded with name, role and time.

- **Given** A change is PENDING_TAX_APPROVAL and the actor is a Tax Operations reviewer other than the first approver, **when** They tick 'I confirm I reviewed the flagged tax documents' and click 'Approve address change', **then** The API returns 200 and the status becomes EFFECTIVE..
- **Given** The second approval is recorded, **when** The history is read, **then** An 'Approved' entry holds the reviewer's name, role TAX_OPERATIONS and time, with the detail that tax document review was confirmed..
- **Given** The card is shown to a Tax Operations user, **when** The change is PENDING_TAX_APPROVAL, **then** The flagged documents, the review checkbox and the approve button are shown..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`), `server/api.ts` (`createApi`, `approvalBodySchema`), `src/pages/ClientPage.tsx` (`AddressChangeCard`), `src/components/Field.tsx` (`Checkbox`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "waits for tax review after principal approval and then makes the address effective"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B16: The system refuses the Tax Operations approval when the stage, role, reviewer or document confirmation is wrong. Each refusal gives a reason without client data, and the move stays pending.

- **Given** No Supervising Principal approval is recorded, **when** A Tax Operations actor approves, **then** The request fails with CONFLICT 'Supervising Principal approval must be recorded first.'.
- **Given** The actor has another role, including Operations, **when** They approve a change in PENDING_TAX_APPROVAL, **then** The API returns 403 'You need the Tax Operations role to approve an address change.'.
- **Given** The Tax Operations actor has the same name as the first approver, **when** They approve, **then** The request fails with FORBIDDEN 'The Tax Operations reviewer must be different from the first reviewer.'.
- **Given** The document review is not confirmed, **when** A Tax Operations actor approves, **then** The API returns 400 VALIDATION 'Confirm the tax document review before approval.'.
- **Given** Any refusal, **when** The client is read, **then** The status is unchanged and the current address is still in effect..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`), `src/domain/roles.ts` (`requireRole`), `server/api.ts` (`createApi`, `approvalBodySchema`)

Tests: `src/domain/address.test.ts`: "waits for tax review after principal approval and then makes the address effective"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ADDRESS-B17: Only after both approvals and the tax document review are recorded does the system make the new address effective and append the final entries to the change history.

- **Given** The Tax Operations approval succeeds, **when** The client is read, **then** The client's effective address equals the proposed address and the change status is EFFECTIVE..
- **Given** The move completes, **when** The history is read, **then** The actions are, in order, 'Address change requested', 'Sent for approval', 'Approved', 'Approved', 'Address effective'. The change keeps the previous and proposed address and the requester..
- **Given** The move is effective, **when** The client page is shown, **then** The mailing address card shows the new address and the change is no longer marked as waiting..

Code: `src/domain/address.ts` (`approveAddressChange`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeCard`)

Tests: `src/domain/address.test.ts`: "waits for tax review after principal approval and then makes the address effective"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

## Business rules

- Only an Advisor can propose an address change (requireRole 'ADVISOR').
- A change is a state change when the trimmed, upper-cased state codes differ. Otherwise it is same-state.
- A same-state change has status EFFECTIVE and no flagged documents. It takes effect at once with no approval.
- A state change starts as PENDING_PRINCIPAL_APPROVAL and flags 'State tax residency certification' and 'State withholding election form'. The client's address does not change until both approvals are recorded.
- The first approval must come from the Supervising Principal role and the named demo user. It moves the change to PENDING_TAX_APPROVAL.
- The second approval must come from the Tax Operations role, with a name different from the first approver (compared ignoring case and spaces), and with the document review confirmed. It makes the change EFFECTIVE.
- The approver for each waiting status is set in APPROVER_FOR_STATUS. Operations cannot approve address changes.
- A change that is not EFFECTIVE counts as pending (isPending).
- A client can have only one pending change at a time. Proposing another gives CONFLICT.
- A proposed address equal to the current one (ignoring case and repeated spaces) is rejected with VALIDATION.
- Address rules: street 1–100 chars; city 1–60 chars; state one of the 50 states plus DC (stored upper-case); ZIP exactly 5 digits. All fields are trimmed.
- The check order on propose is: role, body validation, client exists, pending change, same address.
- Every request and approval appends entries to the change's history. Past entries are never edited. System entries carry the actor 'System'.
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

1. The advisor enters an address in a different state and sees the hint that it waits for approval.
2. The advisor clicks 'Submit address change'.
3. The API stores a change with status PENDING_PRINCIPAL_APPROVAL and the two flagged documents. The effective address is unchanged.
4. The user switches 'Acting as' to Supervising Principal, reviews the card and clicks 'Approve address change'.
5. The API records the approval and sets PENDING_TAX_APPROVAL. The address is still unchanged.
6. The user switches 'Acting as' to Tax Operations, ticks 'I confirm I reviewed the flagged tax documents' and clicks 'Approve address change'.
7. The API sets the change EFFECTIVE, updates the client's address and appends 'Approved' and 'Address effective' to the history.
8. The page shows the toast 'Change AC-n approved' and the notice 'Approved. The new address is effective.'

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } with changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress }. Advisor only. Returns 201 with the updated client view. Errors: 400 validation, 403 role, 404 client, 409 pending change. |
| POST | `/api/address-changes/:id/approve` | Body { actor, documentReviewConfirmed? }. Gives the next approval: Supervising Principal first, then Tax Operations with confirmed review. Returns 200 with the client view. Errors: 400, 403, 404, 409. |

## Security

- There is no login. The actor (name and role) comes from the request body and is trusted. The role is chosen in the top bar.
- Role checks run on the server in the domain functions (requireRole) and in the API. The UI also hides or locks actions the role cannot use.
- The actor is validated: name 1–80 trimmed characters, role one of the known roles including TAX_OPERATIONS.
- The role check runs before the address is validated, so a wrong role gets 403 and learns nothing about field errors.
- Approval refusals use fixed messages that contain no client personal data.
- Each write runs one at a time and is saved atomically. If a rule fails, nothing is saved.
- Error messages from domain errors are safe to show. Unexpected errors return a generic message and are logged on the server.

## Known issues

- TODO-VERIFY: GET /api/clients (the list with pendingChangeStatus) is shared with the client-list capability and is not described in full here.
- The first-approval check relies on the demo user's name, and the second-approval separation compares names, so it only holds as far as the unauthenticated actor name can be trusted.
- The actor identity is not authenticated, so any caller can claim any role by sending it in the body.
- The approval endpoint takes documentReviewConfirmed from the request body, so the checkbox is not verified server-side beyond that flag.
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
