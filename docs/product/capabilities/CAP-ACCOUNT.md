---
id: CAP-ACCOUNT
title: Account opening
description: An advisor submits a new-account application for an applicant aged 18 or older. Operations reviews and approves it. Approval opens the account and adds the applicant as a client.
sources:
  - server/api.ts
  - src/api/client.ts
  - src/api/contract.ts
  - src/api/useResource.ts
  - src/components/AddressFields.tsx
  - src/components/Avatar.tsx
  - src/components/Field.tsx
  - src/components/History.tsx
  - src/components/ListToolbar.tsx
  - src/components/Notice.tsx
  - src/components/PageState.tsx
  - src/components/StatusBadge.tsx
  - src/components/Steps.tsx
  - src/components/Summary.tsx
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
behaviors:
  - id: CAP-ACCOUNT-B01
    description: An advisor submits a new-account application from a form. The system saves it as SUBMITTED, assigns the next APP-n ID, and opens the application's page.
    criteria:
      - given: The user is acting as Advisor and has filled in every field with valid values
        when: They click 'Submit application'
        then: The system creates an application with status SUBMITTED and ID APP-2 (APP-1 is in the seed), then shows its page at /applications/APP-2 with the 'Awaiting approval' badge.
      - given: A valid application was just submitted
        when: The application page opens
        then: A toast 'Application APP-n submitted' is shown, and the applicant's full name is the page heading.
      - given: An application is submitted
        when: The record is created
        then: Its history has one 'Application submitted' entry with the actor, role and a detail line giving the account type label and the applicant's name.
      - given: An application was submitted by the advisor Alex Morgan
        when: The application is created
        then: submittedBy is the actor name and submittedAt is the server time.
    evidence:
      code:
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
            - EMPTY_APPLICANT
        - path: src/domain/accountOpening.ts
          symbols:
            - submitApplication
            - ACCOUNT_TYPE_LABELS
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/api/client.ts
          symbols:
            - api
        - path: src/api/contract.ts
          symbols:
            - ApplicationResponse
      tests:
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
        - path: server/api.test.ts
          name: submits an application and opens the account on Operations approval
        - path: src/domain/accountOpening.test.ts
          name: submits for Operations review
    provenance: inferred
  - id: CAP-ACCOUNT-B02
    description: The system validates every application field and returns one message per field, reporting all problems at once.
    criteria:
      - given: A complete, valid application
        when: It is validated
        then: It is accepted.
      - given: An application with an invalid email, an empty ZIP code and no account type
        when: It is validated
        then: The errors are keyed by path (applicant.email, applicant.address.postalCode, accountType) and nothing is saved.
      - given: A phone number such as '-------' that has fewer than 7 digits
        when: It is validated
        then: The field error for applicant.phone is 'Enter a valid phone number'.
      - given: The applicant's address has an unknown state or a ZIP code that is not 5 digits
        when: It is validated
        then: "The address rules apply: 'Choose a US state' and 'Enter a 5-digit ZIP code'. The state is upper-cased."
      - given: The form is submitted with the account type, investment objective or risk tolerance still on 'Choose…'
        when: The server validates it
        then: The messages are 'Choose an account type', 'Choose an investment objective' and 'Choose a risk tolerance', and the API responds 400 VALIDATION with a fields map.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - applicationSchema
            - validateApplication
            - emailSchema
            - phoneSchema
            - OBJECTIVE_LABELS
            - RISK_LABELS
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
            - createApi
            - STATUS
      tests:
        - path: src/domain/accountOpening.test.ts
          name: accepts a complete application
        - path: src/domain/accountOpening.test.ts
          name: reports each missing or invalid field
        - path: src/domain/accountOpening.test.ts
          name: rejects a phone number with no digits
    provenance: inferred
  - id: CAP-ACCOUNT-B03
    description: The system rejects an applicant who is under 18 and reports the age error together with any other field errors.
    criteria:
      - given: An applicant whose 18th birthday is the day after today
        when: The application is submitted
        then: The system rejects it with applicant.dateOfBirth set to 'The applicant must be at least 18 years old'.
      - given: An applicant whose 18th birthday is today
        when: Age is calculated
        then: The age is 18, so the applicant is accepted.
      - given: An under-age applicant and an empty account type
        when: The application is validated
        then: Both applicant.dateOfBirth and accountType errors are returned in one response.
      - given: An under-age date of birth is sent to POST /api/applications
        when: The API validates it
        then: It responds 400 and the applicant.dateOfBirth message matches 'at least 18'.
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
    description: Only an Advisor can start or submit an application. Other roles see a locked page, and the API refuses their submissions with 403.
    criteria:
      - given: The user is acting as Supervising Principal or Operations
        when: They open /applications/new
        then: The page shows 'Only an Advisor can start an application' with a link 'Back to account opening' and no form.
      - given: A POST /api/applications request whose actor is not an Advisor
        when: The server handles it
        then: It responds 403 FORBIDDEN with 'You need the Advisor role to submit an account application.' before it validates the body.
      - given: The user is acting as Advisor
        when: They open the Account opening list
        then: A 'Start new application' button is shown. Other roles do not see it.
    evidence:
      code:
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/domain/accountOpening.ts
          symbols:
            - submitApplication
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B05
    description: The application form shows each server field error next to its field, marks the field invalid, and moves focus to the first field with an error.
    criteria:
      - given: The advisor submits a form with invalid values
        when: The server answers 400 with fields
        then: Each message appears under its field (including nested paths such as applicant.address.postalCode). The first invalid field gets focus. A general error notice is shown at the top.
      - given: A submit is in progress
        when: The request has not finished
        then: The 'Submit application' button is disabled and marked busy.
      - given: The advisor submits again after an error
        when: The request starts
        then: The earlier field errors and the notice are cleared.
      - given: A field has a hint (date of birth, phone)
        when: No error is shown for it
        then: The hint shows ('The applicant must be at least 18 years old.', 'Include the area code.'). An error replaces the hint.
    evidence:
      code:
        - path: src/pages/NewApplicationPage.tsx
          symbols:
            - NewApplicationPage
        - path: src/components/Field.tsx
          symbols:
            - Field
            - Select
            - describedBy
            - useFocusFirstError
        - path: src/components/AddressFields.tsx
          symbols:
            - AddressFields
            - EMPTY_ADDRESS
        - path: src/components/Notice.tsx
          symbols:
            - Notice
        - path: src/api/client.ts
          symbols:
            - ApiError
            - api
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B06
    description: Operations approves a submitted application. The system opens the account, creates a client from the applicant, and marks the application APPROVED.
    criteria:
      - given: APP-1 is SUBMITTED and the user is acting as Operations
        when: They click 'Approve and open account'
        then: The application status becomes APPROVED with clientId C-1005 and accountNumber WS-400105, and a client named after the applicant is created.
      - given: The application is approved
        when: The client is created
        then: The client takes the applicant's email and address as its effective address, the application's account type, and openedAt equal to the approval time.
      - given: The approval succeeds
        when: The page refreshes
        then: A toast 'Application APP-n approved' appears, the badge reads 'Account opened', and a success notice shows the account number and a link 'View client C-1005'.
      - given: The approval notice is shown
        when: The user clicks 'View client C-1005'
        then: The client page opens with the applicant's address as the mailing address.
      - given: An application is approved
        when: Its history is read
        then: "It gains an 'Approved' entry: 'Account WS-… opened for client C-….'"
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - approveApplication
            - APPLICATION_APPROVER
            - canApproveApplication
            - isPendingApplication
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
        - path: server/api.ts
          symbols:
            - createApi
        - path: src/api/client.ts
          symbols:
            - api
        - path: src/api/contract.ts
          symbols:
            - ApproveApplicationResponse
      tests:
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
        - path: src/domain/accountOpening.test.ts
          name: opens the account and creates the client when Operations approves
        - path: server/api.test.ts
          name: submits an application and opens the account on Operations approval
    provenance: inferred
  - id: CAP-ACCOUNT-B07
    description: Only Operations can approve. Other roles see a locked note on the application page, and the API answers 403.
    criteria:
      - given: A SUBMITTED application and the user acting as Advisor or Supervising Principal
        when: They open the application page
        then: The approval card shows 'Waiting for Operations. Switch role in the top bar to approve.' and no approve button.
      - given: A non-Operations actor sends POST /api/applications/:id/approve
        when: The server handles it
        then: It responds 403 with 'You need the Operations role to approve an account application.' and changes nothing.
      - given: The user is acting as Operations
        when: The application is SUBMITTED
        then: The 'Approve and open account' button is shown.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - approveApplication
            - canApproveApplication
            - APPLICATION_APPROVER
        - path: src/domain/roles.ts
          symbols:
            - requireRole
            - ROLE_LABELS
            - DEMO_USERS
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
        - path: src/components/PageState.tsx
          symbols:
            - Locked
        - path: server/api.ts
          symbols:
            - createApi
      tests:
        - path: src/domain/accountOpening.test.ts
          name: only lets Operations approve
    provenance: inferred
  - id: CAP-ACCOUNT-B08
    description: The system refuses to approve an application that is not waiting for approval, and refuses an unknown application.
    criteria:
      - given: APP-1 was already approved
        when: Operations approves it again
        then: The API responds 409 CONFLICT 'This application is not waiting for approval.' and no second client or account is created.
      - given: An application ID that does not exist
        when: Approval or fetch is requested
        then: The API responds 404 'Application not found.'
      - given: Approval fails on the page
        when: The server returns an error
        then: The error message appears in an error notice under the button, and the button is enabled again.
    evidence:
      code:
        - path: src/domain/accountOpening.ts
          symbols:
            - approveApplication
            - isPendingApplication
        - path: server/api.ts
          symbols:
            - createApi
            - STATUS
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
      tests:
        - path: server/api.test.ts
          name: refuses to approve the same application twice (409)
        - path: src/domain/accountOpening.test.ts
          name: refuses to approve an application twice
    provenance: inferred
  - id: CAP-ACCOUNT-B09
    description: The application page shows what was submitted, the progress steps, the status and the audit history.
    criteria:
      - given: An application exists
        when: The user opens /applications/:id
        then: The page shows the applicant name, application ID, submitter, submit time, and an 'Applicant' card (name, date of birth, email, phone, residential address) and an 'Account' card (account type, investment objective, risk tolerance, shown as labels).
      - given: The application is SUBMITTED
        when: It is shown
        then: The steps read Submitted (done), Operations review (current) and Account open (upcoming). The caption under Operations review is 'Needs you' for Operations and 'Waiting for approval' for other roles.
      - given: The application is APPROVED
        when: It is shown
        then: All three steps are done, with the approver's name and the approval time. The account number is shown in the header facts.
      - given: A SUBMITTED application page is open
        when: The page loads
        then: An approval card says 'Open this account?' and 'Approving opens the account and adds {name} to Clients.'
      - given: The application history has entries
        when: The page renders
        then: They are listed oldest first with action, time, detail and 'actor · role'.
    evidence:
      code:
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
            - applicationSteps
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
        - path: src/domain/accountOpening.ts
          symbols:
            - ACCOUNT_TYPE_LABELS
            - OBJECTIVE_LABELS
            - RISK_LABELS
        - path: src/domain/address.ts
          symbols:
            - formatAddress
        - path: src/format.ts
          symbols:
            - formatDate
            - formatDateTime
      tests:
        - path: src/App.test.tsx
          name: lets Operations approve a submitted application and adds the client
        - path: src/App.test.tsx
          name: lets an advisor submit a new application
    provenance: inferred
  - id: CAP-ACCOUNT-B10
    description: The Account opening list shows every application, newest first, with summary counts and a status badge. Clicking a row opens it.
    criteria:
      - given: Applications exist
        when: The user opens /applications
        then: A summary shows Applications (total), In Operations review (SUBMITTED count) and Opened (the rest). The table lists applicant, application ID, account type, submitted time and submitter, and a status badge.
      - given: At least one application is SUBMITTED
        when: The list is shown
        then: The subtitle says how many applications need Operations approval, and the waiting rows are highlighted. Otherwise it says 'No applications are waiting for approval.'
      - given: The user is acting as Operations and one application is waiting
        when: The summary is shown
        then: The note under 'In Operations review' reads 'Waiting for you'. Other roles see 'With Operations'.
      - given: No applications exist
        when: The list loads
        then: "'No applications yet' is shown, with a 'Start new application' button for Advisors."
      - given: The user clicks a row (not a link or button) or its name link
        when: The click lands
        then: The application's page opens. Modifier-key clicks and clicks while text is selected do not navigate from the row.
      - given: The list is loading or failed to load
        when: The page renders
        then: A loading placeholder is shown, or an error notice with the message.
    evidence:
      code:
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
            - loadApplications
        - path: src/components/Summary.tsx
          symbols:
            - Summary
            - SummaryItem
        - path: src/components/openRow.ts
          symbols:
            - openRow
        - path: src/components/StatusBadge.tsx
          symbols:
            - StatusBadge
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
            - ListLoading
        - path: src/api/useResource.ts
          symbols:
            - useResource
        - path: server/api.ts
          symbols:
            - createApi
      tests:
        - path: server/api.test.ts
          name: creates the data file once when the first requests arrive together
    provenance: inferred
  - id: CAP-ACCOUNT-B11
    description: The user can narrow the loaded applications by search text or by 'In review', and can reset the filter.
    criteria:
      - given: The list has applications
        when: The user types words in 'Filter applications'
        then: Only rows where every word appears (case-insensitive) in the first name, last name, application ID, email or account type label remain. The count reads 'X of Y applications'.
      - given: The user selects 'In review'
        when: The filter applies
        then: Only SUBMITTED applications show. If none, 'Nothing in review' is shown.
      - given: No row matches
        when: The list is empty after filtering
        then: "'No applications match' is shown with a 'Show all applications' button. It clears the search and the switch and focuses the search box."
      - given: The search box has text
        when: The user clicks 'Clear search'
        then: The text is cleared and the box is focused.
    evidence:
      code:
        - path: src/pages/ApplicationsPage.tsx
          symbols:
            - ApplicationsPage
        - path: src/components/ListToolbar.tsx
          symbols:
            - ListToolbar
            - matchesQuery
        - path: src/components/PageState.tsx
          symbols:
            - EmptyState
      tests: []
    provenance: inferred
  - id: CAP-ACCOUNT-B12
    description: The API lists applications newest first and returns one application by ID.
    criteria:
      - given: Applications exist
        when: GET /api/applications is called
        then: It returns 200 { applications } in reverse order of creation.
      - given: An application ID exists
        when: GET /api/applications/:id is called
        then: It returns 200 { application }.
      - given: An application ID does not exist
        when: GET /api/applications/:id is called
        then: It returns 404 NOT_FOUND 'Application not found.'
      - given: A request path matches no route
        when: It is handled
        then: The API returns 404 NOT_FOUND 'No such API route.'
    evidence:
      code:
        - path: server/api.ts
          symbols:
            - createApi
            - STATUS
        - path: src/api/contract.ts
          symbols:
            - ApplicationsResponse
            - ApplicationResponse
            - ApiErrorBody
        - path: src/api/client.ts
          symbols:
            - api
            - ApiError
      tests:
        - path: server/api.test.ts
          name: creates the data file once when the first requests arrive together
    provenance: inferred
  - id: CAP-ACCOUNT-B13
    description: An application page that cannot load, or is still loading, shows a clear state with a way back.
    criteria:
      - given: The application ID in the URL does not exist
        when: The page loads
        then: An error notice shows the server message, with a 'Back to account opening' button.
      - given: The application is still loading
        when: The page renders
        then: A placeholder labelled 'Loading application…' is shown.
      - given: The user opens another application URL
        when: The ID changes
        then: The previous data is dropped and the new one is loaded.
    evidence:
      code:
        - path: src/pages/ApplicationPage.tsx
          symbols:
            - ApplicationPage
        - path: src/components/PageState.tsx
          symbols:
            - PageError
            - PageLoading
        - path: src/api/useResource.ts
          symbols:
            - useResource
            - ResourceState
      tests: []
    provenance: inferred
