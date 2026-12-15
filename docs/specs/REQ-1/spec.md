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
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B01
    source: ai
    text: The system holds a move to another state for two approvals, first the
      Supervising Principal and then Tax Operations. It flags the 'State tax
      residency certification' and 'State withholding election form' documents
      for review. The client's current address stays in effect while either
      approval is outstanding. A same-state change stays immediately effective,
      with no approval step and no flagged documents.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only the named demo Supervising Principal give the first
      approval, and only while the move is waiting for that approval. When the
      approval succeeds, the system records the reviewer's name, role and
      approval time in the change history. The change then waits for Tax
      Operations. The address does not become effective at this point and the
      previous and proposed addresses are kept. The system refuses any other
      role, and any repeat attempt, with an explanation. A refused attempt
      changes neither the address nor the history.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one pending address change per client while either
      the Supervising Principal approval or the Tax Operations approval is
      outstanding. The pending note and the locked change form on the client
      page stay in place during both stages.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "The system lets the acting role Tax Operations approve a move only after
      the Supervising Principal has approved it. The reviewer must confirm that
      they have reviewed the flagged state tax documents when approving. The
      system refuses the approval, with an explanation and with no change to the
      address, history or approvals, in each of these cases: the role is any
      other role including Operations; the first approval is missing; the named
      reviewer is the same person who gave the first approval; the review is not
      confirmed; the move is already effective."
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a valid Tax Operations approval is given, the system records the Tax
      Operations reviewer's name, role and approval time in the change history
      alongside the Supervising Principal's approval. Only then does the system
      make the new address effective. The client's history keeps the previous
      address, the new address, the effective time and who made the change.
      Without a valid Tax Operations approval the move stays pending and the
      current address stays in effect.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B10
    source: ai
    text: The address-change card and the pre-submit hint for a move to another
      state describe two approvals, Supervising Principal then Tax Operations.
      The card shows which approval the move is waiting for and who it needs.
      The card shows the flagged documents to the Tax Operations reviewer, with
      the control to confirm the review and approve. The card shows other roles
      a locked note naming the role the move is waiting for.
  - id: S07
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The acting role picker offers Tax Operations as a fourth role, separate
      from Operations and with no sign-in. It maps to its own fixed named demo
      reviewer, different from the demo Supervising Principal, and the user chip
      shows that name. The Tax Operations role grants none of the Operations
      permissions, such as approving account applications. It does not verify a
      real person's identity.
  - id: S08
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a client's pending change status for both
      stages, waiting for the Supervising Principal and waiting for Tax
      Operations. The client counts as pending until the new address takes
      effect. Same-state changes never appear as pending.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: On the client list, a move stays in the 'Address changes to approve' count
      and in the 'To approve' filter while either approval is outstanding. It
      leaves the count and the filter once the new address takes effect. Each
      pending row shows whether the move is waiting for the Supervising
      Principal or for Tax Operations. The summary notes and the rows make clear
      to the acting Supervising Principal or Tax Operations reviewer which moves
      are waiting for them. The list keeps showing the current mailing address
      until both approvals are recorded.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client page shows the flagged documents and which approval,
      Supervising Principal or Tax Operations, the move is waiting for. The
      mailing address card keeps showing the current address until both
      approvals are recorded, then shows the new address.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

The system holds a move to another state for two approvals, first the Supervising Principal and then Tax Operations. It flags the 'State tax residency certification' and 'State withholding election form' documents for review. The client's current address stays in effect while either approval is outstanding. A same-state change stays immediately effective, with no approval step and no flagged documents.

### S02 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only the named demo Supervising Principal give the first approval, and only while the move is waiting for that approval. When the approval succeeds, the system records the reviewer's name, role and approval time in the change history. The change then waits for Tax Operations. The address does not become effective at this point and the previous and proposed addresses are kept. The system refuses any other role, and any repeat attempt, with an explanation. A refused attempt changes neither the address nor the history.

### S03 · modify · CAP-ADDRESS-B09

The system allows only one pending address change per client while either the Supervising Principal approval or the Tax Operations approval is outstanding. The pending note and the locked change form on the client page stay in place during both stages.

### S04 · add · CAP-ADDRESS

The system lets the acting role Tax Operations approve a move only after the Supervising Principal has approved it. The reviewer must confirm that they have reviewed the flagged state tax documents when approving. The system refuses the approval, with an explanation and with no change to the address, history or approvals, in each of these cases: the role is any other role including Operations; the first approval is missing; the named reviewer is the same person who gave the first approval; the review is not confirmed; the move is already effective.

### S05 · add · CAP-ADDRESS

When a valid Tax Operations approval is given, the system records the Tax Operations reviewer's name, role and approval time in the change history alongside the Supervising Principal's approval. Only then does the system make the new address effective. The client's history keeps the previous address, the new address, the effective time and who made the change. Without a valid Tax Operations approval the move stays pending and the current address stays in effect.

### S06 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12, CAP-ADDRESS-B13, CAP-CLIENTS-B10

The address-change card and the pre-submit hint for a move to another state describe two approvals, Supervising Principal then Tax Operations. The card shows which approval the move is waiting for and who it needs. The card shows the flagged documents to the Tax Operations reviewer, with the control to confirm the review and approve. The card shows other roles a locked note naming the role the move is waiting for.

### S07 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B06, CAP-ROLES-B07

The acting role picker offers Tax Operations as a fourth role, separate from Operations and with no sign-in. It maps to its own fixed named demo reviewer, different from the demo Supervising Principal, and the user chip shows that name. The Tax Operations role grants none of the Operations permissions, such as approving account applications. It does not verify a real person's identity.

### S08 · modify · CAP-CLIENTS-B01

The client list API reports a client's pending change status for both stages, waiting for the Supervising Principal and waiting for Tax Operations. The client counts as pending until the new address takes effect. Same-state changes never appear as pending.

### S09 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

On the client list, a move stays in the 'Address changes to approve' count and in the 'To approve' filter while either approval is outstanding. It leaves the count and the filter once the new address takes effect. Each pending row shows whether the move is waiting for the Supervising Principal or for Tax Operations. The summary notes and the rows make clear to the acting Supervising Principal or Tax Operations reviewer which moves are waiting for them. The list keeps showing the current mailing address until both approvals are recorded.

### S10 · modify · CAP-CLIENTS-B09

The client page shows the flagged documents and which approval, Supervising Principal or Tax Operations, the move is waiting for. The mailing address card keeps showing the current address until both approvals are recorded, then shows the new address.
