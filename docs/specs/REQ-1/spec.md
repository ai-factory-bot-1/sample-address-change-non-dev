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
      - CAP-ADDRESS-B01
    source: ai
    text: The system keeps a same-state address change effective immediately, with
      no approval step, no Supervising Principal or Tax Operations approval and
      no flagged documents. This stays as it is.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds a move to another state until two approvals are recorded,
      first the Supervising Principal and then Tax Operations. The flagged
      documents 'State tax residency certification' and 'State withholding
      election form' are shown on the change. The client's current mailing
      address stays in effect until both approvals and the tax document review
      are recorded.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named demo Supervising Principal approves a pending move, the
      system records that first approval in the change history with the
      reviewer's name, role and time. The change then waits for Tax Operations.
      The new address does not take effect at this point.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the named demo Supervising Principal give the first
      approval. Any other role is refused with a clear explanation, and the
      change record is not altered. Other roles see a note that the change is
      waiting for the Supervising Principal and cannot approve.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses a repeat first approval, or any approval that does not
      match the change's current stage. It explains why and leaves the record
      unchanged.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system blocks a second address change request for a client while
      either the Supervising Principal approval or the Tax Operations approval
      is still pending. The advisor sees that the existing change is waiting.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A Tax Operations reviewer can see the flagged tax documents on a move that
      has the Supervising Principal approval recorded. The reviewer confirms
      they reviewed the documents when giving the second approval. The system
      records that approval with the reviewer's name, role and time, and the tax
      review confirmation, in the change history.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses the Tax Operations approval when no Supervising
      Principal approval is recorded, when the actor has another role (including
      Operations), when the actor is the same named reviewer who gave the first
      approval, when the approval was already given, or when the document review
      is not confirmed. Each refusal explains the reason without including any
      client personal data. The move stays pending and the current address stays
      in effect.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Only after both approvals and the tax document review are recorded does
      the system make the new address effective. When that happens it appends to
      the change history, so the client's history keeps the previous address,
      the proposed address, who made the change, each approval and when it took
      effect.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: Each move's progress shows a Tax Operations approval step after the
      Supervising Principal approval step, and the next role is shown as the one
      holding up the move. Both approvals are shown in order with reviewer name,
      role and time. The history on each change card shows them too. Same-state
      changes show no approval steps.
  - id: S11
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The 'Acting as' picker offers Tax Operations as a separate role from
      Operations. Selecting it shows a fictional named reviewer who is different
      from the Supervising Principal demo user. No sign-in is added.
  - id: S12
    change: modify
    covers:
      - CAP-ROLES-B07
      - CAP-ROLES-B06
    source: ai
    text: The system accepts Tax Operations as a known role in the actor sent with
      write requests, and enforces role checks for it as for other roles.
      Operations permissions stay unchanged, so Operations cannot give the Tax
      Operations approval and can still approve account applications.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a pending change status for a client whose
      move is waiting for the Supervising Principal and for a client whose move
      is waiting for Tax Operations. The two statuses can be told apart. Once a
      move takes effect, the client no longer has a pending change status, and
      its history stays visible.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients summary count 'Address changes to approve' counts moves
      waiting for either reviewer. Its note shows 'Waiting for you' for the role
      whose approval is next, and shows that another reviewer is holding it up
      for other roles. The subtitle counts both kinds of waiting moves.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: Each client row with a waiting move shows which role is next (Supervising
      Principal or Tax Operations) in the address change column. Rows with no
      pending move are unchanged.
  - id: S16
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The 'To approve' filter and its count include moves waiting for the
      Supervising Principal and moves waiting for Tax Operations, so each
      reviewer can find the changes ready for them.
  - id: S17
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: On the client profile, the mailing address card keeps showing the current
      address as effective while a move is pending at either stage. Its pending
      note names the role the move is waiting for. After both approvals and the
      tax review are recorded, the card shows the new address.
  - id: S18
    change: modify
    covers:
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, each change card shows the status and the next role
      it is waiting for, in whichever stage it is. It shows the Tax Operations
      approval step for moves to another state. Once the move is effective it is
      no longer marked as waiting, and its history stays visible.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B01

The system keeps a same-state address change effective immediately, with no approval step, no Supervising Principal or Tax Operations approval and no flagged documents. This stays as it is.

