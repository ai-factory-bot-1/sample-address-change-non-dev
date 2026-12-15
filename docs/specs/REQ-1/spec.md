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
    text: The system holds an address change that moves the client to another state
      as waiting for the Supervising Principal. It flags the state tax residency
      certification and the state withholding election form for review. The
      client's current mailing address stays in effect. A change within the same
      state still takes effect at once with no approval. A same-state change
      keeps the existing behavior and never counts as pending.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named demo Supervising Principal approves a pending move, the
      system records it as the first of two approvals. The move stays pending
      and now waits for Tax Operations. The current mailing address stays in
      effect, and the page says Tax Operations is next, not that the address has
      changed. The change history gets a new entry with the Principal's name,
      role and approval time. No earlier entry is altered, and the previous and
      proposed addresses are kept. No effective time is recorded at this step.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses the first approval unless the actor is acting as
      Supervising Principal. It also refuses it when the change is no longer
      waiting for the Principal, such as when the Principal has already approved
      it or it is already effective. A refused attempt leaves the change and the
      current address as they were. The explanation does not contain client
      personal data.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: After the Supervising Principal has approved, the system lets the named
      demo Tax Operations reviewer review the flagged tax documents and give the
      second approval. Only then does the new address become effective and show
      as the current mailing address. The history keeps both approvals in order,
      each with the reviewer's name, role and approval time. It also records
      when the address took effect and the Tax Operations reviewer whose final
      approval made it effective. Earlier history entries, the previous address
      and the new address are kept unchanged.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "The system refuses the second approval in each of these cases: before the
      Principal has approved, a repeat approval, an actor in any other role
      (including Operations), and the same demo reviewer giving both approvals.
      When it refuses, the move stays pending and the current address stays in
      effect. The explanation does not contain client personal data. Client
      personal data is kept out of logs, links and tracking."
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address change request for a client while an
      approval is pending at either stage, whether it waits for the Supervising
      Principal or for Tax Operations. The form is locked while a change is
      pending. The existing address checks still apply, and only an Advisor can
      propose a change.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: The address change card for a move to another state shows both approvals
      as separate steps, Supervising Principal and then Tax Operations, before
      the address is in effect. The step waiting for a person is the current
      one, and it names which reviewer is next. The history shows each approval
      with the reviewer's name, role and time. The status shown while waiting
      says which reviewer the move waits for. A same-state change still has no
      approval steps.
  - id: S08
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a role in the 'Acting as' picker,
      separate from Operations and without sign-in. Tax Operations has its own
      fixed demo user, who is different from the demo Supervising Principal and
      the demo Operations user. The top bar shows that user's name and initials
      when the role is chosen. The system saves the choice like the other roles.
      The API accepts Tax Operations as a valid actor role in write requests.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a pending change status for a client whose
      move waits for either the Supervising Principal or Tax Operations. The
      status tells the two stages apart. The client has no pending status once
      the move takes effect, and a same-state change never counts as pending.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: On the Clients page, a row with a pending move shows whether the
      Supervising Principal or Tax Operations is next. The 'To approve' filter
      and its count include moves waiting at either stage. The 'Address changes
      to approve' count and the page subtitle include both stages. The note on
      the count does not imply that every pending change waits for the same
      role. The pending indication is removed only once the move takes effect.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client page keeps showing the current mailing address while a move is
      pending at either stage. The note on the Mailing address card says the
      change is waiting and names which reviewer is next. The change card shows
      the flagged tax documents and the steps for both approvals. When the final
      approval is recorded, the card shows the new address as the current
      mailing address.
  - id: S12
    change: modify
    covers:
      - CAP-SEARCH-B06
    source: ai
    text: The global search marks a client as waiting for someone when its address
      change is pending at either stage.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds an address change that moves the client to another state as waiting for the Supervising Principal. It flags the state tax residency certification and the state withholding election form for review. The client's current mailing address stays in effect. A change within the same state still takes effect at once with no approval. A same-state change keeps the existing behavior and never counts as pending.

### S02 · modify · CAP-ADDRESS-B03

When the named demo Supervising Principal approves a pending move, the system records it as the first of two approvals. The move stays pending and now waits for Tax Operations. The current mailing address stays in effect, and the page says Tax Operations is next, not that the address has changed. The change history gets a new entry with the Principal's name, role and approval time. No earlier entry is altered, and the previous and proposed addresses are kept. No effective time is recorded at this step.

### S03 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses the first approval unless the actor is acting as Supervising Principal. It also refuses it when the change is no longer waiting for the Principal, such as when the Principal has already approved it or it is already effective. A refused attempt leaves the change and the current address as they were. The explanation does not contain client personal data.

### S04 · add · CAP-ADDRESS

After the Supervising Principal has approved, the system lets the named demo Tax Operations reviewer review the flagged tax documents and give the second approval. Only then does the new address become effective and show as the current mailing address. The history keeps both approvals in order, each with the reviewer's name, role and approval time. It also records when the address took effect and the Tax Operations reviewer whose final approval made it effective. Earlier history entries, the previous address and the new address are kept unchanged.

### S05 · add · CAP-ADDRESS

The system refuses the second approval in each of these cases: before the Principal has approved, a repeat approval, an actor in any other role (including Operations), and the same demo reviewer giving both approvals. When it refuses, the move stays pending and the current address stays in effect. The explanation does not contain client personal data. Client personal data is kept out of logs, links and tracking.

### S06 · modify · CAP-ADDRESS-B09

The system refuses a new address change request for a client while an approval is pending at either stage, whether it waits for the Supervising Principal or for Tax Operations. The form is locked while a change is pending. The existing address checks still apply, and only an Advisor can propose a change.

### S07 · modify · CAP-ADDRESS-B12

The address change card for a move to another state shows both approvals as separate steps, Supervising Principal and then Tax Operations, before the address is in effect. The step waiting for a person is the current one, and it names which reviewer is next. The history shows each approval with the reviewer's name, role and time. The status shown while waiting says which reviewer the move waits for. A same-state change still has no approval steps.

### S08 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a role in the 'Acting as' picker, separate from Operations and without sign-in. Tax Operations has its own fixed demo user, who is different from the demo Supervising Principal and the demo Operations user. The top bar shows that user's name and initials when the role is chosen. The system saves the choice like the other roles. The API accepts Tax Operations as a valid actor role in write requests.

### S09 · modify · CAP-CLIENTS-B01

The client list API reports a pending change status for a client whose move waits for either the Supervising Principal or Tax Operations. The status tells the two stages apart. The client has no pending status once the move takes effect, and a same-state change never counts as pending.

### S10 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

On the Clients page, a row with a pending move shows whether the Supervising Principal or Tax Operations is next. The 'To approve' filter and its count include moves waiting at either stage. The 'Address changes to approve' count and the page subtitle include both stages. The note on the count does not imply that every pending change waits for the same role. The pending indication is removed only once the move takes effect.

### S11 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client page keeps showing the current mailing address while a move is pending at either stage. The note on the Mailing address card says the change is waiting and names which reviewer is next. The change card shows the flagged tax documents and the steps for both approvals. When the final approval is recorded, the card shows the new address as the current mailing address.

### S12 · modify · CAP-SEARCH-B06

The global search marks a client as waiting for someone when its address change is pending at either stage.
