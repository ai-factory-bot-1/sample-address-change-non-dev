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
      - CAP-ROLES-B01
      - CAP-ROLES-B03
      - CAP-ROLES-B05
    source: ai
    text: The system offers Tax Operations as a role in the 'Acting as' picker,
      alongside Advisor, Supervising Principal and Operations. It maps to one
      distinct, named synthetic demo reviewer who is a different person from the
      Supervising Principal demo user. The role is saved and restored like the
      other roles.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a known role in the actor of write
      requests. Tax Operations is separate from Operations and has none of
      Operations' permissions, such as approving account applications. A refusal
      for the wrong role names the role that is needed.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "When an advisor submits a move to another state, the system keeps the
      current mailing address in effect and flags 'State tax residency
      certification' and 'State withholding election form'. The move waits for
      two ordered approvals: first the Supervising Principal, then Tax
      Operations. The advisor's request is kept in the change history."
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the named Supervising Principal give the first
      approval. It records that approval in the change history with the
      reviewer's name, role and time. The move then waits for Tax Operations,
      and the current address stays in effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets only a different named reviewer acting as Tax Operations
      give the second approval, after the first approval is recorded. The
      reviewer sees the flagged documents when approving. When the second
      approval is recorded, the new address becomes the client's current
      address. The history keeps the previous address, the new address, the
      effective time and who made the change, in order with both approvals and
      the original request record.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval from the wrong role, from the same reviewer
      who gave the first approval, out of order (Tax Operations before the
      Supervising Principal), or for a change that is already completed. The
      refusal explains why and contains no personal data. It adds no approval
      entry to the history and does not change the address. If Tax Operations
      cannot approve, the move stays pending and the current address stays in
      effect.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-ADDRESS-B01
    source: ai
    text: The system keeps allowing only one pending address change per client, and
      refuses another change while the move is waiting at either approval stage.
      Moves within the same state still take effect immediately without approval
      and are never pending.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The client profile shows each move to another state with its flagged
      documents and two approval steps (Supervising Principal, then Tax
      Operations). Each step shows whether it is done, with the reviewer's name,
      role and time, or is current. A step is described as needing the viewer
      only when the move is at that viewer's step. The pre-submit hint says that
      a move to another state needs both approvals. No sensitive identifiers are
      shown in the tax review.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client profile's mailing address card shows the current address, with
      a note that the change is pending, until both approvals are recorded.
      After that it shows the new address and no pending note.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports for each client with a pending move whether it
      is waiting for the Supervising Principal or for Tax Operations. A client
      has no pending marker once both approvals are recorded and after a
      same-state change.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B06
    source: ai
    text: The client list shows for each pending move whether it is waiting for the
      Supervising Principal or for Tax Operations. Pending moves at both stages
      count in 'Address changes to approve' and appear under the 'To approve'
      filter, even if Tax Operations cannot approve. The summary note says the
      move is waiting for the viewer only when the move is at that viewer's
      step, and otherwise says who it is with. Account numbers stay masked to
      the last four digits. Opening a client from the list shows the profile and
      its change history without changing them. Links and error messages contain
      no client personal data.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B05

The system offers Tax Operations as a role in the 'Acting as' picker, alongside Advisor, Supervising Principal and Operations. It maps to one distinct, named synthetic demo reviewer who is a different person from the Supervising Principal demo user. The role is saved and restored like the other roles.

### S02 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system accepts Tax Operations as a known role in the actor of write requests. Tax Operations is separate from Operations and has none of Operations' permissions, such as approving account applications. A refusal for the wrong role names the role that is needed.

### S03 · modify · CAP-ADDRESS-B02

When an advisor submits a move to another state, the system keeps the current mailing address in effect and flags 'State tax residency certification' and 'State withholding election form'. The move waits for two ordered approvals: first the Supervising Principal, then Tax Operations. The advisor's request is kept in the change history.

### S04 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05

The system lets only the named Supervising Principal give the first approval. It records that approval in the change history with the reviewer's name, role and time. The move then waits for Tax Operations, and the current address stays in effect.

### S05 · modify · CAP-ADDRESS-B03

The system lets only a different named reviewer acting as Tax Operations give the second approval, after the first approval is recorded. The reviewer sees the flagged documents when approving. When the second approval is recorded, the new address becomes the client's current address. The history keeps the previous address, the new address, the effective time and who made the change, in order with both approvals and the original request record.

### S06 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses an approval from the wrong role, from the same reviewer who gave the first approval, out of order (Tax Operations before the Supervising Principal), or for a change that is already completed. The refusal explains why and contains no personal data. It adds no approval entry to the history and does not change the address. If Tax Operations cannot approve, the move stays pending and the current address stays in effect.

### S07 · modify · CAP-ADDRESS-B09, CAP-ADDRESS-B01

The system keeps allowing only one pending address change per client, and refuses another change while the move is waiting at either approval stage. Moves within the same state still take effect immediately without approval and are never pending.

### S08 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12, CAP-CLIENTS-B10

The client profile shows each move to another state with its flagged documents and two approval steps (Supervising Principal, then Tax Operations). Each step shows whether it is done, with the reviewer's name, role and time, or is current. A step is described as needing the viewer only when the move is at that viewer's step. The pre-submit hint says that a move to another state needs both approvals. No sensitive identifiers are shown in the tax review.

### S09 · modify · CAP-CLIENTS-B09

The client profile's mailing address card shows the current address, with a note that the change is pending, until both approvals are recorded. After that it shows the new address and no pending note.

### S10 · modify · CAP-CLIENTS-B01

The client list API reports for each client with a pending move whether it is waiting for the Supervising Principal or for Tax Operations. A client has no pending marker once both approvals are recorded and after a same-state change.

### S11 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B06

The client list shows for each pending move whether it is waiting for the Supervising Principal or for Tax Operations. Pending moves at both stages count in 'Address changes to approve' and appear under the 'To approve' filter, even if Tax Operations cannot approve. The summary note says the move is waiting for the viewer only when the move is at that viewer's step, and otherwise says who it is with. Account numbers stay masked to the last four digits. Opening a client from the list shows the profile and its change history without changing them. Links and error messages contain no client personal data.
