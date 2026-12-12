---
id: CAP-ACCOUNT
title: Account opening
description: Advisors submit account applications for Operations approval. Users list, filter and review applications; approval opens an account and creates a client.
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
  - src/components/ListToolbar.tsx
  - src/components/Notice.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Steps.tsx
  - src/components/Summary.tsx
  - src/components/Toast.tsx
  - src/components/openRow.ts
  - src/domain/accountOpening.ts
  - src/domain/address.ts
  - src/domain/errors.ts
  - src/domain/roles.ts
  - src/domain/types.ts
  - src/domain/validation.ts
  - src/format.ts
  - src/pages/ApplicationPage.tsx
  - src/pages/ApplicationsPage.tsx
  - src/pages/NewApplicationPage.tsx
  - src/session.tsx
behaviors:
  - id: CAP-ACCOUNT-B01
    description: An Advisor submits an application and is taken to its review page with a confirmation toast.
    criteria:
      - given: An Advisor is on the new application page
        when: They enter valid applicant, residential address and account details and select Submit application
        then: The application is submitted, a confirmation toast appears and the application detail page opens.
      - given: An Advisor is filling in a new application
        when: They select Cancel
        then: The account opening list opens without submitting the application.
    evidence:
      code:
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
            - EMPTY_APPLICANT
        - path: src/api/client.ts
          symbols:
            - api
            - request
        - path: src/components/Toast.tsx
          symbols:
            - ToastProvider
            - useToast
      tests:
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
        - path: server/api.test.ts
          name: submits an application and opens the account on Operations approval
    provenance: inferred
  - id: CAP-ACCOUNT-B02
    description: The system validates application fields and displays field errors beside the affected controls.
    criteria:
      - given: An Advisor submits an application with missing or invalid fields
        when: The server validates the application
        then: The request is rejected with a validation error and at most one message per field; the form shows the messages and focuses the first invalid field.
      - given: An application has a street or city that is blank or too long, an unrecognized state, or a ZIP code that is not exactly five digits
        when: It is submitted
        then: The server returns an error for each invalid address field.
      - given: An application has an invalid email or phone number, missing names, invalid date, or an unselected account type, objective or risk tolerance
        when: It is submitted
        then: The server returns field-specific errors.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - applicationSchema
            - emailSchema
            - phoneSchema
            - validateApplication
        - path: src/domain/address.ts
          symbols:
            - addressSchema
            - US_STATES
        - path: src/domain/validation.ts
          symbols:
            - toFieldErrors
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
        - path: src/components/AddressFields.tsx
          symbols:
            - AddressFields
        - path: src/components/Field.tsx
          symbols:
            - Field
            - describedBy
            - useFocusFirstError
        - path: src/api/client.ts
          symbols:
            - ApiError
            - request
      tests:
        - path: src/domain/accountOpening.test.ts
          name: accepts a complete application
        - path: src/domain/accountOpening.test.ts
          name: reports each missing or invalid field
        - path: src/domain/accountOpening.test.ts
          name: rejects a phone number with no digits
        - path: src/domain/address.test.ts
          name: accepts a US address and upper-cases the state
        - path: src/domain/address.test.ts
          name: rejects an unknown state and a non 5-digit ZIP
    provenance: inferred
  - id: CAP-ACCOUNT-B03
    description: The system rejects applicants younger than 18 and reports the age error alongside other field errors.
    criteria:
      - given: An applicant has a valid date of birth and is younger than 18 on the server's current UTC date
        when: An Advisor submits the application
        then: The application is rejected with a date-of-birth error, including any other field errors.
      - given: An applicant turns 18 on the server's current UTC date
        when: An otherwise valid application is submitted
        then: The age requirement is satisfied.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - MINIMUM_AGE
            - ageOn
            - validateApplication
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
      tests:
        - path: src/domain/accountOpening.test.ts
          name: requires the applicant to be at least 18
        - path: src/domain/accountOpening.test.ts
          name: reports an under-age applicant together with other field errors
        - path: src/domain/accountOpening.test.ts
          name: counts age in whole years
        - path: server/api.test.ts
          name: rejects an under-age applicant
    provenance: inferred
  - id: CAP-ACCOUNT-B04
    description: Only an Advisor can submit an application.
    criteria:
      - given: A user acting as Operations or Supervising Principal opens the new application page
        when: The page loads
        then: The form is replaced with a message that only an Advisor can start an application.
      - given: A POST request contains a valid non-Advisor actor and invalid application fields
        when: The request is submitted
        then: The API rejects it as forbidden before validating the application fields.
    evidence:
      code:
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
        - path: server/api.ts
          symbols:
            - createApi
            - readActor
            - actorSchema
        - path: src/domain/accountOpening.ts
          symbols:
            - submitApplication
        - path: src/domain/roles.ts
          symbols:
            - requireRole
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B05
    description: A submitted application is stored with a sequential ID, a submission history entry and a status awaiting Operations review.
    criteria:
      - given: An Advisor submits a valid application
        when: The submission succeeds
        then: The stored application has a sequential APP ID, SUBMITTED status, submitter and submission time, and an Application submitted history entry.
      - given: An application has been submitted
        when: A user opens its detail page
        then: The page shows that the application is awaiting Operations approval.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - submitApplication
            - isPendingApplication
        - path: server/api.ts
          symbols:
            - createApi
        - path: server/store.ts
          symbols:
            - JsonStore
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
            - applicationSteps
      tests:
        - path: src/domain/accountOpening.test.ts
          name: submits for Operations review
        - path: server/api.test.ts
          name: submits an application and opens the account on Operations approval
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
    provenance: inferred
  - id: CAP-ACCOUNT-B06
    description: Operations approval opens the account and creates a client from the applicant.
    criteria:
      - given: A submitted application is open and the user acts as Operations
        when: They select Approve and open account
        then: The application becomes approved, receives an account number and client ID, and shows an account-open confirmation with a link to the client.
      - given: Operations approves a submitted application
        when: The client is created
        then: The client has the applicant's name, email and residential address as the effective mailing address, plus the application account type and a new account number.
      - given: An application is approved
        when: A user reviews its history
        then: An Approved event records the account number and client ID.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - approveApplication
        - path: server/api.ts
          symbols:
            - createApi
        - path: server/store.ts
          symbols:
            - JsonStore
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
            - applicationSteps
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/api/client.ts
          symbols:
            - api
      tests:
        - path: src/domain/accountOpening.test.ts
          name: opens the account and creates the client when Operations approves
        - path: server/api.test.ts
          name: submits an application and opens the account on Operations approval
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ACCOUNT-B07
    description: Only Operations can approve an application, and only while it is submitted.
    criteria:
      - given: A submitted application is viewed by someone not acting as Operations
        when: The approval section is shown
        then: The approval button is hidden and the page says it is waiting for Operations.
      - given: A submitted application and a valid actor who is not Operations
        when: The actor requests approval through the API
        then: The API returns a forbidden error.
      - given: An application is already approved
        when: Operations requests approval again
        then: The API returns a conflict and does not open another account or create another client.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - APPLICATION_APPROVER
            - isPendingApplication
            - canApproveApplication
            - approveApplication
        - path: src/domain/roles.ts
          symbols:
            - requireRole
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
        - path: server/store.ts
          symbols:
            - JsonStore
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
      tests:
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
        - path: src/domain/accountOpening.test.ts
          name: refuses to approve an application twice
        - path: server/api.test.ts
          name: refuses to approve the same application twice (409)
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ACCOUNT-B08
    description: The application detail page shows submitted information, approval progress and history.
    criteria:
      - given: An application exists
        when: A user opens its detail page
        then: The page shows the applicant's name, date of birth, email, phone and address; account type, investment objective and risk tolerance; submission details; status; progress; and history.
      - given: An application has been approved
        when: A user views its detail page
        then: The page shows the account number, the completed approval progress and a link to the created client.
    evidence:
      code:
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
            - applicationSteps
        - path: src/components/History.tsx
          symbols:
            - History
        - path: src/components/Steps.tsx
          symbols:
            - Steps
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
            - BADGES
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: server/api.ts
          symbols:
            - createApi
      tests:
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
    provenance: inferred
  - id: CAP-ACCOUNT-B09
    description: The account opening list shows applications newest first, with statuses and summary counts.
    criteria:
      - given: Applications exist
        when: A user opens Account opening
        then: The list shows newest applications first, including applicant, ID, account type, submission details and status.
      - given: The application list has loaded
        when: A user views its summary
        then: The page shows counts of all applications, applications in Operations review and opened accounts.
      - given: No applications exist
        when: A user opens Account opening
        then: The page shows an empty state.
      - given: An application appears in the list
        when: A user selects its name or clicks a non-interactive part of its row
        then: The application detail page opens.
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
            - loadApplications
        - path: src/components/Summary.tsx
          symbols:
            - Summary
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
        - path: src/components/openRow.ts
          symbols:
            - openRow
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B10
    description: Users filter loaded applications by text and by whether they are in review.
    criteria:
      - given: The applications list is loaded
        when: A user types into Filter applications
        then: The list shows applications whose applicant name, application ID, email or account type contains every search word, without regard to case.
      - given: The applications list is loaded
        when: A user selects In review
        then: Only submitted applications are shown, subject to any text filter.
      - given: The current filters show no applications
        when: A user selects Show all applications
        then: The text and review filters are cleared and focus returns to the search field.
    evidence:
      code:
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
            - matchesQuery
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B11
    description: The account opening list offers the start-application action only to Advisors.
    criteria:
      - given: A user opens the account opening list as an Advisor
        when: The page is shown
        then: Start new application is available.
      - given: A user opens the account opening list as Operations or Supervising Principal
        when: The page is shown
        then: Start new application is not shown.
    evidence:
      code:
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/session.tsx
          symbols:
            - useSession
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B12
    description: The application list and detail pages show loading and error states.
    criteria:
      - given: An application list or detail request is in progress
        when: The page has not yet received data or an error
        then: A loading state is shown.
      - given: An application detail request fails, including for an unknown application ID
        when: The response is received
        then: The detail page shows the error and a link back to account opening.
      - given: An application list request or approval request fails
        when: The response is received
        then: The page shows an error message.
    evidence:
      code:
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: src/api/client.ts
          symbols:
            - request
            - ApiError
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
        - path: src/components/PageState.tsx
          symbols:
            - ListLoading
            - PageLoading
            - PageError
        - path: src/components/Notice.tsx
          symbols:
            - Notice
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B13
    description: The application API rejects unsupported or malformed request bodies and reports errors as JSON.
    criteria:
      - given: A POST request to an application endpoint does not have an application/json content type
        when: The API middleware receives it
        then: It returns HTTP 415 with a JSON error.
      - given: A POST request has malformed JSON or exceeds 100,000 bytes
        when: The API middleware reads it
        then: It returns HTTP 400 for malformed JSON or HTTP 413 for an oversized body.
      - given: An application API request fails validation, authorization, lookup or a business conflict
        when: The API returns the error
        then: The JSON error contains a code and message, optional field errors, and the corresponding 400, 403, 404 or 409 status.
    evidence:
      code:
        - path: server/apiPlugin.ts
          symbols:
            - apiPlugin
            - readJson
            - send
            - MAX_BODY_BYTES
            - BodyTooLargeError
        - path: server/api.ts
          symbols:
            - createApi
            - errorResponse
            - STATUS
        - path: src/domain/errors.ts
          symbols:
            - DomainError
        - path: src/api/contract.ts
          symbols:
            - ApiErrorBody
      tests:
        - path: server/api.test.ts
          name: rejects an under-age applicant
        - path: server/api.test.ts
          name: refuses to approve the same application twice (409)
    provenance: inferred
