---
requirement: REQ-1
title: Tax Operations approval for moves to another state
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
  - CAP-SEARCH
items:
  - id: S01
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B03
    source: ai
    text: "The system holds a move to another state until two approvals are recorded
      in order: first the Supervising Principal, then the named Tax Operations
      reviewer. The current mailing address stays in effect until both are
      recorded, and the system applies the proposed address only after the
      second approval. A same-state change still takes effect at once with no
      approval."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B12
    source: ai
    text: When an Advisor proposes a move to another state, the system flags 'State
      tax residency certification' and 'State withholding election form' for
      review. The change card on the client profile shows these flagged
      documents to both reviewers throughout both approval steps.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the named demo Supervising Principal give the first
      approval, and lets only the named Tax Operations reviewer give the second
      approval. It accepts the second approval only after the principal approval
      is recorded. The server checks the role, the reviewer name and the
      approval order on every approval request, not only by hiding the button in
      the UI.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an early approval (Tax Operations before the
      principal), a duplicate approval, an approval by an unauthorized role, and
      an approval by a user who is not the named reviewer. A refused request
      changes neither the address change nor its history. The error message
      explains the reason and contains no client personal data.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address change request for a client while a
      change is waiting at either approval step.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The change card on the client profile shows which approval is next
      (Supervising Principal or Tax Operations). It shows the approval steps for
      both reviewers, and the approve action only to the role and reviewer whose
      turn it is. Other roles see that the change is waiting. Tax Operations
      cannot approve before the principal has approved, and the current mailing
      address stays shown as in effect while either approval is missing.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: The system records each successful approval in the change history as it
      happens, with the reviewer's name, role and time. When the second approval
      is recorded, the history also records when the new address took effect.
      The history keeps the old and new addresses and who requested the change,
      and past entries are never edited.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The toast and page notice after an approval say which approval was
      recorded. After the principal approval they say the change now waits for
      Tax Operations and the current address stays in effect. After the Tax
      Operations approval they say the new address is effective.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The 'Acting as' picker offers a separate Tax Operations role alongside
      Advisor, Supervising Principal and Operations. It is distinct from
      Operations and from the Supervising Principal. It has its own fixed named
      demo user, shown in the top bar. No sign-in is added, and the app does not
      claim to verify real identities.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system accepts the Tax Operations role as a known actor role on write
      requests, and refuses actions that need a different role with the existing
      role-required error. The role check still runs before field validation.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a client as pending while its move waits at
      either approval step. The entry shows which step the move is waiting at.
      After the Tax Operations approval takes effect, the client has no pending
      status.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The To approve filter on the Clients list shows clients whose moves wait
      at either approval step. A client stays in the filter and the pending
      count after the principal approval. A client leaves the filter and the
      count once Tax Operations approves and the move takes effect.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: Each pending row on the Clients list shows whether the move is with the
      Supervising Principal or with Tax Operations. The row keeps showing the
      current mailing address, not the proposed one, until the move takes
      effect. Then the row shows the new mailing address.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients list summary counts moves at both approval steps in the
      address changes to approve figure. The note reads as waiting for you to
      the reviewer whose step has pending moves, and otherwise says who the work
      is with. When work is split between the two roles, the summary reflects
      both roles. After a move takes effect, the 'No open changes' figure and
      the subtitle update to match.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: Demo data and tests for the two-step approval use only synthetic client
      data.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B03

The system holds a move to another state until two approvals are recorded in order: first the Supervising Principal, then the named Tax Operations reviewer. The current mailing address stays in effect until both are recorded, and the system applies the proposed address only after the second approval. A same-state change still takes effect at once with no approval.

### S02 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B12

When an Advisor proposes a move to another state, the system flags 'State tax residency certification' and 'State withholding election form' for review. The change card on the client profile shows these flagged documents to both reviewers throughout both approval steps.

### S03 · modify · CAP-ADDRESS-B05

The system lets only the named demo Supervising Principal give the first approval, and lets only the named Tax Operations reviewer give the second approval. It accepts the second approval only after the principal approval is recorded. The server checks the role, the reviewer name and the approval order on every approval request, not only by hiding the button in the UI.

### S04 · modify · CAP-ADDRESS-B06

The system refuses an early approval (Tax Operations before the principal), a duplicate approval, an approval by an unauthorized role, and an approval by a user who is not the named reviewer. A refused request changes neither the address change nor its history. The error message explains the reason and contains no client personal data.

### S05 · modify · CAP-ADDRESS-B09

The system refuses a new address change request for a client while a change is waiting at either approval step.

### S06 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B09, CAP-CLIENTS-B10

The change card on the client profile shows which approval is next (Supervising Principal or Tax Operations). It shows the approval steps for both reviewers, and the approve action only to the role and reviewer whose turn it is. Other roles see that the change is waiting. Tax Operations cannot approve before the principal has approved, and the current mailing address stays shown as in effect while either approval is missing.

### S07 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

The system records each successful approval in the change history as it happens, with the reviewer's name, role and time. When the second approval is recorded, the history also records when the new address took effect. The history keeps the old and new addresses and who requested the change, and past entries are never edited.

### S08 · modify · CAP-ADDRESS-B13

The toast and page notice after an approval say which approval was recorded. After the principal approval they say the change now waits for Tax Operations and the current address stays in effect. After the Tax Operations approval they say the new address is effective.

### S09 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The 'Acting as' picker offers a separate Tax Operations role alongside Advisor, Supervising Principal and Operations. It is distinct from Operations and from the Supervising Principal. It has its own fixed named demo user, shown in the top bar. No sign-in is added, and the app does not claim to verify real identities.

### S10 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system accepts the Tax Operations role as a known actor role on write requests, and refuses actions that need a different role with the existing role-required error. The role check still runs before field validation.

### S11 · modify · CAP-CLIENTS-B01

The client list API reports a client as pending while its move waits at either approval step. The entry shows which step the move is waiting at. After the Tax Operations approval takes effect, the client has no pending status.

### S12 · modify · CAP-CLIENTS-B04

The To approve filter on the Clients list shows clients whose moves wait at either approval step. A client stays in the filter and the pending count after the principal approval. A client leaves the filter and the count once Tax Operations approves and the move takes effect.

### S13 · modify · CAP-CLIENTS-B03

Each pending row on the Clients list shows whether the move is with the Supervising Principal or with Tax Operations. The row keeps showing the current mailing address, not the proposed one, until the move takes effect. Then the row shows the new mailing address.

### S14 · modify · CAP-CLIENTS-B02

The Clients list summary counts moves at both approval steps in the address changes to approve figure. The note reads as waiting for you to the reviewer whose step has pending moves, and otherwise says who the work is with. When work is split between the two roles, the summary reflects both roles. After a move takes effect, the 'No open changes' figure and the subtitle update to match.

### S15 · modify · CAP-CLIENTS-B01

Demo data and tests for the two-step approval use only synthetic client data.
