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
      - CAP-ADDRESS-B04
    source: ai
    text: The system lets a move to another state be submitted by an Advisor only,
      and refuses submissions from any other role at the API, not just in the
      screen. The refusal says which role is needed and contains no client
      personal data. Existing address validation and the refusal of a duplicate
      of the current address stay as they are.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds a move to another state as waiting for the Supervising
      Principal first, flags 'State tax residency certification' and 'State
      withholding election form', and keeps the current address in effect until
      both the Supervising Principal and Tax Operations approvals are recorded.
      The change shows that the Supervising Principal is next.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system keeps a same-state change taking effect immediately, with no
      approvals, no flagged documents and never shown as pending. Its history
      records the previous and new address, who requested and made the change,
      and when it took effect.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a second address change request for a client while that
      client's change is waiting for either the Supervising Principal or Tax
      Operations approval. The change form on the client page is locked while
      either approval is pending.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets a named Supervising Principal approve a pending move that
      is waiting for them, recording the first approval. The move then waits for
      Tax Operations and the current address stays in effect. The history gets
      an entry with the reviewer's name, role and time. The Supervising
      Principal can review the flagged tax documents on the change before
      approving.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a named Tax Operations reviewer approve a move only after
      the Supervising Principal has approved it. The reviewer can review the
      flagged documents for withholding and reporting impacts. Only after this
      second approval does the proposed address become the client's effective
      address. The history shows both approvals in order, each with reviewer
      name, role and time, together with the previous and new address, when the
      new address took effect and who made the change.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval from the wrong role, an approval out of
      order (Tax Operations before the Supervising Principal), a second approval
      under the same reviewer name as the first, and a repeat approval. It also
      refuses an approval for an unknown change. Each refusal explains the
      reason without client personal data in the message, in logs or in links.
      It leaves the address, the status and the approval history unchanged. If
      Tax Operations does not approve, the move stays pending with the current
      address in effect.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system shows the advisor before submitting that a move to another
      state needs approval from the Supervising Principal and then Tax
      Operations, and that a same-state change takes effect at once.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows each address change card with a separate approval step
      for Tax Operations after the Supervising Principal step. It shows which
      step is current and who is next, the current address apart from the
      proposed one, and the flagged documents. A role who is not next sees a
      locked note naming the role that is next, and the approve action appears
      only for the role whose turn it is.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers a distinct named Tax Operations demo reviewer in the
      'Acting as' picker, separate from Operations. It has its own fixed demo
      user name shown in the top bar and no sign-in. Operations permissions stay
      unchanged, and Operations cannot give the Tax Operations approval. The API
      accepts the new role in the actor of write requests.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The system keeps the current address as the client's mailing address on
      the client page until both approvals are recorded. The page shows the
      proposed address and which approval is awaited, Supervising Principal or
      Tax Operations. Once the new address takes effect, the pending note
      disappears.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The system counts a client as having a pending change at both stages,
      waiting for the Supervising Principal and waiting for Tax Operations, in
      the client list data, the 'Address changes to approve' count, the 'No open
      changes' count, the subtitle, the row marking and the 'To approve' filter
      and its count. Once the new address takes effect, or for a same-state
      change, the client is not counted as pending and is not in the filter.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
    source: ai
    text: The system states who is next for each pending move on the Clients list.
      Work waiting for Tax Operations is not described as waiting for the
      Supervising Principal, and the 'Waiting for you' note shows for whichever
      role is next.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps the client's history showing past address values, when
      the new address took effect and who made the change, after the move leaves
      the pending count and filter.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B04

The system lets a move to another state be submitted by an Advisor only, and refuses submissions from any other role at the API, not just in the screen. The refusal says which role is needed and contains no client personal data. Existing address validation and the refusal of a duplicate of the current address stay as they are.

### S02 · modify · CAP-ADDRESS-B02

The system holds a move to another state as waiting for the Supervising Principal first, flags 'State tax residency certification' and 'State withholding election form', and keeps the current address in effect until both the Supervising Principal and Tax Operations approvals are recorded. The change shows that the Supervising Principal is next.

### S03 · modify · CAP-ADDRESS-B01

The system keeps a same-state change taking effect immediately, with no approvals, no flagged documents and never shown as pending. Its history records the previous and new address, who requested and made the change, and when it took effect.

### S04 · modify · CAP-ADDRESS-B09

The system refuses a second address change request for a client while that client's change is waiting for either the Supervising Principal or Tax Operations approval. The change form on the client page is locked while either approval is pending.

### S05 · modify · CAP-ADDRESS-B03

The system lets a named Supervising Principal approve a pending move that is waiting for them, recording the first approval. The move then waits for Tax Operations and the current address stays in effect. The history gets an entry with the reviewer's name, role and time. The Supervising Principal can review the flagged tax documents on the change before approving.

### S06 · add · CAP-ADDRESS

The system lets a named Tax Operations reviewer approve a move only after the Supervising Principal has approved it. The reviewer can review the flagged documents for withholding and reporting impacts. Only after this second approval does the proposed address become the client's effective address. The history shows both approvals in order, each with reviewer name, role and time, together with the previous and new address, when the new address took effect and who made the change.

### S07 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses an approval from the wrong role, an approval out of order (Tax Operations before the Supervising Principal), a second approval under the same reviewer name as the first, and a repeat approval. It also refuses an approval for an unknown change. Each refusal explains the reason without client personal data in the message, in logs or in links. It leaves the address, the status and the approval history unchanged. If Tax Operations does not approve, the move stays pending with the current address in effect.

### S08 · modify · CAP-ADDRESS-B11

The system shows the advisor before submitting that a move to another state needs approval from the Supervising Principal and then Tax Operations, and that a same-state change takes effect at once.

### S09 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows each address change card with a separate approval step for Tax Operations after the Supervising Principal step. It shows which step is current and who is next, the current address apart from the proposed one, and the flagged documents. A role who is not next sees a locked note naming the role that is next, and the approve action appears only for the role whose turn it is.

### S10 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system offers a distinct named Tax Operations demo reviewer in the 'Acting as' picker, separate from Operations. It has its own fixed demo user name shown in the top bar and no sign-in. Operations permissions stay unchanged, and Operations cannot give the Tax Operations approval. The API accepts the new role in the actor of write requests.

### S11 · modify · CAP-CLIENTS-B09

The system keeps the current address as the client's mailing address on the client page until both approvals are recorded. The page shows the proposed address and which approval is awaited, Supervising Principal or Tax Operations. Once the new address takes effect, the pending note disappears.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The system counts a client as having a pending change at both stages, waiting for the Supervising Principal and waiting for Tax Operations, in the client list data, the 'Address changes to approve' count, the 'No open changes' count, the subtitle, the row marking and the 'To approve' filter and its count. Once the new address takes effect, or for a same-state change, the client is not counted as pending and is not in the filter.

### S13 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03

The system states who is next for each pending move on the Clients list. Work waiting for Tax Operations is not described as waiting for the Supervising Principal, and the 'Waiting for you' note shows for whichever role is next.

### S14 · modify · CAP-CLIENTS-B10

The system keeps the client's history showing past address values, when the new address took effect and who made the change, after the move leaves the pending count and filter.
