---
requirement: REQ-1
title: Two approvals for out-of-state moves
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
items:
  - id: S01
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "The system holds an out-of-state move for two approvals in order: the
      Supervising Principal first, then Tax Operations. The move does not take
      effect after the first approval alone, and the current address stays in
      effect until the second approval. The two tax documents are still
      flagged."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: After an out-of-state move is submitted on the client page, the notice
      says that the Supervising Principal and then Tax Operations must approve
      it, and that the current address stays in effect until then.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before the advisor submits, the address form's hint for a move to another
      state says the move takes effect only after the Supervising Principal and
      then Tax Operations approve it, not after the first approval alone. The
      hint for a move within the same state is unchanged.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the Supervising Principal gives the first approval of an out-of-state
      move, the change stays waiting and the page notice says it now waits for
      Tax Operations. The approval is added to the change history with the
      approver's name, role and time. Earlier history entries and the previous
      address are kept, and the new address is not yet effective.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations gives the second approval of a move that the
      Supervising Principal has already approved, the change becomes effective
      and the client's mailing address shows the new address. The approval is
      added to the change history with the approver's name, role and time,
      followed by the effective entry. The page confirms with a toast and a
      notice.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: Only the Supervising Principal can give the first approval of an
      out-of-state move, and only Tax Operations can give the second. Every
      other role is refused by the app on each request, not only hidden in the
      page. On the change card, only the approver whose approval is outstanding
      sees the approve button; other roles see a locked note that names the
      approver they need.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: "The system refuses an approval of an address change when it is not the
      next approval due: a second approval before the first, an approval of a
      change that is already effective, and an approval by the same person who
      gave the earlier approval. Each refusal leaves the change unchanged."
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card for an out-of-state move shows two approval steps in
      order, Supervising Principal approval and then Tax Operations approval.
      The step waiting for a person is the current one, captioned for the
      viewer's role, and the in-effect step is upcoming until the second
      approval. A same-state change still shows no approval step.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B01
    source: ai
    text: The Acting as picker in the top bar offers Tax Operations as a role
      alongside Advisor, Supervising Principal and Operations.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: Tax Operations maps to one fixed demo user, like the other roles, and the
      top bar shows that user when the role is chosen.
  - id: S11
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: A write request is accepted only when its actor has a name and one of the
      four roles, including Tax Operations.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: "The client list marks a client whose address change is waiting, and the
      mark shows which approval is outstanding: the Supervising Principal's
      first approval or Tax Operations' second approval. The mark is absent once
      the change is effective, and a same-state change never shows one."
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: In the client list rows, the status shown for a waiting address change
      says which approval it is waiting for, the Supervising Principal or Tax
      Operations.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: "The client list summary's note for address changes to approve names the
      approver the changes are with: it reads 'Waiting for you' for the role
      whose approval is outstanding, and otherwise names the Supervising
      Principal or Tax Operations."
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The pending note on the client's mailing address card names the approval
      the change is waiting for, the Supervising Principal or Tax Operations,
      and still says the current address stays in effect until then.
  - id: S16
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: A move within the same state still takes effect at once with no approval
      step, as before.
---

# REQ-1: Two approvals for out-of-state moves

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds an out-of-state move for two approvals in order: the Supervising Principal first, then Tax Operations. The move does not take effect after the first approval alone, and the current address stays in effect until the second approval. The two tax documents are still flagged.

### S02 · modify · CAP-ADDRESS-B02

After an out-of-state move is submitted on the client page, the notice says that the Supervising Principal and then Tax Operations must approve it, and that the current address stays in effect until then.

### S03 · modify · CAP-ADDRESS-B11

Before the advisor submits, the address form's hint for a move to another state says the move takes effect only after the Supervising Principal and then Tax Operations approve it, not after the first approval alone. The hint for a move within the same state is unchanged.

### S04 · modify · CAP-ADDRESS-B03

When the Supervising Principal gives the first approval of an out-of-state move, the change stays waiting and the page notice says it now waits for Tax Operations. The approval is added to the change history with the approver's name, role and time. Earlier history entries and the previous address are kept, and the new address is not yet effective.

### S05 · add · CAP-ADDRESS

When Tax Operations gives the second approval of a move that the Supervising Principal has already approved, the change becomes effective and the client's mailing address shows the new address. The approval is added to the change history with the approver's name, role and time, followed by the effective entry. The page confirms with a toast and a notice.

### S06 · modify · CAP-ADDRESS-B05

Only the Supervising Principal can give the first approval of an out-of-state move, and only Tax Operations can give the second. Every other role is refused by the app on each request, not only hidden in the page. On the change card, only the approver whose approval is outstanding sees the approve button; other roles see a locked note that names the approver they need.

### S07 · modify · CAP-ADDRESS-B06

The system refuses an approval of an address change when it is not the next approval due: a second approval before the first, an approval of a change that is already effective, and an approval by the same person who gave the earlier approval. Each refusal leaves the change unchanged.

### S08 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card for an out-of-state move shows two approval steps in order, Supervising Principal approval and then Tax Operations approval. The step waiting for a person is the current one, captioned for the viewer's role, and the in-effect step is upcoming until the second approval. A same-state change still shows no approval step.

### S09 · modify · CAP-ROLES-B01

The Acting as picker in the top bar offers Tax Operations as a role alongside Advisor, Supervising Principal and Operations.

### S10 · modify · CAP-ROLES-B05

Tax Operations maps to one fixed demo user, like the other roles, and the top bar shows that user when the role is chosen.

### S11 · modify · CAP-ROLES-B07

A write request is accepted only when its actor has a name and one of the four roles, including Tax Operations.

### S12 · modify · CAP-CLIENTS-B01

The client list marks a client whose address change is waiting, and the mark shows which approval is outstanding: the Supervising Principal's first approval or Tax Operations' second approval. The mark is absent once the change is effective, and a same-state change never shows one.

### S13 · modify · CAP-CLIENTS-B03

In the client list rows, the status shown for a waiting address change says which approval it is waiting for, the Supervising Principal or Tax Operations.

### S14 · modify · CAP-CLIENTS-B02

The client list summary's note for address changes to approve names the approver the changes are with: it reads 'Waiting for you' for the role whose approval is outstanding, and otherwise names the Supervising Principal or Tax Operations.

### S15 · modify · CAP-CLIENTS-B09

The pending note on the client's mailing address card names the approval the change is waiting for, the Supervising Principal or Tax Operations, and still says the current address stays in effect until then.

### S16 · modify · CAP-ADDRESS-B01

A move within the same state still takes effect at once with no approval step, as before.
