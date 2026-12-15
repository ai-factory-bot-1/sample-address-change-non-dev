---
requirement: REQ-1
title: Two approvals for moves to another state
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
items:
  - id: S01
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B03
    source: ai
    text: The system offers a Tax Operations role in the 'Acting as' picker
      alongside Advisor, Supervising Principal and Operations. It maps to one
      fixed fictional demo reviewer. That reviewer's name differs from the
      Supervising Principal's and from Operations' names. The top bar shows that
      name when the role is selected, and the choice is remembered like the
      other roles.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a valid role in the actor of write
      requests, and rejects any other unknown role as before.
  - id: S03
    change: add
    covers:
      - CAP-ROLES
    source: ai
    text: The Tax Operations role has no Operations approval powers, so it cannot
      approve account applications. The Operations role has no Tax Operations
      approval powers. Neither role can propose address changes.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B01
    source: ai
    text: When an Advisor submits an address change to another state, the system
      keeps the current mailing address in effect. It flags 'State tax residency
      certification' and 'State withholding election form', and holds the
      request for Supervising Principal approval first. Tax Operations approval
      follows. The existing record of who requested the change and when stays.
      Same-state changes stay immediate, with no approval and no flagged
      documents.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named Supervising Principal approves a pending move to another
      state, the system records that reviewer's name, role and approval time in
      the change history. It then hands the request to Tax Operations. The
      request stays pending and the current address stays in effect.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the distinct named Tax Operations reviewer approves a move that has
      the first approval, the system records that reviewer's name, role and
      approval time. It then makes the new address effective. The change history
      shows both approvals, each with name, role and time, in order, without
      rewriting earlier entries. The history retains the previous address, the
      new address, who made the change and when it took effect.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
      - CAP-ROLES-B06
    source: ai
    text: The system lets only the Supervising Principal approve a move at the first
      stage, and only the named Tax Operations reviewer approve at the second
      stage. It refuses an approval from the wrong role, from a person who is
      not the named reviewer for that stage, or from the same person as the
      first approver. It also refuses an approval out of order and a repeat
      approval. A refusal changes nothing in the request and adds no approval or
      history entry. If Tax Operations does not approve, the request stays
      pending and the current address stays in effect.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When the system refuses an approval, it explains why, such as wrong role,
      wrong reviewer, wrong order or already approved. The message, logs, links
      and analytics contain no client names, addresses or other personal data,
      and refer to records by ID only.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps refusing a second address change for a client while
      either approval stage is pending.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B05
      - CAP-CLIENTS-B10
    source: ai
    text: Each move-to-another-state change card shows two approval steps,
      Supervising Principal first and then Tax Operations, with each approver's
      name and time once approved. The flagged tax documents are shown to both
      reviewers. The card tells each viewer which role can act next. Only the
      role due to act sees the approve action, and other roles see a locked note
      naming the role that must act.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: "The clients API reports, for a client with an open move, which stage is
      waiting: the Supervising Principal or Tax Operations. Both stages count as
      pending. A client has no pending status once the second approval is
      recorded or after a same-state change."
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: On the Clients list, the pending count, the 'To approve' view and the
      'Address changes to approve' figure include moves at both stages. A move
      leaves them only after the second approval. The row shows whether the move
      waits for the Supervising Principal or Tax Operations. The summary note
      says 'waiting for you' to whichever role is due to act next and shows
      others the role it is with.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, while a move is open, the system shows the current
      effective address separately from the proposed address and keeps showing
      the flagged tax documents. The pending note says which role approves next.
      After the first approval it shows Tax Operations as next and the current
      address stays in effect. If Tax Operations cannot approve, the move still
      shows as pending. Only after the second approval does the mailing address
      show the new address.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The demo and test data for reviewers and clients is synthetic and
      fictional only.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B03

The system offers a Tax Operations role in the 'Acting as' picker alongside Advisor, Supervising Principal and Operations. It maps to one fixed fictional demo reviewer. That reviewer's name differs from the Supervising Principal's and from Operations' names. The top bar shows that name when the role is selected, and the choice is remembered like the other roles.

### S02 · modify · CAP-ROLES-B07

The system accepts Tax Operations as a valid role in the actor of write requests, and rejects any other unknown role as before.

### S03 · add · CAP-ROLES

The Tax Operations role has no Operations approval powers, so it cannot approve account applications. The Operations role has no Tax Operations approval powers. Neither role can propose address changes.

### S04 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

When an Advisor submits an address change to another state, the system keeps the current mailing address in effect. It flags 'State tax residency certification' and 'State withholding election form', and holds the request for Supervising Principal approval first. Tax Operations approval follows. The existing record of who requested the change and when stays. Same-state changes stay immediate, with no approval and no flagged documents.

### S05 · modify · CAP-ADDRESS-B03

When the named Supervising Principal approves a pending move to another state, the system records that reviewer's name, role and approval time in the change history. It then hands the request to Tax Operations. The request stays pending and the current address stays in effect.

### S06 · modify · CAP-ADDRESS-B03

When the distinct named Tax Operations reviewer approves a move that has the first approval, the system records that reviewer's name, role and approval time. It then makes the new address effective. The change history shows both approvals, each with name, role and time, in order, without rewriting earlier entries. The history retains the previous address, the new address, who made the change and when it took effect.

### S07 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06, CAP-ROLES-B06

The system lets only the Supervising Principal approve a move at the first stage, and only the named Tax Operations reviewer approve at the second stage. It refuses an approval from the wrong role, from a person who is not the named reviewer for that stage, or from the same person as the first approver. It also refuses an approval out of order and a repeat approval. A refusal changes nothing in the request and adds no approval or history entry. If Tax Operations does not approve, the request stays pending and the current address stays in effect.

### S08 · add · CAP-ADDRESS

When the system refuses an approval, it explains why, such as wrong role, wrong reviewer, wrong order or already approved. The message, logs, links and analytics contain no client names, addresses or other personal data, and refer to records by ID only.

### S09 · modify · CAP-ADDRESS-B09

The system keeps refusing a second address change for a client while either approval stage is pending.

### S10 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B05, CAP-CLIENTS-B10

Each move-to-another-state change card shows two approval steps, Supervising Principal first and then Tax Operations, with each approver's name and time once approved. The flagged tax documents are shown to both reviewers. The card tells each viewer which role can act next. Only the role due to act sees the approve action, and other roles see a locked note naming the role that must act.

### S11 · modify · CAP-CLIENTS-B01

The clients API reports, for a client with an open move, which stage is waiting: the Supervising Principal or Tax Operations. Both stages count as pending. A client has no pending status once the second approval is recorded or after a same-state change.

### S12 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

On the Clients list, the pending count, the 'To approve' view and the 'Address changes to approve' figure include moves at both stages. A move leaves them only after the second approval. The row shows whether the move waits for the Supervising Principal or Tax Operations. The summary note says 'waiting for you' to whichever role is due to act next and shows others the role it is with.

### S13 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

On the client profile, while a move is open, the system shows the current effective address separately from the proposed address and keeps showing the flagged tax documents. The pending note says which role approves next. After the first approval it shows Tax Operations as next and the current address stays in effect. If Tax Operations cannot approve, the move still shows as pending. Only after the second approval does the mailing address show the new address.

### S14 · add · CAP-ADDRESS

The demo and test data for reviewers and clients is synthetic and fictional only.
