---
requirement: REQ-1
title: Two approvals for out-of-state moves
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
    text: The system holds a newly submitted move to another state as waiting for
      the first approval by the Supervising Principal. It flags the State tax
      residency certification and the State withholding election form, and shows
      both to the Supervising Principal for review. The client's current mailing
      address stays in effect. A same-state change stays effective at once, with
      no flagged documents and no approval.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the named demo Supervising Principal give the first
      approval on a move that is waiting for it. Giving it records the
      approver's name, role and time in the change history, and the move then
      waits for Tax Operations. The new address does not take effect at this
      step, and the current mailing address stays in effect.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses a first approval from any role other than the
      Supervising Principal, and refuses a first approval on a change that is
      not waiting for it, including a repeat attempt after the first approval is
      recorded. A refusal explains why. It records no approval, adds no history
      entry and does not change the address.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps refusing another address change for a client while a move
      is pending, through both approval steps (waiting for the Supervising
      Principal and waiting for Tax Operations). The advisor's change form stays
      locked and the mailing address card says the current address stays in
      effect until both approvals are recorded.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets only the named Tax Operations demo reviewer give the final
      approval on a move that is waiting for Tax Operations. It accepts the
      approval only when the named Supervising Principal's approval is already
      recorded and the Tax Operations reviewer is a different named demo
      reviewer. The reviewer can open the move, review the flagged tax documents
      and approve. Approval records the reviewer's name, role and time. The new
      address then becomes effective and the move is no longer pending.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a final approval from any role other than Tax
      Operations, a final approval before the Supervising Principal's approval
      is recorded, and a final approval after the move is complete. Each refusal
      explains why. It leaves the address and the history unchanged, and the
      move stays pending with the current address in effect.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When the final approval is recorded, the client's history keeps the
      previous address, the new address, the time the new address took effect
      and who made the change. Both approvals are shown with name, role and
      time. Earlier history entries are kept.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: The address change card shows the two approval steps (Supervising
      Principal, then Tax Operations) and the progress through them. A role that
      can give the next approval sees the approve action, and other roles see
      that the move is waiting for the named role. The card shows the flagged
      tax documents and the completed approvals with name, role and time.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The pre-submit hint on the address form still tells the advisor that a
      move to another state waits for approval before it takes effect, and now
      covers both approvals.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B03
      - CAP-ROLES-B04
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The acting role picker offers a Tax Operations role in addition to
      Advisor, Supervising Principal and Operations. It maps to one fixed named
      demo user, who is separate from the Operations user and from the
      Supervising Principal. There is no sign-in. The top bar shows this user's
      name and initials when the role is chosen. The role is saved and restored
      like the others, and the server accepts it as a valid actor role. Choosing
      it makes the final approval action available at once.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API shows, for a client with a move in the new process,
      whether it is waiting for the Supervising Principal or for Tax Operations.
      A client whose move has both approvals recorded and the new address in
      effect has no pending status.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: On the Clients list, a move waiting at either step counts in 'Address
      changes to approve' and in 'No open changes' accordingly, and the subtitle
      counts it. The count note says 'Waiting for you' for the role that holds
      the current step. The 'To approve' filter and its count include moves at
      both steps. Each row shows whether the move is waiting for the Supervising
      Principal or Tax Operations. The row's address still shows the current
      mailing address.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, while a move waits at either step, the mailing
      address card shows the current address as still in effect and says which
      role the move is waiting for. The address change card shows the flagged
      tax documents and the approvals completed so far. The move stops showing
      as pending only when both approvals are recorded and the new address has
      taken effect, and then the card shows the new address.
  - id: S14
    change: modify
    covers:
      - CAP-SEARCH-B06
    source: ai
    text: The global search marks a client whose move is waiting at either approval
      step as waiting for someone.
---

# REQ-1: Two approvals for out-of-state moves

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