---

# Account opening

An advisor submits a new-account application for an applicant aged 18 or older. Operations reviews and approves it. Approval opens the account and adds the applicant as a client.

## Purpose

Advisors use it to onboard a new client. Operations uses it to review submitted applications and open the accounts. Applications stay visible with their status and audit history.

## Behaviors

### CAP-ACCOUNT-B01: An advisor submits a new-account application from a form. The system saves it as SUBMITTED, assigns the next APP-n ID, and opens the application's page.

- **Given** The user is acting as Advisor and has filled in every field with valid values, **when** They click 'Submit application', **then** The system creates an application with status SUBMITTED and ID APP-2 (APP-1 is in the seed), then shows its page at /applications/APP-2 with the 'Awaiting approval' badge..
- **Given** A valid application was just submitted, **when** The application page opens, **then** A toast 'Application APP-n submitted' is shown, and the applicant's full name is the page heading..
- **Given** An application is submitted, **when** The record is created, **then** Its history has one 'Application submitted' entry with the actor, role and a detail line giving the account type label and the applicant's name..
- **Given** An application was submitted by the advisor Alex Morgan, **when** The application is created, **then** submittedBy is the actor name and submittedAt is the server time..

Code: `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`, `EMPTY_APPLICANT`), `src/domain/accountOpening.ts` (`submitApplication`, `ACCOUNT_TYPE_LABELS`), `server/api.ts` (`createApi`), `src/api/client.ts` (`api`), `src/api/contract.ts` (`ApplicationResponse`)

