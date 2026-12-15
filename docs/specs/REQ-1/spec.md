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
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds a move to another state as pending after an Advisor
      proposes it. The client's current mailing address stays in effect, and the
      State tax residency certification and State withholding election form are
      flagged for review. The move is shown as waiting for the Supervising
      Principal first.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets only the named Supervising Principal demo reviewer give
      the first approval of a move to another state. The first approval is
      recorded in the change history with the reviewer's name, role and time.
      After it, the move is waiting for Tax Operations. The new address does not
      take effect and the current address stays in effect.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses the first approval of a move when the actor has the
      wrong role, when the actor is not the named Supervising Principal demo
      reviewer, or when the first approval was already given. A refused approval
      changes no address, status or history entry.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The system offers Tax Operations as a role in the 'Acting as' picker,
      separate from Operations. Tax Operations has its own fixed fictional demo
      reviewer name, different from the Supervising Principal's and from the
      Operations user's. The top bar shows that name when the role is selected.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: The system refuses a role-restricted action when the acting role is not
      the required one, including approvals that require Tax Operations. The
      refusal names the Tax Operations role when that role is needed.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: After the Supervising Principal's approval is recorded, the named Tax
      Operations demo reviewer can see the flagged tax documents on the move.
      The reviewer reviews their impact on state withholding and reporting and
      confirms that review as part of giving the second approval. The second
      approval cannot be given without the confirmation.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system takes the second approval of a move only from the named Tax
      Operations demo reviewer, and only after the Supervising Principal's
      approval is recorded and the tax review is confirmed. The system refuses
      approval that comes too early, that is repeated, or that comes from any
      other role or identity, including Operations. A refused approval changes
      no address, status or history entry. The page explains why approval is
      unavailable to the current user.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: The new address takes effect only once the tax review and both approvals
      are recorded. Until then the move stays pending and the current address
      stays in effect, including when Tax Operations does not approve. When it
      takes effect, the change history shows both approvals, each with the
      reviewer's name, role and time. The change also keeps the old and new
      addresses, who made the change and when it took effect. Earlier history
      entries are never altered.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a second address change for a client while a move is
      waiting for either the Supervising Principal or Tax Operations. The locked
      note on the client page says so.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B10
    source: ai
    text: "The change card, its steps and the confirmation notices and toasts after
      submitting or approving show which reviewer is next: the Supervising
      Principal first, then Tax Operations. After the first approval they do not
      say the new address is effective. A step or approve action is described as
      needing the user only when the selected demo role owns the next step."
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: Same-state address changes still take effect immediately, with no approval
      and no flagged documents. They never appear as pending.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a client's pending status while the move waits
      for the Supervising Principal and also while it waits for Tax Operations.
      It reports no pending status once the new address has taken effect, and
      for same-state changes.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The client list counts moves in 'Address changes to approve' and in the
      'To approve' filter while either approval is outstanding. After the new
      address takes effect, the move is removed from that count and filter but
      its history remains. The summary note and the page subtitle say 'waiting
      for you' only when the selected role owns the next step, and otherwise
      name the reviewer it is waiting for.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: Each client row with a pending move shows whether it is waiting for the
      Supervising Principal or for Tax Operations.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client profile shows the same next reviewer as the list. The mailing
      address card keeps showing the current address, and says the move is
      waiting, until the tax review and both approvals are recorded. Then it
      shows the new address.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a move to another state as pending after an Advisor proposes it. The client's current mailing address stays in effect, and the State tax residency certification and State withholding election form are flagged for review. The move is shown as waiting for the Supervising Principal first.

### S02 · modify · CAP-ADDRESS-B03

The system lets only the named Supervising Principal demo reviewer give the first approval of a move to another state. The first approval is recorded in the change history with the reviewer's name, role and time. After it, the move is waiting for Tax Operations. The new address does not take effect and the current address stays in effect.

### S03 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses the first approval of a move when the actor has the wrong role, when the actor is not the named Supervising Principal demo reviewer, or when the first approval was already given. A refused approval changes no address, status or history entry.

### S04 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system offers Tax Operations as a role in the 'Acting as' picker, separate from Operations. Tax Operations has its own fixed fictional demo reviewer name, different from the Supervising Principal's and from the Operations user's. The top bar shows that name when the role is selected.

### S05 · modify · CAP-ROLES-B06

The system refuses a role-restricted action when the acting role is not the required one, including approvals that require Tax Operations. The refusal names the Tax Operations role when that role is needed.

### S06 · add · CAP-ADDRESS

After the Supervising Principal's approval is recorded, the named Tax Operations demo reviewer can see the flagged tax documents on the move. The reviewer reviews their impact on state withholding and reporting and confirms that review as part of giving the second approval. The second approval cannot be given without the confirmation.

### S07 · add · CAP-ADDRESS

The system takes the second approval of a move only from the named Tax Operations demo reviewer, and only after the Supervising Principal's approval is recorded and the tax review is confirmed. The system refuses approval that comes too early, that is repeated, or that comes from any other role or identity, including Operations. A refused approval changes no address, status or history entry. The page explains why approval is unavailable to the current user.

### S08 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

The new address takes effect only once the tax review and both approvals are recorded. Until then the move stays pending and the current address stays in effect, including when Tax Operations does not approve. When it takes effect, the change history shows both approvals, each with the reviewer's name, role and time. The change also keeps the old and new addresses, who made the change and when it took effect. Earlier history entries are never altered.

### S09 · modify · CAP-ADDRESS-B09

The system refuses a second address change for a client while a move is waiting for either the Supervising Principal or Tax Operations. The locked note on the client page says so.

### S10 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B13, CAP-CLIENTS-B10

The change card, its steps and the confirmation notices and toasts after submitting or approving show which reviewer is next: the Supervising Principal first, then Tax Operations. After the first approval they do not say the new address is effective. A step or approve action is described as needing the user only when the selected demo role owns the next step.

### S11 · modify · CAP-ADDRESS-B01

Same-state address changes still take effect immediately, with no approval and no flagged documents. They never appear as pending.

### S12 · modify · CAP-CLIENTS-B01

The client list API reports a client's pending status while the move waits for the Supervising Principal and also while it waits for Tax Operations. It reports no pending status once the new address has taken effect, and for same-state changes.

### S13 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

The client list counts moves in 'Address changes to approve' and in the 'To approve' filter while either approval is outstanding. After the new address takes effect, the move is removed from that count and filter but its history remains. The summary note and the page subtitle say 'waiting for you' only when the selected role owns the next step, and otherwise name the reviewer it is waiting for.

### S14 · modify · CAP-CLIENTS-B03

Each client row with a pending move shows whether it is waiting for the Supervising Principal or for Tax Operations.

### S15 · modify · CAP-CLIENTS-B09

The client profile shows the same next reviewer as the list. The mailing address card keeps showing the current address, and says the move is waiting, until the tax review and both approvals are recorded. Then it shows the new address.
