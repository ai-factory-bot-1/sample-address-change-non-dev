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
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a fourth acting role, separate from
      Operations. It is listed in the top-bar 'Acting as' picker. Choosing it
      shows a fixed demo user for that role in the user chip with initials. The
      system accepts it as a valid role on write requests.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B02
    source: ai
    text: When an advisor submits a move to another state, the change waits for
      Supervising Principal approval first, and then for Tax Operations
      approval. The two tax documents are still flagged. The client's current
      address stays in effect throughout. Same-state changes stay immediate,
      with no approval and no flagged documents.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal approves a pending state change, the change
      does not take effect. It moves on to wait for Tax Operations. When Tax
      Operations then approves it, the proposed address becomes the client's
      effective address. The change history keeps every earlier entry. It
      records each approval separately with the approver's name, role and time,
      in the order they happened.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: Only a Supervising Principal can give the first approval, and only a Tax
      Operations reviewer can give the second. Tax Operations cannot approve
      before the Supervising Principal has approved. Other roles are refused and
      see a locked note that names the role the change is waiting for. The
      approve action and its confirmation are offered to the role whose approval
      is due.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses the second approval if it comes from the same person
      who gave the first approval, and the change stays pending. The same person
      cannot hold both approvals.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: If Tax Operations does not approve, the move stays pending and the current
      address stays in effect. The client still cannot have another change
      submitted while the move waits for either approval.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
    source: ai
    text: The change card for a move to another state shows the Supervising
      Principal approval and the Tax Operations approval as separate steps, in
      that order, before the address takes effect. Each step shows whether it is
      done, who it is waiting for, and who approved it. The pre-submit hint
      tells the advisor that a move to another state needs approval from both
      the Supervising Principal and Tax Operations.
  - id: S08
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client list, the client page and the client API report a client as
      having an address change waiting for approval while either approval is
      outstanding. The count of changes to approve, the To approve filter, the
      awaiting-approval status and the pending note on the mailing address card
      include changes waiting only for Tax Operations. The summary note says the
      change is waiting for the viewer when the viewer's role is the one whose
      approval is due, and otherwise names the role it is with.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a fourth acting role, separate from Operations. It is listed in the top-bar 'Acting as' picker. Choosing it shows a fixed demo user for that role in the user chip with initials. The system accepts it as a valid role on write requests.

### S02 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B02

When an advisor submits a move to another state, the change waits for Supervising Principal approval first, and then for Tax Operations approval. The two tax documents are still flagged. The client's current address stays in effect throughout. Same-state changes stay immediate, with no approval and no flagged documents.

### S03 · modify · CAP-ADDRESS-B03

When the Supervising Principal approves a pending state change, the change does not take effect. It moves on to wait for Tax Operations. When Tax Operations then approves it, the proposed address becomes the client's effective address. The change history keeps every earlier entry. It records each approval separately with the approver's name, role and time, in the order they happened.

### S04 · modify · CAP-ADDRESS-B05

Only a Supervising Principal can give the first approval, and only a Tax Operations reviewer can give the second. Tax Operations cannot approve before the Supervising Principal has approved. Other roles are refused and see a locked note that names the role the change is waiting for. The approve action and its confirmation are offered to the role whose approval is due.

### S05 · add · CAP-ADDRESS

The system refuses the second approval if it comes from the same person who gave the first approval, and the change stays pending. The same person cannot hold both approvals.

### S06 · modify · CAP-ADDRESS-B09

If Tax Operations does not approve, the move stays pending and the current address stays in effect. The client still cannot have another change submitted while the move waits for either approval.

### S07 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12

The change card for a move to another state shows the Supervising Principal approval and the Tax Operations approval as separate steps, in that order, before the address takes effect. Each step shows whether it is done, who it is waiting for, and who approved it. The pre-submit hint tells the advisor that a move to another state needs approval from both the Supervising Principal and Tax Operations.

### S08 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client list, the client page and the client API report a client as having an address change waiting for approval while either approval is outstanding. The count of changes to approve, the To approve filter, the awaiting-approval status and the pending note on the mailing address card include changes waiting only for Tax Operations. The summary note says the change is waiting for the viewer when the viewer's role is the one whose approval is due, and otherwise names the role it is with.