Tests: `src/App.test.tsx`: "lets an advisor submit a new application"; `server/api.test.ts`: "submits an application and opens the account on Operations approval"; `src/domain/accountOpening.test.ts`: "submits for Operations review"

### CAP-ACCOUNT-B02: The system validates every application field and returns one message per field, reporting all problems at once.

- **Given** A complete, valid application, **when** It is validated, **then** It is accepted..
- **Given** An application with an invalid email, an empty ZIP code and no account type, **when** It is validated, **then** The errors are keyed by path (applicant.email, applicant.address.postalCode, accountType) and nothing is saved..
- **Given** A phone number such as '-------' that has fewer than 7 digits, **when** It is validated, **then** The field error for applicant.phone is 'Enter a valid phone number'..
- **Given** The applicant's address has an unknown state or a ZIP code that is not 5 digits, **when** It is validated, **then** The address rules apply: 'Choose a US state' and 'Enter a 5-digit ZIP code'. The state is upper-cased..
- **Given** The form is submitted with the account type, investment objective or risk tolerance still on 'Choose…', **when** The server validates it, **then** The messages are 'Choose an account type', 'Choose an investment objective' and 'Choose a risk tolerance', and the API responds 400 VALIDATION with a fields map..

Code: `src/domain/accountOpening.ts` (`applicationSchema`, `validateApplication`, `emailSchema`, `phoneSchema`, `OBJECTIVE_LABELS`, `RISK_LABELS`), `src/domain/address.ts` (`addressSchema`, `US_STATES`), `src/domain/validation.ts` (`toFieldErrors`), `src/domain/errors.ts` (`DomainError`, `DomainErrorCode`), `server/api.ts` (`createApi`, `STATUS`)