---

# Account opening

Advisors submit account applications for Operations approval. Users list, filter and review applications; approval opens an account and creates a client.

## Purpose

Advisors use account opening to submit applicant and account details. Operations reviews submitted applications and opens accounts; users can track each application's status and history.

## Behaviors

### CAP-ACCOUNT-B01: An Advisor submits an application and is taken to its review page with a confirmation toast.

- **Given** An Advisor is on the new application page, **when** They enter valid applicant, residential address and account details and select Submit application, **then** The application is submitted, a confirmation toast appears and the application detail page opens..
- **Given** An Advisor is filling in a new application, **when** They select Cancel, **then** The account opening list opens without submitting the application..

Code: `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`, `EMPTY_APPLICANT`), `src/api/client.ts` (`api`, `request`), `src/components/Toast.tsx` (`ToastProvider`, `useToast`)

Tests: `src/App.test.tsx`: "lets an advisor submit a new application"; `server/api.test.ts`: "submits an application and opens the account on Operations approval"

### CAP-ACCOUNT-B02: The system validates application fields and displays field errors beside the affected controls.

- **Given** An Advisor submits an application with missing or invalid fields, **when** The server validates the application, **then** The request is rejected with a validation error and at most one message per field; the form shows the messages and focuses the first invalid field..
- **Given** An application has a street or city that is blank or too long, an unrecognized state, or a ZIP code that is not exactly five digits, **when** It is submitted, **then** The server returns an error for each invalid address field..
- **Given** An application has an invalid email or phone number, missing names, invalid date, or an unselected account type, objective or risk tolerance, **when** It is submitted, **then** The server returns field-specific errors..

