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
    source: ai
    text: "The system holds a move to another state until two approvals are done, in
      order: first a Supervising Principal, then a Tax Operations reviewer. The
      request still flags 'State tax residency certification' and 'State
      withholding election form' and is sent to the Supervising Principal first.
      The client's current mailing address stays in effect until both approvals
      are recorded. Both reviewers can see the flagged documents."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a pending move, the system records
      their name, role and approval time in the address change history. The move
      then waits for Tax Operations, and the current mailing address stays in
      effect. The system does not make the new address effective at this step.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations can approve a move only after the Supervising Principal has
      approved it. When Tax Operations approves, the system records their name,
      role and approval time in the history and makes the new address effective.
      The history then shows both approvals in order, the old and new addresses,
      who made the change effective and when it took effect. The Tax Operations
      reviewer can see the flagged documents before approving. If Tax Operations
      does not approve, the move stays pending and the old mailing address stays
      in effect.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ROLES-B06
    source: ai
    text: The system refuses an approval from any role other than the one the
      current step needs. Supervising Principal approval is needed first, then
      Tax Operations. It also refuses an approval made out of order. Each
      refusal explains why. No approval is recorded and the mailing address does
      not change.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses a second approval from the same named demo identity on
      one move, and refuses a repeated approval of a step already approved. It
      also refuses approval of a change that is not waiting. Each refusal
      explains why. No approval is recorded and the mailing address does not
      change.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address change request for a client while an
      earlier move is pending at either approval step.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B01
    source: ai
    text: The pre-submit hint for a move to another state says that the change needs
      approval from a Supervising Principal and then Tax Operations. Same-state
      changes stay immediate, with no approval and no flagged documents, as
      today.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The address change card for a move to another state shows a Supervising
      Principal approval step and then a Tax Operations approval step before the
      change is in effect. Each step shows who approved it and when. The card
      says which role the move is waiting for. Only the reviewer whose step is
      current sees the approve action. Other roles see that the move is waiting.
      The history lists both approvals in order.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The acting role picker offers Tax Operations as a role separate from
      Operations. Tax Operations has its own fictional named demo reviewer,
      distinct from the Supervising Principal's. The top bar shows that
      reviewer's name and initials when the role is chosen. The server accepts
      Tax Operations as a valid actor role. The demo still has no sign-in or
      identity verification. Demo and test data use only fictional reviewers and
      synthetic client and document data.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list marks a client as pending while its move is waiting at
      either approval step. It reports which step the move is waiting at. The
      client stops being pending only once both approvals have made the new
      address effective.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: Each pending row in the Clients list shows whether the move is waiting for
      the Supervising Principal or for Tax Operations. The 'To approve' filter
      and its count include moves waiting at either step, and each move is
      counted once.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: "The Clients summary counts each pending move once, whichever step it
      waits at. It says which moves, if any, are waiting for the acting
      reviewer: Supervising Principal moves for the Supervising Principal, and
      Tax Operations moves for Tax Operations. Other pending moves are shown as
      waiting for someone else. The 'Address changes to approve' note and the
      subtitle follow the same rule."
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client page keeps the current mailing address and shows the pending
      change while a move waits at either approval step. After Tax Operations
      approves, it shows the new address as the current one.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a move to another state until two approvals are done, in order: first a Supervising Principal, then a Tax Operations reviewer. The request still flags 'State tax residency certification' and 'State withholding election form' and is sent to the Supervising Principal first. The client's current mailing address stays in effect until both approvals are recorded. Both reviewers can see the flagged documents.

### S02 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a pending move, the system records their name, role and approval time in the address change history. The move then waits for Tax Operations, and the current mailing address stays in effect. The system does not make the new address effective at this step.

### S03 · add · CAP-ADDRESS

Tax Operations can approve a move only after the Supervising Principal has approved it. When Tax Operations approves, the system records their name, role and approval time in the history and makes the new address effective. The history then shows both approvals in order, the old and new addresses, who made the change effective and when it took effect. The Tax Operations reviewer can see the flagged documents before approving. If Tax Operations does not approve, the move stays pending and the old mailing address stays in effect.

### S04 · modify · CAP-ADDRESS-B05, CAP-ROLES-B06

The system refuses an approval from any role other than the one the current step needs. Supervising Principal approval is needed first, then Tax Operations. It also refuses an approval made out of order. Each refusal explains why. No approval is recorded and the mailing address does not change.

### S05 · modify · CAP-ADDRESS-B06

The system refuses a second approval from the same named demo identity on one move, and refuses a repeated approval of a step already approved. It also refuses approval of a change that is not waiting. Each refusal explains why. No approval is recorded and the mailing address does not change.

### S06 · modify · CAP-ADDRESS-B09

The system refuses a new address change request for a client while an earlier move is pending at either approval step.

### S07 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B01

The pre-submit hint for a move to another state says that the change needs approval from a Supervising Principal and then Tax Operations. Same-state changes stay immediate, with no approval and no flagged documents, as today.

### S08 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The address change card for a move to another state shows a Supervising Principal approval step and then a Tax Operations approval step before the change is in effect. Each step shows who approved it and when. The card says which role the move is waiting for. Only the reviewer whose step is current sees the approve action. Other roles see that the move is waiting. The history lists both approvals in order.

### S09 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The acting role picker offers Tax Operations as a role separate from Operations. Tax Operations has its own fictional named demo reviewer, distinct from the Supervising Principal's. The top bar shows that reviewer's name and initials when the role is chosen. The server accepts Tax Operations as a valid actor role. The demo still has no sign-in or identity verification. Demo and test data use only fictional reviewers and synthetic client and document data.

### S10 · modify · CAP-CLIENTS-B01

The client list marks a client as pending while its move is waiting at either approval step. It reports which step the move is waiting at. The client stops being pending only once both approvals have made the new address effective.

### S11 · modify · CAP-CLIENTS-B03, CAP-CLIENTS-B04

Each pending row in the Clients list shows whether the move is waiting for the Supervising Principal or for Tax Operations. The 'To approve' filter and its count include moves waiting at either step, and each move is counted once.

### S12 · modify · CAP-CLIENTS-B02

The Clients summary counts each pending move once, whichever step it waits at. It says which moves, if any, are waiting for the acting reviewer: Supervising Principal moves for the Supervising Principal, and Tax Operations moves for Tax Operations. Other pending moves are shown as waiting for someone else. The 'Address changes to approve' note and the subtitle follow the same rule.

### S13 · modify · CAP-CLIENTS-B09

The client page keeps the current mailing address and shows the pending change while a move waits at either approval step. After Tax Operations approves, it shows the new address as the current one.
