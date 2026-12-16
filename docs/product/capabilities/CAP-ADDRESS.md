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
    description: The system holds an out-of-state move for Supervising Principal approval, flags two tax documents and keeps the current address in effect.
    criteria:
      - given: A client lives in NJ and the actor is an Advisor
        when: The advisor submits a valid NY address
        then: The API returns 201, the change has status PENDING_PRINCIPAL_APPROVAL, and the client's effective address remains in NJ.
      - given: An out-of-state request is accepted
        when: The change is read
        then: It flags 'State tax residency certification' and 'State withholding election form'. Its history records the request and says both Supervising Principal and Tax Operations approval are required.
      - given: A state-change request is pending principal approval
        when: The client list is loaded
        then: The client shows pendingChangeStatus PENDING_PRINCIPAL_APPROVAL.
      - given: The advisor submits an out-of-state move on the client page
        when: The page updates
        then: The notice says the Supervising Principal must approve and the current address stays effective. The change card shows 'Awaiting approval' and the flagged tax documents.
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
    description: Supervising Principal approval moves an out-of-state change to Tax Operations without changing the effective address.
    criteria:
      - given: A change is waiting for principal approval
        when: A Supervising Principal approves it
        then: The change status becomes PENDING_TAX_APPROVAL and the client's current address remains effective.
      - given: The principal approves the change
        when: Its history is read
        then: An 'Approved' entry with the principal's name, role and time is appended after the existing entries. It says Tax Operations approval is required.
      - given: A principal approves on the client page
        when: The page updates
        then: It says the change now waits for Tax Operations and continues to show the old mailing address.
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
            - approverLabel
      tests:
        - path: src/domain/address.test.ts
          name: keeps the old address after principal approval and waits for Tax Operations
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
    description: Only a Supervising Principal can give the first approval for a pending out-of-state address change.
    criteria:
      - given: A change is waiting for principal approval
        when: An Advisor requests approval
        then: The API returns 403 and the change remains pending.
      - given: A change is waiting for principal approval
        when: A role other than Supervising Principal views its card
        then: The card has no approval button and says it is waiting for the Supervising Principal.
      - given: A change is waiting for principal approval
        when: A Supervising Principal views its card
        then: The card offers 'Approve address change'.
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
            - readActor
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
      tests:
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system refuses to approve an address change that is no longer waiting for approval.
    criteria:
      - given: A change has been made effective after both approvals
        when: Tax Operations attempts to approve it again
        then: The domain reports a CONFLICT that the change is not waiting for approval.
      - given: An approval request names an unknown change ID
        when: It is posted
        then: The API returns 404 'Address change not found.'.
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
      - given: A client has a change waiting for principal or tax approval
        when: An advisor posts another address change
        then: The API returns 409 CONFLICT and does not save the new change.
      - given: A client has a pending change and the user is an Advisor
        when: The client page is shown
        then: A locked note replaces the change form and the mailing address remains in effect.
      - given: Tax Operations has refused a change
        when: An advisor proposes a different valid address
        then: The refused change does not count as pending and does not by itself block the new proposal.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - isPending
            - refuseAddressChange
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
        - path: src/domain/address.test.ts
          name: refuses a change with a reason, and only for Tax Operations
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
        then: The hint reads 'A move to another state needs Supervising Principal approval.'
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
    description: The system shows each address change as a card with status, progress, old and new addresses, flagged documents and history.
    criteria:
      - given: A client has address changes
        when: The client page loads
        then: Each change appears in an article with a status badge, Was and New addresses, and history showing actor, role and time.
      - given: A same-state change
        when: Its steps are shown
        then: They are Requested and In effect, with 'No approval needed'.
      - given: An out-of-state change
        when: Its steps are shown
        then: They are Requested, Principal approval, Tax approval and In effect. Completed request and approval steps show who acted and when.
      - given: An out-of-state change is waiting for an approval
        when: Its steps are shown
        then: The appropriate approval is current and says 'Needs you' to the role that can approve, or names the role being waited for to others.
      - given: A change is refused
        when: Its steps are shown
        then: Tax approval shows who refused and when, and In effect says 'Not applied'.
      - given: A client has no address changes
        when: The page loads
        then: The empty state says 'No address changes yet'.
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
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B13
    description: The system confirms address submissions and decisions, and shows API errors without losing the form.
    criteria:
      - given: A change request needs approval
        when: It is submitted
        then: A toast says 'Change AC-n submitted', the form is cleared and the page scrolls to the top.
      - given: Tax Operations approves a change after principal approval
        when: The client page updates
        then: A toast confirms approval, the notice says 'Approved. The new address is effective.', and the new mailing address is shown.
      - given: A submit or approve request fails
        when: The error returns
        then: An error notice shows the server message and form values remain.
      - given: A submission or approval is in flight
        when: Its button is shown
        then: The button is disabled and marked aria-busy.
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
    description: Tax Operations gives the second approval for an out-of-state change and makes the proposed address effective.
    criteria:
      - given: A change is waiting for Tax Operations
        when: Tax Operations views its card
        then: The card retains the old and proposed addresses and the two flagged tax documents, and offers approval.
      - given: A change is waiting for tax approval
        when: A role other than Tax Operations requests approval
        then: The role check refuses the action.
      - given: A change is waiting for tax approval after principal approval
        when: Tax Operations approves it
        then: The change becomes EFFECTIVE and the client's mailing address becomes the proposed address.
      - given: Tax Operations approves the change
        when: Its history is read
        then: An 'Approved' entry with the tax approver's name, role and time follows the principal's approval, then a System 'Address effective' entry follows. Earlier entries remain.
      - given: A change is no longer waiting for approval
        when: Tax Operations attempts another approval
        then: The action fails with CONFLICT.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
            - canApproveAddressChange
            - APPROVER_FOR_STATUS
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - changeSteps
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
      tests:
        - path: src/domain/address.test.ts
          name: makes the new address effective when Tax Operations approves
        - path: src/domain/address.test.ts
          name: refuses to approve a change twice
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B16
    description: Tax Operations can refuse a change waiting for tax approval with a reason, leaving the current address effective.
    criteria:
      - given: A change is waiting for tax approval
        when: A role other than Tax Operations posts a refusal
        then: The API returns 403.
      - given: Tax Operations attempts a refusal
        when: The reason is blank after trimming or longer than 200 characters after trimming
        then: The request fails validation and the change is not refused.
      - given: A change is not waiting for tax approval
        when: Tax Operations attempts to refuse it
        then: The action fails with CONFLICT.
      - given: A change is waiting for tax approval
        when: Tax Operations refuses it with a valid reason
        then: Its status becomes REFUSED, it is no longer pending, and the current mailing address stays effective.
      - given: Tax Operations refuses a change
        when: The change history and card are shown
        then: A new 'Refused' entry contains the actor's name, role, time and trimmed reason without editing earlier entries. The card shows that Tax Operations refused it and displays the reason.
      - given: A refusal succeeds on the client page
        when: The page updates
        then: A toast confirms the refusal and a notice says the current address stays in effect.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - refuseAddressChange
            - MAX_REFUSAL_REASON
            - isPending
        - path: server/api.ts
          symbols:
            - createApi
            - readActor
            - clientView
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/address.test.ts
          name: refuses a change with a reason, and only for Tax Operations
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
---