Code: `src/domain/accountOpening.ts` (`applicationSchema`, `emailSchema`, `phoneSchema`, `validateApplication`), `src/domain/address.ts` (`addressSchema`, `US_STATES`), `src/domain/validation.ts` (`toFieldErrors`), `server/api.ts` (`createApi`, `errorResponse`), `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`), `src/components/AddressFields.tsx` (`AddressFields`), `src/components/Field.tsx` (`Field`, `describedBy`, `useFocusFirstError`), `src/api/client.ts` (`ApiError`, `request`)

Tests: `src/domain/accountOpening.test.ts`: "accepts a complete application"; `src/domain/accountOpening.test.ts`: "reports each missing or invalid field"; `src/domain/accountOpening.test.ts`: "rejects a phone number with no digits"; `src/domain/address.test.ts`: "accepts a US address and upper-cases the state"; `src/domain/address.test.ts`: "rejects an unknown state and a non 5-digit ZIP"

### CAP-ACCOUNT-B03: The system rejects applicants younger than 18 and reports the age error alongside other field errors.

- **Given** An applicant has a valid date of birth and is younger than 18 on the server's current UTC date, **when** An Advisor submits the application, **then** The application is rejected with a date-of-birth error, including any other field errors..
- **Given** An applicant turns 18 on the server's current UTC date, **when** An otherwise valid application is submitted, **then** The age requirement is satisfied..

