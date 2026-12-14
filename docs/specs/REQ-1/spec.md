---
requirement: REQ-1
title: Out-of-state address changes need Tax Operations approval too
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
items:
  - id: S01
    change: modify
    covers:
      - CAP-ROLES-B01
    source: ai
    text: The "Acting as" picker in the top bar offers a fourth role, Tax
      Operations, beside Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B03
    source: ai
    text: The system remembers Tax Operations as the chosen role when the page is
      reloaded, as it does for the other roles.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B04
      - CAP-ROLES-B05
    source: ai
    text: The system gives Tax Operations its own fixed, named demo user with
      initials. The top bar shows that user the same way as the other roles, and
      that user is recorded as the actor in the audit trail for every action
      taken in the Tax Operations role.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B07
      - CAP-ROLES-B08
    source: ai
    text: "The system treats Tax Operations as a real role in its role checks: the
      actor check accepts it as a valid role, and the role check applies to it
      for the second approval and the rejection of an out-of-state change."
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "A move to another state waits for two approvals in order: first the
      Supervising Principal, then Tax Operations. The client's current address
      stays in effect until both have approved."
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: While a move to another state is waiting for approval, the state tax
      documents that may be affected stay flagged for review on that change.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal approves a move to another state, the
      change does not take effect. It then waits for Tax Operations approval,
      and the Principal's approval is added to the change's history.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When Tax Operations approves a move to another state, the proposed address
      becomes effective and the mailing address on the client page updates. The
      history gains an entry with the approver's name, role and time, placed
      after the Principal's entry and before the address takes effect.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B07
    source: ai
    text: A waiting change shows its approve action only to the role it is waiting
      for. The API refuses any other role every time, with a message that names
      the role needed, and the change stays waiting. The locked note on the card
      names the approver the change is waiting for.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: If the Tax Operations approval carries the same person's name as the
      Supervising Principal's approval, the system refuses it and tells the
      person that the two approvals must come from different people. The change
      stays waiting.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations can reject a move to another state that is waiting for
      approval, but only with a reason. Any other role is refused every time,
      with a message that names the role needed.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A rejected change ends. The client's current address stays in effect. The
      history gains a rejection entry with the reason, the rejecting person's
      name, role and time, and keeps the earlier request, the flagged tax
      documents and the Principal's approval.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B08
    source: ai
    text: A rejected change no longer counts as waiting for approval, so an Advisor
      can submit a corrected change for that client.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B10
    source: ai
    text: The change card for a move to another state shows the steps Requested,
      Supervising Principal approval, Tax Operations approval and In effect, and
      marks the step the change is waiting on.
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B10
    source: ai
    text: The change card for a rejected change shows that it was rejected, with the
      reason and the rejecting person's name and time. The client page shows
      that the current address stays in effect.
  - id: S16
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The route hint for a move to another state says that it needs Supervising
      Principal approval and then Tax Operations approval before it takes
      effect.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: A same-state change still takes effect at once when an Advisor submits it,
      with no approval and no flagged documents.
  - id: S18
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The client list labels each waiting change with the approval it is waiting
      for, and marks the row as needing a person only when that approval is the
      acting role's turn.
  - id: S19
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: A client whose latest change is same-state or rejected shows no open
      change in the client list.
  - id: S20
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: The summary note for address changes to approve says "Waiting for you"
      when the acting role is the one the waiting change needs, and otherwise
      says whose turn it is.
---

# REQ-1: Out-of-state address changes need Tax Operations approval too

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The "Acting as" picker in the top bar offers a fourth role, Tax Operations, beside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B03

The system remembers Tax Operations as the chosen role when the page is reloaded, as it does for the other roles.

### S03 · modify · CAP-ROLES-B04, CAP-ROLES-B05

The system gives Tax Operations its own fixed, named demo user with initials. The top bar shows that user the same way as the other roles, and that user is recorded as the actor in the audit trail for every action taken in the Tax Operations role.

### S04 · modify · CAP-ROLES-B07, CAP-ROLES-B08

The system treats Tax Operations as a real role in its role checks: the actor check accepts it as a valid role, and the role check applies to it for the second approval and the rejection of an out-of-state change.

### S05 · modify · CAP-ADDRESS-B02

A move to another state waits for two approvals in order: first the Supervising Principal, then Tax Operations. The client's current address stays in effect until both have approved.

### S06 · modify · CAP-ADDRESS-B02

While a move to another state is waiting for approval, the state tax documents that may be affected stay flagged for review on that change.

### S07 · modify · CAP-ADDRESS-B03

When the Supervising Principal approves a move to another state, the change does not take effect. It then waits for Tax Operations approval, and the Principal's approval is added to the change's history.

### S08 · modify · CAP-ADDRESS-B03

When Tax Operations approves a move to another state, the proposed address becomes effective and the mailing address on the client page updates. The history gains an entry with the approver's name, role and time, placed after the Principal's entry and before the address takes effect.

### S09 · modify · CAP-ADDRESS-B07

A waiting change shows its approve action only to the role it is waiting for. The API refuses any other role every time, with a message that names the role needed, and the change stays waiting. The locked note on the card names the approver the change is waiting for.

### S10 · add · CAP-ADDRESS

If the Tax Operations approval carries the same person's name as the Supervising Principal's approval, the system refuses it and tells the person that the two approvals must come from different people. The change stays waiting.

### S11 · add · CAP-ADDRESS

Tax Operations can reject a move to another state that is waiting for approval, but only with a reason. Any other role is refused every time, with a message that names the role needed.

### S12 · add · CAP-ADDRESS

A rejected change ends. The client's current address stays in effect. The history gains a rejection entry with the reason, the rejecting person's name, role and time, and keeps the earlier request, the flagged tax documents and the Principal's approval.

### S13 · modify · CAP-ADDRESS-B08

A rejected change no longer counts as waiting for approval, so an Advisor can submit a corrected change for that client.

### S14 · modify · CAP-ADDRESS-B10

The change card for a move to another state shows the steps Requested, Supervising Principal approval, Tax Operations approval and In effect, and marks the step the change is waiting on.

### S15 · modify · CAP-ADDRESS-B10

The change card for a rejected change shows that it was rejected, with the reason and the rejecting person's name and time. The client page shows that the current address stays in effect.

### S16 · modify · CAP-ADDRESS-B11

The route hint for a move to another state says that it needs Supervising Principal approval and then Tax Operations approval before it takes effect.

### S17 · modify · CAP-ADDRESS-B01

A same-state change still takes effect at once when an Advisor submits it, with no approval and no flagged documents.

### S18 · modify · CAP-CLIENTS-B02

The client list labels each waiting change with the approval it is waiting for, and marks the row as needing a person only when that approval is the acting role's turn.

### S19 · modify · CAP-CLIENTS-B02

A client whose latest change is same-state or rejected shows no open change in the client list.

### S20 · modify · CAP-CLIENTS-B03

The summary note for address changes to approve says "Waiting for you" when the acting role is the one the waiting change needs, and otherwise says whose turn it is.