### S02 · modify · CAP-ADDRESS-B02

The system holds a move to another state until two approvals are recorded, first the Supervising Principal and then Tax Operations. The flagged documents 'State tax residency certification' and 'State withholding election form' are shown on the change. The client's current mailing address stays in effect until both approvals and the tax document review are recorded.

### S03 · modify · CAP-ADDRESS-B03

When the named demo Supervising Principal approves a pending move, the system records that first approval in the change history with the reviewer's name, role and time. The change then waits for Tax Operations. The new address does not take effect at this point.

### S04 · modify · CAP-ADDRESS-B05

The system lets only the named demo Supervising Principal give the first approval. Any other role is refused with a clear explanation, and the change record is not altered. Other roles see a note that the change is waiting for the Supervising Principal and cannot approve.

### S05 · modify · CAP-ADDRESS-B06

The system refuses a repeat first approval, or any approval that does not match the change's current stage. It explains why and leaves the record unchanged.

### S06 · modify · CAP-ADDRESS-B09

The system blocks a second address change request for a client while either the Supervising Principal approval or the Tax Operations approval is still pending. The advisor sees that the existing change is waiting.

### S07 · add · CAP-ADDRESS

A Tax Operations reviewer can see the flagged tax documents on a move that has the Supervising Principal approval recorded. The reviewer confirms they reviewed the documents when giving the second approval. The system records that approval with the reviewer's name, role and time, and the tax review confirmation, in the change history.

### S08 · add · CAP-ADDRESS

The system refuses the Tax Operations approval when no Supervising Principal approval is recorded, when the actor has another role (including Operations), when the actor is the same named reviewer who gave the first approval, when the approval was already given, or when the document review is not confirmed. Each refusal explains the reason without including any client personal data. The move stays pending and the current address stays in effect.

### S09 · add · CAP-ADDRESS

Only after both approvals and the tax document review are recorded does the system make the new address effective. When that happens it appends to the change history, so the client's history keeps the previous address, the proposed address, who made the change, each approval and when it took effect.

### S10 · modify · CAP-ADDRESS-B12

Each move's progress shows a Tax Operations approval step after the Supervising Principal approval step, and the next role is shown as the one holding up the move. Both approvals are shown in order with reviewer name, role and time. The history on each change card shows them too. Same-state changes show no approval steps.

### S11 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The 'Acting as' picker offers Tax Operations as a separate role from Operations. Selecting it shows a fictional named reviewer who is different from the Supervising Principal demo user. No sign-in is added.

### S12 · modify · CAP-ROLES-B07, CAP-ROLES-B06

The system accepts Tax Operations as a known role in the actor sent with write requests, and enforces role checks for it as for other roles. Operations permissions stay unchanged, so Operations cannot give the Tax Operations approval and can still approve account applications.

### S13 · modify · CAP-CLIENTS-B01

The client list API reports a pending change status for a client whose move is waiting for the Supervising Principal and for a client whose move is waiting for Tax Operations. The two statuses can be told apart. Once a move takes effect, the client no longer has a pending change status, and its history stays visible.

### S14 · modify · CAP-CLIENTS-B02

The Clients summary count 'Address changes to approve' counts moves waiting for either reviewer. Its note shows 'Waiting for you' for the role whose approval is next, and shows that another reviewer is holding it up for other roles. The subtitle counts both kinds of waiting moves.

### S15 · modify · CAP-CLIENTS-B03

Each client row with a waiting move shows which role is next (Supervising Principal or Tax Operations) in the address change column. Rows with no pending move are unchanged.

### S16 · modify · CAP-CLIENTS-B04

The 'To approve' filter and its count include moves waiting for the Supervising Principal and moves waiting for Tax Operations, so each reviewer can find the changes ready for them.

### S17 · modify · CAP-CLIENTS-B09

On the client profile, the mailing address card keeps showing the current address as effective while a move is pending at either stage. Its pending note names the role the move is waiting for. After both approvals and the tax review are recorded, the card shows the new address.

### S18 · modify · CAP-CLIENTS-B10

On the client profile, each change card shows the status and the next role it is waiting for, in whichever stage it is. It shows the Tax Operations approval step for moves to another state. Once the move is effective it is no longer marked as waiting, and its history stays visible.