# Address changes

An advisor proposes a new mailing address for a client. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval followed by Tax Operations approval.

## Purpose

Advisors use it to update a client's mailing address. Supervising Principals and Tax Operations review moves to another state before the new address takes effect. Tax Operations can also refuse a move with a reason.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a new valid NJ address that differs from the current one, **then** The API returns 201, the change has status EFFECTIVE and an empty flagged-documents list, and the client's effective address is the new address..
- **Given** A same-state change was just submitted, **when** The client list is loaded, **then** The client has no pending change status..
- **Given** A same-state change is submitted, **when** The change history is read, **then** It holds 'Address change requested' and a System entry 'Address effective'..
- **Given** A same-state change was just submitted on the client page, **when** The page updates, **then** A toast says 'Address updated' and a notice says 'The new address is effective.'.

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `formatAddress`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"; `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B02: The system holds an out-of-state move for Supervising Principal approval, flags two tax documents and keeps the current address in effect.

- **Given** A client lives in NJ and the actor is an Advisor, **when** The advisor submits a valid NY address, **then** The API returns 201, the change has status PENDING_PRINCIPAL_APPROVAL, and the client's effective address remains in NJ..
- **Given** An out-of-state request is accepted, **when** The change is read, **then** It flags 'State tax residency certification' and 'State withholding election form'. Its history records the request and says both Supervising Principal and Tax Operations approval are required..
- **Given** A state-change request is pending principal approval, **when** The client list is loaded, **then** The client shows pendingChangeStatus PENDING_PRINCIPAL_APPROVAL..
- **Given** The advisor submits an out-of-state move on the client page, **when** The page updates, **then** The notice says the Supervising Principal must approve and the current address stays effective. The change card shows 'Awaiting approval' and the flagged tax documents..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`, `approverLabel`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: Supervising Principal approval moves an out-of-state change to Tax Operations without changing the effective address.

- **Given** A change is waiting for principal approval, **when** A Supervising Principal approves it, **then** The change status becomes PENDING_TAX_APPROVAL and the client's current address remains effective..
- **Given** The principal approves the change, **when** Its history is read, **then** An 'Approved' entry with the principal's name, role and time is appended after the existing entries. It says Tax Operations approval is required..
- **Given** A principal approves on the client page, **when** The page updates, **then** It says the change now waits for Tax Operations and continues to show the old mailing address..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `isPending`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`)

