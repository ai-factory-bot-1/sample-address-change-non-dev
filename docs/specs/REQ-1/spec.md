---
requirement: REQ-1
title: Two approvals for out-of-state address changes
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
      Operations, alongside Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: Tax Operations has its own named demo user. When that role is chosen, the
      top bar shows that user's name and initials.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B04
    source: ai
    text: The system refuses every address change proposal from a Tax Operations
      actor with a 403 response, even when the address is invalid, and the
      client page shows Tax Operations the locked note instead of the change
      form.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a move to another state, the change
      does not take effect. It moves to a waiting step for Tax Operations, and
      the client's current address stays in effect.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The history of a move to another state gains an entry for the Supervising
      Principal's approval, with that principal's name, role and time, and all
      earlier entries stay in place.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: On a move to another state, the steps show Principal approval as done and
      Tax Operations approval as the current step while the change waits for it.
      That step's caption reads 'Needs you' for Tax Operations and 'Waiting for
      approval' for other roles, and the In effect step is upcoming.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: "Only the role whose approval step a change is at can approve it: a
      Supervising Principal at the principal step and Tax Operations at the Tax
      Operations step. Other roles see no approve control and a locked note that
      names the role the change waits for."
  - id: S08
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: A change that is waiting at either approval step marks its client in the
      client list as waiting, shows the waiting status in the client's row, and
      is included when the 'To approve' switch is on.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The 'Address changes to approve' figure on the client list counts changes
      waiting at either approval step, and its note is correct for the step each
      waiting change is at, for each role.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: A client can still have only one address change waiting for approval at a
      time, including while the change waits for Tax Operations, so a second
      change is refused in that period.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Only Tax Operations can approve a move to another state at the Tax
      Operations step. When Tax Operations approves, the proposed address
      becomes the client's effective address and the change is done.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The history of a move to another state gains a Tax Operations approval
      entry with that approver's name, role and time, followed by an entry that
      the address is effective. The previous address and all earlier entries
      stay visible on the card, and no entry is overwritten.
  - id: S13
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: A move to another state never takes effect before both the Supervising
      Principal and Tax Operations have approved it.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations can refuse a move to another state while it waits for Tax
      Operations approval. The refusal requires a reason of at most 200
      characters, and the system refuses the refusal with a field error on the
      reason when no reason is given.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The change card offers a refuse action with a reason field only to Tax
      Operations while the change waits for them. Other roles do not see the
      refuse action.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a refusal from any role other than Tax Operations.
  - id: S17
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "A refused change rejects the address change completely: the client's
      mailing address does not change, and the change is no longer waiting for
      anyone."
  - id: S18
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The history of a refused change records the refusal with the reason, and
      the name, role and time of the person who refused. The previous and
      proposed addresses stay on the card.
  - id: S19
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The advisor sees the refusal reason on the change card and in its history.
  - id: S20
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The refusal reason is shown on the client page only. It never appears in
      the web address or in any error message.
  - id: S21
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: After a change is refused, the advisor can propose a new address change
      for that client straight away, and the refused change stays in the
      client's history.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The "Acting as" picker in the top bar offers a fourth role, Tax Operations, alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

Tax Operations has its own named demo user. When that role is chosen, the top bar shows that user's name and initials.

### S03 · modify · CAP-ADDRESS-B04

The system refuses every address change proposal from a Tax Operations actor with a 403 response, even when the address is invalid, and the client page shows Tax Operations the locked note instead of the change form.

### S04 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a move to another state, the change does not take effect. It moves to a waiting step for Tax Operations, and the client's current address stays in effect.

### S05 · modify · CAP-ADDRESS-B03

The history of a move to another state gains an entry for the Supervising Principal's approval, with that principal's name, role and time, and all earlier entries stay in place.

### S06 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

On a move to another state, the steps show Principal approval as done and Tax Operations approval as the current step while the change waits for it. That step's caption reads 'Needs you' for Tax Operations and 'Waiting for approval' for other roles, and the In effect step is upcoming.

### S07 · modify · CAP-ADDRESS-B05

Only the role whose approval step a change is at can approve it: a Supervising Principal at the principal step and Tax Operations at the Tax Operations step. Other roles see no approve control and a locked note that names the role the change waits for.

### S08 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03, CAP-CLIENTS-B04

A change that is waiting at either approval step marks its client in the client list as waiting, shows the waiting status in the client's row, and is included when the 'To approve' switch is on.

### S09 · modify · CAP-CLIENTS-B02

The 'Address changes to approve' figure on the client list counts changes waiting at either approval step, and its note is correct for the step each waiting change is at, for each role.

### S10 · modify · CAP-ADDRESS-B09

A client can still have only one address change waiting for approval at a time, including while the change waits for Tax Operations, so a second change is refused in that period.

### S11 · add · CAP-ADDRESS

Only Tax Operations can approve a move to another state at the Tax Operations step. When Tax Operations approves, the proposed address becomes the client's effective address and the change is done.

### S12 · add · CAP-ADDRESS

The history of a move to another state gains a Tax Operations approval entry with that approver's name, role and time, followed by an entry that the address is effective. The previous address and all earlier entries stay visible on the card, and no entry is overwritten.

### S13 · add · CAP-ADDRESS

A move to another state never takes effect before both the Supervising Principal and Tax Operations have approved it.

### S14 · add · CAP-ADDRESS

Tax Operations can refuse a move to another state while it waits for Tax Operations approval. The refusal requires a reason of at most 200 characters, and the system refuses the refusal with a field error on the reason when no reason is given.

### S15 · add · CAP-ADDRESS

The change card offers a refuse action with a reason field only to Tax Operations while the change waits for them. Other roles do not see the refuse action.

### S16 · add · CAP-ADDRESS

The system refuses a refusal from any role other than Tax Operations.

### S17 · add · CAP-ADDRESS

A refused change rejects the address change completely: the client's mailing address does not change, and the change is no longer waiting for anyone.

### S18 · add · CAP-ADDRESS

The history of a refused change records the refusal with the reason, and the name, role and time of the person who refused. The previous and proposed addresses stay on the card.

### S19 · add · CAP-ADDRESS

The advisor sees the refusal reason on the change card and in its history.

### S20 · add · CAP-ADDRESS

The refusal reason is shown on the client page only. It never appears in the web address or in any error message.

### S21 · modify · CAP-ADDRESS-B09

After a change is refused, the advisor can propose a new address change for that client straight away, and the refused change stays in the client's history.