The system holds a newly submitted move to another state as waiting for the first approval by the Supervising Principal. It flags the State tax residency certification and the State withholding election form, and shows both to the Supervising Principal for review. The client's current mailing address stays in effect. A same-state change stays effective at once, with no flagged documents and no approval.

### S02 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05

The system lets only the named demo Supervising Principal give the first approval on a move that is waiting for it. Giving it records the approver's name, role and time in the change history, and the move then waits for Tax Operations. The new address does not take effect at this step, and the current mailing address stays in effect.

### S03 · modify · CAP-ADDRESS-B06

The system refuses a first approval from any role other than the Supervising Principal, and refuses a first approval on a change that is not waiting for it, including a repeat attempt after the first approval is recorded. A refusal explains why. It records no approval, adds no history entry and does not change the address.

### S04 · modify · CAP-ADDRESS-B09

The system keeps refusing another address change for a client while a move is pending, through both approval steps (waiting for the Supervising Principal and waiting for Tax Operations). The advisor's change form stays locked and the mailing address card says the current address stays in effect until both approvals are recorded.

### S05 · add · CAP-ADDRESS

The system lets only the named Tax Operations demo reviewer give the final approval on a move that is waiting for Tax Operations. It accepts the approval only when the named Supervising Principal's approval is already recorded and the Tax Operations reviewer is a different named demo reviewer. The reviewer can open the move, review the flagged tax documents and approve. Approval records the reviewer's name, role and time. The new address then becomes effective and the move is no longer pending.

### S06 · add · CAP-ADDRESS

The system refuses a final approval from any role other than Tax Operations, a final approval before the Supervising Principal's approval is recorded, and a final approval after the move is complete. Each refusal explains why. It leaves the address and the history unchanged, and the move stays pending with the current address in effect.

### S07 · add · CAP-ADDRESS

When the final approval is recorded, the client's history keeps the previous address, the new address, the time the new address took effect and who made the change. Both approvals are shown with name, role and time. Earlier history entries are kept.

### S08 · modify · CAP-ADDRESS-B12

The address change card shows the two approval steps (Supervising Principal, then Tax Operations) and the progress through them. A role that can give the next approval sees the approve action, and other roles see that the move is waiting for the named role. The card shows the flagged tax documents and the completed approvals with name, role and time.

### S09 · modify · CAP-ADDRESS-B11

The pre-submit hint on the address form still tells the advisor that a move to another state waits for approval before it takes effect, and now covers both approvals.

### S10 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B04, CAP-ROLES-B05, CAP-ROLES-B07

The acting role picker offers a Tax Operations role in addition to Advisor, Supervising Principal and Operations. It maps to one fixed named demo user, who is separate from the Operations user and from the Supervising Principal. There is no sign-in. The top bar shows this user's name and initials when the role is chosen. The role is saved and restored like the others, and the server accepts it as a valid actor role. Choosing it makes the final approval action available at once.

### S11 · modify · CAP-CLIENTS-B01

The client list API shows, for a client with a move in the new process, whether it is waiting for the Supervising Principal or for Tax Operations. A client whose move has both approvals recorded and the new address in effect has no pending status.

### S12 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

On the Clients list, a move waiting at either step counts in 'Address changes to approve' and in 'No open changes' accordingly, and the subtitle counts it. The count note says 'Waiting for you' for the role that holds the current step. The 'To approve' filter and its count include moves at both steps. Each row shows whether the move is waiting for the Supervising Principal or Tax Operations. The row's address still shows the current mailing address.

### S13 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

On the client profile, while a move waits at either step, the mailing address card shows the current address as still in effect and says which role the move is waiting for. The address change card shows the flagged tax documents and the approvals completed so far. The move stops showing as pending only when both approvals are recorded and the new address has taken effect, and then the card shows the new address.

### S14 · modify · CAP-SEARCH-B06

The global search marks a client whose move is waiting at either approval step as waiting for someone.
