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
      - CAP-ADDRESS-B01
    source: ai
    text: "The system holds a move to another state through two approvals in order:
      first a Supervising Principal, then Tax Operations after reviewing the
      flagged State tax residency certification and State withholding election
      form. The client's current mailing address stays in effect until both
      approvals are done. A same-state change still takes effect at once with no
      approval and no flagged documents."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets only a Supervising Principal give the first approval of a
      pending state move. After it, the change is still pending, now waiting for
      Tax Operations. The current address does not change and the approval is
      recorded in the change history.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets only Tax Operations give the second approval, and only
      after the Supervising Principal has approved. When the second approval
      succeeds, the proposed address becomes the client's current address. The
      change history keeps the previous address, the new address, when it took
      effect and who made it effective. Earlier history entries are kept.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system records each successful approval in the change history with the
      approver's name, role and time.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
      - CAP-ROLES-B06
    source: ai
    text: The system refuses an approval when the acting role is wrong for the
      current step, when it is out of order, when the change was already
      approved at that step, or when the same demo identity tries to give both
      approvals. The system checks the role and identity on every attempt. The
      refusal explains why without including any client personal data. The
      address, the approval stage and the history stay unchanged.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps the limit of one pending address change per client until
      both approvals are complete.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system treats address changes already waiting for the Supervising
      Principal at go-live as being at the first step. They need no resubmission
      and keep their existing history.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The pre-submit hint, the pending-change cards, the progress steps, the
      locked notes and the approve actions on the client page name the role that
      is next. They show a second approval step for Tax Operations. After the
      first approval they show Tax Operations as next and the current address
      unchanged. The approve action is offered only to the role whose turn it
      is.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B03
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a fourth role in the 'Acting as'
      picker, with its own distinct demo user shown in the top bar. The role can
      be saved and restored like the other roles and is accepted as a valid
      actor on write requests. Demo and test data use fictional clients only.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports, for a client with a pending move, which
      approval step it is waiting for, so a move awaiting the Supervising
      Principal can be told apart from one awaiting Tax Operations. Clients with
      a same-state or effective change have no pending step.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
    source: ai
    text: The client list shows, on each pending row, the role that is next. The
      summary counts and notes for changes to approve stay correct for both
      steps, and 'Waiting for you' applies to the role whose turn it is. The
      current mailing address stays visible until both approvals are complete.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: The client list shows only the last four digits of each account number,
      with no action to reveal the full number.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The client list has an 'Awaiting Tax Operations' filter. It shows only
      clients whose state move has had the Supervising Principal's approval and
      still needs Tax Operations approval. It excludes changes awaiting the
      Principal, changes already effective and same-state changes. The existing
      text search and the general pending filter keep working, and the Tax
      Operations filter works together with the text search.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: When the Awaiting Tax Operations filter matches no client, the list says
      that no clients match and offers a way back to all clients. Client links
      use record IDs only. Filter links and messages contain no client personal
      data.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

The system holds a move to another state through two approvals in order: first a Supervising Principal, then Tax Operations after reviewing the flagged State tax residency certification and State withholding election form. The client's current mailing address stays in effect until both approvals are done. A same-state change still takes effect at once with no approval and no flagged documents.

### S02 · modify · CAP-ADDRESS-B03

The system lets only a Supervising Principal give the first approval of a pending state move. After it, the change is still pending, now waiting for Tax Operations. The current address does not change and the approval is recorded in the change history.

### S03 · add · CAP-ADDRESS

The system lets only Tax Operations give the second approval, and only after the Supervising Principal has approved. When the second approval succeeds, the proposed address becomes the client's current address. The change history keeps the previous address, the new address, when it took effect and who made it effective. Earlier history entries are kept.

### S04 · add · CAP-ADDRESS

The system records each successful approval in the change history with the approver's name, role and time.

### S05 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06, CAP-ROLES-B06

The system refuses an approval when the acting role is wrong for the current step, when it is out of order, when the change was already approved at that step, or when the same demo identity tries to give both approvals. The system checks the role and identity on every attempt. The refusal explains why without including any client personal data. The address, the approval stage and the history stay unchanged.

### S06 · modify · CAP-ADDRESS-B09

The system keeps the limit of one pending address change per client until both approvals are complete.

### S07 · add · CAP-ADDRESS

The system treats address changes already waiting for the Supervising Principal at go-live as being at the first step. They need no resubmission and keep their existing history.

### S08 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12, CAP-ADDRESS-B13, CAP-CLIENTS-B09, CAP-CLIENTS-B10

The pre-submit hint, the pending-change cards, the progress steps, the locked notes and the approve actions on the client page name the role that is next. They show a second approval step for Tax Operations. After the first approval they show Tax Operations as next and the current address unchanged. The approve action is offered only to the role whose turn it is.

### S09 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a fourth role in the 'Acting as' picker, with its own distinct demo user shown in the top bar. The role can be saved and restored like the other roles and is accepted as a valid actor on write requests. Demo and test data use fictional clients only.

### S10 · modify · CAP-CLIENTS-B01

The client list API reports, for a client with a pending move, which approval step it is waiting for, so a move awaiting the Supervising Principal can be told apart from one awaiting Tax Operations. Clients with a same-state or effective change have no pending step.

### S11 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03

The client list shows, on each pending row, the role that is next. The summary counts and notes for changes to approve stay correct for both steps, and 'Waiting for you' applies to the role whose turn it is. The current mailing address stays visible until both approvals are complete.

### S12 · modify · CAP-CLIENTS-B03

The client list shows only the last four digits of each account number, with no action to reveal the full number.

### S13 · modify · CAP-CLIENTS-B04

The client list has an 'Awaiting Tax Operations' filter. It shows only clients whose state move has had the Supervising Principal's approval and still needs Tax Operations approval. It excludes changes awaiting the Principal, changes already effective and same-state changes. The existing text search and the general pending filter keep working, and the Tax Operations filter works together with the text search.

### S14 · modify · CAP-CLIENTS-B04

When the Awaiting Tax Operations filter matches no client, the list says that no clients match and offers a way back to all clients. Client links use record IDs only. Filter links and messages contain no client personal data.
