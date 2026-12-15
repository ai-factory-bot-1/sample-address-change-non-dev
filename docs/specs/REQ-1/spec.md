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
      - CAP-ROLES-B02
      - CAP-ROLES-B03
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a fourth role, separate from
      Operations, in the 'Acting as' picker. Tax Operations has its own fixed
      synthetic demo user, and that user's name differs from the Supervising
      Principal's name. The top bar shows the Tax Operations user's name and
      initials when the role is selected. The role is saved and restored like
      the other roles, and a stored Tax Operations value is a valid role.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B03
    source: ai
    text: The system holds a proposed move to another state in two sequential
      approval steps. The Supervising Principal approves first. A different
      named Tax Operations reviewer approves second. Until both approvals are
      recorded, the client's current mailing address stays in effect. The state
      tax residency certification and the state withholding election form stay
      flagged for review. Same-state changes stay immediate, with no approval
      and no flagged documents, exactly as they are now.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: After the Supervising Principal approves a move, the change stays pending
      and is shown as waiting for Tax Operations. The old address stays in
      effect. The proposed address becomes effective only when Tax Operations
      approves, and only after the flagged tax documents have been reviewed and
      both approvals are recorded. If Tax Operations does not approve, the move
      stays pending and the old address stays in effect.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
      - CAP-ROLES-B06
    source: ai
    text: "The system refuses an approval of a pending move, with a clear reason
      that contains no client personal data, in each of these cases. The first
      is an actor whose role is not the one required for the current step:
      Supervising Principal for the first step, Tax Operations for the second.
      This includes the Operations role. The second is the same named reviewer
      who gave the first approval trying to give the second. The third is a Tax
      Operations approval before the Supervising Principal has approved. The
      fourth is an approval of a step that has already been completed. A refused
      approval changes nothing and the change stays pending. These refusals keep
      the existing role-error and not-waiting behavior for the first step."
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address proposal for a client while the client's
      move is pending at either approval step.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: Each successful approval of a move is appended to the change history with
      the reviewer's name, role and time. Earlier entries, including the
      original request record, are kept unchanged. When the new address takes
      effect, the client's history keeps the previous address, the new address,
      when it took effect and who made the change.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
    source: ai
    text: The change card and the pre-submit hint describe the two-step approval.
      The card shows a Supervising Principal approval step and a Tax Operations
      approval step. The current step is the one waiting. The approve action and
      the locked note on the card are offered only to the role that acts at the
      current step. After an approval, the confirmation says the move now waits
      for Tax Operations, or that the new address is effective once the last
      approval is given. The hint before submitting a move to another state says
      that approval by the Supervising Principal and then Tax Operations is
      needed.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Errors, logs and URLs produced by the approval flow contain only record
      IDs, never client names, addresses or other personal data. The demo data
      for these moves, including the two fixed reviewer names, is synthetic
      only.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The Clients list API and the Clients list show, for each client with a
      pending move, whether it is waiting for the Supervising Principal or for
      Tax Operations. A move that the Supervising Principal has approved is
      still listed as pending, waiting for Tax Operations. It is never shown as
      effective.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: The 'Address changes to approve' count and the 'To approve' filter include
      moves at both approval steps. The list makes clear which moves are waiting
      for the currently selected role. The Supervising Principal sees the first
      step as waiting for them, and Tax Operations sees the second step as
      waiting for them. Operations is never shown as able to approve for Tax
      Operations. The notes and the subtitle follow this and no longer assume
      that only the Supervising Principal approves. Advisors, Supervising
      Principals and Tax Operations can see who acts next.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client profile shows the current approval step of a pending move, the
      flagged documents and the current mailing address until the move takes
      effect. The pending note on the mailing address card stays visible after
      the Supervising Principal's approval and until the Tax Operations
      approval. The card shows the new address only after both approvals. The
      history stays visible, and a completed move shows both approvals.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B02, CAP-ROLES-B03, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a fourth role, separate from Operations, in the 'Acting as' picker. Tax Operations has its own fixed synthetic demo user, and that user's name differs from the Supervising Principal's name. The top bar shows the Tax Operations user's name and initials when the role is selected. The role is saved and restored like the other roles, and a stored Tax Operations value is a valid role.

### S02 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B03

The system holds a proposed move to another state in two sequential approval steps. The Supervising Principal approves first. A different named Tax Operations reviewer approves second. Until both approvals are recorded, the client's current mailing address stays in effect. The state tax residency certification and the state withholding election form stay flagged for review. Same-state changes stay immediate, with no approval and no flagged documents, exactly as they are now.

### S03 · add · CAP-ADDRESS

After the Supervising Principal approves a move, the change stays pending and is shown as waiting for Tax Operations. The old address stays in effect. The proposed address becomes effective only when Tax Operations approves, and only after the flagged tax documents have been reviewed and both approvals are recorded. If Tax Operations does not approve, the move stays pending and the old address stays in effect.

### S04 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06, CAP-ROLES-B06

The system refuses an approval of a pending move, with a clear reason that contains no client personal data, in each of these cases. The first is an actor whose role is not the one required for the current step: Supervising Principal for the first step, Tax Operations for the second. This includes the Operations role. The second is the same named reviewer who gave the first approval trying to give the second. The third is a Tax Operations approval before the Supervising Principal has approved. The fourth is an approval of a step that has already been completed. A refused approval changes nothing and the change stays pending. These refusals keep the existing role-error and not-waiting behavior for the first step.

### S05 · modify · CAP-ADDRESS-B09

The system refuses a new address proposal for a client while the client's move is pending at either approval step.

### S06 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

Each successful approval of a move is appended to the change history with the reviewer's name, role and time. Earlier entries, including the original request record, are kept unchanged. When the new address takes effect, the client's history keeps the previous address, the new address, when it took effect and who made the change.

### S07 · modify · CAP-ADDRESS-B11, CAP-ADDRESS-B12, CAP-ADDRESS-B13

The change card and the pre-submit hint describe the two-step approval. The card shows a Supervising Principal approval step and a Tax Operations approval step. The current step is the one waiting. The approve action and the locked note on the card are offered only to the role that acts at the current step. After an approval, the confirmation says the move now waits for Tax Operations, or that the new address is effective once the last approval is given. The hint before submitting a move to another state says that approval by the Supervising Principal and then Tax Operations is needed.

### S08 · add · CAP-ADDRESS

Errors, logs and URLs produced by the approval flow contain only record IDs, never client names, addresses or other personal data. The demo data for these moves, including the two fixed reviewer names, is synthetic only.

### S09 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The Clients list API and the Clients list show, for each client with a pending move, whether it is waiting for the Supervising Principal or for Tax Operations. A move that the Supervising Principal has approved is still listed as pending, waiting for Tax Operations. It is never shown as effective.

### S10 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

The 'Address changes to approve' count and the 'To approve' filter include moves at both approval steps. The list makes clear which moves are waiting for the currently selected role. The Supervising Principal sees the first step as waiting for them, and Tax Operations sees the second step as waiting for them. Operations is never shown as able to approve for Tax Operations. The notes and the subtitle follow this and no longer assume that only the Supervising Principal approves. Advisors, Supervising Principals and Tax Operations can see who acts next.

### S11 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client profile shows the current approval step of a pending move, the flagged documents and the current mailing address until the move takes effect. The pending note on the mailing address card stays visible after the Supervising Principal's approval and until the Tax Operations approval. The card shows the new address only after both approvals. The history stays visible, and a completed move shows both approvals.
