---
requirement: REQ-1
title: Two approvals for out-of-state address changes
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
    text: The Acting as picker offers Tax Operations as a fourth choice, alongside
      Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: When Tax Operations is selected, the top bar shows the fixed demo person
      for that role, with that person's name and initials.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B09
    source: ai
    text: Tax Operations, like Supervising Principal and Operations, cannot propose
      an address change; on a client page it sees the note that an Advisor is
      required instead of the address-change form.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B10
    source: ai
    text: "Only the role required for a pending address change's current approval
      stage can approve it: the Supervising Principal for the first stage and
      Tax Operations for the second. Users with any other role see a note naming
      the required approver instead of the approval control."
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: An out-of-state change that is waiting for approval is approved by the
      Supervising Principal first and then by Tax Operations; it takes effect
      only after both approvals, and the state tax documents stay flagged until
      then.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal approves a pending out-of-state change, the
      approval is recorded in the change history with the approver's name, role
      and time, and the change stays waiting for Tax Operations. The new address
      does not become effective and the current address stays in effect.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations approves an out-of-state change that has the
      Supervising Principal's approval, the proposed address becomes the
      client's effective address, the change is marked effective, and the Tax
      Operations approval and the address-effective event are appended to its
      history with the approver's name, role and time.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The approval API refuses an approval from any actor without the role
      required for the change's current stage, returning a forbidden error, and
      does not apply the change.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "The same person cannot give both approvals of an out-of-state change:
      when the person who gave the Supervising Principal approval tries to give
      the Tax Operations approval, it is not accepted, the change stays waiting,
      and that person sees a short message saying so."
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The progress steps of an out-of-state change show Supervising Principal
      approval first and Tax Operations approval second, and same-state changes
      show neither step.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Someone acting as Tax Operations can refuse an out-of-state change that is
      waiting for the Tax Operations approval. The refuse control is offered
      only to Tax Operations, and the approval API refuses a refusal from any
      other role every time, with a forbidden error, even when called directly.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A refusal requires a reason of at most 200 characters. An empty reason or
      one longer than 200 characters is rejected with a message on the reason
      field, and the entered reason stays in the field so it can be corrected.
  - id: S13
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A refusal collects only the reason text and no other information about the
      client.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "A refusal rejects the change outright: the client keeps the address they
      have now, the proposed address is never applied, the change is no longer
      waiting for approval, and nothing else about the client changes."
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A refusal is recorded in the change history with the reason, the refusing
      person's name, their role and the time.
  - id: S16
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: Each address-change card shows the reason and the refusal once a change
      has been refused.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: Once a change has been refused, the client has nothing waiting, so an
      Advisor can propose a new address change at once. The form's waiting note
      says another change can be requested after approval or refusal.
  - id: S18
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a new address change is proposed after a refusal, the refused change
      stays in the client's history unchanged, with its reason, the refuser's
      name, role and time, and it is not removed or edited.
  - id: S19
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: An out-of-state change proposed after a refusal is listed as the client's
      newest change and must receive the Supervising Principal approval and then
      the Tax Operations approval before its address takes effect.
  - id: S20
    change: modify
    covers:
      - CAP-ROLES-B12
      - CAP-CLIENTS-B02
    source: ai
    text: The approval count on the Clients summary describes a change waiting for
      Tax Operations as waiting for the user when the user is acting as Tax
      Operations, and as with Tax Operations for other roles.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The Acting as picker offers Tax Operations as a fourth choice, alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

When Tax Operations is selected, the top bar shows the fixed demo person for that role, with that person's name and initials.

### S03 · modify · CAP-ROLES-B09

Tax Operations, like Supervising Principal and Operations, cannot propose an address change; on a client page it sees the note that an Advisor is required instead of the address-change form.

### S04 · modify · CAP-ROLES-B10

Only the role required for a pending address change's current approval stage can approve it: the Supervising Principal for the first stage and Tax Operations for the second. Users with any other role see a note naming the required approver instead of the approval control.

### S05 · modify · CAP-ADDRESS-B02

An out-of-state change that is waiting for approval is approved by the Supervising Principal first and then by Tax Operations; it takes effect only after both approvals, and the state tax documents stay flagged until then.

### S06 · modify · CAP-ADDRESS-B03

When the Supervising Principal approves a pending out-of-state change, the approval is recorded in the change history with the approver's name, role and time, and the change stays waiting for Tax Operations. The new address does not become effective and the current address stays in effect.

### S07 · add · CAP-ADDRESS

When Tax Operations approves an out-of-state change that has the Supervising Principal's approval, the proposed address becomes the client's effective address, the change is marked effective, and the Tax Operations approval and the address-effective event are appended to its history with the approver's name, role and time.

### S08 · modify · CAP-ADDRESS-B05

The approval API refuses an approval from any actor without the role required for the change's current stage, returning a forbidden error, and does not apply the change.

### S09 · add · CAP-ADDRESS

The same person cannot give both approvals of an out-of-state change: when the person who gave the Supervising Principal approval tries to give the Tax Operations approval, it is not accepted, the change stays waiting, and that person sees a short message saying so.

### S10 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The progress steps of an out-of-state change show Supervising Principal approval first and Tax Operations approval second, and same-state changes show neither step.

### S11 · add · CAP-ADDRESS

Someone acting as Tax Operations can refuse an out-of-state change that is waiting for the Tax Operations approval. The refuse control is offered only to Tax Operations, and the approval API refuses a refusal from any other role every time, with a forbidden error, even when called directly.

### S12 · add · CAP-ADDRESS

A refusal requires a reason of at most 200 characters. An empty reason or one longer than 200 characters is rejected with a message on the reason field, and the entered reason stays in the field so it can be corrected.

### S13 · add · CAP-ADDRESS

A refusal collects only the reason text and no other information about the client.

### S14 · add · CAP-ADDRESS

A refusal rejects the change outright: the client keeps the address they have now, the proposed address is never applied, the change is no longer waiting for approval, and nothing else about the client changes.

### S15 · add · CAP-ADDRESS

A refusal is recorded in the change history with the reason, the refusing person's name, their role and the time.

### S16 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

Each address-change card shows the reason and the refusal once a change has been refused.

### S17 · modify · CAP-ADDRESS-B09

Once a change has been refused, the client has nothing waiting, so an Advisor can propose a new address change at once. The form's waiting note says another change can be requested after approval or refusal.

### S18 · add · CAP-ADDRESS

When a new address change is proposed after a refusal, the refused change stays in the client's history unchanged, with its reason, the refuser's name, role and time, and it is not removed or edited.

### S19 · modify · CAP-ADDRESS-B02

An out-of-state change proposed after a refusal is listed as the client's newest change and must receive the Supervising Principal approval and then the Tax Operations approval before its address takes effect.

### S20 · modify · CAP-ROLES-B12, CAP-CLIENTS-B02

The approval count on the Clients summary describes a change waiting for Tax Operations as waiting for the user when the user is acting as Tax Operations, and as with Tax Operations for other roles.
