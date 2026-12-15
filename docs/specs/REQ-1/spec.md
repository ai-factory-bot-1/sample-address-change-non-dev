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
      - CAP-ROLES-B03
      - CAP-ROLES-B05
    source: ai
    text: The system offers a Tax Operations role, separate from Operations and from
      Supervising Principal, as a fourth option in the 'Acting as' picker. It
      maps to one fixed, named synthetic demo reviewer. The user chip shows that
      reviewer's name when the role is chosen. The choice is remembered like the
      other roles, and there is still no sign-in or identity verification.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a known role in the actor of write
      requests. It rejects unknown roles as before. Role refusals name the Tax
      Operations role when it is the one required.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B02
    source: ai
    text: When an Advisor proposes a move to another state, the system keeps the
      current mailing address in effect and flags the state tax residency
      certification and the state withholding election form. The change waits
      for Supervising Principal approval as its first step. It records no
      effective time yet. Both the previous and the proposed address are kept. A
      change within the same state still takes effect at once with no approval.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When the named Supervising Principal demo reviewer approves a move, the
      system appends an approval entry to the change history with the reviewer's
      name, role and approval time. The move then waits for Tax Operations. The
      current address stays in effect, no effective time is recorded, and the
      earlier request entries are kept. Principal approval alone never makes the
      new address effective.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses a Principal approval if the actor is not the named
      Supervising Principal reviewer, if the change has already had its
      Principal approval, or if the change is not waiting for the Principal. The
      address and history stay unchanged. The refusal message explains why and
      contains no client personal data.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When the Tax Operations demo reviewer approves a move that is waiting for
      Tax Operations, the system makes the proposed address the effective
      address. This is allowed only because the Principal's approval is on
      record. The system records the Tax Operations reviewer's name, role and
      approval time as a separate history entry from the Principal's. It also
      records when the new address took effect and who made it effective. The
      previous and new addresses and all earlier request and approval entries
      are kept.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses final approval from any role other than Tax Operations,
      including Operations. It also refuses it from the same named reviewer who
      gave the first approval, and on a move that is not waiting for Tax
      Operations. On refusal the move stays pending, the current address stays
      in effect, and the address and history are unchanged. The refusal message
      explains the reason and contains no client personal data.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one address change waiting for approval per client.
      A second change is refused while the first is waiting at either the
      Principal stage or the Tax Operations stage. The Advisor's form is locked
      in both stages.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B05
    source: ai
    text: On a move's card, the progress steps show a Principal approval step
      followed by a Tax Operations approval step before In effect. The step
      waiting for a person is current, and its caption matches the selected
      role. Each completed approval shows the reviewer's name. The approve
      button and the locked note shown to other roles name the reviewer the move
      is waiting for. A Tax Operations reviewer sees the flagged tax documents
      on the card.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports which stage a pending move is in, waiting for
      the Supervising Principal or waiting for Tax Operations. A client with no
      pending move has no pending status.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: On the Clients page, a client row shows whether its move is waiting for
      the Supervising Principal or for Tax Operations. The pending count, the
      'To approve' filter, the subtitle and the 'No open changes' count include
      moves at both stages. The 'Waiting for you' note appears only when the
      selected role is the reviewer who acts next. Other roles see a note that
      names the reviewer who is acting.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: On the client profile, while a move waits at either stage, the Mailing
      address card shows the current address as in effect. It says which
      reviewer the move is waiting for and lists the flagged tax documents. The
      proposed address is shown as current only after both approvals are
      recorded.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B10
    source: ai
    text: On the client profile, each address change shows both approval entries,
      Principal and Tax Operations, with reviewer name, role and time. It also
      shows the old and new address, who made the change effective and when. The
      waiting stage is shown on the card, and all history entries are kept.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B05

The system offers a Tax Operations role, separate from Operations and from Supervising Principal, as a fourth option in the 'Acting as' picker. It maps to one fixed, named synthetic demo reviewer. The user chip shows that reviewer's name when the role is chosen. The choice is remembered like the other roles, and there is still no sign-in or identity verification.

### S02 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system accepts Tax Operations as a known role in the actor of write requests. It rejects unknown roles as before. Role refusals name the Tax Operations role when it is the one required.

### S03 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B02

When an Advisor proposes a move to another state, the system keeps the current mailing address in effect and flags the state tax residency certification and the state withholding election form. The change waits for Supervising Principal approval as its first step. It records no effective time yet. Both the previous and the proposed address are kept. A change within the same state still takes effect at once with no approval.

### S04 · modify · CAP-ADDRESS-B03

When the named Supervising Principal demo reviewer approves a move, the system appends an approval entry to the change history with the reviewer's name, role and approval time. The move then waits for Tax Operations. The current address stays in effect, no effective time is recorded, and the earlier request entries are kept. Principal approval alone never makes the new address effective.

### S05 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses a Principal approval if the actor is not the named Supervising Principal reviewer, if the change has already had its Principal approval, or if the change is not waiting for the Principal. The address and history stay unchanged. The refusal message explains why and contains no client personal data.

### S06 · add · CAP-ADDRESS

When the Tax Operations demo reviewer approves a move that is waiting for Tax Operations, the system makes the proposed address the effective address. This is allowed only because the Principal's approval is on record. The system records the Tax Operations reviewer's name, role and approval time as a separate history entry from the Principal's. It also records when the new address took effect and who made it effective. The previous and new addresses and all earlier request and approval entries are kept.

### S07 · add · CAP-ADDRESS

The system refuses final approval from any role other than Tax Operations, including Operations. It also refuses it from the same named reviewer who gave the first approval, and on a move that is not waiting for Tax Operations. On refusal the move stays pending, the current address stays in effect, and the address and history are unchanged. The refusal message explains the reason and contains no client personal data.

### S08 · modify · CAP-ADDRESS-B09

The system allows only one address change waiting for approval per client. A second change is refused while the first is waiting at either the Principal stage or the Tax Operations stage. The Advisor's form is locked in both stages.

### S09 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B05

On a move's card, the progress steps show a Principal approval step followed by a Tax Operations approval step before In effect. The step waiting for a person is current, and its caption matches the selected role. Each completed approval shows the reviewer's name. The approve button and the locked note shown to other roles name the reviewer the move is waiting for. A Tax Operations reviewer sees the flagged tax documents on the card.

### S10 · modify · CAP-CLIENTS-B01

The client list API reports which stage a pending move is in, waiting for the Supervising Principal or waiting for Tax Operations. A client with no pending move has no pending status.

### S11 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

On the Clients page, a client row shows whether its move is waiting for the Supervising Principal or for Tax Operations. The pending count, the 'To approve' filter, the subtitle and the 'No open changes' count include moves at both stages. The 'Waiting for you' note appears only when the selected role is the reviewer who acts next. Other roles see a note that names the reviewer who is acting.

### S12 · modify · CAP-CLIENTS-B09

On the client profile, while a move waits at either stage, the Mailing address card shows the current address as in effect. It says which reviewer the move is waiting for and lists the flagged tax documents. The proposed address is shown as current only after both approvals are recorded.

### S13 · modify · CAP-CLIENTS-B10

On the client profile, each address change shows both approval entries, Principal and Tax Operations, with reviewer name, role and time. It also shows the old and new address, who made the change effective and when. The waiting stage is shown on the card, and all history entries are kept.
