---
requirement: REQ-1
title: Two approvals for moves to another state
version: 1
basedOn:
  - CAP-ACCOUNT
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
  - CAP-SEARCH
items:
  - id: S01
    change: modify
    covers:
      - CAP-ROLES-B01
    source: ai
    text: The system offers Tax Operations in the 'Acting as' role picker as a role
      separate from Advisor, Supervising Principal and Operations. The three
      existing choices stay available.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system gives the Tax Operations role its own fixed demo user, with a
      name and initials different from the Supervising Principal's and from
      every other role's. The top-bar user chip shows that user when Tax
      Operations is chosen. The demo and its tests use only synthetic client
      data. There is no sign-in or identity verification.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a known role for the actor on write
      requests. It still rejects an unknown role or an empty name.
  - id: S04
    change: modify
    covers:
      - CAP-ACCOUNT-B07
    source: ai
    text: Operations stays the only role that can approve an account application,
      and Tax Operations is refused. The existing role permissions for Advisor,
      Supervising Principal and Operations stay as they are.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "A move to another state stays pending through two ordered approvals:
      first a Supervising Principal, then a Tax Operations reviewer. Until the
      second approval the client's current mailing address stays in effect and
      the two tax documents stay flagged. The advisor's confirmation message
      says that a Supervising Principal and then Tax Operations must approve."
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal approves a pending move, the system records
      that approval in the change history with the reviewer's name, role and
      time. The move then waits for Tax Operations, the current address stays in
      effect, and the tax documents stay flagged. The address does not become
      effective at this step.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a Tax Operations reviewer approves a move that is waiting for Tax
      Operations, the system records a separate approval in the change history
      with their name, role and time, after the Supervising Principal's
      approval. The new address becomes effective. The change keeps the previous
      address, the new address, when it took effect and who made it effective.
      Already effective changes and their histories are left untouched.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only a Supervising Principal approve the first step and
      only a Tax Operations reviewer approve the second step. It refuses
      approval by any other role, by the same demo reviewer who gave the first
      approval, and out of order. Out of order includes Tax Operations before
      the Supervising Principal, and a second approval by the Supervising
      Principal. Each refusal explains why. It leaves the address unchanged and
      records no approval, so the move stays pending.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval for a change that is no longer pending and
      explains why. The address and history stay unchanged.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system still allows only one pending address change per client,
      through both approval steps. An advisor cannot propose another change
      while a move waits for either reviewer.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card for a move shows the proposed address, the flagged State
      tax residency certification and State withholding election form, and which
      reviewer is next. The steps show the Supervising Principal approval and
      the Tax Operations approval as separate ordered steps. Each step is marked
      as needing the viewer only for the role that can act on it. Roles that
      cannot act see a locked note naming the reviewer who is next. Both
      approvals show in the history in order. Same-state changes still have no
      approval steps.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: Same-state address changes still take effect immediately without approval,
      with their existing change history.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The system distinguishes a move waiting for the Supervising Principal from
      one waiting for Tax Operations. Both count as pending, and the client list
      shows which reviewer each pending move is waiting for.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The client list's 'Address changes to approve' count and its 'To approve'
      filter include a move in either pending step. The summary note says the
      move is waiting for the viewer when the viewer's role is the next
      reviewer, for either the Supervising Principal or Tax Operations. After
      both approvals the move is no longer counted or filtered as pending.
      Same-state changes never appear as pending.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client page keeps showing the current mailing address, with a note
      that a change is waiting for approval, in both pending steps. After the
      Tax Operations approval the page shows the new address.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations in the 'Acting as' role picker as a role separate from Advisor, Supervising Principal and Operations. The three existing choices stay available.

### S02 · modify · CAP-ROLES-B05

The system gives the Tax Operations role its own fixed demo user, with a name and initials different from the Supervising Principal's and from every other role's. The top-bar user chip shows that user when Tax Operations is chosen. The demo and its tests use only synthetic client data. There is no sign-in or identity verification.

### S03 · modify · CAP-ROLES-B07

The system accepts Tax Operations as a known role for the actor on write requests. It still rejects an unknown role or an empty name.

### S04 · modify · CAP-ACCOUNT-B07

Operations stays the only role that can approve an account application, and Tax Operations is refused. The existing role permissions for Advisor, Supervising Principal and Operations stay as they are.

### S05 · modify · CAP-ADDRESS-B02

A move to another state stays pending through two ordered approvals: first a Supervising Principal, then a Tax Operations reviewer. Until the second approval the client's current mailing address stays in effect and the two tax documents stay flagged. The advisor's confirmation message says that a Supervising Principal and then Tax Operations must approve.

### S06 · modify · CAP-ADDRESS-B03

When the Supervising Principal approves a pending move, the system records that approval in the change history with the reviewer's name, role and time. The move then waits for Tax Operations, the current address stays in effect, and the tax documents stay flagged. The address does not become effective at this step.

### S07 · add · CAP-ADDRESS

When a Tax Operations reviewer approves a move that is waiting for Tax Operations, the system records a separate approval in the change history with their name, role and time, after the Supervising Principal's approval. The new address becomes effective. The change keeps the previous address, the new address, when it took effect and who made it effective. Already effective changes and their histories are left untouched.

### S08 · modify · CAP-ADDRESS-B05

The system lets only a Supervising Principal approve the first step and only a Tax Operations reviewer approve the second step. It refuses approval by any other role, by the same demo reviewer who gave the first approval, and out of order. Out of order includes Tax Operations before the Supervising Principal, and a second approval by the Supervising Principal. Each refusal explains why. It leaves the address unchanged and records no approval, so the move stays pending.

### S09 · modify · CAP-ADDRESS-B06

The system refuses an approval for a change that is no longer pending and explains why. The address and history stay unchanged.

### S10 · modify · CAP-ADDRESS-B09

The system still allows only one pending address change per client, through both approval steps. An advisor cannot propose another change while a move waits for either reviewer.

### S11 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card for a move shows the proposed address, the flagged State tax residency certification and State withholding election form, and which reviewer is next. The steps show the Supervising Principal approval and the Tax Operations approval as separate ordered steps. Each step is marked as needing the viewer only for the role that can act on it. Roles that cannot act see a locked note naming the reviewer who is next. Both approvals show in the history in order. Same-state changes still have no approval steps.

### S12 · modify · CAP-ADDRESS-B01

Same-state address changes still take effect immediately without approval, with their existing change history.

### S13 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The system distinguishes a move waiting for the Supervising Principal from one waiting for Tax Operations. Both count as pending, and the client list shows which reviewer each pending move is waiting for.

### S14 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

The client list's 'Address changes to approve' count and its 'To approve' filter include a move in either pending step. The summary note says the move is waiting for the viewer when the viewer's role is the next reviewer, for either the Supervising Principal or Tax Operations. After both approvals the move is no longer counted or filtered as pending. Same-state changes never appear as pending.

### S15 · modify · CAP-CLIENTS-B09

The client page keeps showing the current mailing address, with a note that a change is waiting for approval, in both pending steps. After the Tax Operations approval the page shows the new address.