Code: `src/domain/accountOpening.ts` (`MINIMUM_AGE`, `ageOn`, `validateApplication`), `server/api.ts` (`createApi`), `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`)

Tests: `src/domain/accountOpening.test.ts`: "requires the applicant to be at least 18"; `src/domain/accountOpening.test.ts`: "reports an under-age applicant together with other field errors"; `src/domain/accountOpening.test.ts`: "counts age in whole years"; `server/api.test.ts`: "rejects an under-age applicant"

### CAP-ACCOUNT-B04: Only an Advisor can submit an application.

- **Given** A user acting as Operations or Supervising Principal opens the new application page, **when** The page loads, **then** The form is replaced with a message that only an Advisor can start an application..
- **Given** A POST request contains a valid non-Advisor actor and invalid application fields, **when** The request is submitted, **then** The API rejects it as forbidden before validating the application fields..

Code: `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`), `server/api.ts` (`createApi`, `readActor`, `actorSchema`), `src/domain/accountOpening.ts` (`submitApplication`), `src/domain/roles.ts` (`requireRole`)

Tests: none yet

### CAP-ACCOUNT-B05: A submitted application is stored with a sequential ID, a submission history entry and a status awaiting Operations review.

- **Given** An Advisor submits a valid application, **when** The submission succeeds, **then** The stored application has a sequential APP ID, SUBMITTED status, submitter and submission time, and an Application submitted history entry..
- **Given** An application has been submitted, **when** A user opens its detail page, **then** The page shows that the application is awaiting Operations approval..

Code: `src/domain/accountOpening.ts` (`submitApplication`, `isPendingApplication`), `server/api.ts` (`createApi`), `server/store.ts` (`JsonStore`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`, `applicationSteps`)

Tests: `src/domain/accountOpening.test.ts`: "submits for Operations review"; `server/api.test.ts`: "submits an application and opens the account on Operations approval"; `src/App.test.tsx`: "lets an advisor submit a new application"

### CAP-ACCOUNT-B06: Operations approval opens the account and creates a client from the applicant.

- **Given** A submitted application is open and the user acts as Operations, **when** They select Approve and open account, **then** The application becomes approved, receives an account number and client ID, and shows an account-open confirmation with a link to the client..
- **Given** Operations approves a submitted application, **when** The client is created, **then** The client has the applicant's name, email and residential address as the effective mailing address, plus the application account type and a new account number..
- **Given** An application is approved, **when** A user reviews its history, **then** An Approved event records the account number and client ID..

Code: `src/domain/accountOpening.ts` (`approveApplication`), `server/api.ts` (`createApi`), `server/store.ts` (`JsonStore`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`, `applicationSteps`), `src/components/History.tsx` (`History`), `src/api/client.ts` (`api`)

