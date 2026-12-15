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
    text: "The system holds a valid move to another state for two approvals in
      order: the Supervising Principal first, then Tax Operations. On submission
      the move waits for the Supervising Principal. The state tax residency
      certification and the state withholding election form are flagged for
      review. The client's current address stays in effect until both approvals
      are recorded, and the request history and the old and proposed addresses
      are kept."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B01
    source: ai
    text: Before submitting an address in another state, the advisor sees that the
      Supervising Principal approves first and Tax Operations approves second. A
      same-state change still takes effect at once with no approval and no
      flagged documents.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps refusing a second address change request for a client
      while a move is pending, whether it is waiting for the Supervising
      Principal or for Tax Operations. The advisor's change form stays locked
      during both steps.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The named demo Supervising Principal can review the current and proposed
      addresses and the flagged tax documents, then approve a move that is
      waiting at the first step. The approval does not make the address
      effective. The move then waits for Tax Operations and the current address
      stays in effect. Earlier history is kept and an entry is added with the
      reviewer's name, role and approval time.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses first-step approval from any role other than the
      Supervising Principal, and refuses it for a change that is not waiting at
      the first step. This includes a change waiting for Tax Operations and a
      change that is already effective. Each refusal explains why and leaves the
      request and the address unchanged. The change card shows the first-step
      approval option only to the Supervising Principal, and only while the
      change is waiting at that step.
  - id: S06
    change: modify
    covers:
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system adds Tax Operations as a role separate from Operations. It has
      its own named synthetic demo reviewer, distinct from the Supervising
      Principal and from the Operations user. The role works only as a demo
      role, with no sign-in and no verification of real identity.
  - id: S07
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B03
    source: ai
    text: The 'Acting as' picker offers Tax Operations alongside Advisor,
      Supervising Principal and Operations. The choice is remembered like the
      other roles, and the top bar shows the Tax Operations reviewer's name when
      it is chosen.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The Tax Operations reviewer can see the current and proposed addresses,
      the flagged tax documents and the recorded Supervising Principal approval.
      Once the Supervising Principal has approved, they can complete the tax
      review and approve the move. On approval the new address becomes
      effective, and the page shows that it is in effect.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses Tax Operations approval when the actor is not the Tax
      Operations role. It also refuses when the actor is the same named reviewer
      who gave the first approval, before the Supervising Principal has
      approved, and after the change has already taken effect. Each refusal
      explains why, and the record, history and current address stay unchanged.
      If Tax Operations does not approve, the move stays pending and the current
      address stays in effect.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations approves, the change history keeps all earlier
      entries. It records both approvers' names, roles and times, and who made
      the address effective and when. The old and new addresses are kept.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card progress steps show both approvals in order, Supervising
      Principal then Tax Operations, and then the address taking effect. The
      step waiting for a person is the current one, and each approval step shows
      who approved it once done. The card is shown as waiting during both
      approval steps.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-SEARCH-B06
    source: ai
    text: A client with a move waiting at either approval step is treated as having
      a pending change. The client list API, the Clients list status, the 'to
      approve' count, filter and subtitle, the client page mailing address note,
      and the search palette waiting marker all keep showing it as pending until
      both approvals are recorded. Where these say who the change is waiting
      for, they name the Supervising Principal at the first step and Tax
      Operations at the second.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The confirmation toast and page notice after a first-step approval say
      that the move now waits for Tax Operations and that the current address
      stays in effect. After the final approval they say that the new address is
      effective.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a valid move to another state for two approvals in order: the Supervising Principal first, then Tax Operations. On submission the move waits for the Supervising Principal. The state tax residency certification and the state withholding election form are flagged for review. The client's current address stays in effect until both approvals are recorded, and the request history and the old and proposed addresses are kept.

### S02 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B01

Before submitting an address in another state, the advisor sees that the Supervising Principal approves first and Tax Operations approves second. A same-state change still takes effect at once with no approval and no flagged documents.

### S03 · modify · CAP-ADDRESS-B09

The system keeps refusing a second address change request for a client while a move is pending, whether it is waiting for the Supervising Principal or for Tax Operations. The advisor's change form stays locked during both steps.

### S04 · modify · CAP-ADDRESS-B03

The named demo Supervising Principal can review the current and proposed addresses and the flagged tax documents, then approve a move that is waiting at the first step. The approval does not make the address effective. The move then waits for Tax Operations and the current address stays in effect. Earlier history is kept and an entry is added with the reviewer's name, role and approval time.

### S05 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses first-step approval from any role other than the Supervising Principal, and refuses it for a change that is not waiting at the first step. This includes a change waiting for Tax Operations and a change that is already effective. Each refusal explains why and leaves the request and the address unchanged. The change card shows the first-step approval option only to the Supervising Principal, and only while the change is waiting at that step.

### S06 · modify · CAP-ROLES-B05, CAP-ROLES-B07

The system adds Tax Operations as a role separate from Operations. It has its own named synthetic demo reviewer, distinct from the Supervising Principal and from the Operations user. The role works only as a demo role, with no sign-in and no verification of real identity.

### S07 · modify · CAP-ROLES-B01, CAP-ROLES-B03

The 'Acting as' picker offers Tax Operations alongside Advisor, Supervising Principal and Operations. The choice is remembered like the other roles, and the top bar shows the Tax Operations reviewer's name when it is chosen.

### S08 · add · CAP-ADDRESS

The Tax Operations reviewer can see the current and proposed addresses, the flagged tax documents and the recorded Supervising Principal approval. Once the Supervising Principal has approved, they can complete the tax review and approve the move. On approval the new address becomes effective, and the page shows that it is in effect.

### S09 · add · CAP-ADDRESS

The system refuses Tax Operations approval when the actor is not the Tax Operations role. It also refuses when the actor is the same named reviewer who gave the first approval, before the Supervising Principal has approved, and after the change has already taken effect. Each refusal explains why, and the record, history and current address stay unchanged. If Tax Operations does not approve, the move stays pending and the current address stays in effect.

### S10 · add · CAP-ADDRESS

When Tax Operations approves, the change history keeps all earlier entries. It records both approvers' names, roles and times, and who made the address effective and when. The old and new addresses are kept.

### S11 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card progress steps show both approvals in order, Supervising Principal then Tax Operations, and then the address taking effect. The step waiting for a person is the current one, and each approval step shows who approved it once done. The card is shown as waiting during both approval steps.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06

A client with a move waiting at either approval step is treated as having a pending change. The client list API, the Clients list status, the 'to approve' count, filter and subtitle, the client page mailing address note, and the search palette waiting marker all keep showing it as pending until both approvals are recorded. Where these say who the change is waiting for, they name the Supervising Principal at the first step and Tax Operations at the second.

### S13 · modify · CAP-ADDRESS-B13

The confirmation toast and page notice after a first-step approval say that the move now waits for Tax Operations and that the current address stays in effect. After the final approval they say that the new address is effective.
