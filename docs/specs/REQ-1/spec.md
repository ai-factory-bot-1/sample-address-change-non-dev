---
requirement: REQ-1
title: Tax Operations approval for moves to another state
version: 1
basedOn:
  - CAP-ACCOUNT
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
    text: The system offers a named Tax Operations demo reviewer as a fourth choice
      in the 'Acting as' role picker, separate from Operations and from the
      Supervising Principal. The reviewer is made-up demo data, with no sign-in
      and no identity verification. The top bar shows that reviewer's name while
      the role is chosen.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts the Tax Operations role as a valid actor on write
      requests, and still rejects an unknown role or an empty name.
  - id: S03
    change: modify
    covers:
      - CAP-ACCOUNT-B07
    source: ai
    text: The system does not give the Tax Operations role the right to approve
      account applications. Only Operations can approve them, and the API
      refuses Tax Operations with a message naming the Operations role.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: When an Advisor proposes a move to another state, the system flags the
      state tax residency certification and the state withholding election form.
      The change waits for the first approval, by the Supervising Principal. The
      client's current mailing address stays in effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the named Supervising Principal give the first
      approval of a pending move. It records that approval in the change history
      with the approver's name, role and time, and hands the move to Tax
      Operations. The current address does not change at this point.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The Tax Operations reviewer sees the flagged tax documents on the change.
      The system gives the second approval only when the reviewer confirms they
      have reviewed those documents. Only the named Tax Operations reviewer, who
      must be a different person from the Supervising Principal who approved
      first, can give it. Without the confirmation the approval is refused.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the second approval is recorded, the system makes the new mailing
      address effective and records the effective time. The history shows both
      approvals in order, each with the reviewer's name, role and approval time.
      It keeps the previous and new addresses and who made the change, and does
      not replace or remove earlier history entries.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval from the wrong role or the wrong reviewer,
      an approval out of order (Tax Operations before the Supervising
      Principal), and a repeated approval. It explains why in each case. The
      address, the pending state and the approval history stay unchanged. If Tax
      Operations cannot approve, the move stays pending and the current address
      stays in effect.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-ADDRESS-B01
    source: ai
    text: The system refuses a new address change for a client while a move is
      pending, whether it waits for the Supervising Principal or for Tax
      Operations. The locked note on the client page applies at both steps. A
      same-state change still takes effect immediately with no approval.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The pre-submit hint says that a move to another state needs approval from
      the Supervising Principal and then from Tax Operations.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, each state-change card shows which approval is next
      (Supervising Principal, then Tax Operations) and who can act on it. Only
      the matching reviewer is offered the approve action, and other roles see
      that the move is waiting for the named role. The progress steps include
      both approvals, and the confirmation notice after the first approval says
      the move now waits for Tax Operations.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a pending change status for a client while
      either approval is outstanding, and the status shows which role the move
      is waiting for. It reports none once both approvals are recorded and the
      new address is effective.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The Clients page counts moves in 'Address changes to approve' and in the
      'To approve' filter while either approval is outstanding. Each pending row
      shows whether it is waiting for the Supervising Principal or for Tax
      Operations. The summary note says 'waiting for you' only to the role the
      move is with, and tells the other roles which role it is with.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client page keeps showing the current mailing address, with a note
      that the move is waiting for approval and naming the next approver. The
      note and the pending marker clear only after both approvals are recorded
      and the new address takes effect.
  - id: S15
    change: modify
    covers:
      - CAP-SEARCH-B06
    source: ai
    text: The search palette marks a client as waiting for someone while a move is
      waiting at either approval step.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system offers a named Tax Operations demo reviewer as a fourth choice in the 'Acting as' role picker, separate from Operations and from the Supervising Principal. The reviewer is made-up demo data, with no sign-in and no identity verification. The top bar shows that reviewer's name while the role is chosen.

### S02 · modify · CAP-ROLES-B07

The system accepts the Tax Operations role as a valid actor on write requests, and still rejects an unknown role or an empty name.

### S03 · modify · CAP-ACCOUNT-B07

The system does not give the Tax Operations role the right to approve account applications. Only Operations can approve them, and the API refuses Tax Operations with a message naming the Operations role.

### S04 · modify · CAP-ADDRESS-B02

When an Advisor proposes a move to another state, the system flags the state tax residency certification and the state withholding election form. The change waits for the first approval, by the Supervising Principal. The client's current mailing address stays in effect.

### S05 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05

The system lets only the named Supervising Principal give the first approval of a pending move. It records that approval in the change history with the approver's name, role and time, and hands the move to Tax Operations. The current address does not change at this point.

### S06 · add · CAP-ADDRESS

The Tax Operations reviewer sees the flagged tax documents on the change. The system gives the second approval only when the reviewer confirms they have reviewed those documents. Only the named Tax Operations reviewer, who must be a different person from the Supervising Principal who approved first, can give it. Without the confirmation the approval is refused.

### S07 · modify · CAP-ADDRESS-B03

When the second approval is recorded, the system makes the new mailing address effective and records the effective time. The history shows both approvals in order, each with the reviewer's name, role and approval time. It keeps the previous and new addresses and who made the change, and does not replace or remove earlier history entries.

### S08 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses an approval from the wrong role or the wrong reviewer, an approval out of order (Tax Operations before the Supervising Principal), and a repeated approval. It explains why in each case. The address, the pending state and the approval history stay unchanged. If Tax Operations cannot approve, the move stays pending and the current address stays in effect.

### S09 · modify · CAP-ADDRESS-B09, CAP-ADDRESS-B01

The system refuses a new address change for a client while a move is pending, whether it waits for the Supervising Principal or for Tax Operations. The locked note on the client page applies at both steps. A same-state change still takes effect immediately with no approval.

### S10 · modify · CAP-ADDRESS-B11

The pre-submit hint says that a move to another state needs approval from the Supervising Principal and then from Tax Operations.

### S11 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B13, CAP-CLIENTS-B10

On the client profile, each state-change card shows which approval is next (Supervising Principal, then Tax Operations) and who can act on it. Only the matching reviewer is offered the approve action, and other roles see that the move is waiting for the named role. The progress steps include both approvals, and the confirmation notice after the first approval says the move now waits for Tax Operations.

### S12 · modify · CAP-CLIENTS-B01

The client list API reports a pending change status for a client while either approval is outstanding, and the status shows which role the move is waiting for. It reports none once both approvals are recorded and the new address is effective.

### S13 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The Clients page counts moves in 'Address changes to approve' and in the 'To approve' filter while either approval is outstanding. Each pending row shows whether it is waiting for the Supervising Principal or for Tax Operations. The summary note says 'waiting for you' only to the role the move is with, and tells the other roles which role it is with.

### S14 · modify · CAP-CLIENTS-B09

The client page keeps showing the current mailing address, with a note that the move is waiting for approval and naming the next approver. The note and the pending marker clear only after both approvals are recorded and the new address takes effect.

### S15 · modify · CAP-SEARCH-B06

The search palette marks a client as waiting for someone while a move is waiting at either approval step.
