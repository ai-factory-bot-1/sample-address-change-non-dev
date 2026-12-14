---
requirement: REQ-1
title: Two approvals for an out-of-state address change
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
    source: ai
    text: "The 'Acting as' picker offers four roles: Advisor, Supervising Principal,
      Operations and Tax Operations."
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: Choosing Tax Operations shows one fixed named person in the top bar, the
      same name every time, in the same way the other roles each show their
      person.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: A write request whose actor has the Tax Operations role is accepted as a
      known role.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: "A move to another state keeps the same-state path: a move within the same
      state still takes effect at once, with no approval step and no flagged
      documents."
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: A move to another state is accepted and held. It waits for the Supervising
      Principal to approve and then for Tax Operations to approve. The current
      address stays in effect until both have approved, and the two state tax
      documents stay flagged.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The change records the advisor who asked for it and that they entered it
      in the app, with the time of the request, and its history starts with that
      request.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before submitting a move to another state, the advisor is told that it
      needs Supervising Principal approval and then Tax Operations approval
      before it takes effect.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: For a move to another state, the change's steps show a Supervising
      Principal approval step followed by a Tax Operations approval step, and
      then the in-effect step. The step waiting for a person is the current one,
      captioned for whoever must act. A same-state change still shows no
      approval step.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: Each approval that has been given shows the approver's name, role and time
      on the change card.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: The tax documents that may be affected stay listed on the change card
      until the change is effective or refused.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a move to another state, the change
      moves on to waiting for Tax Operations. The client's current address stays
      in effect, and the approval response and the page notice say the change
      waits for Tax Operations, not that the new address is effective.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The Supervising Principal's approval is appended to the change history
      with the approver's name, role and time. Every earlier entry is kept as it
      was, and no entry saying the address is effective is added yet.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The locked note on a pending change names the role it is waiting for,
      Supervising Principal or Tax Operations. The approve and refuse controls
      are shown only to that role, and other roles get the locked note with no
      controls.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: Approving or refusing a change that is not waiting for the acting role is
      refused as a conflict. The Supervising Principal cannot approve a change
      that is waiting for Tax Operations.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations approves a change that is waiting for it. The proposed
      address becomes the client's effective mailing address, the change is
      complete, and the change card shows the new address.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses an approval by anyone without the Tax Operations role,
      on the server every time, and nothing changes.
  - id: S17
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses the Tax Operations approval when it would be given by
      the same person who gave the Supervising Principal approval, and nothing
      changes.
  - id: S18
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations can refuse a change that is waiting for it. The refusal
      requires a reason of 1 to 200 characters, and the change card asks for
      that reason.
  - id: S19
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a refusal that has no reason or a reason longer than
      200 characters, shows a message next to the reason field, and nothing
      changes.
  - id: S20
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A refusal leaves the client's current address in effect and the change no
      longer waits for anyone. The refused request, the reason, and who refused
      with their role and time stay in the change history, and every earlier
      entry is kept.
  - id: S21
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: The refused change card shows the refusal reason, so the advisor can see
      what to correct.
  - id: S22
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: A refused change is no longer waiting, so the advisor can propose a new
      change for the same client straight away, and the earlier refused change
      stays in the history.
  - id: S23
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: A client is marked as having a change waiting for approval while the
      change waits for the Supervising Principal or for Tax Operations. A client
      whose change is effective or refused is not marked.
  - id: S24
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The 'Address changes to approve' note reads 'Waiting for you' when the
      acting role is the one the waiting changes need. Otherwise it names the
      role they are with, Supervising Principal or Tax Operations.
---

# REQ-1: Two approvals for an out-of-state address change

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The 'Acting as' picker offers four roles: Advisor, Supervising Principal, Operations and Tax Operations.

### S02 · modify · CAP-ROLES-B05

Choosing Tax Operations shows one fixed named person in the top bar, the same name every time, in the same way the other roles each show their person.

