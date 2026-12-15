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
    text: The system lets an Advisor propose a move to another state using the
      existing address checks. The proposal flags the state tax residency
      certification and the state withholding election form, and both reviewers
      can see these documents. The current address stays in effect.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system keeps a valid change within the same state effective
      immediately. It needs neither the Supervising Principal's approval nor Tax
      Operations' approval, and it never enters the approval flow.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system approves a move to another state in two ordered steps. The
      first step is approved by the named Supervising Principal, and the second
      by the named Tax Operations reviewer. The second approval is allowed only
      after the first is recorded and the flagged documents are shown to the
      reviewer. The client's current mailing address does not change at the
      first approval. After the first approval the move waits for Tax
      Operations.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
      - CAP-ROLES-B06
    source: ai
    text: The system refuses an approval from the wrong role or the wrong demo
      reviewer, an approval out of order (Tax Operations before the Supervising
      Principal), and a repeat approval of a step already recorded. Each refusal
      explains why approval is unavailable. The explanation contains no client
      personal data. The refused attempt changes nothing. The page shows no
      approve action to a role that cannot approve the current step, and tells
      that role which role is next.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps the rule of one pending address change per client until
      both approvals are recorded. A new change is refused while the move waits
      for either reviewer.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system records for an interstate request who asked for it, how it came
      in (phone, signed form, client portal or email) and who entered it. A
      request that came by email alone does not take effect, even after both
      approvals, until confirmation with the client by phone is recorded.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations gives the final approval and the request is ready to
      take effect, the system makes the new address current. The client page
      confirms that the new address is effective. If Tax Operations cannot
      approve, the move stays pending and the old address stays in effect.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: The system keeps in the change history, in order, the Supervising
      Principal approval and the Tax Operations approval. Each shows the
      reviewer's name, role and approval time. The history also keeps the
      previous address, the new address, the effective time and who made the
      change. Earlier entries are preserved and never rewritten.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card's steps show a Supervising Principal approval step
      followed by a Tax Operations approval step. They mark which approval is
      next, and only the role that can act on the next step is told it needs
      them. The card explains that the current address stays in effect until
      both approvals are recorded.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B13
    source: ai
    text: The pre-submit hint and the notice shown after an interstate request is
      submitted say that two approvals are needed, the Supervising Principal's
      and then Tax Operations'. They also say the current address stays
      effective until both are recorded.
  - id: S11
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The system adds a named Tax Operations demo reviewer to the Acting as
      picker. This reviewer is a fixed demo identity, separate from Operations
      and from the named Supervising Principal. Choosing it shows the reviewer's
      name and initials in the top bar. It is not a verified sign-in. Only
      invented demo data is used for it.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The client list marks a client as pending, and counts them in the existing
      pending count and the approval filter, while the move waits for either the
      Supervising Principal or Tax Operations. The list entry says which role's
      approval is next. The client stops being pending only when both approvals
      are recorded and the new address takes effect. The list keeps showing the
      effective address until then.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
    source: ai
    text: Each pending row on the Clients list shows which role is next. The list
      makes clear when a change waits for the currently selected demo role. It
      does not describe a change waiting for the other role as waiting for that
      reviewer, in the summary note or elsewhere.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client page shows the pending move, the flagged tax documents and the
      current approval step. The mailing address card says the address stays in
      effect until both approvals are recorded. Same-state changes never appear
      as pending or in the approval list.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system keeps client personal data out of logs, page addresses and
      tracking in the approval flow, and uses record IDs instead. Demo, test and
      seed data for the new reviewer and for pending moves is invented only.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system lets an Advisor propose a move to another state using the existing address checks. The proposal flags the state tax residency certification and the state withholding election form, and both reviewers can see these documents. The current address stays in effect.

### S02 · modify · CAP-ADDRESS-B01

The system keeps a valid change within the same state effective immediately. It needs neither the Supervising Principal's approval nor Tax Operations' approval, and it never enters the approval flow.

### S03 · modify · CAP-ADDRESS-B03

The system approves a move to another state in two ordered steps. The first step is approved by the named Supervising Principal, and the second by the named Tax Operations reviewer. The second approval is allowed only after the first is recorded and the flagged documents are shown to the reviewer. The client's current mailing address does not change at the first approval. After the first approval the move waits for Tax Operations.

### S04 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06, CAP-ROLES-B06

The system refuses an approval from the wrong role or the wrong demo reviewer, an approval out of order (Tax Operations before the Supervising Principal), and a repeat approval of a step already recorded. Each refusal explains why approval is unavailable. The explanation contains no client personal data. The refused attempt changes nothing. The page shows no approve action to a role that cannot approve the current step, and tells that role which role is next.

### S05 · modify · CAP-ADDRESS-B09

The system keeps the rule of one pending address change per client until both approvals are recorded. A new change is refused while the move waits for either reviewer.

### S06 · add · CAP-ADDRESS

The system records for an interstate request who asked for it, how it came in (phone, signed form, client portal or email) and who entered it. A request that came by email alone does not take effect, even after both approvals, until confirmation with the client by phone is recorded.

### S07 · add · CAP-ADDRESS

When Tax Operations gives the final approval and the request is ready to take effect, the system makes the new address current. The client page confirms that the new address is effective. If Tax Operations cannot approve, the move stays pending and the old address stays in effect.

### S08 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

The system keeps in the change history, in order, the Supervising Principal approval and the Tax Operations approval. Each shows the reviewer's name, role and approval time. The history also keeps the previous address, the new address, the effective time and who made the change. Earlier entries are preserved and never rewritten.

### S09 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card's steps show a Supervising Principal approval step followed by a Tax Operations approval step. They mark which approval is next, and only the role that can act on the next step is told it needs them. The card explains that the current address stays in effect until both approvals are recorded.

### S10 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B13

The pre-submit hint and the notice shown after an interstate request is submitted say that two approvals are needed, the Supervising Principal's and then Tax Operations'. They also say the current address stays effective until both are recorded.

### S11 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system adds a named Tax Operations demo reviewer to the Acting as picker. This reviewer is a fixed demo identity, separate from Operations and from the named Supervising Principal. Choosing it shows the reviewer's name and initials in the top bar. It is not a verified sign-in. Only invented demo data is used for it.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The client list marks a client as pending, and counts them in the existing pending count and the approval filter, while the move waits for either the Supervising Principal or Tax Operations. The list entry says which role's approval is next. The client stops being pending only when both approvals are recorded and the new address takes effect. The list keeps showing the effective address until then.

### S13 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03

Each pending row on the Clients list shows which role is next. The list makes clear when a change waits for the currently selected demo role. It does not describe a change waiting for the other role as waiting for that reviewer, in the summary note or elsewhere.

### S14 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client page shows the pending move, the flagged tax documents and the current approval step. The mailing address card says the address stays in effect until both approvals are recorded. Same-state changes never appear as pending or in the approval list.

### S15 · add · CAP-ADDRESS

The system keeps client personal data out of logs, page addresses and tracking in the approval flow, and uses record IDs instead. Demo, test and seed data for the new reviewer and for pending moves is invented only.