Tests: `src/domain/address.test.ts`: "keeps the old address after principal approval and waits for Tax Operations"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system lets only an Advisor propose an address change, and checks the role before it validates the address.

- **Given** The actor is a Supervising Principal or Operations, **when** They post an address change, **then** The API returns 403 with the message 'You need the Advisor role to propose an address change.'.
- **Given** The actor is not an Advisor and the address is invalid, **when** They post the change, **then** The API returns 403, not 400..
- **Given** The role picker is set to anything but Advisor, **when** A client page is opened, **then** The 'Change mailing address' card shows a locked note: 'Only an Advisor can change a client's address.' and has no form..

Code: `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/domain/address.ts` (`proposeAddressChange`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/PageState.tsx` (`Locked`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: Only a Supervising Principal can give the first approval for a pending out-of-state address change.

- **Given** A change is waiting for principal approval, **when** An Advisor requests approval, **then** The API returns 403 and the change remains pending..
- **Given** A change is waiting for principal approval, **when** A role other than Supervising Principal views its card, **then** The card has no approval button and says it is waiting for the Supervising Principal..
- **Given** A change is waiting for principal approval, **when** A Supervising Principal views its card, **then** The card offers 'Approve address change'..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`, `APPROVER_FOR_STATUS`), `src/domain/roles.ts` (`requireRole`), `server/api.ts` (`createApi`, `readActor`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`)

Tests: `src/domain/address.test.ts`: "only lets a Supervising Principal approve"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"

### CAP-ADDRESS-B06: The system refuses to approve an address change that is no longer waiting for approval.

- **Given** A change has been made effective after both approvals, **when** Tax Operations attempts to approve it again, **then** The domain reports a CONFLICT that the change is not waiting for approval..
- **Given** An approval request names an unknown change ID, **when** It is posted, **then** The API returns 404 'Address change not found.'..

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

- **Given** A client has a change waiting for principal or tax approval, **when** An advisor posts another address change, **then** The API returns 409 CONFLICT and does not save the new change..
- **Given** A client has a pending change and the user is an Advisor, **when** The client page is shown, **then** A locked note replaces the change form and the mailing address remains in effect..
- **Given** Tax Operations has refused a change, **when** An advisor proposes a different valid address, **then** The refused change does not count as pending and does not by itself block the new proposal..

Code: `src/domain/address.ts` (`proposeAddressChange`, `isPending`, `refuseAddressChange`), `server/api.ts` (`createApi`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"; `src/domain/address.test.ts`: "refuses a change with a reason, and only for Tax Operations"

### CAP-ADDRESS-B10: The system returns a client with their address changes, newest first, and a 404 when the client does not exist.

- **Given** A client has several address changes, **when** GET /api/clients/:id is called, **then** The response holds the client and their changes with the newest first..
- **Given** A client ID that does not exist, **when** GET /api/clients/:id is called, or an address change is posted for it, **then** The API returns 404 NOT_FOUND..
- **Given** The client page is opened for an ID that does not exist, **when** The load fails, **then** The page shows the error and a 'Back to clients' link..

Code: `server/api.ts` (`createApi`, `clientView`, `errorResponse`, `STATUS`), `src/api/contract.ts` (`ClientView`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`), `src/pages/ClientPage.tsx` (`ClientPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`, `EmptyState`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The system shows the advisor, before they submit, whether the change takes effect at once or waits for approval.

- **Given** The form has no state chosen, **when** The advisor looks at the form, **then** The hint reads 'A move to another state needs Supervising Principal approval.'.
- **Given** A state different from the current one is chosen, **when** The hint updates, **then** It reads 'Moves from X to Y. This change waits for approval before it takes effect.'.
- **Given** The current state is chosen, **when** The hint updates, **then** It reads 'Stays in X. This change takes effect as soon as you submit.'.

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`), `src/components/AddressFields.tsx` (`AddressFields`)

Tests: none yet

### CAP-ADDRESS-B12: The system shows each address change as a card with status, progress, old and new addresses, flagged documents and history.

- **Given** A client has address changes, **when** The client page loads, **then** Each change appears in an article with a status badge, Was and New addresses, and history showing actor, role and time..
- **Given** A same-state change, **when** Its steps are shown, **then** They are Requested and In effect, with 'No approval needed'..
- **Given** An out-of-state change, **when** Its steps are shown, **then** They are Requested, Principal approval, Tax approval and In effect. Completed request and approval steps show who acted and when..
- **Given** An out-of-state change is waiting for an approval, **when** Its steps are shown, **then** The appropriate approval is current and says 'Needs you' to the role that can approve, or names the role being waited for to others..
- **Given** A change is refused, **when** Its steps are shown, **then** Tax approval shows who refused and when, and In effect says 'Not applied'..
- **Given** A client has no address changes, **when** The page loads, **then** The empty state says 'No address changes yet'..

Code: `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`, `ClientPage`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B13: The system confirms address submissions and decisions, and shows API errors without losing the form.

- **Given** A change request needs approval, **when** It is submitted, **then** A toast says 'Change AC-n submitted', the form is cleared and the page scrolls to the top..
- **Given** Tax Operations approves a change after principal approval, **when** The client page updates, **then** A toast confirms approval, the notice says 'Approved. The new address is effective.', and the new mailing address is shown..
- **Given** A submit or approve request fails, **when** The error returns, **then** An error notice shows the server message and form values remain..
- **Given** A submission or approval is in flight, **when** Its button is shown, **then** The button is disabled and marked aria-busy..

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`, `AddressChangeCard`, `ClientPage`), `src/components/Toast.tsx` (`ToastProvider`, `useToast`), `src/components/Notice.tsx` (`Notice`), `src/api/client.ts` (`ApiError`, `api`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B14: The system maps domain errors to HTTP statuses and returns a generic message for unexpected failures.

- **Given** A VALIDATION, FORBIDDEN, NOT_FOUND or CONFLICT domain error, **when** The API responds, **then** The status is 400, 403, 404 or 409 and the body is { error: { code, message, fields? } }..
- **Given** An unexpected error occurs, **when** The API responds, **then** The status is 500 with code INTERNAL and 'Something went wrong. Try again.'.
- **Given** An unknown /api route, **when** It is called, **then** The API returns 404 'No such API route.'.

Code: `server/api.ts` (`errorResponse`, `STATUS`, `createApi`, `ApiResponse`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `src/api/contract.ts` (`ApiErrorBody`)

Tests: `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "refuses a second change while one is pending (409)"; `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B15: Tax Operations gives the second approval for an out-of-state change and makes the proposed address effective.

- **Given** A change is waiting for Tax Operations, **when** Tax Operations views its card, **then** The card retains the old and proposed addresses and the two flagged tax documents, and offers approval..
- **Given** A change is waiting for tax approval, **when** A role other than Tax Operations requests approval, **then** The role check refuses the action..
- **Given** A change is waiting for tax approval after principal approval, **when** Tax Operations approves it, **then** The change becomes EFFECTIVE and the client's mailing address becomes the proposed address..
- **Given** Tax Operations approves the change, **when** Its history is read, **then** An 'Approved' entry with the tax approver's name, role and time follows the principal's approval, then a System 'Address effective' entry follows. Earlier entries remain..
- **Given** A change is no longer waiting for approval, **when** Tax Operations attempts another approval, **then** The action fails with CONFLICT..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`, `canApproveAddressChange`, `APPROVER_FOR_STATUS`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `changeSteps`), `server/api.ts` (`createApi`, `clientView`)

Tests: `src/domain/address.test.ts`: "makes the new address effective when Tax Operations approves"; `src/domain/address.test.ts`: "refuses to approve a change twice"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B16: Tax Operations can refuse a change waiting for tax approval with a reason, leaving the current address effective.

- **Given** A change is waiting for tax approval, **when** A role other than Tax Operations posts a refusal, **then** The API returns 403..
- **Given** Tax Operations attempts a refusal, **when** The reason is blank after trimming or longer than 200 characters after trimming, **then** The request fails validation and the change is not refused..
- **Given** A change is not waiting for tax approval, **when** Tax Operations attempts to refuse it, **then** The action fails with CONFLICT..
- **Given** A change is waiting for tax approval, **when** Tax Operations refuses it with a valid reason, **then** Its status becomes REFUSED, it is no longer pending, and the current mailing address stays effective..
- **Given** Tax Operations refuses a change, **when** The change history and card are shown, **then** A new 'Refused' entry contains the actor's name, role, time and trimmed reason without editing earlier entries. The card shows that Tax Operations refused it and displays the reason..
- **Given** A refusal succeeds on the client page, **when** The page updates, **then** A toast confirms the refusal and a notice says the current address stays in effect..

Code: `src/domain/address.ts` (`refuseAddressChange`, `MAX_REFUSAL_REASON`, `isPending`), `server/api.ts` (`createApi`, `readActor`, `clientView`), `src/domain/roles.ts` (`requireRole`), `src/pages/ClientPage.tsx` (`AddressChangeCard`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/api/client.ts` (`api`)

Tests: `src/domain/address.test.ts`: "refuses a change with a reason, and only for Tax Operations"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

## Business rules

- Only an Advisor can propose an address change.
- A change is a state change when the trimmed, upper-cased state codes differ. Otherwise it is same-state.
- A same-state change has status EFFECTIVE and no flagged documents. It takes effect at once.
- An out-of-state change starts as PENDING_PRINCIPAL_APPROVAL and flags 'State tax residency certification' and 'State withholding election form'.
- The Supervising Principal approves first. The change then becomes PENDING_TAX_APPROVAL without changing the client's effective address.
- Only Tax Operations can approve or refuse a change waiting for tax approval. Tax approval makes the proposed address effective; refusal leaves the current address effective.
- A refusal requires a nonblank trimmed reason of at most 200 characters.
- EFFECTIVE and REFUSED changes are not pending. A client can have only one pending change at a time.
- A proposed address equal to the current one, ignoring case and repeated spaces, is rejected with VALIDATION.
- Address rules: street 1–100 characters; city 1–60 characters; state must be one of the 50 states plus DC and is stored upper-case; ZIP is exactly 5 digits. All fields are trimmed.
- The check order on propose is: role, body validation, client exists, pending change, same address.
- Requests, approvals and refusals append entries to the change history. Past entries are never edited. System-made entries carry the actor 'System'.
- Approval and refusal check that the change belongs to the client.
- IDs come from a counter, so new changes are AC-<n> in sequence.
- Mailing addresses are US-only.

## Workflows

### Same-state address change

1. The advisor opens /clients/:id and sees the current mailing address.
2. The advisor fills Street address, City, State and ZIP code. The hint says the change takes effect as soon as they submit.
3. The advisor clicks 'Submit address change'.
4. The API validates and stores a change with status EFFECTIVE and updates the client's address.
5. The page shows the toast 'Address updated' and the notice 'The new address is effective.'

### Move to another state

1. The advisor submits an address in a different state.
2. The API stores the change as PENDING_PRINCIPAL_APPROVAL with two flagged tax documents. The current address remains effective.
3. The advisor's change form is locked while the change is pending.
4. A Supervising Principal reviews and approves the change.
5. The change becomes PENDING_TAX_APPROVAL and the current address remains effective.
6. Tax Operations reviews the addresses and flagged documents and approves the change.
7. The API marks the change EFFECTIVE, updates the mailing address and appends the approval and effective entries.
8. The page confirms that the new address is effective.

### Refuse an out-of-state move

1. After principal approval, Tax Operations opens the pending change.
2. Tax Operations enters a reason and clicks 'Refuse address change'.
3. The API validates the reason, marks the change REFUSED and appends the refusal to its history.
4. The current address remains effective and the card shows the refusal reason.
5. An advisor can propose another valid address.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns { client, addressChanges } with changes newest first. Returns 404 if the client is unknown. |
| POST | `/api/clients/:id/address-changes` | Body { actor, proposedAddress }. Advisor only. Returns 201 with the updated client view. Errors: 400 validation, 403 role, 404 client, 409 pending change. |
| POST | `/api/address-changes/:id/approve` | Body { actor }. The role required depends on the waiting stage: Supervising Principal first, then Tax Operations. Returns 200 with the updated client view, or 403, 404 or 409. |
| POST | `/api/address-changes/:id/refuse` | Body { actor, reason }. Tax Operations only, while awaiting tax approval. Returns 200 with the updated client view, or 400, 403, 404 or 409. |

## Security

- There is no login. The actor (name and role) comes from the request body and is trusted. The role is chosen in the top bar.
- Role checks run on the server in the domain functions (requireRole) and in the API. The UI also hides or locks actions the role cannot use.
- The actor is validated: name 1–80 trimmed characters, role one of the known roles.
- The role check runs before the address is validated, so a wrong role gets 403 and learns nothing about field errors.
- Each write runs one at a time and is saved atomically. If a rule fails, nothing is saved.
- Error messages from domain errors are safe to show. Unexpected errors return a generic message and are logged on the server.

## Known issues

- TODO-VERIFY: GET /api/clients is shared with the client-list capability and is not described in full here.
- The actor identity is not authenticated, so any caller can claim any role by sending it in the body.
- TODO-VERIFY: Automated coverage of the locked form, pre-submit routing hint, refusal UI and 404 on approving an unknown change.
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
