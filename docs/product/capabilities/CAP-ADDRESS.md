---
id: CAP-ADDRESS
title: "CAP-ADDRESS: Address changes"
description: Advisors propose client mailing address changes. Same-state changes take effect immediately; interstate changes wait for Supervising Principal and Tax Operations approval.
sources:
  - server/api.ts
  - server/apiPlugin.ts
  - server/store.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/api/useResource.ts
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
  - src/session.tsx
behaviors:
  - id: CAP-ADDRESS-B01
    description: The system makes a same-state address change effective immediately, without approval or flagged documents.
    criteria:
      - given: An Advisor is changing a client's address and no change is pending
        when: The Advisor submits a valid, different address in the current state
        then: The new address becomes effective immediately, the change is marked Effective, and no tax documents are flagged.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - changesState
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
            - changeSteps
      tests:
        - path: src/domain/address.test.ts
          name: makes a same-state address effective immediately
        - path: server/api.test.ts
          name: makes a same-state change effective at once and leaves nothing pending
    provenance: inferred
  - id: CAP-ADDRESS-B02
    description: The system holds an interstate move for two approvals and flags two tax documents.
    criteria:
      - given: An Advisor is changing a client's address and no change is pending
        when: The Advisor submits a valid address in a different state
        then: The current address remains effective, the change waits for Supervising Principal approval, and State tax residency certification and State withholding election form are flagged.
      - given: The Supervising Principal has approved an interstate change
        when: The change waits for Tax Operations
        then: The current address remains effective and the two documents remain flagged.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - changesState
            - STATE_CHANGE_DOCUMENTS
            - approveAddressChange
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeCard
      tests:
        - path: src/domain/address.test.ts
          name: holds a change of state for Supervising Principal approval and flags tax documents
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B03
    description: A Supervising Principal's approval sends an interstate change to Tax Operations without making the proposed address effective.
    criteria:
      - given: An interstate address change is waiting for Supervising Principal approval
        when: A Supervising Principal approves it
        then: The change waits for Tax Operations, an Approved event records the approver, role and time, and the current address remains effective.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - approverRole
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - ClientPage
      tests:
        - path: src/domain/address.test.ts
          name: leaves the change waiting for Tax Operations after the Supervising Principal approves
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B04
    description: The system allows only an Advisor to propose an address change and checks the role before validating the address.
    criteria:
      - given: A client has no pending change
        when: A user acting as a non-Advisor opens the address-change form
        then: The form is replaced by a note saying only an Advisor can change the address.
      - given: A request has a valid non-Advisor actor and an invalid proposed address
        when: The request is submitted to the API
        then: The API refuses it with 403 before validating the address.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - readActor
            - proposeBodySchema
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
      tests:
        - path: src/domain/address.test.ts
          name: only lets an Advisor propose a change
        - path: server/api.test.ts
          name: checks the role before validating the address (403, not 400)
    provenance: inferred
  - id: CAP-ADDRESS-B05
    description: Only the approver for the current stage can approve or refuse a pending address change.
    criteria:
      - given: An interstate change waits for Supervising Principal approval
        when: A user in another role views it
        then: The card shows a locked note naming the Supervising Principal instead of an approval control.
      - given: An interstate change waits for Tax Operations
        when: A user in another role views it
        then: The card shows a locked note naming Tax Operations instead of an approval control.
      - given: A pending change and a valid request body
        when: An actor without the current approver role requests approval or refusal
        then: The API returns 403 without changing the record.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approverRole
            - canApproveAddressChange
            - approveAddressChange
            - refuseAddressChange
            - APPROVER_FOR_STATUS
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: server/api.ts
          symbols:
            - createApi
            - refuseBodySchema
      tests:
        - path: src/domain/address.test.ts
          name: names the Supervising Principal as the approver of a pending move
        - path: src/domain/address.test.ts
          name: only lets a Supervising Principal approve first
        - path: src/domain/address.test.ts
          name: refuses with a reason and keeps the address
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
    provenance: inferred
  - id: CAP-ADDRESS-B06
    description: The system rejects approval or refusal of a settled address change.
    criteria:
      - given: An address change is effective or refused
        when: An actor requests approval or submits a valid refusal request
        then: The API returns 409 and does not apply the action.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - refuseAddressChange
            - approverRole
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
            - STATUS
            - refuseBodySchema
        - path: server/store.ts
          symbols:
            - JsonStore
      tests:
        - path: src/domain/address.test.ts
          name: refuses to approve a settled change
        - path: src/domain/address.test.ts
          name: refuses with a reason and keeps the address
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
  - id: CAP-ADDRESS-B07
    description: The system validates proposed addresses, reports field errors, and saves nothing for invalid input.
    criteria:
      - given: An Advisor submits an address change
        when: Street or city is blank or too long, the state is not a supported US state or DC code, or the ZIP is not exactly five digits
        then: The API returns 400 with one message per invalid field, the form displays the field messages, and no change is saved.
      - given: An Advisor submits an otherwise valid address with a lowercase state code and surrounding spaces
        when: The address is validated
        then: The state is trimmed and converted to uppercase; the other address fields are trimmed.
      - given: A submitted form receives field errors
        when: The errors are displayed
        then: Focus moves to the first invalid field.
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
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/components/AddressFields.tsx
          symbols:
            - AddressFields
        - path: src/components/Field.tsx
          symbols:
            - Field
            - describedBy
            - useFocusFirstError
        - path: server/store.ts
          symbols:
            - JsonStore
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
    description: The system rejects a proposed address that matches the current address after normalizing case and spacing.
    criteria:
      - given: A client's current mailing address is on record
        when: An Advisor proposes the same street, city, state and ZIP with only case or spacing differences
        then: The API returns a validation error saying the address is already the client's mailing address.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - sameAddress
            - proposeAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
      tests:
        - path: src/domain/address.test.ts
          name: rejects a change to the address the client already has
    provenance: inferred
  - id: CAP-ADDRESS-B09
    description: The system permits only one address change awaiting approval per client.
    criteria:
      - given: A client's address change is waiting for either approval
        when: An Advisor views the address-change form
        then: A locked note replaces the form and says another change can be requested only after approval.
      - given: A client's address change is waiting for either approval
        when: Another change is submitted through the API
        then: The API returns 409 and does not save the second change.
      - given: A client's latest address change was refused and no change is pending
        when: An Advisor opens the form
        then: The Advisor can submit another change and sees the latest refusal reason.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - isPending
            - proposeAddressChange
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
            - refusalReason
        - path: server/api.ts
          symbols:
            - createApi
        - path: server/store.ts
          symbols:
            - JsonStore
      tests:
        - path: src/domain/address.test.ts
          name: refuses a second change while one is pending
        - path: server/api.test.ts
          name: refuses a second change while one is pending (409)
    provenance: inferred
  - id: CAP-ADDRESS-B10
    description: The system returns a client with address changes newest first and returns 404 for an unknown client.
    criteria:
      - given: A client has recorded address changes
        when: The client is requested through the API
        then: The response contains the client and their address changes in reverse insertion order.
      - given: A client ID is not present
        when: The client is requested through the API
        then: The API returns 404 with a client-not-found error.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - clientView
            - createApi
            - errorResponse
        - path: src/api/contract.ts
          symbols:
            - ClientView
      tests:
        - path: server/api.test.ts
          name: returns 404 for an unknown client
    provenance: inferred
  - id: CAP-ADDRESS-B11
    description: The form previews whether an address change takes effect immediately or requires two approvals.
    criteria:
      - given: An Advisor can use the address-change form
        when: The Advisor selects the client's current state
        then: The form says the change takes effect on submission.
      - given: An Advisor can use the address-change form
        when: The Advisor selects a different state
        then: The form identifies the move and says both Supervising Principal and Tax Operations approval are needed before it takes effect.
      - given: An Advisor can use the address-change form
        when: No proposed state is selected
        then: The form says a move to another state needs both Supervising Principal and Tax Operations approval.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeForm
        - path: src/domain/address.ts
          symbols:
            - changesState
      tests:
        - path: src/domain/address.test.ts
          name: compares states without case or spaces
    provenance: inferred
  - id: CAP-ADDRESS-B12
    description: The system shows each address change with its status, progress, addresses, flagged documents and history.
    criteria:
      - given: A client has recorded address changes
        when: A user opens the client page
        then: Each card shows its ID, requester, status, progress, previous and proposed addresses, any flagged documents and history.
      - given: A change is interstate
        when: Its progress is displayed
        then: The steps show request, Principal approval, Tax Operations approval and effectiveness in that order, with the current waiting stage identified.
      - given: A change is same-state
        when: Its progress is displayed
        then: The steps omit both approval stages.
      - given: A change was refused
        when: Any user views its card and history
        then: The refusal reason is shown, and the change is not shown as effective.
      - given: A change has audit events
        when: Its history is displayed
        then: Events appear in stored order with their actions, details, times and actor or System.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeCard
            - changeSteps
            - refusalReason
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/components/Steps.tsx
          symbols:
            - Steps
        - path: src/domain/address.ts
          symbols:
            - proposeAddressChange
            - approveAddressChange
            - refuseAddressChange
            - formatAddress
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/domain/address.test.ts
          name: makes the new address effective when Tax Operations approves
        - path: src/domain/address.test.ts
          name: refuses with a reason and keeps the address
    provenance: inferred
  - id: CAP-ADDRESS-B13
    description: The system confirms successful address actions and displays errors without clearing an unsuccessful submission.
    criteria:
      - given: An Advisor submits a valid address change
        when: The request succeeds
        then: The form is cleared, a confirmation toast and outcome notice appear, and the displayed client data is updated.
      - given: A pending change is approved
        when: The request succeeds
        then: A toast and outcome notice appear, identifying the next approver if still pending or saying the new address is effective.
      - given: Tax Operations refuses a pending change
        when: The request succeeds
        then: A toast and outcome notice appear and the current address remains effective.
      - given: An address submission, approval or refusal fails
        when: The error is received
        then: The action displays an error notice; an unsuccessful submission retains its entered address and displays any field errors.
      - given: A confirmation toast is visible
        when: It is dismissed or 4.5 seconds elapse
        then: The toast disappears; a newer confirmation replaces an existing toast.
    evidence:
      code:
        - path: src/pages/ClientPage.tsx
          symbols:
            - ClientPage
            - AddressChangeForm
            - AddressChangeCard
        - path: src/api/client.ts
          symbols:
            - api
            - ApiError
            - request
        - path: src/components/Toast.tsx
          symbols:
            - ToastProvider
            - useToast
            - LIFETIME_MS
        - path: src/components/Notice.tsx
          symbols:
            - Notice
      tests:
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
        - path: src/App.test.tsx
          name: shows field errors from the server
    provenance: inferred
  - id: CAP-ADDRESS-B14
    description: The API maps domain errors to HTTP statuses and hides unexpected error details.
    criteria:
      - given: An address request produces a validation, forbidden, not-found or conflict domain error
        when: The API responds
        then: It returns 400, 403, 404 or 409 respectively with an error code, message and any field errors.
      - given: An address request fails with an unexpected error
        when: The API responds
        then: It returns 500 with a generic message rather than the internal error details.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - errorResponse
            - STATUS
            - createApi
        - path: src/domain/errors.ts
          symbols:
            - DomainError
            - DomainErrorCode
        - path: src/api/contract.ts
          symbols:
            - ApiErrorBody
      tests:
        - path: server/api.test.ts
          name: returns field errors for an invalid address and saves nothing
        - path: server/api.test.ts
          name: rejects an approval from the wrong role with 403
        - path: server/api.test.ts
          name: returns 404 for an unknown client
        - path: server/api.test.ts
          name: refuses a second change while one is pending (409)
    provenance: inferred
  - id: CAP-ADDRESS-B15
    description: The HTTP API requires JSON request bodies and rejects malformed or oversized bodies.
    criteria:
      - given: An address-change POST request lacks an application/json content type
        when: It reaches the API middleware
        then: The server returns 415.
      - given: An address-change POST request has malformed JSON
        when: It reaches the API middleware
        then: The server returns 400.
      - given: An address-change POST request body exceeds 100,000 bytes
        when: It reaches the API middleware
        then: The server returns 413.
    evidence:
      code:
        - path: server/apiPlugin.ts
          symbols:
            - apiPlugin
            - readJson
            - send
            - MAX_BODY_BYTES
            - METHODS_WITH_BODY
            - BodyTooLargeError
      tests: []
    provenance: inferred
  - id: CAP-ADDRESS-B16
    description: The system persists successful address actions and does not save mutations that fail.
    criteria:
      - given: An address change is successfully submitted, approved or refused
        when: The client is requested again
        then: The saved client and address-change records reflect the successful action.
      - given: A domain rule rejects an address mutation
        when: The mutation throws
        then: The store does not save the attempted mutation.
    evidence:
      code:
        - path: server/store.ts
          symbols:
            - JsonStore
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
      tests:
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
        - path: server/api.test.ts
          name: returns field errors for an invalid address and saves nothing
    provenance: inferred
  - id: CAP-ADDRESS-B17
    description: The API reports missing address-change records when approval or refusal is requested.
    criteria:
      - given: An address-change ID does not exist
        when: An approval or refusal request with a valid body is submitted
        then: The API returns 404 with an address-change-not-found error.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
            - STATUS
      tests: []
    provenance: inferred
  - id: CAP-ADDRESS-B18
    description: Tax Operations approval makes a waiting interstate address change effective.
    criteria:
      - given: An interstate change is waiting for Tax Operations
        when: A different person acting as Tax Operations approves it
        then: The proposed address becomes effective, the change is marked Effective, and its history gains Approved and Address effective events. The approval records the actor, role and time, and the previous address remains on the change.
      - given: An interstate change is waiting for Tax Operations
        when: A user views its card
        then: Tax Operations sees the approval control; other roles see a locked note saying it is waiting for Tax Operations.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
            - canApproveAddressChange
            - approverRole
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - approverLabel
        - path: server/api.ts
          symbols:
            - createApi
            - clientView
      tests:
        - path: src/domain/address.test.ts
          name: makes the new address effective when Tax Operations approves
        - path: src/App.test.tsx
          name: sends a move to another state for approval, then applies it once approved
    provenance: inferred
  - id: CAP-ADDRESS-B19
    description: The system rejects Tax Operations approval by the person who approved as Supervising Principal.
    criteria:
      - given: A change is waiting for Tax Operations and its history contains a Supervising Principal approval
        when: A Tax Operations actor with the same name requests approval
        then: The system returns a forbidden error and does not make the proposed address effective.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - approveAddressChange
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
        - path: server/store.ts
          symbols:
            - JsonStore
      tests:
        - path: src/domain/address.test.ts
          name: refuses a Tax Operations approval by the same person
    provenance: inferred
  - id: CAP-ADDRESS-B20
    description: Tax Operations can refuse a change waiting for its approval with a reason.
    criteria:
      - given: A change is waiting for Tax Operations
        when: Tax Operations enters a nonblank reason of at most 200 characters and selects Refuse address change
        then: The change is marked Refused, the current address remains effective, and the previous and proposed addresses remain on the change.
      - given: Tax Operations refuses a change
        when: A user reviews its history
        then: A Refused event records the actor, role, time and trimmed reason.
      - given: A refusal is submitted without a nonblank reason or with a reason longer than 200 characters after trimming
        when: The request is validated
        then: The system rejects it without refusing the change.
    evidence:
      code:
        - path: src/domain/address.ts
          symbols:
            - refuseAddressChange
            - REFUSAL_REASON_MAX
        - path: server/api.ts
          symbols:
            - createApi
            - refuseBodySchema
            - clientView
        - path: src/pages/ClientPage.tsx
          symbols:
            - AddressChangeCard
            - refusalReason
        - path: src/api/client.ts
          symbols:
            - api
            - request
      tests:
        - path: src/domain/address.test.ts
          name: refuses with a reason and keeps the address
        - path: server/api.test.ts
          name: holds a New Jersey to New York move until the Supervising Principal approves
    provenance: inferred
