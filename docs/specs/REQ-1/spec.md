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
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The system adds a Tax Operations role, separate from Operations, and
      offers it in the 'Acting as' picker alongside Advisor, Supervising
      Principal and Operations. It has one fixed made-up demo user, who is shown
      in the top bar when the role is selected and who is distinct from the demo
      Supervising Principal and the demo Operations user.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system keeps accepting an Advisor's address change to another state
      only after the existing role and address checks pass. It flags 'State tax
      residency certification' and 'State withholding election form' on the
      change. The change waits for the Supervising Principal first and the
      current address stays in effect. The change is not recorded as effective
      at this step, and its previous address, proposed address and request
      history are kept.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only the named demo Supervising Principal record the first
      approval of a pending move. The approval is added to the change history
      with the Principal's name, role and approval time, and the move then waits
      for Tax Operations. The current address stays in effect. Approval attempts
      by other roles, or a second Principal approval, are refused with an
      explanation and leave the address and history unchanged.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets the named demo Tax Operations reviewer give a second,
      final approval on a move that has a recorded Supervising Principal
      approval, after reviewing the flagged state tax documents. The exact
      details the reviewer must confirm stay open, and the first approval does
      not count as completing the tax review. The system applies the new mailing
      address only after both approvals and the tax review are complete. It then
      records when the change took effect and who made it effective, and keeps
      the previous and new addresses in the client's history. Both approval
      entries show in order with each reviewer's name, role and time.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a final approval that is early (no Principal approval
      yet), repeated, or from an ineligible actor. Ineligible actors include the
      Operations role, any role other than Tax Operations, and a reviewer with
      the same name as the Principal who approved. The refusal explains why and
      leaves the address and history unchanged. If Tax Operations cannot
      approve, the move stays pending at the current address. No sign-in or
      identity verification is added.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-ADDRESS-B01
    source: ai
    text: The system refuses a new address change for a client while a move is
      waiting for either the Supervising Principal or Tax Operations. The form
      for the Advisor is locked with an explanation while either approval is
      outstanding. Same-state changes still take effect immediately with no
      approval and no flagged documents.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: The change card's progress steps for a move show both the Supervising
      Principal approval and the Tax Operations approval, in order, before 'In
      effect'. The step waiting for a person is the one for the role the move is
      currently waiting for. Same-state changes keep no approval steps. The
      approval prompts and locked notes on a pending change name the role
      currently needed, and show the approve action only to that role.
  - id: S08
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a pending status for a client whose move is
      waiting for the Supervising Principal and for one waiting for Tax
      Operations, and the two are distinguishable. A client has no pending
      status once the move is effective or when the change was a same-state
      change.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The Clients summary's 'Address changes to approve' count, the 'No open
      changes' count, the subtitle and the 'To approve' filter include moves
      waiting for either reviewer. The note says it is waiting for the user when
      the selected role is the one the pending move needs, and otherwise shows
      the role it is waiting for. A move leaves the count and filter once it
      takes effect.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: Each client row with a pending move shows which role the move is waiting
      for, whether the Supervising Principal or Tax Operations. Rows with no
      pending move, including those whose only changes were same-state, are not
      shown as awaiting approval. The row makes clear when the move is waiting
      for the currently selected role.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client profile keeps showing the current mailing address, with a note
      naming the role the move is waiting for, while either approval is
      outstanding. Once both approvals are complete it shows the new address.
      The change and its full history, including both approval entries, stay
      visible on the profile after it takes effect.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The demo and test data for these changes uses only made-up clients and
      made-up Supervising Principal and Tax Operations reviewers.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system adds a Tax Operations role, separate from Operations, and offers it in the 'Acting as' picker alongside Advisor, Supervising Principal and Operations. It has one fixed made-up demo user, who is shown in the top bar when the role is selected and who is distinct from the demo Supervising Principal and the demo Operations user.

### S02 · modify · CAP-ADDRESS-B02

The system keeps accepting an Advisor's address change to another state only after the existing role and address checks pass. It flags 'State tax residency certification' and 'State withholding election form' on the change. The change waits for the Supervising Principal first and the current address stays in effect. The change is not recorded as effective at this step, and its previous address, proposed address and request history are kept.

### S03 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only the named demo Supervising Principal record the first approval of a pending move. The approval is added to the change history with the Principal's name, role and approval time, and the move then waits for Tax Operations. The current address stays in effect. Approval attempts by other roles, or a second Principal approval, are refused with an explanation and leave the address and history unchanged.

### S04 · add · CAP-ADDRESS

The system lets the named demo Tax Operations reviewer give a second, final approval on a move that has a recorded Supervising Principal approval, after reviewing the flagged state tax documents. The exact details the reviewer must confirm stay open, and the first approval does not count as completing the tax review. The system applies the new mailing address only after both approvals and the tax review are complete. It then records when the change took effect and who made it effective, and keeps the previous and new addresses in the client's history. Both approval entries show in order with each reviewer's name, role and time.

### S05 · add · CAP-ADDRESS

The system refuses a final approval that is early (no Principal approval yet), repeated, or from an ineligible actor. Ineligible actors include the Operations role, any role other than Tax Operations, and a reviewer with the same name as the Principal who approved. The refusal explains why and leaves the address and history unchanged. If Tax Operations cannot approve, the move stays pending at the current address. No sign-in or identity verification is added.

### S06 · modify · CAP-ADDRESS-B09, CAP-ADDRESS-B01

The system refuses a new address change for a client while a move is waiting for either the Supervising Principal or Tax Operations. The form for the Advisor is locked with an explanation while either approval is outstanding. Same-state changes still take effect immediately with no approval and no flagged documents.

### S07 · modify · CAP-ADDRESS-B12

The change card's progress steps for a move show both the Supervising Principal approval and the Tax Operations approval, in order, before 'In effect'. The step waiting for a person is the one for the role the move is currently waiting for. Same-state changes keep no approval steps. The approval prompts and locked notes on a pending change name the role currently needed, and show the approve action only to that role.

### S08 · modify · CAP-CLIENTS-B01

The client list API reports a pending status for a client whose move is waiting for the Supervising Principal and for one waiting for Tax Operations, and the two are distinguishable. A client has no pending status once the move is effective or when the change was a same-state change.

### S09 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

The Clients summary's 'Address changes to approve' count, the 'No open changes' count, the subtitle and the 'To approve' filter include moves waiting for either reviewer. The note says it is waiting for the user when the selected role is the one the pending move needs, and otherwise shows the role it is waiting for. A move leaves the count and filter once it takes effect.

### S10 · modify · CAP-CLIENTS-B03

Each client row with a pending move shows which role the move is waiting for, whether the Supervising Principal or Tax Operations. Rows with no pending move, including those whose only changes were same-state, are not shown as awaiting approval. The row makes clear when the move is waiting for the currently selected role.

### S11 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client profile keeps showing the current mailing address, with a note naming the role the move is waiting for, while either approval is outstanding. Once both approvals are complete it shows the new address. The change and its full history, including both approval entries, stay visible on the profile after it takes effect.

### S12 · add · CAP-ADDRESS

The demo and test data for these changes uses only made-up clients and made-up Supervising Principal and Tax Operations reviewers.