Tests: `src/domain/accountOpening.test.ts`: "accepts a complete application"; `src/domain/accountOpening.test.ts`: "reports each missing or invalid field"; `src/domain/accountOpening.test.ts`: "rejects a phone number with no digits"

### CAP-ACCOUNT-B03: The system rejects an applicant who is under 18 and reports the age error together with any other field errors.

- **Given** An applicant whose 18th birthday is the day after today, **when** The application is submitted, **then** The system rejects it with applicant.dateOfBirth set to 'The applicant must be at least 18 years old'..
- **Given** An applicant whose 18th birthday is today, **when** Age is calculated, **then** The age is 18, so the applicant is accepted..
- **Given** An under-age applicant and an empty account type, **when** The application is validated, **then** Both applicant.dateOfBirth and accountType errors are returned in one response..
- **Given** An under-age date of birth is sent to POST /api/applications, **when** The API validates it, **then** It responds 400 and the applicant.dateOfBirth message matches 'at least 18'..

Code: `src/domain/accountOpening.ts` (`MINIMUM_AGE`, `ageOn`, `validateApplication`), `server/api.ts` (`createApi`)

Tests: `src/domain/accountOpening.test.ts`: "requires the applicant to be at least 18"; `src/domain/accountOpening.test.ts`: "reports an under-age applicant together with other field errors"; `src/domain/accountOpening.test.ts`: "counts age in whole years"; `server/api.test.ts`: "rejects an under-age applicant"

