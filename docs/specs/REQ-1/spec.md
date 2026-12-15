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
    text: The system lets a user choose Tax Operations in the 'Acting as' menu,
      alongside Advisor, Supervising Principal and Operations. Choosing it makes
      the top bar show a fictional Tax Operations reviewer's name and initials.
      That name is different from the Supervising Principal's name and from
      Operations' name. The role is remembered in the browser like the other
      roles. Choosing it does not sign anyone in or verify who is using the app.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: The system keeps the Operations role and its permissions as they are.
      Operations can still approve account applications and cannot approve
      address changes. The Tax Operations role has no account-application
      permissions.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a valid role in the actor sent with
      write requests, with the same name and role validation as the other roles.
  - id: S04
    change: add
    covers:
      - CAP-ROLES
    source: ai
    text: The demo data uses only synthetic names and client data, including the Tax
      Operations reviewer.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B01
    source: ai
    text: When an Advisor proposes a move to another state, the system holds the
      change for approval in two ordered steps. The Supervising Principal
      approves first, then Tax Operations. The state tax residency certification
      and the state withholding election form are flagged for review. The
      client's current mailing address stays in effect. A same-state change
      stays effective at once with no approval and no flagged documents.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a pending state change, the system
      records that approval and moves the change to a state where it is waiting
      for Tax Operations. The client's mailing address does not change at that
      point. The change stays pending, and the one-pending-change-per-client
      limit still applies.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets the Tax Operations reviewer give final approval to a
      change that is waiting for Tax Operations. The reviewer does this from the
      change card on the client profile, once the flagged documents have been
      reviewed. Only then does the system apply the new address as the client's
      effective address and make the change effective. The change history
      records both approvals in order, each with the reviewer's name, role and
      time. Earlier entries, the previous and new addresses, who made the
      change, and when the new address took effect are all preserved.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval and leaves the address, the change status
      and the history unchanged when any of these is true. The approver has the
      wrong role for the current step. The approval is out of order, such as Tax
      Operations approving before the Supervising Principal. The Tax Operations
      approver is the same named reviewer who gave the first approval. That
      approval has already been recorded. The refusal explains why the approval
      was refused.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: If Tax Operations cannot approve, the move stays pending and the current
      address stays in effect.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B09
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, a pending state change shows which approval is
      next, either the Supervising Principal or Tax Operations. It also shows
      that the current mailing address remains in effect. The change card's
      progress steps include both approval steps. Each step shows who needs to
      act, and for steps already done, who approved. Roles that cannot act on
      the next step see that the change is waiting and do not get an approve
      action. The role that can act gets an approve action.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The pre-submit hint on the address form says that a move to another state
      needs approval from the Supervising Principal and then Tax Operations
      before it takes effect.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
    source: ai
    text: A change waiting for Tax Operations counts as pending in the client list
      and in search. The client list API reports it as the client's pending
      change status. The list's pending badge, 'To approve' filter, summary
      counts, subtitle and notes, and the search palette's waiting marker all
      include it. The list note says the change is waiting for the viewer only
      when the viewer's role is the one that must act next.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B05

The system lets a user choose Tax Operations in the 'Acting as' menu, alongside Advisor, Supervising Principal and Operations. Choosing it makes the top bar show a fictional Tax Operations reviewer's name and initials. That name is different from the Supervising Principal's name and from Operations' name. The role is remembered in the browser like the other roles. Choosing it does not sign anyone in or verify who is using the app.

### S02 · modify · CAP-ROLES-B06

The system keeps the Operations role and its permissions as they are. Operations can still approve account applications and cannot approve address changes. The Tax Operations role has no account-application permissions.

### S03 · modify · CAP-ROLES-B07

The system accepts Tax Operations as a valid role in the actor sent with write requests, with the same name and role validation as the other roles.

### S04 · add · CAP-ROLES

The demo data uses only synthetic names and client data, including the Tax Operations reviewer.

### S05 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

When an Advisor proposes a move to another state, the system holds the change for approval in two ordered steps. The Supervising Principal approves first, then Tax Operations. The state tax residency certification and the state withholding election form are flagged for review. The client's current mailing address stays in effect. A same-state change stays effective at once with no approval and no flagged documents.

### S06 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a pending state change, the system records that approval and moves the change to a state where it is waiting for Tax Operations. The client's mailing address does not change at that point. The change stays pending, and the one-pending-change-per-client limit still applies.

### S07 · add · CAP-ADDRESS

The system lets the Tax Operations reviewer give final approval to a change that is waiting for Tax Operations. The reviewer does this from the change card on the client profile, once the flagged documents have been reviewed. Only then does the system apply the new address as the client's effective address and make the change effective. The change history records both approvals in order, each with the reviewer's name, role and time. Earlier entries, the previous and new addresses, who made the change, and when the new address took effect are all preserved.

### S08 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses an approval and leaves the address, the change status and the history unchanged when any of these is true. The approver has the wrong role for the current step. The approval is out of order, such as Tax Operations approving before the Supervising Principal. The Tax Operations approver is the same named reviewer who gave the first approval. That approval has already been recorded. The refusal explains why the approval was refused.

### S09 · add · CAP-ADDRESS

If Tax Operations cannot approve, the move stays pending and the current address stays in effect.

### S10 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B09, CAP-CLIENTS-B09, CAP-CLIENTS-B10

On the client profile, a pending state change shows which approval is next, either the Supervising Principal or Tax Operations. It also shows that the current mailing address remains in effect. The change card's progress steps include both approval steps. Each step shows who needs to act, and for steps already done, who approved. Roles that cannot act on the next step see that the change is waiting and do not get an approve action. The role that can act gets an approve action.

### S11 · modify · CAP-ADDRESS-B11

The pre-submit hint on the address form says that a move to another state needs approval from the Supervising Principal and then Tax Operations before it takes effect.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06

A change waiting for Tax Operations counts as pending in the client list and in search. The client list API reports it as the client's pending change status. The list's pending badge, 'To approve' filter, summary counts, subtitle and notes, and the search palette's waiting marker all include it. The list note says the change is waiting for the viewer only when the viewer's role is the one that must act next.
