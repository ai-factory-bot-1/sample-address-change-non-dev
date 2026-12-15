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
    source: ai
    text: "The system holds a proposed move to another state for two approvals in
      order: first a Supervising Principal, then Tax Operations. It flags 'State
      tax residency certification' and 'State withholding election form' and
      keeps the current address in effect until both approvals are recorded."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named Supervising Principal demo reviewer gives the first
      approval, the system records that reviewer's name, role and approval time
      in the change history. The change stays open, the current address stays in
      effect, and no effective time is recorded. The change and the client page
      show that Tax Operations must review and approve next.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses first approval from any role other than Supervising
      Principal. It also refuses a repeat first approval. A refusal changes no
      address and adds no approval entry.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: A move that has only the first approval still counts as open. The system
      refuses a second address change for that client while the move waits for
      either approval.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The system adds a Tax Operations role that users can choose in the 'Acting
      as' picker. It is separate from Operations and from Supervising Principal,
      and has its own named demo reviewer shown in the top bar user chip. No
      sign-in or identity verification is added.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets only the Tax Operations role give final approval of a
      move, and only after the Supervising Principal's approval is on record. It
      refuses final approval from Operations or any other role. It also refuses
      it from the same demo reviewer who gave the first approval, before the
      first approval, and after the move is effective. A refusal changes no
      address, adds no approval entry, leaves the move pending, and explains why
      approval is unavailable.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets the Tax Operations reviewer see the flagged state tax
      documents on the pending move, together with the old and proposed
      addresses, before giving final approval.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: On successful final approval, the system makes the new address effective
      and shows that it is now effective. The change history keeps both approval
      entries in order, each with the reviewer's name, role and approval time.
      It also keeps the old and new addresses, the time the new address took
      effect and who made the change. No earlier entry is replaced.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B11
    source: ai
    text: The progress steps and approval prompts on a move show both approval
      stages. They show which stage is current and which role it needs. They do
      not say it needs the current user when it is with the other role. The hint
      before submitting says a move to another state needs approval from a
      Supervising Principal and then Tax Operations.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The client list shows, for each client with a pending move, whether it is
      waiting for the Supervising Principal or for Tax Operations. The list data
      carries this stage.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The pending count, the summary notes, the subtitle and the 'To approve'
      filter on the Clients page include moves at both approval stages. They say
      'waiting for you' only when the move is with the current user's role. Once
      the address takes effect, the move leaves the count and the filter and its
      history stays.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client profile shows which approval is next beside the flagged tax
      documents on each pending change. It keeps showing the current mailing
      address, with the pending note, until both approvals are recorded. Then it
      shows the new address.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a proposed move to another state for two approvals in order: first a Supervising Principal, then Tax Operations. It flags 'State tax residency certification' and 'State withholding election form' and keeps the current address in effect until both approvals are recorded.

### S02 · modify · CAP-ADDRESS-B03

When the named Supervising Principal demo reviewer gives the first approval, the system records that reviewer's name, role and approval time in the change history. The change stays open, the current address stays in effect, and no effective time is recorded. The change and the client page show that Tax Operations must review and approve next.

### S03 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses first approval from any role other than Supervising Principal. It also refuses a repeat first approval. A refusal changes no address and adds no approval entry.

### S04 · modify · CAP-ADDRESS-B09

A move that has only the first approval still counts as open. The system refuses a second address change for that client while the move waits for either approval.

### S05 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system adds a Tax Operations role that users can choose in the 'Acting as' picker. It is separate from Operations and from Supervising Principal, and has its own named demo reviewer shown in the top bar user chip. No sign-in or identity verification is added.

### S06 · add · CAP-ADDRESS

The system lets only the Tax Operations role give final approval of a move, and only after the Supervising Principal's approval is on record. It refuses final approval from Operations or any other role. It also refuses it from the same demo reviewer who gave the first approval, before the first approval, and after the move is effective. A refusal changes no address, adds no approval entry, leaves the move pending, and explains why approval is unavailable.

### S07 · add · CAP-ADDRESS

The system lets the Tax Operations reviewer see the flagged state tax documents on the pending move, together with the old and proposed addresses, before giving final approval.

### S08 · add · CAP-ADDRESS

On successful final approval, the system makes the new address effective and shows that it is now effective. The change history keeps both approval entries in order, each with the reviewer's name, role and approval time. It also keeps the old and new addresses, the time the new address took effect and who made the change. No earlier entry is replaced.

### S09 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B11

The progress steps and approval prompts on a move show both approval stages. They show which stage is current and which role it needs. They do not say it needs the current user when it is with the other role. The hint before submitting says a move to another state needs approval from a Supervising Principal and then Tax Operations.

### S10 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The client list shows, for each client with a pending move, whether it is waiting for the Supervising Principal or for Tax Operations. The list data carries this stage.

### S11 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

The pending count, the summary notes, the subtitle and the 'To approve' filter on the Clients page include moves at both approval stages. They say 'waiting for you' only when the move is with the current user's role. Once the address takes effect, the move leaves the count and the filter and its history stays.

### S12 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client profile shows which approval is next beside the flagged tax documents on each pending change. It keeps showing the current mailing address, with the pending note, until both approvals are recorded. Then it shows the new address.
