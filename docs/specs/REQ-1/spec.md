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
      - CAP-ROLES-B04
    source: ai
    text: "The system lets a user pick a Tax Operations role in the existing 'Acting
      as' picker, without signing in. Tax Operations is a separate role from
      Operations, and the picker lists it alongside Advisor, Supervising
      Principal and Operations. Choosing it works like choosing any other role:
      the choice is remembered in the browser and applies at once."
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system gives the Tax Operations role one named demo reviewer who is
      different from the Supervising Principal demo user and from the Operations
      demo user. The top bar shows this name and its initials while Tax
      Operations is selected. The demo data uses synthetic names only.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a valid role in the actor sent with a
      write request. A request with an unknown role is still rejected as before.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: When an Advisor proposes a move to another state, the system keeps the
      current mailing address in effect. It flags the 'State tax residency
      certification' and 'State withholding election form' for review. It holds
      the move as waiting for the Supervising Principal, the first of two
      approvals. Same-state changes stay effective immediately, as they do
      today.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets only the named demo Supervising Principal give the first
      approval on a move to another state that is waiting for the Supervising
      Principal. After this approval the move is waiting for Tax Operations and
      the current address stays in effect. The approval adds the Principal's
      name, role and approval time to the change history. The original request,
      both address values and all earlier history entries stay unchanged.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system allows the second approval of a move only from the named Tax
      Operations demo reviewer, and only after the Supervising Principal's
      approval is recorded. Only then does the new address take effect and the
      move stop being pending. The history keeps the previous and new addresses,
      the Principal's and the Tax Operations reviewer's names, roles and
      approval times, and who made the new address effective and when. Earlier
      entries are not changed.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: "The system refuses an approval from the wrong role, including Operations
      trying to give the Tax Operations approval and an Advisor trying either
      approval. It refuses a second approval before the Principal has approved.
      It refuses a repeat approval of a stage that is already approved. Each
      refusal explains why, without client personal data in the message. Nothing
      changes: the address, status and history stay as they were, and the move
      stays pending."
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address change for a client while a move is
      waiting for either approval, the Supervising Principal's or Tax
      Operations'. The change form stays locked with a note that the change is
      waiting for approval, and the mailing address card says the current
      address stays in effect until then.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The advisor's pre-submit hint for a move to another state says the change
      needs approval from both the Supervising Principal and Tax Operations
      before it takes effect.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B05
    source: ai
    text: The change card for a move to another state shows separate Supervising
      Principal and Tax Operations approval steps. The step waiting for a person
      is the current one, and it is marked as needing the user only for the role
      that can act on it. The card shows which reviewer the move is waiting for.
      For a pending change, the card shows the Principal's recorded approval
      (name and time) and the two flagged tax documents, so the Tax Operations
      reviewer can review them before approving. Only the named Tax Operations
      reviewer sees the approve action for the second stage; only the
      Supervising Principal sees it for the first stage. Other roles see a note
      naming who the change is waiting for.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: After each approval and each submission, the confirmation notice on the
      client page says what the move is now waiting for. After the Principal
      approves it says it now waits for Tax Operations and the current address
      stays effective. After Tax Operations approves it says the new address is
      effective.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports a pending change status for a client whose
      move is waiting for the Supervising Principal. It reports a distinct
      pending status for a client whose move is waiting for Tax Operations. A
      client has no pending status once Tax Operations has approved and the new
      address is effective.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The Clients list shows, for each client with a pending move, whether it is
      waiting for the Supervising Principal or for Tax Operations. Both kinds
      stay in the 'To approve' filter, and its count includes both. The summary
      count of address changes to approve includes both. Its note says 'Waiting
      for you' only to the role that must act on it, and otherwise names who it
      is with. 'No open changes' counts only clients with no pending move.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client profile shows that a pending move is waiting for the
      Supervising Principal or for Tax Operations. It keeps the current mailing
      address in effect and shows the new address only once Tax Operations has
      approved. Each address change card in the client's history shows both
      approvals, with the reviewers' names, roles and times, and the previous
      and new addresses.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B04

