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
    text: The "Acting as" picker in the top bar offers a fourth role, Tax
      Operations, next to Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: Tax Operations has one fixed person, and that person's name and initials
      show in the top bar in the same way as the other roles.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B04
    source: ai
    text: Choosing Tax Operations is remembered in the browser like the other roles,
      and the switch takes effect at once without a reload.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts a write request whose actor has the Tax Operations
      role, as it does for the other known roles.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: When an advisor enters an address in a different state, the hint under the
      address form says the change waits for the Supervising Principal and then
      Tax Operations before it takes effect.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: After an advisor submits a move to another state, the notice says the
      Supervising Principal and then Tax Operations must approve the change, and
      that the current address stays in effect. The two tax documents are still
      shown as affected.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "Submitting a move to another state changes nothing else: the client's
      address stays as it is, and the history records the request with the
      requester's name, role and time, with earlier entries kept."
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one address change waiting for approval per client
      at a time, including while a change waits for the Supervising Principal or
      for Tax Operations.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a pending move to another state, the
      change is not yet effective. The client's mailing address stays as it is,
      the change now waits for tax review, and the history gains an approval
      entry with the principal's name, role and time, with earlier entries kept.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B10
    source: ai
    text: A change waiting for tax review shows the status Awaiting tax review, on
      the change card and in the client list.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: On a move to another state, the change card's steps are Requested,
      Principal approval, Tax review and In effect. Once the Supervising
      Principal has approved, Principal approval is done and Tax review is the
      current step, captioned 'Needs you' for Tax Operations and 'Waiting for
      tax review' for other roles, and In effect is upcoming.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: Only a Supervising Principal can approve a pending move to another state
      while it waits for principal approval, and only Tax Operations can approve
      it while it waits for tax review. The system refuses any other role with a
      forbidden error, and the change card hides the approve control from every
      other role and shows a locked note naming the role that must approve.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval of a change that is not waiting for the
      approval being requested, including a Tax Operations approval of a change
      still waiting for the Supervising Principal, with a conflict error.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations approves a move to another state that is waiting for tax
      review, from its change card. The change then becomes effective, the
      client's mailing address becomes the proposed address, and the change card
      marks the change in effect. The history gains the Tax Operations approval
      with that person's name, role and time, plus an entry that the address is
      effective, with earlier entries kept.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The client list summary and its note describe a change waiting for tax
      review as waiting for tax review, not as waiting for the Supervising
      Principal.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The "Acting as" picker in the top bar offers a fourth role, Tax Operations, next to Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

Tax Operations has one fixed person, and that person's name and initials show in the top bar in the same way as the other roles.

### S03 · modify · CAP-ROLES-B03, CAP-ROLES-B04

Choosing Tax Operations is remembered in the browser like the other roles, and the switch takes effect at once without a reload.

### S04 · modify · CAP-ROLES-B07

The system accepts a write request whose actor has the Tax Operations role, as it does for the other known roles.

### S05 · modify · CAP-ADDRESS-B11

When an advisor enters an address in a different state, the hint under the address form says the change waits for the Supervising Principal and then Tax Operations before it takes effect.

### S06 · modify · CAP-ADDRESS-B02

After an advisor submits a move to another state, the notice says the Supervising Principal and then Tax Operations must approve the change, and that the current address stays in effect. The two tax documents are still shown as affected.

### S07 · modify · CAP-ADDRESS-B02

Submitting a move to another state changes nothing else: the client's address stays as it is, and the history records the request with the requester's name, role and time, with earlier entries kept.

### S08 · modify · CAP-ADDRESS-B09

The system allows only one address change waiting for approval per client at a time, including while a change waits for the Supervising Principal or for Tax Operations.

### S09 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a pending move to another state, the change is not yet effective. The client's mailing address stays as it is, the change now waits for tax review, and the history gains an approval entry with the principal's name, role and time, with earlier entries kept.

### S10 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B03, CAP-CLIENTS-B10

A change waiting for tax review shows the status Awaiting tax review, on the change card and in the client list.

### S11 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

On a move to another state, the change card's steps are Requested, Principal approval, Tax review and In effect. Once the Supervising Principal has approved, Principal approval is done and Tax review is the current step, captioned 'Needs you' for Tax Operations and 'Waiting for tax review' for other roles, and In effect is upcoming.

### S12 · modify · CAP-ADDRESS-B05

Only a Supervising Principal can approve a pending move to another state while it waits for principal approval, and only Tax Operations can approve it while it waits for tax review. The system refuses any other role with a forbidden error, and the change card hides the approve control from every other role and shows a locked note naming the role that must approve.

### S13 · modify · CAP-ADDRESS-B06

The system refuses an approval of a change that is not waiting for the approval being requested, including a Tax Operations approval of a change still waiting for the Supervising Principal, with a conflict error.

### S14 · add · CAP-ADDRESS

Tax Operations approves a move to another state that is waiting for tax review, from its change card. The change then becomes effective, the client's mailing address becomes the proposed address, and the change card marks the change in effect. The history gains the Tax Operations approval with that person's name, role and time, plus an entry that the address is effective, with earlier entries kept.

### S15 · modify · CAP-CLIENTS-B02

The client list summary and its note describe a change waiting for tax review as waiting for tax review, not as waiting for the Supervising Principal.