---

# CAP-ADDRESS: Address changes

Advisors propose client mailing address changes. Same-state changes take effect immediately; interstate changes wait for Supervising Principal and Tax Operations approval.

## Purpose

Advisors use this capability to update client mailing addresses. Supervising Principals and Tax Operations review moves to another state before the new address takes effect.

## Behaviors

### CAP-ADDRESS-B01: The system makes a same-state address change effective immediately, without approval or flagged documents.

- **Given** An Advisor is changing a client's address and no change is pending, **when** The Advisor submits a valid, different address in the current state, **then** The new address becomes effective immediately, the change is marked Effective, and no tax documents are flagged..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeForm`, `changeSteps`)

Tests: `src/domain/address.test.ts`: "makes a same-state address effective immediately"; `server/api.test.ts`: "makes a same-state change effective at once and leaves nothing pending"

### CAP-ADDRESS-B02: The system holds an interstate move for two approvals and flags two tax documents.

- **Given** An Advisor is changing a client's address and no change is pending, **when** The Advisor submits a valid address in a different state, **then** The current address remains effective, the change waits for Supervising Principal approval, and State tax residency certification and State withholding election form are flagged..
- **Given** The Supervising Principal has approved an interstate change, **when** The change waits for Tax Operations, **then** The current address remains effective and the two documents remain flagged..

