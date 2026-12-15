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
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B01
    source: ai
    text: The system holds a move to another state until two approvals are recorded,
      first the named Supervising Principal and then the named Tax Operations
      reviewer. It flags 'State tax residency certification' and 'State
      withholding election form' on the change and shows them. The change is
      marked as waiting for the Supervising Principal. The client's current
      address stays in effect until both approvals are recorded. A same-state
      change still takes effect at once with no approval and no flagged
      documents.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B07
      - CAP-ADDRESS-B08
    source: ai
    text: The system keeps the existing address checks and the 'Address change
      requested' history entry when a move is proposed. The history keeps the
      previous and the proposed address.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system treats a change as open while either approval, Principal or Tax
      Operations, is still pending. While a change is open for a client, it
      refuses another address change for that client and explains that a change
      is already open. The client page locked note and the mailing address note
      also apply while the change waits for Tax Operations.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named Supervising Principal approves a move that is waiting for
      Principal approval, the system does not make the new address effective. It
      records the approval in the change history with the reviewer's name, role
      and time, keeps the earlier history entries, and moves the change to
      waiting for Tax Operations. The current address stays in effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system checks on every approval request that the actor is the named
      Supervising Principal for the Principal step. This check is made on the
      server, not only by hiding the button. It refuses approval by anyone else,
      or for a change that is no longer waiting for Principal approval, and
      explains why. A refused request leaves the change, its history and the
      address untouched. A Supervising Principal reviewing the change can see
      the flagged tax documents.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The named Tax Operations reviewer can open a move that is waiting for Tax
      Operations and see the flagged tax documents and the recorded Principal
      approval. The system accepts the second approval only from the named Tax
      Operations reviewer, only after the Supervising Principal has approved,
      and only if the two reviewers are different people. The check runs on
      every attempt. The requirement leaves open what Tax Operations must verify
      about the documents before approving, so no extra verification step is
      specified here.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations approval by the wrong reviewer, out of
      order (before Principal approval), or after the move has already taken
      effect. It explains why and changes neither the address nor the approval
      history. The move stays pending and the current address remains in effect.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations approves validly, the system records the reviewer's
      name, role and time in the change history alongside the Principal
      approval, and makes the new address effective. The client's history keeps
      the previous address, the new address, the time it took effect and who
      made the change.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card shows a Tax Operations approval step after Principal
      approval. Each approval appears in the change history. A person who cannot
      act on the current step is told the change is waiting for the reviewer of
      that step.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The pre-submit hint on the address form says that a move to another state
      needs two approvals, from the Supervising Principal and then Tax
      Operations.
  - id: S11
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B03
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers a named Tax Operations demo reviewer in the 'Acting as'
      picker, separate from Operations and different from the named Supervising
      Principal. Selecting it needs no sign-in. The role is saved and restored
      like the other roles, shown in the top bar with the reviewer's name, and
      accepted as a valid actor in write requests. It does not give the ability
      to approve account openings. Demo data for these reviewers is synthetic.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
    source: ai
    text: The client list and the client profile show whether a move is waiting for
      the Supervising Principal or for Tax Operations. The pending status in the
      client list API, the status badge, the 'Address changes to approve' count,
      the 'To approve' filter, and the pending note on the mailing address card
      all cover both waiting stages. The 'Waiting for you' notes apply to the
      reviewer of the current step. The current address stays shown until the
      second approval.
  - id: S13
    change: modify
    covers:
      - CAP-SEARCH-B06
    source: ai
    text: The search palette marks a client whose move is waiting for either
      approval as waiting for someone.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

The system holds a move to another state until two approvals are recorded, first the named Supervising Principal and then the named Tax Operations reviewer. It flags 'State tax residency certification' and 'State withholding election form' on the change and shows them. The change is marked as waiting for the Supervising Principal. The client's current address stays in effect until both approvals are recorded. A same-state change still takes effect at once with no approval and no flagged documents.

### S02 · modify · CAP-ADDRESS-B07, CAP-ADDRESS-B08

The system keeps the existing address checks and the 'Address change requested' history entry when a move is proposed. The history keeps the previous and the proposed address.

### S03 · modify · CAP-ADDRESS-B09

The system treats a change as open while either approval, Principal or Tax Operations, is still pending. While a change is open for a client, it refuses another address change for that client and explains that a change is already open. The client page locked note and the mailing address note also apply while the change waits for Tax Operations.

### S04 · modify · CAP-ADDRESS-B03

When the named Supervising Principal approves a move that is waiting for Principal approval, the system does not make the new address effective. It records the approval in the change history with the reviewer's name, role and time, keeps the earlier history entries, and moves the change to waiting for Tax Operations. The current address stays in effect.

### S05 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system checks on every approval request that the actor is the named Supervising Principal for the Principal step. This check is made on the server, not only by hiding the button. It refuses approval by anyone else, or for a change that is no longer waiting for Principal approval, and explains why. A refused request leaves the change, its history and the address untouched. A Supervising Principal reviewing the change can see the flagged tax documents.

### S06 · add · CAP-ADDRESS

The named Tax Operations reviewer can open a move that is waiting for Tax Operations and see the flagged tax documents and the recorded Principal approval. The system accepts the second approval only from the named Tax Operations reviewer, only after the Supervising Principal has approved, and only if the two reviewers are different people. The check runs on every attempt. The requirement leaves open what Tax Operations must verify about the documents before approving, so no extra verification step is specified here.

### S07 · add · CAP-ADDRESS

The system refuses a Tax Operations approval by the wrong reviewer, out of order (before Principal approval), or after the move has already taken effect. It explains why and changes neither the address nor the approval history. The move stays pending and the current address remains in effect.

### S08 · add · CAP-ADDRESS

When Tax Operations approves validly, the system records the reviewer's name, role and time in the change history alongside the Principal approval, and makes the new address effective. The client's history keeps the previous address, the new address, the time it took effect and who made the change.

### S09 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card shows a Tax Operations approval step after Principal approval. Each approval appears in the change history. A person who cannot act on the current step is told the change is waiting for the reviewer of that step.

### S10 · modify · CAP-ADDRESS-B11

The pre-submit hint on the address form says that a move to another state needs two approvals, from the Supervising Principal and then Tax Operations.

### S11 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B05, CAP-ROLES-B07

The system offers a named Tax Operations demo reviewer in the 'Acting as' picker, separate from Operations and different from the named Supervising Principal. Selecting it needs no sign-in. The role is saved and restored like the other roles, shown in the top bar with the reviewer's name, and accepted as a valid actor in write requests. It does not give the ability to approve account openings. Demo data for these reviewers is synthetic.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09

The client list and the client profile show whether a move is waiting for the Supervising Principal or for Tax Operations. The pending status in the client list API, the status badge, the 'Address changes to approve' count, the 'To approve' filter, and the pending note on the mailing address card all cover both waiting stages. The 'Waiting for you' notes apply to the reviewer of the current step. The current address stays shown until the second approval.

### S13 · modify · CAP-SEARCH-B06

The search palette marks a client whose move is waiting for either approval as waiting for someone.
