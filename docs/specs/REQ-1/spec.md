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
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B02
    source: ai
    text: "The system holds a move to another state until two approvals are
      recorded: first the named demo Supervising Principal, then the named demo
      Tax Operations reviewer. The current mailing address stays in effect until
      the second approval is recorded. The two flagged tax documents (State tax
      residency certification and State withholding election form) are still
      flagged. A same-state change is still effective immediately with no
      approval."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named demo Supervising Principal gives the first approval on a
      pending move, the system records the approver's name, role and time in the
      change history. The history keeps the original request details and both
      the previous and proposed addresses. The move then waits for Tax
      Operations. The first approval does not make the new address effective,
      and the client's current address is unchanged.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses the first approval when the actor is not the named demo
      Supervising Principal, or when the first approval has already been given.
      It explains why the action did not go through, and the address and history
      stay unchanged.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system lets users act as a named demo Tax Operations reviewer, a role
      separate from Operations and distinct from the named Supervising
      Principal. No sign-in is needed. Tax Operations cannot take Operations
      actions such as approving an account application. Operations and the other
      roles cannot take Tax Operations actions. Tax Operations cannot propose
      address changes or give the first approval.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The Tax Operations reviewer sees the flagged tax documents on a move that
      is waiting for the second approval. The reviewer must explicitly confirm
      that they reviewed those documents before the second approval is accepted.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system accepts the second approval only from the named demo Tax
      Operations reviewer, only after the Supervising Principal's approval, only
      with the review confirmation, and only while the move is not yet
      effective. It refuses an approval from any other role, from the same named
      person who gave the first approval, before the Principal approval, without
      the confirmation, or after the move is effective. For each refusal it
      explains why, and the address and history stay unchanged. The move stays
      pending and the current address stays in effect.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: On a valid second approval, the system records the reviewer's name, role,
      time and review confirmation in the change history. It then makes the new
      address effective. The history keeps both approvals, the previous and new
      addresses, the effective time, who requested and entered the change, and
      how the request was received where that is recorded. The history entries
      are never edited or removed.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a move was received by email alone, the system requires phone
      verification of the request before the second approval can make the move
      effective. Without that verification the move stays pending and the
      current address stays in effect, and the system explains why.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B10
    source: ai
    text: The change card and the pre-submit hint on the client profile describe the
      two-stage flow. The steps show the Supervising Principal approval and the
      Tax Operations approval separately. Each waiting step says it needs you
      only when the selected role can give that approval. The locked note and
      the approve actions name the role whose approval is next. The pre-submit
      hint says a move to another state needs approval from a Supervising
      Principal and Tax Operations.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B09
    source: ai
    text: The client list and the client profile show whether a pending move is
      waiting for the Supervising Principal or for Tax Operations. The list API
      reports the pending stage for each client.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The system counts clients waiting at either approval stage in 'Address
      changes to approve', in the 'To approve' view and in the page subtitle.
      The note says 'Waiting for you' only when the selected role can give the
      next approval, and otherwise names who it is with. 'No open changes' is
      the number of clients with no pending stage.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The client profile and list keep showing the current mailing address until
      both approvals are recorded. After the second approval they show the new
      address. The move is then removed from the pending count and the 'To
      approve' filter.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B02

The system holds a move to another state until two approvals are recorded: first the named demo Supervising Principal, then the named demo Tax Operations reviewer. The current mailing address stays in effect until the second approval is recorded. The two flagged tax documents (State tax residency certification and State withholding election form) are still flagged. A same-state change is still effective immediately with no approval.

### S02 · modify · CAP-ADDRESS-B03

When the named demo Supervising Principal gives the first approval on a pending move, the system records the approver's name, role and time in the change history. The history keeps the original request details and both the previous and proposed addresses. The move then waits for Tax Operations. The first approval does not make the new address effective, and the client's current address is unchanged.

### S03 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses the first approval when the actor is not the named demo Supervising Principal, or when the first approval has already been given. It explains why the action did not go through, and the address and history stay unchanged.

### S04 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B06, CAP-ROLES-B07

The system lets users act as a named demo Tax Operations reviewer, a role separate from Operations and distinct from the named Supervising Principal. No sign-in is needed. Tax Operations cannot take Operations actions such as approving an account application. Operations and the other roles cannot take Tax Operations actions. Tax Operations cannot propose address changes or give the first approval.

### S05 · add · CAP-ADDRESS

The Tax Operations reviewer sees the flagged tax documents on a move that is waiting for the second approval. The reviewer must explicitly confirm that they reviewed those documents before the second approval is accepted.

### S06 · add · CAP-ADDRESS

The system accepts the second approval only from the named demo Tax Operations reviewer, only after the Supervising Principal's approval, only with the review confirmation, and only while the move is not yet effective. It refuses an approval from any other role, from the same named person who gave the first approval, before the Principal approval, without the confirmation, or after the move is effective. For each refusal it explains why, and the address and history stay unchanged. The move stays pending and the current address stays in effect.

### S07 · add · CAP-ADDRESS

On a valid second approval, the system records the reviewer's name, role, time and review confirmation in the change history. It then makes the new address effective. The history keeps both approvals, the previous and new addresses, the effective time, who requested and entered the change, and how the request was received where that is recorded. The history entries are never edited or removed.

### S08 · add · CAP-ADDRESS

When a move was received by email alone, the system requires phone verification of the request before the second approval can make the move effective. Without that verification the move stays pending and the current address stays in effect, and the system explains why.

### S09 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12, CAP-ADDRESS-B13, CAP-CLIENTS-B10

The change card and the pre-submit hint on the client profile describe the two-stage flow. The steps show the Supervising Principal approval and the Tax Operations approval separately. Each waiting step says it needs you only when the selected role can give that approval. The locked note and the approve actions name the role whose approval is next. The pre-submit hint says a move to another state needs approval from a Supervising Principal and Tax Operations.

### S10 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03, CAP-CLIENTS-B09

The client list and the client profile show whether a pending move is waiting for the Supervising Principal or for Tax Operations. The list API reports the pending stage for each client.

### S11 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

The system counts clients waiting at either approval stage in 'Address changes to approve', in the 'To approve' view and in the page subtitle. The note says 'Waiting for you' only when the selected role can give the next approval, and otherwise names who it is with. 'No open changes' is the number of clients with no pending stage.

### S12 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B02, CAP-CLIENTS-B04

The client profile and list keep showing the current mailing address until both approvals are recorded. After the second approval they show the new address. The move is then removed from the pending count and the 'To approve' filter.
