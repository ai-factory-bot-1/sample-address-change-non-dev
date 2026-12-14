---
requirement: REQ-1
title: Two approvals for out-of-state address changes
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
    source: ai
    text: The system offers Tax Operations as a choice in the acting-role picker
      alongside Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system saves and restores the Tax Operations choice, shows the acting
      Tax Operations user, and accepts Tax Operations as a valid acting role for
      a request.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system makes a same-state address change effective immediately, with
      no approval step and no flagged documents.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds a move to another state for Supervising Principal
      approval first, flags the two tax documents for review, and keeps the
      current address in effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system, when a Supervising Principal approves a move to another state,
      does not make the new address effective and instead moves the change to
      waiting for Tax Operations approval.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system makes the new address effective and updates the client's
      mailing address when Tax Operations approves a change waiting for Tax
      Operations.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses Tax Operations approval of a change that has not yet
      been approved by the Supervising Principal, and the change stays waiting
      for the Supervising Principal.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system allows only a Tax Operations user to give the second approval
      and refuses that approval from any other role.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses the second approval when the same person gave the first
      approval.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: The system records each approval in the change history with the person's
      name, role and time, in order, keeping earlier entries and never editing
      them.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system tells the advisor before submission that a move to another
      state waits for two approvals.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system requires a reason of at most 200 characters to refuse a change
      waiting for Tax Operations, shows the limit, and clearly indicates when
      the reason is empty.
  - id: S13
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system rejects a refused change completely, so the new address never
      takes effect and the client keeps the current mailing address.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system records a refusal in the history with the person's name, role,
      time and reason, keeping earlier entries and never editing them.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system allows only a Tax Operations user to refuse a change waiting
      for Tax Operations and refuses a refusal from any other role.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system collects only the refusal reason for a refusal and holds no
      other information for that refusal.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows a refused change as refused on its card, shows both
      approval steps for a move to another state, shows it waiting for Tax
      Operations in the second step, and shows the refusal reason on the card
      and in the history for the advisor.
  - id: S18
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system treats a refused change as not waiting for approval, so the
      advisor can send a fresh address change straight away without clearing the
      refused change, a fresh state change starts its two approvals from the
      beginning, and a client can still have only one change waiting for
      approval at a time.
  - id: S19
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system keeps a refused change in the client's history with its old and
      new address and its refusal, and never deletes or edits it.
  - id: S20
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system treats changes waiting for either approval as waiting and
      refused changes as not waiting in the client list, its counts, its waiting
      filter, the client mailing-address note, global search waiting marking and
      list waiting filters, and says a change in the second step is waiting for
      Tax Operations.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a choice in the acting-role picker alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B03, CAP-ROLES-B05, CAP-ROLES-B07

The system saves and restores the Tax Operations choice, shows the acting Tax Operations user, and accepts Tax Operations as a valid acting role for a request.

### S03 · modify · CAP-ADDRESS-B01

The system makes a same-state address change effective immediately, with no approval step and no flagged documents.

### S04 · modify · CAP-ADDRESS-B02

The system holds a move to another state for Supervising Principal approval first, flags the two tax documents for review, and keeps the current address in effect.

### S05 · modify · CAP-ADDRESS-B03

The system, when a Supervising Principal approves a move to another state, does not make the new address effective and instead moves the change to waiting for Tax Operations approval.

### S06 · add · CAP-ADDRESS

The system makes the new address effective and updates the client's mailing address when Tax Operations approves a change waiting for Tax Operations.

### S07 · modify · CAP-ADDRESS-B06

The system refuses Tax Operations approval of a change that has not yet been approved by the Supervising Principal, and the change stays waiting for the Supervising Principal.

### S08 · add · CAP-ADDRESS

The system allows only a Tax Operations user to give the second approval and refuses that approval from any other role.

### S09 · add · CAP-ADDRESS

The system refuses the second approval when the same person gave the first approval.

### S10 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

The system records each approval in the change history with the person's name, role and time, in order, keeping earlier entries and never editing them.

### S11 · modify · CAP-ADDRESS-B11

The system tells the advisor before submission that a move to another state waits for two approvals.

### S12 · add · CAP-ADDRESS

The system requires a reason of at most 200 characters to refuse a change waiting for Tax Operations, shows the limit, and clearly indicates when the reason is empty.

### S13 · add · CAP-ADDRESS

The system rejects a refused change completely, so the new address never takes effect and the client keeps the current mailing address.

### S14 · add · CAP-ADDRESS

The system records a refusal in the history with the person's name, role, time and reason, keeping earlier entries and never editing them.

### S15 · add · CAP-ADDRESS

The system allows only a Tax Operations user to refuse a change waiting for Tax Operations and refuses a refusal from any other role.

### S16 · add · CAP-ADDRESS

The system collects only the refusal reason for a refusal and holds no other information for that refusal.

### S17 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows a refused change as refused on its card, shows both approval steps for a move to another state, shows it waiting for Tax Operations in the second step, and shows the refusal reason on the card and in the history for the advisor.

### S18 · modify · CAP-ADDRESS-B09

The system treats a refused change as not waiting for approval, so the advisor can send a fresh address change straight away without clearing the refused change, a fresh state change starts its two approvals from the beginning, and a client can still have only one change waiting for approval at a time.

### S19 · add · CAP-ADDRESS

The system keeps a refused change in the client's history with its old and new address and its refusal, and never deletes or edits it.

### S20 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06, CAP-SEARCH-B12

The system treats changes waiting for either approval as waiting and refused changes as not waiting in the client list, its counts, its waiting filter, the client mailing-address note, global search waiting marking and list waiting filters, and says a change in the second step is waiting for Tax Operations.
