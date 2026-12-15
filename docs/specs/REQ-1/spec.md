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
    text: "The system holds a valid address change to another state for two ordered
      approvals: first the Supervising Principal, then Tax Operations. It flags
      the state tax residency certification and the state withholding election
      form for review. The client's current address stays in effect until both
      approvals are recorded."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before an Advisor submits, the address form tells them that a move to
      another state is approved first by the Supervising Principal and second by
      Tax Operations. A same-state choice still says it takes effect as soon as
      it is submitted.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When an Advisor submits a move to another state, the system requires them
      to record who requested the change and how it was received (for example
      phone, signed form, client portal or email). It also records which Advisor
      entered it. These details appear in the change history.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a move to another state was requested by email only, the system
      requires the Advisor's confirmation that they verified the request with
      the client by phone. This confirmation is recorded in the change history.
      The move cannot take effect while the confirmation is missing, and the
      change stays pending with the current address in effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B03
    source: ai
    text: The system keeps the request, the old address and the proposed address in
      the change history. Later steps never alter earlier entries. A same-state
      change still takes effect immediately with no approval and no flagged
      documents.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The Supervising Principal can review the old and proposed addresses and
      the flagged tax documents of a move waiting for their approval, and
      approve it. The system records the approver's name, role and time in the
      history without altering earlier entries. The move then waits for Tax
      Operations, and the current address stays in effect. The system refuses
      this approval from any other role, and when the move is not waiting for
      the Principal step. A refused approval changes neither the address nor the
      history.
  - id: S07
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system adds a Tax Operations role, separate from the existing
      Operations role and the Supervising Principal. It has its own named demo
      reviewer, different from the Supervising Principal's. It appears as its
      own option in the 'Acting as' picker and in the user chip. The existing
      Operations role is unchanged and there is no sign-in. The system accepts
      Tax Operations as a known role on write requests.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A Tax Operations reviewer can see the flagged tax documents and the
      recorded Principal approval on a move waiting for them. They confirm the
      tax review and approve the move. The system refuses this approval from any
      other role, from the same demo reviewer who gave the Principal approval,
      before the Principal approval is recorded, and as a repeat approval. It
      also refuses it while required phone verification for an email-only
      request is missing. In every refusal the move stays pending, the current
      address stays in effect, and the history is unchanged.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
    source: ai
    text: Only after both approvals are recorded does the system make the new
      address effective, and it tells the reviewer that the address is in
      effect. The history keeps both approvers' names, roles and times, the old
      and new addresses, and the time the new address took effect, with earlier
      entries unchanged. The change card's steps show both approval steps, and
      each shows who is awaited or who approved.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-CLIENTS-B09
    source: ai
    text: While a move waits for either approval, the system still allows only one
      pending change per client. The change form stays locked for Advisors, and
      the mailing address card says the current address stays in effect until
      both approvals are recorded.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B10
    source: ai
    text: A client with a move waiting at either approval step is shown in the
      client list, its summary counts, the 'To approve' filter and the client
      page cards as having a change awaiting approval. The 'Waiting for you'
      note applies to the role that must act next, and the page says which
      approver is awaited.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The demo data and tests for these changes use only synthetic client and
      reviewer data.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a valid address change to another state for two ordered approvals: first the Supervising Principal, then Tax Operations. It flags the state tax residency certification and the state withholding election form for review. The client's current address stays in effect until both approvals are recorded.

### S02 · modify · CAP-ADDRESS-B11

Before an Advisor submits, the address form tells them that a move to another state is approved first by the Supervising Principal and second by Tax Operations. A same-state choice still says it takes effect as soon as it is submitted.

### S03 · add · CAP-ADDRESS

When an Advisor submits a move to another state, the system requires them to record who requested the change and how it was received (for example phone, signed form, client portal or email). It also records which Advisor entered it. These details appear in the change history.

### S04 · add · CAP-ADDRESS

When a move to another state was requested by email only, the system requires the Advisor's confirmation that they verified the request with the client by phone. This confirmation is recorded in the change history. The move cannot take effect while the confirmation is missing, and the change stays pending with the current address in effect.

### S05 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B03

The system keeps the request, the old address and the proposed address in the change history. Later steps never alter earlier entries. A same-state change still takes effect immediately with no approval and no flagged documents.

### S06 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05, CAP-ADDRESS-B06

The Supervising Principal can review the old and proposed addresses and the flagged tax documents of a move waiting for their approval, and approve it. The system records the approver's name, role and time in the history without altering earlier entries. The move then waits for Tax Operations, and the current address stays in effect. The system refuses this approval from any other role, and when the move is not waiting for the Principal step. A refused approval changes neither the address nor the history.

### S07 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system adds a Tax Operations role, separate from the existing Operations role and the Supervising Principal. It has its own named demo reviewer, different from the Supervising Principal's. It appears as its own option in the 'Acting as' picker and in the user chip. The existing Operations role is unchanged and there is no sign-in. The system accepts Tax Operations as a known role on write requests.

### S08 · add · CAP-ADDRESS

A Tax Operations reviewer can see the flagged tax documents and the recorded Principal approval on a move waiting for them. They confirm the tax review and approve the move. The system refuses this approval from any other role, from the same demo reviewer who gave the Principal approval, before the Principal approval is recorded, and as a repeat approval. It also refuses it while required phone verification for an email-only request is missing. In every refusal the move stays pending, the current address stays in effect, and the history is unchanged.

### S09 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B13

Only after both approvals are recorded does the system make the new address effective, and it tells the reviewer that the address is in effect. The history keeps both approvers' names, roles and times, the old and new addresses, and the time the new address took effect, with earlier entries unchanged. The change card's steps show both approval steps, and each shows who is awaited or who approved.

### S10 · modify · CAP-ADDRESS-B09, CAP-CLIENTS-B09

While a move waits for either approval, the system still allows only one pending change per client. The change form stays locked for Advisors, and the mailing address card says the current address stays in effect until both approvals are recorded.

### S11 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B10

A client with a move waiting at either approval step is shown in the client list, its summary counts, the 'To approve' filter and the client page cards as having a change awaiting approval. The 'Waiting for you' note applies to the role that must act next, and the page says which approver is awaited.

### S12 · add · CAP-ADDRESS

The demo data and tests for these changes use only synthetic client and reviewer data.