### CAP-ACCOUNT-B04: Only an Advisor can start or submit an application. Other roles see a locked page, and the API refuses their submissions with 403.

- **Given** The user is acting as Supervising Principal or Operations, **when** They open /applications/new, **then** The page shows 'Only an Advisor can start an application' with a link 'Back to account opening' and no form..
- **Given** A POST /api/applications request whose actor is not an Advisor, **when** The server handles it, **then** It responds 403 FORBIDDEN with 'You need the Advisor role to submit an account application.' before it validates the body..
- **Given** The user is acting as Advisor, **when** They open the Account opening list, **then** A 'Start new application' button is shown. Other roles do not see it..

Code: `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`), `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/domain/accountOpening.ts` (`submitApplication`), `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`), `server/api.ts` (`createApi`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-ACCOUNT-B05: The application form shows each server field error next to its field, marks the field invalid, and moves focus to the first field with an error.

- **Given** The advisor submits a form with invalid values, **when** The server answers 400 with fields, **then** Each message appears under its field (including nested paths such as applicant.address.postalCode). The first invalid field gets focus. A general error notice is shown at the top..
- **Given** A submit is in progress, **when** The request has not finished, **then** The 'Submit application' button is disabled and marked busy..
- **Given** The advisor submits again after an error, **when** The request starts, **then** The earlier field errors and the notice are cleared..
- **Given** A field has a hint (date of birth, phone), **when** No error is shown for it, **then** The hint shows ('The applicant must be at least 18 years old.', 'Include the area code.'). An error replaces the hint..

Code: `src/pages/NewApplicationPage.tsx` (`NewApplicationPage`), `src/components/Field.tsx` (`Field`, `Select`, `describedBy`, `useFocusFirstError`), `src/components/AddressFields.tsx` (`AddressFields`, `EMPTY_ADDRESS`), `src/components/Notice.tsx` (`Notice`), `src/api/client.ts` (`ApiError`, `api`)

Tests: none yet

### CAP-ACCOUNT-B06: Operations approves a submitted application. The system opens the account, creates a client from the applicant, and marks the application APPROVED.

- **Given** APP-1 is SUBMITTED and the user is acting as Operations, **when** They click 'Approve and open account', **then** The application status becomes APPROVED with clientId C-1005 and accountNumber WS-400105, and a client named after the applicant is created..
- **Given** The application is approved, **when** The client is created, **then** The client takes the applicant's email and address as its effective address, the application's account type, and openedAt equal to the approval time..
- **Given** The approval succeeds, **when** The page refreshes, **then** A toast 'Application APP-n approved' appears, the badge reads 'Account opened', and a success notice shows the account number and a link 'View client C-1005'..
- **Given** The approval notice is shown, **when** The user clicks 'View client C-1005', **then** The client page opens with the applicant's address as the mailing address..
- **Given** An application is approved, **when** Its history is read, **then** It gains an 'Approved' entry: 'Account WS-… opened for client C-….'.

Code: `src/domain/accountOpening.ts` (`approveApplication`, `APPLICATION_APPROVER`, `canApproveApplication`, `isPendingApplication`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`), `server/api.ts` (`createApi`), `src/api/client.ts` (`api`), `src/api/contract.ts` (`ApproveApplicationResponse`)

Tests: `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"; `src/domain/accountOpening.test.ts`: "opens the account and creates the client when Operations approves"; `server/api.test.ts`: "submits an application and opens the account on Operations approval"

### CAP-ACCOUNT-B07: Only Operations can approve. Other roles see a locked note on the application page, and the API answers 403.

- **Given** A SUBMITTED application and the user acting as Advisor or Supervising Principal, **when** They open the application page, **then** The approval card shows 'Waiting for Operations. Switch role in the top bar to approve.' and no approve button..
- **Given** A non-Operations actor sends POST /api/applications/:id/approve, **when** The server handles it, **then** It responds 403 with 'You need the Operations role to approve an account application.' and changes nothing..
- **Given** The user is acting as Operations, **when** The application is SUBMITTED, **then** The 'Approve and open account' button is shown..

Code: `src/domain/accountOpening.ts` (`approveApplication`, `canApproveApplication`, `APPLICATION_APPROVER`), `src/domain/roles.ts` (`requireRole`, `ROLE_LABELS`, `DEMO_USERS`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`), `src/components/PageState.tsx` (`Locked`), `server/api.ts` (`createApi`)

Tests: `src/domain/accountOpening.test.ts`: "only lets Operations approve"

### CAP-ACCOUNT-B08: The system refuses to approve an application that is not waiting for approval, and refuses an unknown application.

- **Given** APP-1 was already approved, **when** Operations approves it again, **then** The API responds 409 CONFLICT 'This application is not waiting for approval.' and no second client or account is created..
- **Given** An application ID that does not exist, **when** Approval or fetch is requested, **then** The API responds 404 'Application not found.'.
- **Given** Approval fails on the page, **when** The server returns an error, **then** The error message appears in an error notice under the button, and the button is enabled again..

Code: `src/domain/accountOpening.ts` (`approveApplication`, `isPendingApplication`), `server/api.ts` (`createApi`, `STATUS`), `src/pages/ApplicationPage.tsx` (`ApplicationPage`)

Tests: `server/api.test.ts`: "refuses to approve the same application twice (409)"; `src/domain/accountOpening.test.ts`: "refuses to approve an application twice"

### CAP-ACCOUNT-B09: The application page shows what was submitted, the progress steps, the status and the audit history.

- **Given** An application exists, **when** The user opens /applications/:id, **then** The page shows the applicant name, application ID, submitter, submit time, and an 'Applicant' card (name, date of birth, email, phone, residential address) and an 'Account' card (account type, investment objective, risk tolerance, shown as labels)..
- **Given** The application is SUBMITTED, **when** It is shown, **then** The steps read Submitted (done), Operations review (current) and Account open (upcoming). The caption under Operations review is 'Needs you' for Operations and 'Waiting for approval' for other roles..
- **Given** The application is APPROVED, **when** It is shown, **then** All three steps are done, with the approver's name and the approval time. The account number is shown in the header facts..
- **Given** A SUBMITTED application page is open, **when** The page loads, **then** An approval card says 'Open this account?' and 'Approving opens the account and adds {name} to Clients.'.
- **Given** The application history has entries, **when** The page renders, **then** They are listed oldest first with action, time, detail and 'actor · role'..

Code: `src/pages/ApplicationPage.tsx` (`ApplicationPage`, `applicationSteps`), `src/components/Steps.tsx` (`Steps`, `Step`), `src/components/History.tsx` (`History`), `src/components/StatusBadge.tsx` (`StatusBadge`, `BADGES`), `src/components/Avatar.tsx` (`Avatar`), `src/domain/accountOpening.ts` (`ACCOUNT_TYPE_LABELS`, `OBJECTIVE_LABELS`, `RISK_LABELS`), `src/domain/address.ts` (`formatAddress`), `src/format.ts` (`formatDate`, `formatDateTime`)

Tests: `src/App.test.tsx`: "lets Operations approve a submitted application and adds the client"; `src/App.test.tsx`: "lets an advisor submit a new application"

### CAP-ACCOUNT-B10: The Account opening list shows every application, newest first, with summary counts and a status badge. Clicking a row opens it.

- **Given** Applications exist, **when** The user opens /applications, **then** A summary shows Applications (total), In Operations review (SUBMITTED count) and Opened (the rest). The table lists applicant, application ID, account type, submitted time and submitter, and a status badge..
- **Given** At least one application is SUBMITTED, **when** The list is shown, **then** The subtitle says how many applications need Operations approval, and the waiting rows are highlighted. Otherwise it says 'No applications are waiting for approval.'.
- **Given** The user is acting as Operations and one application is waiting, **when** The summary is shown, **then** The note under 'In Operations review' reads 'Waiting for you'. Other roles see 'With Operations'..
- **Given** No applications exist, **when** The list loads, **then** 'No applications yet' is shown, with a 'Start new application' button for Advisors..
- **Given** The user clicks a row (not a link or button) or its name link, **when** The click lands, **then** The application's page opens. Modifier-key clicks and clicks while text is selected do not navigate from the row..
- **Given** The list is loading or failed to load, **when** The page renders, **then** A loading placeholder is shown, or an error notice with the message..

Code: `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`, `loadApplications`), `src/components/Summary.tsx` (`Summary`, `SummaryItem`), `src/components/openRow.ts` (`openRow`), `src/components/StatusBadge.tsx` (`StatusBadge`), `src/components/PageState.tsx` (`EmptyState`, `ListLoading`), `src/api/useResource.ts` (`useResource`), `server/api.ts` (`createApi`)

Tests: `server/api.test.ts`: "creates the data file once when the first requests arrive together"

### CAP-ACCOUNT-B11: The user can narrow the loaded applications by search text or by 'In review', and can reset the filter.

- **Given** The list has applications, **when** The user types words in 'Filter applications', **then** Only rows where every word appears (case-insensitive) in the first name, last name, application ID, email or account type label remain. The count reads 'X of Y applications'..
- **Given** The user selects 'In review', **when** The filter applies, **then** Only SUBMITTED applications show. If none, 'Nothing in review' is shown..
- **Given** No row matches, **when** The list is empty after filtering, **then** 'No applications match' is shown with a 'Show all applications' button. It clears the search and the switch and focuses the search box..
- **Given** The search box has text, **when** The user clicks 'Clear search', **then** The text is cleared and the box is focused..

Code: `src/pages/ApplicationsPage.tsx` (`ApplicationsPage`), `src/components/ListToolbar.tsx` (`ListToolbar`, `matchesQuery`), `src/components/PageState.tsx` (`EmptyState`)

Tests: none yet

### CAP-ACCOUNT-B12: The API lists applications newest first and returns one application by ID.

- **Given** Applications exist, **when** GET /api/applications is called, **then** It returns 200 { applications } in reverse order of creation..
- **Given** An application ID exists, **when** GET /api/applications/:id is called, **then** It returns 200 { application }..
- **Given** An application ID does not exist, **when** GET /api/applications/:id is called, **then** It returns 404 NOT_FOUND 'Application not found.'.
- **Given** A request path matches no route, **when** It is handled, **then** The API returns 404 NOT_FOUND 'No such API route.'.

Code: `server/api.ts` (`createApi`, `STATUS`), `src/api/contract.ts` (`ApplicationsResponse`, `ApplicationResponse`, `ApiErrorBody`), `src/api/client.ts` (`api`, `ApiError`)

Tests: `server/api.test.ts`: "creates the data file once when the first requests arrive together"

### CAP-ACCOUNT-B13: An application page that cannot load, or is still loading, shows a clear state with a way back.

- **Given** The application ID in the URL does not exist, **when** The page loads, **then** An error notice shows the server message, with a 'Back to account opening' button..
- **Given** The application is still loading, **when** The page renders, **then** A placeholder labelled 'Loading application…' is shown..
- **Given** The user opens another application URL, **when** The ID changes, **then** The previous data is dropped and the new one is loaded..

Code: `src/pages/ApplicationPage.tsx` (`ApplicationPage`), `src/components/PageState.tsx` (`PageError`, `PageLoading`), `src/api/useResource.ts` (`useResource`, `ResourceState`)

Tests: none yet

## Business rules

- Applicants must be at least 18 years old (MINIMUM_AGE). Age is counted in whole years, using UTC dates against the server clock.
- The date of birth must be a valid ISO date (YYYY-MM-DD).
- First and last name are required (1 to 50 characters after trimming). Email must be a valid email address. Phone must be 7 to 20 characters of digits, +, (), - or spaces and contain at least 7 digits.
- The residential address follows the shared address rules: street required (up to 100 characters), city required (up to 60), state a valid US state code (upper-cased), ZIP exactly 5 digits.
- Account type is one of Individual brokerage, Traditional IRA or Roth IRA. Investment objective is one of Capital preservation, Income, Growth or Speculation. Risk tolerance is one of Conservative, Moderate or Aggressive.
- Only an Advisor submits an application. Only Operations (APPLICATION_APPROVER) approves one.
- An application is pending while its status is SUBMITTED, and approval is only possible while pending.
- Approval creates a client with ID C-(client counter + 1) and account number WS-(account counter + 1). Application IDs are APP-(application counter). Counters only increase, and the seed makes the next IDs APP-2, C-1005 and WS-400105.
- The applicant's residential address becomes the new client's effective (mailing) address.
- History is append-only: submit adds 'Application submitted', approval adds 'Approved'.
- A validation failure saves nothing. Writes happen in one store mutation, so a thrown error leaves the data unchanged.
- Status labels: SUBMITTED shows 'Awaiting approval' (orange, a person must act). APPROVED shows 'Account opened' (green).

## Workflows

### Open a new account

1. An Advisor opens Account opening and clicks 'Start new application' (or goes to /applications/new).
2. The Advisor fills in applicant, residential address and account sections, then clicks 'Submit application'.
3. The server checks the role, then validates the fields and the age. Errors are shown next to the fields.
4. The application is saved as SUBMITTED with a history entry. The browser opens /applications/APP-n.
5. Operations switches role in the top bar, opens the application and clicks 'Approve and open account'.
6. The server creates the client and account number, marks the application APPROVED, and adds the history entry.
7. The page shows 'Account opened', the account number and a link to the new client.

## API

| Method | Path | Description |
| --- | --- | --- |
| GET | `/api/applications` | Lists all applications, newest first. Returns { applications }. |
| GET | `/api/applications/:id` | Returns { application }, or 404 if the ID is unknown. |
| POST | `/api/applications` | Body { actor, applicant, accountType, investmentObjective, riskTolerance }. Advisor only. Returns 201 { application }, 400 with field errors, or 403. |
| POST | `/api/applications/:id/approve` | Body { actor }. Operations only. Opens the account and creates the client. Returns 200 { application, client }, or 403, 404 or 409. |

## Security

- There is no login. The actor (name and role) is sent in the request body and the server trusts it, so the role check is a demo-level control.
- The server checks the role before validating the application body, so a wrong-role caller gets 403 rather than field errors.
- The actor must have a name of 1 to 80 characters and a role from the known roles, or the request is rejected with 400 VALIDATION.
- The UI hides or locks actions for the wrong role, but the server enforces the rules (Advisor submits, Operations approves).
- Unexpected errors return a generic 500 'Something went wrong. Try again.' and the details are logged, not sent to the client.
- The HTTP plugin (server/apiPlugin.ts) requires application/json on POST bodies (415 otherwise) and rejects bodies over 100,000 bytes (413).

## Known issues

- TODO-VERIFY: the contents of seed/db.json (APP-1 for Ethan Brooks, counters at 1004/400104 etc.) are inferred from tests and the README, because the seed file was not read.
- There is no test for a non-Advisor submitting an application, for the locked New application page, or for the list search and filter.
- There is no test for the application form's field-error display; the 'shows field errors from the server' test covers the address-change form only.
- There is no check for duplicate applicants, and no check for an applicant who is already a client.
- The role is taken from the request body, not from a session, so any caller can claim the Operations role.
- Age is calculated in UTC, so near midnight a user's local date may differ from the server's.
- The application list and the application page do not refresh on their own. The data is fetched when the page opens and after the user's own actions.

## Sources

- `server/api.ts`
- `src/api/client.ts`
- `src/api/contract.ts`
- `src/api/useResource.ts`
- `src/components/AddressFields.tsx`
- `src/components/Avatar.tsx`
- `src/components/Field.tsx`
- `src/components/History.tsx`
- `src/components/ListToolbar.tsx`
- `src/components/Notice.tsx`
- `src/components/PageState.tsx`
- `src/components/StatusBadge.tsx`
- `src/components/Steps.tsx`
- `src/components/Summary.tsx`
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
