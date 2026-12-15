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
    text: "The system holds a valid move to another state until two approvals are
      recorded: first a Supervising Principal, then Tax Operations. The client's
      current address stays in effect, and the state tax residency certification
      and state withholding election form stay flagged for review. A same-state
      change still takes effect immediately with no approval and no flagged
      documents."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system lets the Advisor see before submitting that a move within the
      same state takes effect immediately and needs no approval. For a move to
      another state, it says the change waits for Supervising Principal approval
      and then Tax Operations approval.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When an Advisor submits a move to another state, the system records who
      requested the change (the client or the advisor on the client's behalf),
      how it was requested (phone, signed form, client portal or email), and who
      entered it. The Advisor must provide the requester and the channel. After
      submitting, the Advisor sees that the request is waiting for Supervising
      Principal approval and then Tax Operations approval.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system marks a move that was requested only by email as needing
      confirmation by phone with the client before it can take effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B04
      - CAP-ADDRESS-B07
      - CAP-ADDRESS-B08
      - CAP-ADDRESS-B09
      - CAP-ADDRESS-B13
    source: ai
    text: When the system refuses an address change request (wrong role, a second
      request while one is pending, an invalid address, or the address already
      on record), it explains the reason and keeps the address the Advisor
      entered so it can be corrected. The existing address checks and the
      role-before-validation order stay as they are.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system keeps the previous address, the proposed address and the
      request (requester, channel, who entered it) in the change history. Every
      approval is appended with the reviewer's name, role and time. Earlier
      entries are never changed.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
    source: ai
    text: A Supervising Principal can approve a move that is waiting for Supervising
      Principal approval. The reviewer sees the current and proposed addresses,
      the flagged tax documents and the change history. The approval is recorded
      with the reviewer's name, role and time. The request then shows as waiting
      for Tax Operations, and the current address still applies. This approval
      does not confirm the tax document review and does not make the new address
      effective.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses Supervising Principal approval from any other role, or
      when the request is not waiting for Supervising Principal approval. It
      explains why, and the address and the history stay unchanged.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A Tax Operations reviewer can approve a move that is waiting for Tax
      Operations approval. The reviewer sees the request, the Supervising
      Principal's approval and the flagged tax documents. Before approving, the
      reviewer must confirm that the flagged tax documents were reviewed. For a
      request received only by email, the reviewer must also confirm that the
      client was reached by phone to verify the request.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "The system refuses Tax Operations approval when any of the following is
      true: the actor is not Tax Operations; the actor is the same named
      reviewer who gave the Supervising Principal approval; the request is not
      waiting for Tax Operations; no Supervising Principal approval is recorded;
      the tax document review is not confirmed; or an email-only request has no
      phone confirmation. The system explains what is missing, the request stays
      pending, and the current address stays in effect."
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations approves, the system records the reviewer's name, role
      and time and makes the new address effective. The history keeps both
      approvals, the previous and new addresses, who made the change and when it
      took effect, and earlier entries are unchanged.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B12
    source: ai
    text: The change card shows both approval steps, with the step currently waiting
      and who it is waiting for. It also shows the request channel, who entered
      the request, and any phone-confirmation requirement.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: A move waiting for either approval counts as pending. This applies to the
      pending-change status on the client list, the 'Address changes to approve'
      count, the 'To approve' filter, the pending row and badge, the pending
      note on the mailing address card, and the one-pending-change-per-client
      limit. The Supervising Principal sees waiting notes only for the step
      awaiting a Supervising Principal, and Tax Operations only for the step
      awaiting Tax Operations.
  - id: S14
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a fourth role in the 'Acting as'
      picker, with its own fixed named demo user who is different from the
      Supervising Principal and Operations users. The saved role choice and the
      actor validation accept it.
  - id: S15
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: Tax Operations is a role separate from Operations and has none of the
      account-opening permissions. Operations cannot approve address changes.
      Tax Operations cannot approve account applications, and the
      role-restriction refusals name the required role.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The demo shows only synthetic client data, including the seed data and the
      demo reviewers' names, for address changes and their approvals.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B01

The system holds a valid move to another state until two approvals are recorded: first a Supervising Principal, then Tax Operations. The client's current address stays in effect, and the state tax residency certification and state withholding election form stay flagged for review. A same-state change still takes effect immediately with no approval and no flagged documents.

### S02 · modify · CAP-ADDRESS-B11

The system lets the Advisor see before submitting that a move within the same state takes effect immediately and needs no approval. For a move to another state, it says the change waits for Supervising Principal approval and then Tax Operations approval.

### S03 · add · CAP-ADDRESS

When an Advisor submits a move to another state, the system records who requested the change (the client or the advisor on the client's behalf), how it was requested (phone, signed form, client portal or email), and who entered it. The Advisor must provide the requester and the channel. After submitting, the Advisor sees that the request is waiting for Supervising Principal approval and then Tax Operations approval.

### S04 · add · CAP-ADDRESS

The system marks a move that was requested only by email as needing confirmation by phone with the client before it can take effect.

### S05 · modify · CAP-ADDRESS-B04, CAP-ADDRESS-B07, CAP-ADDRESS-B08, CAP-ADDRESS-B09, CAP-ADDRESS-B13

When the system refuses an address change request (wrong role, a second request while one is pending, an invalid address, or the address already on record), it explains the reason and keeps the address the Advisor entered so it can be corrected. The existing address checks and the role-before-validation order stay as they are.

### S06 · modify · CAP-ADDRESS-B03

The system keeps the previous address, the proposed address and the request (requester, channel, who entered it) in the change history. Every approval is appended with the reviewer's name, role and time. Earlier entries are never changed.

### S07 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05

A Supervising Principal can approve a move that is waiting for Supervising Principal approval. The reviewer sees the current and proposed addresses, the flagged tax documents and the change history. The approval is recorded with the reviewer's name, role and time. The request then shows as waiting for Tax Operations, and the current address still applies. This approval does not confirm the tax document review and does not make the new address effective.

### S08 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses Supervising Principal approval from any other role, or when the request is not waiting for Supervising Principal approval. It explains why, and the address and the history stay unchanged.

### S09 · add · CAP-ADDRESS

A Tax Operations reviewer can approve a move that is waiting for Tax Operations approval. The reviewer sees the request, the Supervising Principal's approval and the flagged tax documents. Before approving, the reviewer must confirm that the flagged tax documents were reviewed. For a request received only by email, the reviewer must also confirm that the client was reached by phone to verify the request.

### S10 · add · CAP-ADDRESS

The system refuses Tax Operations approval when any of the following is true: the actor is not Tax Operations; the actor is the same named reviewer who gave the Supervising Principal approval; the request is not waiting for Tax Operations; no Supervising Principal approval is recorded; the tax document review is not confirmed; or an email-only request has no phone confirmation. The system explains what is missing, the request stays pending, and the current address stays in effect.

### S11 · add · CAP-ADDRESS

When Tax Operations approves, the system records the reviewer's name, role and time and makes the new address effective. The history keeps both approvals, the previous and new addresses, who made the change and when it took effect, and earlier entries are unchanged.

### S12 · modify · CAP-ADDRESS-B12

The change card shows both approval steps, with the step currently waiting and who it is waiting for. It also shows the request channel, who entered the request, and any phone-confirmation requirement.

### S13 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-CLIENTS-B10

A move waiting for either approval counts as pending. This applies to the pending-change status on the client list, the 'Address changes to approve' count, the 'To approve' filter, the pending row and badge, the pending note on the mailing address card, and the one-pending-change-per-client limit. The Supervising Principal sees waiting notes only for the step awaiting a Supervising Principal, and Tax Operations only for the step awaiting Tax Operations.

### S14 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a fourth role in the 'Acting as' picker, with its own fixed named demo user who is different from the Supervising Principal and Operations users. The saved role choice and the actor validation accept it.

### S15 · modify · CAP-ROLES-B06

Tax Operations is a role separate from Operations and has none of the account-opening permissions. Operations cannot approve address changes. Tax Operations cannot approve account applications, and the role-restriction refusals name the required role.

### S16 · add · CAP-ADDRESS

The demo shows only synthetic client data, including the seed data and the demo reviewers' names, for address changes and their approvals.
