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
    source: ai
    text: The system adds Tax Operations as a role separate from Operations. It has
      its own fixed, named demo reviewer, and that reviewer is different from
      the Supervising Principal's and Operations' demo reviewers. The system
      adds no sign-in and does not verify who is using a role.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B04
    source: ai
    text: The system offers Tax Operations in the 'Acting as' picker alongside the
      existing roles. Choosing it applies at once, is remembered by the browser
      like the other roles, and shows the Tax Operations demo reviewer's name in
      the top bar.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a valid role on write requests. The
      existing role-mismatch refusal also applies to it, and the message names
      the role that is needed.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "When an Advisor submits a valid address in another state, the system
      holds the change until two approvals are recorded in order: first the
      Supervising Principal, then Tax Operations. It flags the state tax
      residency certification and the state withholding election form for
      review. It records the request in the change history and shows that the
      change is waiting for the Supervising Principal. The current mailing
      address stays in effect until both approvals are recorded. The old and
      proposed addresses and all earlier history are kept. Same-state changes
      still take effect on submission with no approval."
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before submission, the address form explains that a move to another state
      needs Supervising Principal approval first and Tax Operations review and
      approval second.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a second address change request for a client while the
      change is waiting for either the Supervising Principal or Tax Operations.
      It returns a clear message saying which approval is pending. The form is
      locked while either approval is pending.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal demo reviewer approves a change that is
      waiting for the first approval, the system records the reviewer's demo
      name, role and approval time as a new history entry. The change then waits
      for Tax Operations. The approval is confirmed and the page shows that Tax
      Operations is next. The current mailing address stays in effect, the tax
      documents stay flagged, and earlier history entries and address values are
      unchanged. The approval is not yet effective.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The Supervising Principal sees the old and proposed addresses and the
      flagged tax documents on the change card, with an approve action for the
      first approval.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses a first approval from any role other than Supervising
      Principal. It also refuses one when the change is not waiting for that
      approval, including a repeat attempt after it was given. The refusal
      explains why and leaves the address and history unchanged.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Once the Supervising Principal's approval is recorded, the Tax Operations
      reviewer sees the flagged tax documents on the change card and can give
      the second approval. On a valid second approval, the system makes the
      proposed address effective and confirms it on the client page. The history
      keeps the old and new addresses and the effective time. It shows both
      approvals with each reviewer's name, role and time. Earlier entries are
      not changed.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a second approval from any role other than Tax
      Operations, including Operations. It also refuses it from the same demo
      reviewer who gave the first approval, before the first approval is
      recorded, and after the move has taken effect. The refusal explains why
      and leaves the address and history unchanged.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: While the change waits for Tax Operations, the client page shows that the
      move is still waiting for Tax Operations. The current address stays in
      effect, and the change card shows the Supervising Principal's recorded
      approval. Roles other than Tax Operations see no second-approval action
      and see that it is waiting for Tax Operations.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The progress steps on a state-change card show the Supervising Principal
      approval step first and a Tax Operations approval step second, then In
      effect. The current step is the one that is waiting. Same-state changes
      still show no approval steps.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The system confirms each of the two approvals with a toast and a page
      notice that fit the stage. After the first approval, the notice says Tax
      Operations is next. After the second, it says the new address is
      effective.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-SEARCH-B06
    source: ai
    text: The client list and client page treat a change waiting for Tax Operations
      as pending, like one waiting for the Supervising Principal. The client's
      pending change status reflects the stage it is waiting at. The
      address-changes-to-approve count, the 'To approve' filter, the pending
      note on the mailing address card and the waiting-for-someone marker in
      global search include it. The mailing address stays unchanged until the
      second approval.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system adds Tax Operations as a role separate from Operations. It has its own fixed, named demo reviewer, and that reviewer is different from the Supervising Principal's and Operations' demo reviewers. The system adds no sign-in and does not verify who is using a role.

### S02 · modify · CAP-ROLES-B03, CAP-ROLES-B04

The system offers Tax Operations in the 'Acting as' picker alongside the existing roles. Choosing it applies at once, is remembered by the browser like the other roles, and shows the Tax Operations demo reviewer's name in the top bar.

### S03 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system accepts Tax Operations as a valid role on write requests. The existing role-mismatch refusal also applies to it, and the message names the role that is needed.

### S04 · modify · CAP-ADDRESS-B02

When an Advisor submits a valid address in another state, the system holds the change until two approvals are recorded in order: first the Supervising Principal, then Tax Operations. It flags the state tax residency certification and the state withholding election form for review. It records the request in the change history and shows that the change is waiting for the Supervising Principal. The current mailing address stays in effect until both approvals are recorded. The old and proposed addresses and all earlier history are kept. Same-state changes still take effect on submission with no approval.

### S05 · modify · CAP-ADDRESS-B11

Before submission, the address form explains that a move to another state needs Supervising Principal approval first and Tax Operations review and approval second.

### S06 · modify · CAP-ADDRESS-B09

The system refuses a second address change request for a client while the change is waiting for either the Supervising Principal or Tax Operations. It returns a clear message saying which approval is pending. The form is locked while either approval is pending.

### S07 · modify · CAP-ADDRESS-B03

When the Supervising Principal demo reviewer approves a change that is waiting for the first approval, the system records the reviewer's demo name, role and approval time as a new history entry. The change then waits for Tax Operations. The approval is confirmed and the page shows that Tax Operations is next. The current mailing address stays in effect, the tax documents stay flagged, and earlier history entries and address values are unchanged. The approval is not yet effective.

### S08 · modify · CAP-ADDRESS-B05

The Supervising Principal sees the old and proposed addresses and the flagged tax documents on the change card, with an approve action for the first approval.

### S09 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses a first approval from any role other than Supervising Principal. It also refuses one when the change is not waiting for that approval, including a repeat attempt after it was given. The refusal explains why and leaves the address and history unchanged.

### S10 · add · CAP-ADDRESS

Once the Supervising Principal's approval is recorded, the Tax Operations reviewer sees the flagged tax documents on the change card and can give the second approval. On a valid second approval, the system makes the proposed address effective and confirms it on the client page. The history keeps the old and new addresses and the effective time. It shows both approvals with each reviewer's name, role and time. Earlier entries are not changed.

### S11 · add · CAP-ADDRESS

The system refuses a second approval from any role other than Tax Operations, including Operations. It also refuses it from the same demo reviewer who gave the first approval, before the first approval is recorded, and after the move has taken effect. The refusal explains why and leaves the address and history unchanged.

### S12 · add · CAP-ADDRESS

While the change waits for Tax Operations, the client page shows that the move is still waiting for Tax Operations. The current address stays in effect, and the change card shows the Supervising Principal's recorded approval. Roles other than Tax Operations see no second-approval action and see that it is waiting for Tax Operations.

### S13 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The progress steps on a state-change card show the Supervising Principal approval step first and a Tax Operations approval step second, then In effect. The current step is the one that is waiting. Same-state changes still show no approval steps.

### S14 · modify · CAP-ADDRESS-B13

The system confirms each of the two approvals with a toast and a page notice that fit the stage. After the first approval, the notice says Tax Operations is next. After the second, it says the new address is effective.

### S15 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06

The client list and client page treat a change waiting for Tax Operations as pending, like one waiting for the Supervising Principal. The client's pending change status reflects the stage it is waiting at. The address-changes-to-approve count, the 'To approve' filter, the pending note on the mailing address card and the waiting-for-someone marker in global search include it. The mailing address stays unchanged until the second approval.