### S03 · modify · CAP-ROLES-B07

A write request whose actor has the Tax Operations role is accepted as a known role.

### S04 · modify · CAP-ADDRESS-B01

A move to another state keeps the same-state path: a move within the same state still takes effect at once, with no approval step and no flagged documents.

### S05 · modify · CAP-ADDRESS-B02

A move to another state is accepted and held. It waits for the Supervising Principal to approve and then for Tax Operations to approve. The current address stays in effect until both have approved, and the two state tax documents stay flagged.

### S06 · modify · CAP-ADDRESS-B02

The change records the advisor who asked for it and that they entered it in the app, with the time of the request, and its history starts with that request.

### S07 · modify · CAP-ADDRESS-B11

Before submitting a move to another state, the advisor is told that it needs Supervising Principal approval and then Tax Operations approval before it takes effect.

### S08 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

For a move to another state, the change's steps show a Supervising Principal approval step followed by a Tax Operations approval step, and then the in-effect step. The step waiting for a person is the current one, captioned for whoever must act. A same-state change still shows no approval step.

### S09 · modify · CAP-ADDRESS-B12

Each approval that has been given shows the approver's name, role and time on the change card.

### S10 · modify · CAP-ADDRESS-B12

The tax documents that may be affected stay listed on the change card until the change is effective or refused.

### S11 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a move to another state, the change moves on to waiting for Tax Operations. The client's current address stays in effect, and the approval response and the page notice say the change waits for Tax Operations, not that the new address is effective.

### S12 · modify · CAP-ADDRESS-B03

The Supervising Principal's approval is appended to the change history with the approver's name, role and time. Every earlier entry is kept as it was, and no entry saying the address is effective is added yet.

### S13 · modify · CAP-ADDRESS-B05

The locked note on a pending change names the role it is waiting for, Supervising Principal or Tax Operations. The approve and refuse controls are shown only to that role, and other roles get the locked note with no controls.

### S14 · modify · CAP-ADDRESS-B06

Approving or refusing a change that is not waiting for the acting role is refused as a conflict. The Supervising Principal cannot approve a change that is waiting for Tax Operations.

### S15 · add · CAP-ADDRESS

Tax Operations approves a change that is waiting for it. The proposed address becomes the client's effective mailing address, the change is complete, and the change card shows the new address.

### S16 · add · CAP-ADDRESS

The system refuses an approval by anyone without the Tax Operations role, on the server every time, and nothing changes.

### S17 · add · CAP-ADDRESS

The system refuses the Tax Operations approval when it would be given by the same person who gave the Supervising Principal approval, and nothing changes.

### S18 · add · CAP-ADDRESS

Tax Operations can refuse a change that is waiting for it. The refusal requires a reason of 1 to 200 characters, and the change card asks for that reason.

### S19 · add · CAP-ADDRESS

The system refuses a refusal that has no reason or a reason longer than 200 characters, shows a message next to the reason field, and nothing changes.

### S20 · add · CAP-ADDRESS

A refusal leaves the client's current address in effect and the change no longer waits for anyone. The refused request, the reason, and who refused with their role and time stay in the change history, and every earlier entry is kept.

### S21 · modify · CAP-ADDRESS-B12

The refused change card shows the refusal reason, so the advisor can see what to correct.

### S22 · modify · CAP-ADDRESS-B09

A refused change is no longer waiting, so the advisor can propose a new change for the same client straight away, and the earlier refused change stays in the history.

### S23 · modify · CAP-CLIENTS-B01

A client is marked as having a change waiting for approval while the change waits for the Supervising Principal or for Tax Operations. A client whose change is effective or refused is not marked.

### S24 · modify · CAP-CLIENTS-B02

The 'Address changes to approve' note reads 'Waiting for you' when the acting role is the one the waiting changes need. Otherwise it names the role they are with, Supervising Principal or Tax Operations.
