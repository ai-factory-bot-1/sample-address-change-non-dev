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
    text: When an Advisor submits a move to another state, the system holds the
      change for Supervising Principal approval first, flags the state tax
      residency certification and the state withholding election form, and keeps
      the current address in effect. The client page tells the advisor that the
      change waits for Supervising Principal approval.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal approves a pending move to another state,
      the system records that approval as the first approval and moves the
      change to waiting for Tax Operations. The system does not make the new
      address effective at this step, and the client's current address stays in
      effect. The client page tells the user that the move now waits for Tax
      Operations and that the current address is still in effect. The system
      does not change the previous and proposed addresses or the record of who
      entered the request.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system appends the Supervising Principal's approval to the change
      history with the approver's name, role and time, and does not change any
      earlier entry. The history for a move shows the request, the first
      approval and, later, the second approval, each in order.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system accepts the first approval only from the named demo Supervising
      Principal. It refuses first approvals from any other role, repeat first
      approvals, and first approvals for a change that is not waiting at the
      Supervising Principal step. Each refusal explains the reason and leaves
      the change unchanged. Error messages and application logs do not contain
      client personal data, only record IDs.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: Same-state address changes stay effective immediately with no approval
      step. The request intake, the same-state handling and the record of
      previous and proposed addresses and who entered the request do not change.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
    source: ai
    text: The client page card for a move to another state shows the steps
      Requested, Supervising Principal approval, Tax Operations review and In
      effect. It shows which step is current and who it is waiting for, for the
      viewing role. The card shows the two flagged tax documents, and the
      history shows both approvals when they are done. The messages shown after
      a move is submitted or after the first approval say that the move waits
      for the next approver, and the card's 'waiting' and locked notes name the
      correct approver for the current step.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets the Tax Operations reviewer give the second approval on a
      move that is waiting for Tax Operations. The client page shows the two
      flagged tax documents and lets the reviewer confirm they have reviewed
      them before approving. Only after the second approval does the system make
      the new mailing address effective. The page then tells the user that the
      new address is in effect. The history records both approvals with name,
      role and time, and keeps the old and new addresses, who made the change,
      and when it took effect. Earlier entries are not changed.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system allows the second approval only when the change is waiting for
      Tax Operations, the actor has the Tax Operations role, and a Supervising
      Principal approval is already recorded from a different named reviewer
      than the Tax Operations reviewer. It refuses approval from any other role,
      from the same named reviewer who gave the first approval, and for a
      request not waiting for Tax Operations. Each refusal explains the reason
      without client personal data in the message or in application logs. A
      refused approval leaves the move pending and the current address in
      effect.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B02
      - CAP-ROLES-B03
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a role of its own, separate from
      Operations, in the 'Acting as' picker. It has its own named demo reviewer,
      different from the named Supervising Principal, and shows that name in the
      top bar. The role is saved and restored like the other roles and is
      accepted as a valid actor role on write requests. Choosing the role does
      not verify who is using the demo.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B04
    source: ai
    text: Role refusals name the role that is needed, including Tax Operations for
      the second approval. A page that is open when the user switches to Tax
      Operations shows the second-approval action at once, without a reload.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
      - CAP-SEARCH-B06
    source: ai
    text: A move that is waiting for Tax Operations counts as an address change
      waiting for approval everywhere the app shows or filters pending changes.
      This covers the client list API's pending status, the 'Address changes to
      approve' count and its note, the subtitle, the row marking and badge, the
      'To approve' filter, the pending note on the mailing address card, and the
      change cards on the client page. The waiting marker in global search also
      stays on for these clients. The current address stays shown until the
      second approval.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system still allows only one pending address change per client,
      including while the change waits for Tax Operations. The Advisor's change
      form stays locked with a note that the change is waiting for approval.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

When an Advisor submits a move to another state, the system holds the change for Supervising Principal approval first, flags the state tax residency certification and the state withholding election form, and keeps the current address in effect. The client page tells the advisor that the change waits for Supervising Principal approval.

### S02 · modify · CAP-ADDRESS-B03

When the Supervising Principal approves a pending move to another state, the system records that approval as the first approval and moves the change to waiting for Tax Operations. The system does not make the new address effective at this step, and the client's current address stays in effect. The client page tells the user that the move now waits for Tax Operations and that the current address is still in effect. The system does not change the previous and proposed addresses or the record of who entered the request.

### S03 · modify · CAP-ADDRESS-B03

The system appends the Supervising Principal's approval to the change history with the approver's name, role and time, and does not change any earlier entry. The history for a move shows the request, the first approval and, later, the second approval, each in order.

### S04 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system accepts the first approval only from the named demo Supervising Principal. It refuses first approvals from any other role, repeat first approvals, and first approvals for a change that is not waiting at the Supervising Principal step. Each refusal explains the reason and leaves the change unchanged. Error messages and application logs do not contain client personal data, only record IDs.

### S05 · modify · CAP-ADDRESS-B01

Same-state address changes stay effective immediately with no approval step. The request intake, the same-state handling and the record of previous and proposed addresses and who entered the request do not change.

### S06 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B13

The client page card for a move to another state shows the steps Requested, Supervising Principal approval, Tax Operations review and In effect. It shows which step is current and who it is waiting for, for the viewing role. The card shows the two flagged tax documents, and the history shows both approvals when they are done. The messages shown after a move is submitted or after the first approval say that the move waits for the next approver, and the card's 'waiting' and locked notes name the correct approver for the current step.

### S07 · add · CAP-ADDRESS

The system lets the Tax Operations reviewer give the second approval on a move that is waiting for Tax Operations. The client page shows the two flagged tax documents and lets the reviewer confirm they have reviewed them before approving. Only after the second approval does the system make the new mailing address effective. The page then tells the user that the new address is in effect. The history records both approvals with name, role and time, and keeps the old and new addresses, who made the change, and when it took effect. Earlier entries are not changed.

### S08 · add · CAP-ADDRESS

The system allows the second approval only when the change is waiting for Tax Operations, the actor has the Tax Operations role, and a Supervising Principal approval is already recorded from a different named reviewer than the Tax Operations reviewer. It refuses approval from any other role, from the same named reviewer who gave the first approval, and for a request not waiting for Tax Operations. Each refusal explains the reason without client personal data in the message or in application logs. A refused approval leaves the move pending and the current address in effect.

### S09 · modify · CAP-ROLES-B01, CAP-ROLES-B02, CAP-ROLES-B03, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a role of its own, separate from Operations, in the 'Acting as' picker. It has its own named demo reviewer, different from the named Supervising Principal, and shows that name in the top bar. The role is saved and restored like the other roles and is accepted as a valid actor role on write requests. Choosing the role does not verify who is using the demo.

### S10 · modify · CAP-ROLES-B06, CAP-ROLES-B04

Role refusals name the role that is needed, including Tax Operations for the second approval. A page that is open when the user switches to Tax Operations shows the second-approval action at once, without a reload.

### S11 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-CLIENTS-B10, CAP-SEARCH-B06

A move that is waiting for Tax Operations counts as an address change waiting for approval everywhere the app shows or filters pending changes. This covers the client list API's pending status, the 'Address changes to approve' count and its note, the subtitle, the row marking and badge, the 'To approve' filter, the pending note on the mailing address card, and the change cards on the client page. The waiting marker in global search also stays on for these clients. The current address stays shown until the second approval.

### S12 · modify · CAP-ADDRESS-B09

The system still allows only one pending address change per client, including while the change waits for Tax Operations. The Advisor's change form stays locked with a note that the change is waiting for approval.
