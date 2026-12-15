---
requirement: REQ-1
title: Two approvals for moves to another state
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
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The system lets the user choose a named Tax Operations reviewer in the
      'Acting as' picker. This reviewer is a separate role from Advisor,
      Supervising Principal and Operations. The picker lists it with the other
      roles, and the top bar shows its fictional name and initials when it is
      chosen. The app adds no sign-in and does not claim to verify real staff
      identities.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B02
      - CAP-ROLES-B03
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system accepts the Tax Operations role as a known actor role on write
      requests. The role is remembered in the browser like the other roles.
      Role-restricted actions still refuse any role other than the one they
      require.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system keeps a valid same-state address change effective at once, with
      no approval and no flagged documents. Advisors submit and enter requests
      as they do today, and the record of who submitted the request is kept.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds a move to another state in a
      waiting-for-Supervising-Principal state and flags 'State tax residency
      certification' and 'State withholding election form'. Both flagged
      documents are shown on the change. The client's current address stays in
      effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system requires two approvals, in order, for a move to another state.
      First the Supervising Principal approves. The Supervising Principal's
      approval leaves the current address unchanged and moves the change to
      waiting for Tax Operations. Then the Tax Operations reviewer gives final
      approval. Only the Tax Operations approval makes the new address
      effective. If Tax Operations does not approve, the move stays pending and
      the old address stays in effect.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system records each approval at the moment it happens. Each approval
      is its own history entry with the approver's name, role and time, and the
      entries are in order after 'Address change requested' and 'Sent for
      approval'. When the second approval is recorded, a further entry records
      that the address became effective, with the time and who made it
      effective. The client's history keeps the previous address, the new
      address, the time the change took effect and who made it effective. No
      earlier entry is replaced.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only a Supervising Principal give the first approval. It
      lets only the Tax Operations reviewer give the final approval. Any other
      role is refused and the change stays unchanged. Other roles see a note
      naming the reviewer the move is waiting for. The system refuses the final
      approval if it comes from the same named person who gave the first
      approval.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval that is out of order (final approval before
      the Supervising Principal's), repeated for a step already approved, made
      on an already effective change, or made for a change that cannot be found.
      Nothing changes in any of these cases. The refusal message explains why
      nothing changed. It contains no client personal data, and no client
      personal data goes into logs or links.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one address change waiting for approval per client.
      A change waiting at either the Supervising Principal step or the Tax
      Operations step counts as waiting. A second change for that client is
      refused while either approval is pending. The client page says the current
      address stays in effect until both approvals are recorded.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows a move to another state as a card with two ordered
      approval steps, the Supervising Principal first and Tax Operations second,
      followed by 'In effect'. The step waiting for a person is the current one.
      The caption shows when the selected acting role is the reviewer who is
      next. Same-state changes keep no approval steps. The card shows the
      flagged documents and the current and proposed addresses. It shows which
      reviewer is next. It shows the approve action only to the reviewer whose
      turn it is.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The system keeps the client profile's mailing address card showing the
      current address, with a note that the change is waiting for approval and
      which reviewer is next. It shows the new address only after both approvals
      are recorded.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The system returns pendingChangeStatus for a client whose move is waiting
      at either step. The status tells apart waiting for the Supervising
      Principal from waiting for Tax Operations. A client has no pending status
      once the change is effective, and a same-state change never has one.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients list counts a move waiting at either step in 'Address changes
      to approve' and in the 'No open changes' figure and subtitle. The note
      says whether the waiting moves are for the selected acting role. Waiting
      for the Supervising Principal counts as waiting for you only for that
      role, and waiting for Tax Operations counts as waiting for you only for
      the Tax Operations reviewer.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: Each Clients list row with a pending move shows whether it is waiting for
      the Supervising Principal or for Tax Operations. The row makes clear when
      it is waiting for the selected acting role. The row keeps the current
      mailing address until both approvals are recorded. After the move takes
      effect the row shows the new address and no pending status.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The 'To approve' filter and its count include clients whose move is
      waiting at either step. They drop a client once the move takes effect.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system lets the user choose a named Tax Operations reviewer in the 'Acting as' picker. This reviewer is a separate role from Advisor, Supervising Principal and Operations. The picker lists it with the other roles, and the top bar shows its fictional name and initials when it is chosen. The app adds no sign-in and does not claim to verify real staff identities.

### S02 · modify · CAP-ROLES-B02, CAP-ROLES-B03, CAP-ROLES-B06, CAP-ROLES-B07

The system accepts the Tax Operations role as a known actor role on write requests. The role is remembered in the browser like the other roles. Role-restricted actions still refuse any role other than the one they require.

### S03 · modify · CAP-ADDRESS-B01

The system keeps a valid same-state address change effective at once, with no approval and no flagged documents. Advisors submit and enter requests as they do today, and the record of who submitted the request is kept.

### S04 · modify · CAP-ADDRESS-B02

The system holds a move to another state in a waiting-for-Supervising-Principal state and flags 'State tax residency certification' and 'State withholding election form'. Both flagged documents are shown on the change. The client's current address stays in effect.

### S05 · modify · CAP-ADDRESS-B03

The system requires two approvals, in order, for a move to another state. First the Supervising Principal approves. The Supervising Principal's approval leaves the current address unchanged and moves the change to waiting for Tax Operations. Then the Tax Operations reviewer gives final approval. Only the Tax Operations approval makes the new address effective. If Tax Operations does not approve, the move stays pending and the old address stays in effect.

### S06 · modify · CAP-ADDRESS-B03

The system records each approval at the moment it happens. Each approval is its own history entry with the approver's name, role and time, and the entries are in order after 'Address change requested' and 'Sent for approval'. When the second approval is recorded, a further entry records that the address became effective, with the time and who made it effective. The client's history keeps the previous address, the new address, the time the change took effect and who made it effective. No earlier entry is replaced.

### S07 · modify · CAP-ADDRESS-B05

The system lets only a Supervising Principal give the first approval. It lets only the Tax Operations reviewer give the final approval. Any other role is refused and the change stays unchanged. Other roles see a note naming the reviewer the move is waiting for. The system refuses the final approval if it comes from the same named person who gave the first approval.

### S08 · modify · CAP-ADDRESS-B06

The system refuses an approval that is out of order (final approval before the Supervising Principal's), repeated for a step already approved, made on an already effective change, or made for a change that cannot be found. Nothing changes in any of these cases. The refusal message explains why nothing changed. It contains no client personal data, and no client personal data goes into logs or links.

### S09 · modify · CAP-ADDRESS-B09

The system allows only one address change waiting for approval per client. A change waiting at either the Supervising Principal step or the Tax Operations step counts as waiting. A second change for that client is refused while either approval is pending. The client page says the current address stays in effect until both approvals are recorded.

### S10 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows a move to another state as a card with two ordered approval steps, the Supervising Principal first and Tax Operations second, followed by 'In effect'. The step waiting for a person is the current one. The caption shows when the selected acting role is the reviewer who is next. Same-state changes keep no approval steps. The card shows the flagged documents and the current and proposed addresses. It shows which reviewer is next. It shows the approve action only to the reviewer whose turn it is.

### S11 · modify · CAP-CLIENTS-B09

The system keeps the client profile's mailing address card showing the current address, with a note that the change is waiting for approval and which reviewer is next. It shows the new address only after both approvals are recorded.

### S12 · modify · CAP-CLIENTS-B01

The system returns pendingChangeStatus for a client whose move is waiting at either step. The status tells apart waiting for the Supervising Principal from waiting for Tax Operations. A client has no pending status once the change is effective, and a same-state change never has one.

### S13 · modify · CAP-CLIENTS-B02

The Clients list counts a move waiting at either step in 'Address changes to approve' and in the 'No open changes' figure and subtitle. The note says whether the waiting moves are for the selected acting role. Waiting for the Supervising Principal counts as waiting for you only for that role, and waiting for Tax Operations counts as waiting for you only for the Tax Operations reviewer.

### S14 · modify · CAP-CLIENTS-B03

Each Clients list row with a pending move shows whether it is waiting for the Supervising Principal or for Tax Operations. The row makes clear when it is waiting for the selected acting role. The row keeps the current mailing address until both approvals are recorded. After the move takes effect the row shows the new address and no pending status.

### S15 · modify · CAP-CLIENTS-B04

The 'To approve' filter and its count include clients whose move is waiting at either step. They drop a client once the move takes effect.