The system lets a user pick a Tax Operations role in the existing 'Acting as' picker, without signing in. Tax Operations is a separate role from Operations, and the picker lists it alongside Advisor, Supervising Principal and Operations. Choosing it works like choosing any other role: the choice is remembered in the browser and applies at once.

### S02 · modify · CAP-ROLES-B05

The system gives the Tax Operations role one named demo reviewer who is different from the Supervising Principal demo user and from the Operations demo user. The top bar shows this name and its initials while Tax Operations is selected. The demo data uses synthetic names only.

### S03 · modify · CAP-ROLES-B07

The system accepts Tax Operations as a valid role in the actor sent with a write request. A request with an unknown role is still rejected as before.

### S04 · modify · CAP-ADDRESS-B02

When an Advisor proposes a move to another state, the system keeps the current mailing address in effect. It flags the 'State tax residency certification' and 'State withholding election form' for review. It holds the move as waiting for the Supervising Principal, the first of two approvals. Same-state changes stay effective immediately, as they do today.

### S05 · modify · CAP-ADDRESS-B03

The system lets only the named demo Supervising Principal give the first approval on a move to another state that is waiting for the Supervising Principal. After this approval the move is waiting for Tax Operations and the current address stays in effect. The approval adds the Principal's name, role and approval time to the change history. The original request, both address values and all earlier history entries stay unchanged.

### S06 · add · CAP-ADDRESS

The system allows the second approval of a move only from the named Tax Operations demo reviewer, and only after the Supervising Principal's approval is recorded. Only then does the new address take effect and the move stop being pending. The history keeps the previous and new addresses, the Principal's and the Tax Operations reviewer's names, roles and approval times, and who made the new address effective and when. Earlier entries are not changed.

### S07 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses an approval from the wrong role, including Operations trying to give the Tax Operations approval and an Advisor trying either approval. It refuses a second approval before the Principal has approved. It refuses a repeat approval of a stage that is already approved. Each refusal explains why, without client personal data in the message. Nothing changes: the address, status and history stay as they were, and the move stays pending.

### S08 · modify · CAP-ADDRESS-B09

The system refuses a new address change for a client while a move is waiting for either approval, the Supervising Principal's or Tax Operations'. The change form stays locked with a note that the change is waiting for approval, and the mailing address card says the current address stays in effect until then.

### S09 · modify · CAP-ADDRESS-B11

The advisor's pre-submit hint for a move to another state says the change needs approval from both the Supervising Principal and Tax Operations before it takes effect.

### S10 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B05

The change card for a move to another state shows separate Supervising Principal and Tax Operations approval steps. The step waiting for a person is the current one, and it is marked as needing the user only for the role that can act on it. The card shows which reviewer the move is waiting for. For a pending change, the card shows the Principal's recorded approval (name and time) and the two flagged tax documents, so the Tax Operations reviewer can review them before approving. Only the named Tax Operations reviewer sees the approve action for the second stage; only the Supervising Principal sees it for the first stage. Other roles see a note naming who the change is waiting for.

### S11 · modify · CAP-ADDRESS-B13

After each approval and each submission, the confirmation notice on the client page says what the move is now waiting for. After the Principal approves it says it now waits for Tax Operations and the current address stays effective. After Tax Operations approves it says the new address is effective.

### S12 · modify · CAP-CLIENTS-B01

The client list API reports a pending change status for a client whose move is waiting for the Supervising Principal. It reports a distinct pending status for a client whose move is waiting for Tax Operations. A client has no pending status once Tax Operations has approved and the new address is effective.

### S13 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The Clients list shows, for each client with a pending move, whether it is waiting for the Supervising Principal or for Tax Operations. Both kinds stay in the 'To approve' filter, and its count includes both. The summary count of address changes to approve includes both. Its note says 'Waiting for you' only to the role that must act on it, and otherwise names who it is with. 'No open changes' counts only clients with no pending move.

### S14 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client profile shows that a pending move is waiting for the Supervising Principal or for Tax Operations. It keeps the current mailing address in effect and shows the new address only once Tax Operations has approved. Each address change card in the client's history shows both approvals, with the reviewers' names, roles and times, and the previous and new addresses.
