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
    source: ai
    text: The system keeps a move to another state pending after an Advisor submits
      it. It flags the State tax residency certification and State withholding
      election form for review and leaves the current address in effect. It
      records that the change is waiting for the Supervising Principal. Nothing
      in this submission can make the proposed address effective without
      Principal approval followed by Tax Operations approval.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a move that is waiting for Principal
      approval, the system does not make the new address effective. It records
      the approver's name, role and time in the change history as a new entry
      after the earlier ones. It moves the change to waiting for Tax Operations,
      and the current address stays in effect. The previous and proposed
      addresses and who entered the change stay in the history unchanged.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only the named demo Supervising Principal approve a move
      that is waiting for Principal approval. It refuses any other role, or a
      move that is not at that stage, and records no approval. The refusal
      message explains why and contains no client personal data. The Supervising
      Principal sees the flagged tax documents when approving.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations record the second approval only for a move
      that is waiting for Tax Operations, after the Principal approval is
      recorded. The reviewer sees the flagged tax documents first. On success
      the new address becomes effective for the client. The history keeps both
      approvals in order, each with approver name, role and time. It also keeps
      the previous address, new address, who entered the change and when it took
      effect, with earlier entries unchanged.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations approval when the actor has another
      role, when the actor is the same named reviewer who gave the first
      approval (even if the selected role changed), before the first approval is
      recorded, or after the change is already effective. A refused approval
      keeps the move pending and the old address in effect, records no approval,
      and gives a message that explains the refusal without client personal
      data.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one address change waiting for approval per client.
      A new submission is refused while the existing change is waiting at either
      the Principal stage or the Tax Operations stage. The refusal explains why
      without client personal data.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
    source: ai
    text: The pre-submit hint and the address change cards say which approvals a
      move to another state needs and which reviewer is next. Cards for a move
      show Principal approval and Tax Operations approval as separate steps, in
      order, and the pending-approval locked notes name whichever reviewer is
      next. Same-state changes still take effect immediately with no approval
      step.
  - id: S08
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B03
      - CAP-ROLES-B04
      - CAP-ROLES-B05
    source: ai
    text: The system adds a named demo Tax Operations reviewer as a role that is
      separate from Operations and from the Supervising Principal, with its own
      fixed demo user. The reviewer is a different person from the Supervising
      Principal. The reviewer is selectable in the existing 'Acting as' picker
      without sign-in. The choice is remembered and applied at once like the
      other roles.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The role validation of write requests and the role-refusal messages accept
      and name the Tax Operations role like the existing roles. An unknown role
      is still rejected.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: "The client list API reports, for a client with a move waiting for
      approval, which stage it is at: waiting for the Supervising Principal or
      waiting for Tax Operations. A client with no waiting change has no such
      status."
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: On the Clients list, each row with a waiting move shows whether it is
      waiting for the Supervising Principal or for Tax Operations. The existing
      'To approve' filter and its count include moves at either stage.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients summary and subtitle count moves waiting at either stage as
      address changes to approve. They make clear how many are waiting for the
      Supervising Principal and how many for Tax Operations when both stages
      have moves. The 'Waiting for you' note applies to whichever role is the
      next approver for that stage.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, the mailing address card shows the current address
      and says which reviewer the pending change is waiting for, until both
      approvals are recorded. After the second approval it shows the new
      address. The address change card keeps the old and new addresses, both
      approval records in order and the effective time visible in its history,
      and shows the current stage as the step waiting for a person.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system keeps a move to another state pending after an Advisor submits it. It flags the State tax residency certification and State withholding election form for review and leaves the current address in effect. It records that the change is waiting for the Supervising Principal. Nothing in this submission can make the proposed address effective without Principal approval followed by Tax Operations approval.

### S02 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a move that is waiting for Principal approval, the system does not make the new address effective. It records the approver's name, role and time in the change history as a new entry after the earlier ones. It moves the change to waiting for Tax Operations, and the current address stays in effect. The previous and proposed addresses and who entered the change stay in the history unchanged.

### S03 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only the named demo Supervising Principal approve a move that is waiting for Principal approval. It refuses any other role, or a move that is not at that stage, and records no approval. The refusal message explains why and contains no client personal data. The Supervising Principal sees the flagged tax documents when approving.

### S04 · add · CAP-ADDRESS

The system lets Tax Operations record the second approval only for a move that is waiting for Tax Operations, after the Principal approval is recorded. The reviewer sees the flagged tax documents first. On success the new address becomes effective for the client. The history keeps both approvals in order, each with approver name, role and time. It also keeps the previous address, new address, who entered the change and when it took effect, with earlier entries unchanged.

### S05 · add · CAP-ADDRESS

The system refuses a Tax Operations approval when the actor has another role, when the actor is the same named reviewer who gave the first approval (even if the selected role changed), before the first approval is recorded, or after the change is already effective. A refused approval keeps the move pending and the old address in effect, records no approval, and gives a message that explains the refusal without client personal data.

### S06 · modify · CAP-ADDRESS-B09

The system allows only one address change waiting for approval per client. A new submission is refused while the existing change is waiting at either the Principal stage or the Tax Operations stage. The refusal explains why without client personal data.

### S07 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12

The pre-submit hint and the address change cards say which approvals a move to another state needs and which reviewer is next. Cards for a move show Principal approval and Tax Operations approval as separate steps, in order, and the pending-approval locked notes name whichever reviewer is next. Same-state changes still take effect immediately with no approval step.

### S08 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B04, CAP-ROLES-B05

The system adds a named demo Tax Operations reviewer as a role that is separate from Operations and from the Supervising Principal, with its own fixed demo user. The reviewer is a different person from the Supervising Principal. The reviewer is selectable in the existing 'Acting as' picker without sign-in. The choice is remembered and applied at once like the other roles.

### S09 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The role validation of write requests and the role-refusal messages accept and name the Tax Operations role like the existing roles. An unknown role is still rejected.

### S10 · modify · CAP-CLIENTS-B01

The client list API reports, for a client with a move waiting for approval, which stage it is at: waiting for the Supervising Principal or waiting for Tax Operations. A client with no waiting change has no such status.

### S11 · modify · CAP-CLIENTS-B03, CAP-CLIENTS-B04

On the Clients list, each row with a waiting move shows whether it is waiting for the Supervising Principal or for Tax Operations. The existing 'To approve' filter and its count include moves at either stage.

### S12 · modify · CAP-CLIENTS-B02

The Clients summary and subtitle count moves waiting at either stage as address changes to approve. They make clear how many are waiting for the Supervising Principal and how many for Tax Operations when both stages have moves. The 'Waiting for you' note applies to whichever role is the next approver for that stage.

### S13 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

On the client profile, the mailing address card shows the current address and says which reviewer the pending change is waiting for, until both approvals are recorded. After the second approval it shows the new address. The address change card keeps the old and new addresses, both approval records in order and the effective time visible in its history, and shows the current stage as the step waiting for a person.
