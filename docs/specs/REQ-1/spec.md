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
    text: "The system holds a move to another state as pending and requires two
      approvals in order: the Supervising Principal first, then Tax Operations.
      The state tax residency certification and the state withholding election
      form stay flagged for review, and the client's current mailing address
      stays in effect until both approvals are recorded."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system keeps the pending move waiting after the Supervising Principal
      approves, with the current mailing address still in effect. Only the Tax
      Operations demo reviewer's approval makes the new address effective. Each
      approval is appended to the change history in order, with the reviewer's
      name, role and approval time. Once Tax Operations approves, the history
      also shows the previous address, the new address, the time the change took
      effect and who made the change. Earlier history entries are never
      overwritten.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only the named demo reviewer for the current step approve
      a pending move. The Supervising Principal is the reviewer for the first
      step and the Tax Operations demo reviewer for the second. Anyone else,
      including Operations, is refused, and so is an approval that is early or
      repeated. A refused approval gives a reason, leaves the mailing address
      unchanged and adds nothing to the history. The page shows no approve
      action to roles that cannot approve the current step, and shows why
      approval is unavailable.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps refusing a second address change request for a client
      while a move to another state is open at either approval stage. If Tax
      Operations does not approve, the move stays pending.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B13
    source: ai
    text: The system shows the pre-submit hint and the post-submit notice for a move
      to another state so that they say the move needs a Supervising Principal
      approval and then a Tax Operations approval. The current address stays
      effective until then. Same-state updates keep their current hint and
      notice.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows each move to another state as a card with two ordered
      approval steps, Supervising Principal and then Tax Operations, plus the
      step that is waiting. The card shows whose approval is next and that the
      current address remains in effect while the move is pending. Each
      completed approval shows the reviewer's name, role and approval time, in
      order. The flagged tax documents stay visible. A same-state change still
      has no approval step.
  - id: S07
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system adds Tax Operations to the 'Acting as' picker as a role
      separate from Operations. It has its own named synthetic demo reviewer,
      different from the Supervising Principal's and everyone else's. There is
      no sign-in, and nothing claims that two different real people approved.
  - id: S08
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: The system's role-based refusal also covers the Tax Operations role. An
      action that needs Tax Operations is refused for any other role, including
      Operations, with a message that names the needed role.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: "The system reports, for each client with a pending move, which approval
      it is waiting for: the Supervising Principal or Tax Operations. A client
      whose move has both approvals recorded and is effective has no pending
      status."
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: The client list shows on each pending row whether the move is waiting for
      the Supervising Principal or for Tax Operations. The row shows no pending
      state once both approvals are recorded and the new address is in effect.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients summary and subtitle count moves waiting at either stage. They
      show how many are waiting for the Supervising Principal and how many for
      Tax Operations. The summary note does not say 'Waiting for you' for a
      viewer who is not the reviewer for that stage. A move that is fully
      approved is no longer counted as pending.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The 'To approve' filter is available to Advisors, Supervising Principals
      and Tax Operations. It shows clients with a move waiting for either
      approval and hides clients whose move is fully approved.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client list and the client page show the current mailing address while
      either approval is outstanding, even when Tax Operations cannot approve.
      The pending note on the page says which approval is next. After both
      approvals, they show the new address.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-CLIENTS-B01
    source: ai
    text: The system keeps updates within the same state effective immediately,
      without approval. They are not counted as pending in the client list, and
      the list behavior for them stays the same.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a move to another state as pending and requires two approvals in order: the Supervising Principal first, then Tax Operations. The state tax residency certification and the state withholding election form stay flagged for review, and the client's current mailing address stays in effect until both approvals are recorded.

### S02 · modify · CAP-ADDRESS-B03

The system keeps the pending move waiting after the Supervising Principal approves, with the current mailing address still in effect. Only the Tax Operations demo reviewer's approval makes the new address effective. Each approval is appended to the change history in order, with the reviewer's name, role and approval time. Once Tax Operations approves, the history also shows the previous address, the new address, the time the change took effect and who made the change. Earlier history entries are never overwritten.

### S03 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only the named demo reviewer for the current step approve a pending move. The Supervising Principal is the reviewer for the first step and the Tax Operations demo reviewer for the second. Anyone else, including Operations, is refused, and so is an approval that is early or repeated. A refused approval gives a reason, leaves the mailing address unchanged and adds nothing to the history. The page shows no approve action to roles that cannot approve the current step, and shows why approval is unavailable.

### S04 · modify · CAP-ADDRESS-B09

The system keeps refusing a second address change request for a client while a move to another state is open at either approval stage. If Tax Operations does not approve, the move stays pending.

### S05 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B13

The system shows the pre-submit hint and the post-submit notice for a move to another state so that they say the move needs a Supervising Principal approval and then a Tax Operations approval. The current address stays effective until then. Same-state updates keep their current hint and notice.

### S06 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows each move to another state as a card with two ordered approval steps, Supervising Principal and then Tax Operations, plus the step that is waiting. The card shows whose approval is next and that the current address remains in effect while the move is pending. Each completed approval shows the reviewer's name, role and approval time, in order. The flagged tax documents stay visible. A same-state change still has no approval step.

### S07 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system adds Tax Operations to the 'Acting as' picker as a role separate from Operations. It has its own named synthetic demo reviewer, different from the Supervising Principal's and everyone else's. There is no sign-in, and nothing claims that two different real people approved.

### S08 · modify · CAP-ROLES-B06

The system's role-based refusal also covers the Tax Operations role. An action that needs Tax Operations is refused for any other role, including Operations, with a message that names the needed role.

### S09 · modify · CAP-CLIENTS-B01

The system reports, for each client with a pending move, which approval it is waiting for: the Supervising Principal or Tax Operations. A client whose move has both approvals recorded and is effective has no pending status.

### S10 · modify · CAP-CLIENTS-B03

The client list shows on each pending row whether the move is waiting for the Supervising Principal or for Tax Operations. The row shows no pending state once both approvals are recorded and the new address is in effect.

### S11 · modify · CAP-CLIENTS-B02

The Clients summary and subtitle count moves waiting at either stage. They show how many are waiting for the Supervising Principal and how many for Tax Operations. The summary note does not say 'Waiting for you' for a viewer who is not the reviewer for that stage. A move that is fully approved is no longer counted as pending.

### S12 · modify · CAP-CLIENTS-B04

The 'To approve' filter is available to Advisors, Supervising Principals and Tax Operations. It shows clients with a move waiting for either approval and hides clients whose move is fully approved.

### S13 · modify · CAP-CLIENTS-B09

The client list and the client page show the current mailing address while either approval is outstanding, even when Tax Operations cannot approve. The pending note on the page says which approval is next. After both approvals, they show the new address.

### S14 · modify · CAP-ADDRESS-B01, CAP-CLIENTS-B01

The system keeps updates within the same state effective immediately, without approval. They are not counted as pending in the client list, and the list behavior for them stays the same.