Tests: `src/domain/accountOpening.test.ts`: "opens the account and creates the client when Operations approves"; `server/api.test.ts`: "submits an application and opens the account on Operations approval"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ACCOUNT-B07: Only Operations can approve an application, and only while it is submitted.

- **Given** A submitted application is viewed by someone not acting as Operations, **when** The approval section is shown, **then** The approval button is hidden and the page says it is waiting for Operations..
- **Given** A submitted application and a valid actor who is not Operations, **when** The actor requests approval through the API, **then** The API returns a forbidden error..
- **Given** An application is already approved, **when** Operations requests approval again, **then** The API returns a conflict and does not open another account or create another client..

Code: `src/domain/accountOpening.ts` (`APPLICATION_APPROVER`, `isPendingApplication`, `canApproveApplication`, `approveApplication`), `src/domain/roles.ts` (`requireRole`), `server/api.ts` (`createApi`, `errorResponse`), `server/store.ts` (`JsonStore`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`)

Tests: `src/domain/accountOpening.test.ts`: "only lets Operations approve"; `src/domain/accountOpening.test.ts`: "refuses to approve an application twice"; `server/api.test.ts`: "refuses to approve the same application twice (409)"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ACCOUNT-B08: The application detail page shows submitted information, approval progress and history.

- **Given** An application exists, **when** A user opens its detail page, **then** The page shows the applicant's name, date of birth, email, phone and address; account type, investment objective and risk tolerance; submission details; status; progress; and history..
- **Given** An application has been approved, **when** A user views its detail page, **then** The page shows the account number, the completed approval progress and a link to the created client..

Code: `src/pages/ApplicationPage.tsx` (`ApplicationPage`, `applicationSteps`), `src/components/History.tsx` (`History`), `src/components/Steps.tsx` (`Steps`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/api/useResource.ts` (`useResource`), `server/api.ts` (`createApi`)

Tests: `src/App.test.tsx`: "lets an advisor submit a new application"; `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"

### CAP-ACCOUNT-B09: The account opening list shows applications newest first, with statuses and summary counts.

- **Given** Applications exist, **when** A user opens Account opening, **then** The list shows newest applications first, including applicant, ID, account type, submission details and status..
- **Given** The application list has loaded, **when** A user views its summary, **then** The page shows counts of all applications, applications in Operations review and opened accounts..
- **Given** No applications exist, **when** A user opens Account opening, **then** The page shows an empty state..
- **Given** An application appears in the list, **when** A user selects its name or clicks a non-interactive part of its row, **then** The application detail page opens..

Code: `server/api.ts` (`createApi`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`, `loadApplications`), `src/components/Summary.tsx` (`Summary`), `src/components/StatusBadge.tsx` (`StatusBadge`), `src/components/openRow.ts` (`openRow`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-ACCOUNT-B10: Users filter loaded applications by text and by whether they are in review.

- **Given** The applications list is loaded, **when** A user types into Filter applications, **then** The list shows applications whose applicant name, application ID, email or account type contains every search word, without regard to case..
- **Given** The applications list is loaded, **when** A user selects In review, **then** Only submitted applications are shown, subject to any text filter..
- **Given** The current filters show no applications, **when** A user selects Show all applications, **then** The text and review filters are cleared and focus returns to the search field..

Code: `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/components/ListToolbar.tsx` (`ListToolbar`, `matchesQuery`)

Tests: none yet

### CAP-ACCOUNT-B11: The account opening list offers the start-application action only to Advisors.

- **Given** A user opens the account opening list as an Advisor, **when** The page is shown, **then** Start new application is available..
- **Given** A user opens the account opening list as Operations or Supervising Principal, **when** The page is shown, **then** Start new application is not shown..

Code: `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/session.tsx` (`useSession`)

Tests: none yet

### CAP-ACCOUNT-B12: The application list and detail pages show loading and error states.

- **Given** An application list or detail request is in progress, **when** The page has not yet received data or an error, **then** A loading state is shown..
- **Given** An application detail request fails, including for an unknown application ID, **when** The response is received, **then** The detail page shows the error and a link back to account opening..
- **Given** An application list request or approval request fails, **when** The response is received, **then** The page shows an error message..

Code: `src/api/useResource.ts` (`useResource`), `src/api/client.ts` (`request`, `ApiError`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`), `src/components/PageState.tsx` (`ListLoading`, `PageLoading`, `PageError`), `src/components/Notice.tsx` (`Notice`), `server/api.ts` (`createApi`, `errorResponse`)

Tests: none yet

### CAP-ACCOUNT-B13: The application API rejects unsupported or malformed request bodies and reports errors as JSON.

- **Given** A POST request to an application endpoint does not have an application/json content type, **when** The API middleware receives it, **then** It returns HTTP 415 with a JSON error..
- **Given** A POST request has malformed JSON or exceeds 100,000 bytes, **when** The API middleware reads it, **then** It returns HTTP 400 for malformed JSON or HTTP 413 for an oversized body..
- **Given** An application API request fails validation, authorization, lookup or a business conflict, **when** The API returns the error, **then** The JSON error contains a code and message, optional field errors, and the corresponding 400, 403, 404 or 409 status..

Code: `server/apiPlugin.ts` (`apiPlugin`, `readJson`, `send`, `MAX_BODY_BYTES`, `BodyTooLargeError`), `server/api.ts` (`createApi`, `errorResponse`, `STATUS`), `src/domain/errors.ts` (`DomainError`), `src/api/contract.ts` (`ApiErrorBody`)

Tests: `server/api.test.ts`: "rejects an under-age applicant"; `server/api.test.ts`: "refuses to approve the same application twice (409)"

## Business rules

- An Advisor submits applications; Operations approves them.
- Applicants must be at least 18 on the server's current UTC date.
- First and last names are required and limited to 50 characters each. A valid date of birth, email and phone number are required.
- Phone numbers permit digits, plus signs, parentheses, hyphens and whitespace, must be 7–20 characters long and contain at least seven digits.
- Residential addresses require a street of at most 100 characters, a city of at most 60 characters, a recognized US state or DC code, and a five-digit ZIP code. State codes are normalized to uppercase.
- Account type must be Individual brokerage, Traditional IRA or Roth IRA. Investment objective must be Capital preservation, Income, Growth or Speculation; risk tolerance must be Conservative, Moderate or Aggressive.
- A submitted application waits for Operations. Approval is allowed only once and creates a client with a new client ID and account number.
- The applicant's residential address becomes the new client's effective mailing address. Submission and approval add history entries.

## Workflows

### Submit an application

1. Act as Advisor and open Start new application.
2. Enter applicant and residential address details, then select account type, investment objective and risk tolerance.
3. Submit the application and correct any field errors.
4. Open the submitted application's review page and wait for Operations.

### Review and approve

1. Open Account opening and optionally filter the list to applications in review.
2. Open an application and review its details, progress and history.
3. Act as Operations and select Approve and open account.
4. View the account-open confirmation and follow the client link if needed.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/applications` | Returns applications in reverse insertion order, newest first. |
| GET | `/api/applications/:id` | Returns one application or a 404 error if it does not exist. |
| POST | `/api/applications` | Accepts an actor and application fields; validates and submits an Advisor's application, returning it with status 201. |
| POST | `/api/applications/:id/approve` | Accepts an actor; Operations approval opens the account and returns the approved application and created client. |

## Security

- There is no login. The UI uses the selected demo actor, while the API accepts an actor name and role supplied in the request body.
- The API checks for the Advisor role before validating application fields on submission. The actor itself must first pass validation.
- The API requires the Operations role to approve an application and rejects approval when it is no longer submitted.
- The JSON middleware limits request bodies to 100,000 bytes and requires application/json for POST requests.

## Known issues

- The API trusts the actor supplied by the caller; role checks are not authentication and callers can claim a different role.
- There are no direct tests for application list filtering, list ordering and counts, the non-Advisor submission restriction, application form error focus, or HTTP middleware body handling.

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
- `src/components/ListToolbar.tsx`
- `src/components/Notice.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Steps.tsx`
- `src/components/Summary.tsx`
- `src/components/Toast.tsx`
- `src/components/openRow.ts`
- `src/domain/accountOpening.ts`
- `src/domain/address.ts`
- `src/domain/errors.ts`
- `src/domain/roles.ts`
- `src/domain/types.ts`
- `src/domain/validation.ts`
- `src/format.ts`
- `src/pages/ApplicationPage.tsx`
- `src/pages/ApplicationsPage.tsx`
- `src/pages/NewApplicationPage.tsx`
- `src/session.tsx`
