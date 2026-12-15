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
    source: ai
    text: The system offers Tax Operations as a fourth choice in the 'Acting as'
      picker, next to Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system shows a fixed, fictional reviewer name for the Tax Operations
      role in the top bar user chip, with an initials avatar. The name differs
      from the Supervising Principal's name and from every other demo user's
      name. The app does not add sign-in and does not claim to verify anyone's
      real identity.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B02
    source: ai
    text: The system saves a Tax Operations choice in the browser and restores it on
      the next visit, the same way it does for the other roles. A stored value
      that is not a known role still falls back to Advisor.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B07
      - CAP-ROLES-B06
    source: ai
    text: The system accepts Tax Operations as a known role in the actor sent with a
      write request. Tax Operations is a separate role from Operations. It has
      no Operations permissions, so approving an account application as Tax
      Operations is refused. Operations has no Tax Operations permissions
      either.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: When an Advisor proposes a move to another state, the system keeps the
      current mailing address in effect. It flags 'State tax residency
      certification' and 'State withholding election form' for review and holds
      the change for the Supervising Principal's approval first, then Tax
      Operations' approval. On the client profile it shows both flagged document
      names and which approval is next.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
    source: ai
    text: Only the named Supervising Principal can give the first approval on a
      pending move. The system records it at once in the change history with the
      approver's name, role and time. It then shows Tax Operations as the next
      approval and does not apply the new address.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The named Tax Operations reviewer can review the flagged documents on the
      client profile and must confirm that review when giving the second
      approval. The second approval is refused if the review is not confirmed.
      It is also refused if the approver is the same named reviewer who gave the
      first approval.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The new address takes effect only after the first approval, the second
      approval and the confirmed tax review are all recorded. The change then
      becomes effective and the client's mailing address becomes the proposed
      address. If Tax Operations does not approve, the change stays pending and
      the current address is unchanged. The request record is kept.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B06
      - CAP-ADDRESS-B05
    source: ai
    text: The system refuses an approval from the wrong role, out of order
      (including Tax Operations before the first approval), from the same named
      reviewer as the first approval, or at a step that is already approved. The
      refusal says why and does not include client details. On refusal the
      address, the pending step and the approval history are unchanged.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address proposal for a client while either the
      Supervising Principal approval or the Tax Operations approval is pending.
      The locked form note on the client page still shows while either is
      pending.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: Each move-to-another-state card shows both approvals in order, each with
      the approver's name, role and time, and shows which approval is current.
      The card keeps the old and new addresses, who made the change, and when it
      took effect. Each approval is appended to the history and no earlier entry
      is changed. A role that cannot act at the current step sees a locked note
      instead of an approve button.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The advisor's pre-submit hint for a move to another state says that the
      move needs approval from the Supervising Principal and then from Tax
      Operations before it takes effect.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: A same-state address change still takes effect immediately, with no
      flagged documents, no reviews and no approvals. Its request and effective
      entries are kept in the address history with the previous and new address,
      who made the change and when it took effect.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: "The client list API reports, for each client with a pending move, which
      stage the change is waiting at: Supervising Principal approval or Tax
      Operations approval. A client has no pending marker once the change takes
      effect after both approvals and the tax review. A client with only a
      same-state change has no pending marker."
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The Clients page shows which pending moves are waiting for the Supervising
      Principal and which are waiting for Tax Operations. Both stages count in
      the 'Address changes to approve' figure and in the 'To approve' filter. A
      change is shown as waiting for the current role only when that role can
      act at that stage. For other roles the change is shown as waiting for the
      role that must act.
  - id: S16
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client page's Mailing address card keeps showing the current address,
      and a note that the change is waiting for approval, while either approval
      is pending. The card shows the new address only after both approvals and
      the tax review are recorded.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a fourth choice in the 'Acting as' picker, next to Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

The system shows a fixed, fictional reviewer name for the Tax Operations role in the top bar user chip, with an initials avatar. The name differs from the Supervising Principal's name and from every other demo user's name. The app does not add sign-in and does not claim to verify anyone's real identity.

### S03 · modify · CAP-ROLES-B03, CAP-ROLES-B02

The system saves a Tax Operations choice in the browser and restores it on the next visit, the same way it does for the other roles. A stored value that is not a known role still falls back to Advisor.

### S04 · modify · CAP-ROLES-B07, CAP-ROLES-B06

The system accepts Tax Operations as a known role in the actor sent with a write request. Tax Operations is a separate role from Operations. It has no Operations permissions, so approving an account application as Tax Operations is refused. Operations has no Tax Operations permissions either.

### S05 · modify · CAP-ADDRESS-B02

When an Advisor proposes a move to another state, the system keeps the current mailing address in effect. It flags 'State tax residency certification' and 'State withholding election form' for review and holds the change for the Supervising Principal's approval first, then Tax Operations' approval. On the client profile it shows both flagged document names and which approval is next.

### S06 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05

Only the named Supervising Principal can give the first approval on a pending move. The system records it at once in the change history with the approver's name, role and time. It then shows Tax Operations as the next approval and does not apply the new address.

### S07 · add · CAP-ADDRESS

The named Tax Operations reviewer can review the flagged documents on the client profile and must confirm that review when giving the second approval. The second approval is refused if the review is not confirmed. It is also refused if the approver is the same named reviewer who gave the first approval.

### S08 · add · CAP-ADDRESS

The new address takes effect only after the first approval, the second approval and the confirmed tax review are all recorded. The change then becomes effective and the client's mailing address becomes the proposed address. If Tax Operations does not approve, the change stays pending and the current address is unchanged. The request record is kept.

### S09 · modify · CAP-ADDRESS-B06, CAP-ADDRESS-B05

The system refuses an approval from the wrong role, out of order (including Tax Operations before the first approval), from the same named reviewer as the first approval, or at a step that is already approved. The refusal says why and does not include client details. On refusal the address, the pending step and the approval history are unchanged.

### S10 · modify · CAP-ADDRESS-B09

The system refuses a new address proposal for a client while either the Supervising Principal approval or the Tax Operations approval is pending. The locked form note on the client page still shows while either is pending.

### S11 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

Each move-to-another-state card shows both approvals in order, each with the approver's name, role and time, and shows which approval is current. The card keeps the old and new addresses, who made the change, and when it took effect. Each approval is appended to the history and no earlier entry is changed. A role that cannot act at the current step sees a locked note instead of an approve button.

### S12 · modify · CAP-ADDRESS-B11

The advisor's pre-submit hint for a move to another state says that the move needs approval from the Supervising Principal and then from Tax Operations before it takes effect.

### S13 · modify · CAP-ADDRESS-B01

A same-state address change still takes effect immediately, with no flagged documents, no reviews and no approvals. Its request and effective entries are kept in the address history with the previous and new address, who made the change and when it took effect.

### S14 · modify · CAP-CLIENTS-B01

The client list API reports, for each client with a pending move, which stage the change is waiting at: Supervising Principal approval or Tax Operations approval. A client has no pending marker once the change takes effect after both approvals and the tax review. A client with only a same-state change has no pending marker.

### S15 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The Clients page shows which pending moves are waiting for the Supervising Principal and which are waiting for Tax Operations. Both stages count in the 'Address changes to approve' figure and in the 'To approve' filter. A change is shown as waiting for the current role only when that role can act at that stage. For other roles the change is shown as waiting for the role that must act.

### S16 · modify · CAP-CLIENTS-B09

The client page's Mailing address card keeps showing the current address, and a note that the change is waiting for approval, while either approval is pending. The card shows the new address only after both approvals and the tax review are recorded.