Code: `src/domain/address.ts` (`proposeAddressChange`, `changesState`, `STATE_CHANGE_DOCUMENTS`, `approveAddressChange`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeCard`)

Tests: `src/domain/address.test.ts`: "holds a change of state for Supervising Principal approval and flags tax documents"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B03: A Supervising Principal's approval sends an interstate change to Tax Operations without making the proposed address effective.

- **Given** An interstate address change is waiting for Supervising Principal approval, **when** A Supervising Principal approves it, **then** The change waits for Tax Operations, an Approved event records the approver, role and time, and the current address remains effective..

Code: `src/domain/address.ts` (`approveAddressChange`, `approverRole`), `server/api.ts` (`createApi`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `ClientPage`)

Tests: `src/domain/address.test.ts`: "leaves the change waiting for Tax Operations after the Supervising Principal approves"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B04: The system allows only an Advisor to propose an address change and checks the role before validating the address.

- **Given** A client has no pending change, **when** A user acting as a non-Advisor opens the address-change form, **then** The form is replaced by a note saying only an Advisor can change the address..
- **Given** A request has a valid non-Advisor actor and an invalid proposed address, **when** The request is submitted to the API, **then** The API refuses it with 403 before validating the address..

Code: `server/api.ts` (`createApi`, `readActor`, `proposeBodySchema`), `src/domain/roles.ts` (`requireRole`), `src/domain/address.ts` (`proposeAddressChange`), `src/pages/ClientPage.tsx` (`AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "only lets an Advisor propose a change"; `server/api.test.ts`: "checks the role before validating the address (403, not 400)"

### CAP-ADDRESS-B05: Only the approver for the current stage can approve or refuse a pending address change.

- **Given** An interstate change waits for Supervising Principal approval, **when** A user in another role views it, **then** The card shows a locked note naming the Supervising Principal instead of an approval control..
- **Given** An interstate change waits for Tax Operations, **when** A user in another role views it, **then** The card shows a locked note naming Tax Operations instead of an approval control..
- **Given** A pending change and a valid request body, **when** An actor without the current approver role requests approval or refusal, **then** The API returns 403 without changing the record..

Code: `src/domain/address.ts` (`approverRole`, `canApproveAddressChange`, `approveAddressChange`, `refuseAddressChange`, `APPROVER_FOR_STATUS`), `src/domain/roles.ts` (`requireRole`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `server/api.ts` (`createApi`, `refuseBodySchema`)

Tests: `src/domain/address.test.ts`: "names the Supervising Principal as the approver of a pending move"; `src/domain/address.test.ts`: "only lets a Supervising Principal approve first"; `src/domain/address.test.ts`: "refuses with a reason and keeps the address"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"

### CAP-ADDRESS-B06: The system rejects approval or refusal of a settled address change.

- **Given** An address change is effective or refused, **when** An actor requests approval or submits a valid refusal request, **then** The API returns 409 and does not apply the action..

Code: `src/domain/address.ts` (`approveAddressChange`, `refuseAddressChange`, `approverRole`), `server/api.ts` (`createApi`, `errorResponse`, `STATUS`, `refuseBodySchema`), `server/store.ts` (`JsonStore`)

Tests: `src/domain/address.test.ts`: "refuses to approve a settled change"; `src/domain/address.test.ts`: "refuses with a reason and keeps the address"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

### CAP-ADDRESS-B07: The system validates proposed addresses, reports field errors, and saves nothing for invalid input.

- **Given** An Advisor submits an address change, **when** Street or city is blank or too long, the state is not a supported US state or DC code, or the ZIP is not exactly five digits, **then** The API returns 400 with one message per invalid field, the form displays the field messages, and no change is saved..
- **Given** An Advisor submits an otherwise valid address with a lowercase state code and surrounding spaces, **when** The address is validated, **then** The state is trimmed and converted to uppercase; the other address fields are trimmed..
- **Given** A submitted form receives field errors, **when** The errors are displayed, **then** Focus moves to the first invalid field..

Code: `src/domain/address.ts` (`addressSchema`, `US_STATES`), `src/domain/validation.ts` (`toFieldErrors`), `server/api.ts` (`parse`, `proposeBodySchema`, `createApi`), `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/components/AddressFields.tsx` (`AddressFields`), `src/components/Field.tsx` (`Field`, `describedBy`, `useFocusFirstError`), `server/store.ts` (`JsonStore`)

Tests: `src/domain/address.test.ts`: "accepts a US address and upper-cases the state"; `src/domain/address.test.ts`: "rejects an unknown state and a non 5-digit ZIP"; `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"; `src/App.test.tsx`: "shows field errors from the server"

### CAP-ADDRESS-B08: The system rejects a proposed address that matches the current address after normalizing case and spacing.

- **Given** A client's current mailing address is on record, **when** An Advisor proposes the same street, city, state and ZIP with only case or spacing differences, **then** The API returns a validation error saying the address is already the client's mailing address..

Code: `src/domain/address.ts` (`sameAddress`, `proposeAddressChange`), `server/api.ts` (`createApi`, `errorResponse`), `src/pages/ClientPage.tsx` (`AddressChangeForm`)

Tests: `src/domain/address.test.ts`: "rejects a change to the address the client already has"

### CAP-ADDRESS-B09: The system permits only one address change awaiting approval per client.

- **Given** A client's address change is waiting for either approval, **when** An Advisor views the address-change form, **then** A locked note replaces the form and says another change can be requested only after approval..
- **Given** A client's address change is waiting for either approval, **when** Another change is submitted through the API, **then** The API returns 409 and does not save the second change..
- **Given** A client's latest address change was refused and no change is pending, **when** An Advisor opens the form, **then** The Advisor can submit another change and sees the latest refusal reason..

Code: `src/domain/address.ts` (`isPending`, `proposeAddressChange`), `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `refusalReason`), `server/api.ts` (`createApi`), `server/store.ts` (`JsonStore`)

Tests: `src/domain/address.test.ts`: "refuses a second change while one is pending"; `server/api.test.ts`: "refuses a second change while one is pending (409)"

### CAP-ADDRESS-B10: The system returns a client with address changes newest first and returns 404 for an unknown client.

- **Given** A client has recorded address changes, **when** The client is requested through the API, **then** The response contains the client and their address changes in reverse insertion order..
- **Given** A client ID is not present, **when** The client is requested through the API, **then** The API returns 404 with a client-not-found error..

Code: `server/api.ts` (`clientView`, `createApi`, `errorResponse`), `src/api/contract.ts` (`ClientView`)

Tests: `server/api.test.ts`: "returns 404 for an unknown client"

### CAP-ADDRESS-B11: The form previews whether an address change takes effect immediately or requires two approvals.

- **Given** An Advisor can use the address-change form, **when** The Advisor selects the client's current state, **then** The form says the change takes effect on submission..
- **Given** An Advisor can use the address-change form, **when** The Advisor selects a different state, **then** The form identifies the move and says both Supervising Principal and Tax Operations approval are needed before it takes effect..
- **Given** An Advisor can use the address-change form, **when** No proposed state is selected, **then** The form says a move to another state needs both Supervising Principal and Tax Operations approval..

Code: `src/pages/ClientPage.tsx` (`AddressChangeForm`), `src/domain/address.ts` (`changesState`)

Tests: `src/domain/address.test.ts`: "compares states without case or spaces"

### CAP-ADDRESS-B12: The system shows each address change with its status, progress, addresses, flagged documents and history.

- **Given** A client has recorded address changes, **when** A user opens the client page, **then** Each card shows its ID, requester, status, progress, previous and proposed addresses, any flagged documents and history..
- **Given** A change is interstate, **when** Its progress is displayed, **then** The steps show request, Principal approval, Tax Operations approval and effectiveness in that order, with the current waiting stage identified..
- **Given** A change is same-state, **when** Its progress is displayed, **then** The steps omit both approval stages..
- **Given** A change was refused, **when** Any user views its card and history, **then** The refusal reason is shown, and the change is not shown as effective..
- **Given** A change has audit events, **when** Its history is displayed, **then** Events appear in stored order with their actions, details, times and actor or System..

Code: `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeCard`, `changeSteps`, `refusalReason`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/components/Steps.tsx` (`Steps`), `src/domain/address.ts` (`proposeAddressChange`, `approveAddressChange`, `refuseAddressChange`, `formatAddress`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/domain/address.test.ts`: "makes the new address effective when Tax Operations approves"; `src/domain/address.test.ts`: "refuses with a reason and keeps the address"

### CAP-ADDRESS-B13: The system confirms successful address actions and displays errors without clearing an unsuccessful submission.

- **Given** An Advisor submits a valid address change, **when** The request succeeds, **then** The form is cleared, a confirmation toast and outcome notice appear, and the displayed client data is updated..
- **Given** A pending change is approved, **when** The request succeeds, **then** A toast and outcome notice appear, identifying the next approver if still pending or saying the new address is effective..
- **Given** Tax Operations refuses a pending change, **when** The request succeeds, **then** A toast and outcome notice appear and the current address remains effective..
- **Given** An address submission, approval or refusal fails, **when** The error is received, **then** The action displays an error notice; an unsuccessful submission retains its entered address and displays any field errors..
- **Given** A confirmation toast is visible, **when** It is dismissed or 4.5 seconds elapse, **then** The toast disappears; a newer confirmation replaces an existing toast..

Code: `src/pages/ClientPage.tsx` (`ClientPage`, `AddressChangeForm`, `AddressChangeCard`), `src/api/client.ts` (`api`, `ApiError`, `request`), `src/components/Toast.tsx` (`ToastProvider`, `useToast`, `LIFETIME_MS`), `src/components/Notice.tsx` (`Notice`)

Tests: `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"; `src/App.test.tsx`: "shows field errors from the server"

### CAP-ADDRESS-B14: The API maps domain errors to HTTP statuses and hides unexpected error details.

- **Given** An address request produces a validation, forbidden, not-found or conflict domain error, **when** The API responds, **then** It returns 400, 403, 404 or 409 respectively with an error code, message and any field errors..
- **Given** An address request fails with an unexpected error, **when** The API responds, **then** It returns 500 with a generic message rather than the internal error details..

Code: `server/api.ts` (`errorResponse`, `STATUS`, `createApi`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `src/api/contract.ts` (`ApiErrorBody`)

Tests: `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"; `server/api.test.ts`: "rejects an approval from the wrong role with 403"; `server/api.test.ts`: "returns 404 for an unknown client"; `server/api.test.ts`: "refuses a second change while one is pending (409)"

### CAP-ADDRESS-B15: The HTTP API requires JSON request bodies and rejects malformed or oversized bodies.

- **Given** An address-change POST request lacks an application/json content type, **when** It reaches the API middleware, **then** The server returns 415..
- **Given** An address-change POST request has malformed JSON, **when** It reaches the API middleware, **then** The server returns 400..
- **Given** An address-change POST request body exceeds 100,000 bytes, **when** It reaches the API middleware, **then** The server returns 413..

Code: `server/apiPlugin.ts` (`apiPlugin`, `readJson`, `send`, `MAX_BODY_BYTES`, `METHODS_WITH_BODY`, `BodyTooLargeError`)

Tests: none yet

### CAP-ADDRESS-B16: The system persists successful address actions and does not save mutations that fail.

- **Given** An address change is successfully submitted, approved or refused, **when** The client is requested again, **then** The saved client and address-change records reflect the successful action..
- **Given** A domain rule rejects an address mutation, **when** The mutation throws, **then** The store does not save the attempted mutation..

Code: `server/store.ts` (`JsonStore`), `server/api.ts` (`createApi`, `clientView`)

Tests: `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"; `server/api.test.ts`: "returns field errors for an invalid address and saves nothing"

### CAP-ADDRESS-B17: The API reports missing address-change records when approval or refusal is requested.

- **Given** An address-change ID does not exist, **when** An approval or refusal request with a valid body is submitted, **then** The API returns 404 with an address-change-not-found error..

Code: `server/api.ts` (`createApi`, `errorResponse`, `STATUS`)

Tests: none yet

### CAP-ADDRESS-B18: Tax Operations approval makes a waiting interstate address change effective.

- **Given** An interstate change is waiting for Tax Operations, **when** A different person acting as Tax Operations approves it, **then** The proposed address becomes effective, the change is marked Effective, and its history gains Approved and Address effective events. The approval records the actor, role and time, and the previous address remains on the change..
- **Given** An interstate change is waiting for Tax Operations, **when** A user views its card, **then** Tax Operations sees the approval control; other roles see a locked note saying it is waiting for Tax Operations..

Code: `src/domain/address.ts` (`approveAddressChange`, `canApproveAddressChange`, `approverRole`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `approverLabel`), `server/api.ts` (`createApi`, `clientView`)

Tests: `src/domain/address.test.ts`: "makes the new address effective when Tax Operations approves"; `src/App.test.tsx`: "sends a move to another state for approval, then applies it once approved"

### CAP-ADDRESS-B19: The system rejects Tax Operations approval by the person who approved as Supervising Principal.

- **Given** A change is waiting for Tax Operations and its history contains a Supervising Principal approval, **when** A Tax Operations actor with the same name requests approval, **then** The system returns a forbidden error and does not make the proposed address effective..

Code: `src/domain/address.ts` (`approveAddressChange`), `server/api.ts` (`createApi`, `errorResponse`), `server/store.ts` (`JsonStore`)

Tests: `src/domain/address.test.ts`: "refuses a Tax Operations approval by the same person"

### CAP-ADDRESS-B20: Tax Operations can refuse a change waiting for its approval with a reason.

- **Given** A change is waiting for Tax Operations, **when** Tax Operations enters a nonblank reason of at most 200 characters and selects Refuse address change, **then** The change is marked Refused, the current address remains effective, and the previous and proposed addresses remain on the change..
- **Given** Tax Operations refuses a change, **when** A user reviews its history, **then** A Refused event records the actor, role, time and trimmed reason..
- **Given** A refusal is submitted without a nonblank reason or with a reason longer than 200 characters after trimming, **when** The request is validated, **then** The system rejects it without refusing the change..

Code: `src/domain/address.ts` (`refuseAddressChange`, `REFUSAL_REASON_MAX`), `server/api.ts` (`createApi`, `refuseBodySchema`, `clientView`), `src/pages/ClientPage.tsx` (`AddressChangeCard`, `refusalReason`), `src/api/client.ts` (`api`, `request`)

Tests: `src/domain/address.test.ts`: "refuses with a reason and keeps the address"; `server/api.test.ts`: "holds a New Jersey to New York move until the Supervising Principal approves"

## Business rules

- Only an Advisor may propose a change. Approval requires the role for the current stage: Supervising Principal, then Tax Operations.
- The Tax Operations approver's name must differ from the recorded Supervising Principal approver's name.
- A valid refusal requires a nonblank reason of at most 200 characters after trimming. The API permits the current stage's approver to refuse; the card offers refusal at the Tax Operations stage.
- Street and city are required and are limited to 100 and 60 characters respectively. State must be a supported US state or DC code; ZIP must contain exactly five digits.
- Address comparison ignores case and normalizes spacing. State comparison ignores case and surrounding spaces.
- A same-state change takes effect immediately and has no flagged documents or approval step.
- An interstate change leaves the current address in effect until both approvals and flags State tax residency certification and State withholding election form.
- A client cannot have a second address change while one is awaiting either approval. A refused change does not prevent a new request, and the current address cannot be proposed again.
- Requests, approvals and refusals add history events; final approval also records when the new address becomes effective.

## Workflows

### Propose an address change

1. As an Advisor, open a client with no pending address change.
2. Enter the proposed street address, city, state and ZIP code; review the route hint.
3. Submit the change and correct any errors shown.
4. For a same-state change, the new address becomes effective immediately. For an interstate change, the current address remains effective while approvals are pending.

### Review an interstate change

1. Open the client and review the pending change, previous and proposed addresses, flagged documents and history.
2. Act as Supervising Principal and select Approve address change. The change then waits for Tax Operations.
3. Act as Tax Operations and either approve the change or enter a reason and refuse it.
4. After approval, review the new effective address. After refusal, the current address remains effective.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/clients/:id` | Returns the client and their address changes in reverse insertion order; returns 404 for an unknown client. |
| POST | `/api/clients/:id/address-changes` | Accepts actor and proposedAddress; an Advisor submits a change and receives the updated client view with status 201. |
| POST | `/api/address-changes/:id/approve` | Accepts actor; the current stage's approver approves a pending change and receives the updated client view. |
| POST | `/api/address-changes/:id/refuse` | Accepts actor and reason; the current stage's approver refuses a pending change and receives the updated client view. |

## Security

- The API requires a nonempty actor name of at most 80 characters and a recognized role in mutation requests.
- The API enforces the Advisor role for proposals and the current stage's approver role for pending approvals and refusals.
- Tax Operations approval is forbidden when the actor name exactly matches the recorded Supervising Principal approver's name.
- There is no login: the UI selects a demo actor by role, and the API accepts the actor supplied in the request.

## Known issues

- The API trusts the actor name and role supplied by the caller; role checks are not backed by authentication.
- The refusal API permits a Supervising Principal to refuse a change at the Principal stage, although the card offers refusal only at the Tax Operations stage.
- The pending form note says another change can be requested only after approval, although a refused change also permits a new request.
- The refusal endpoint validates the reason before checking the change's state or approver role, so an invalid reason can produce 400 instead of 403 or 409.

## Sources

- `server/api.ts`
- `server/apiPlugin.ts`
- `server/store.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/api/useResource.ts`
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
- `src/session.tsx`
