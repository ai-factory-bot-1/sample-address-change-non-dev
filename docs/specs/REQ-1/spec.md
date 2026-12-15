---
requirement: REQ-1
title: Tax Operations signs off on out-of-state moves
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
    text: The system offers Tax Operations in the top-bar role picker alongside
      Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B03
    source: ai
    text: The system remembers a chosen Tax Operations role in the browser in the
      same way as the other roles and restores it on the next visit.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B04
    source: ai
    text: The system applies a change to Tax Operations at once, without a reload,
      so pages show the actions available to that role.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system shows the acting user's name and initials in the top bar when
      Tax Operations is chosen.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system treats Tax Operations as a known role for write requests and
      refuses, on the server as well as in the interface, any action that role
      may not perform.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system makes a same-state address change effective at once, with no
      approval step, as before.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system sends an out-of-state address change to the Supervising
      Principal first and, once that person approves it, holds it for Tax
      Operations instead of making it effective, leaving the client's current
      address in effect until then.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system records the Supervising Principal's approval in the change
      history with who approved, their role and the time, keeps the earlier
      entries, and then records that the change is waiting for Tax Operations.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system blocks an advisor from sending another address change for a
      client while a change is waiting at either the Supervising Principal or
      the Tax Operations step.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows a Tax Operations approval step after the Supervising
      Principal approval step on the change card, says who the change is
      currently waiting for, and shows the flagged state tax residency
      certification and state withholding election form to Tax Operations at
      that step.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
    source: ai
    text: The system counts a change waiting for Tax Operations as waiting for
      approval wherever client waiting is shown, including the client list data,
      summary count and note naming the role it is with, the list status and
      approval filter, and the mailing-address note on the client page.
  - id: S12
    change: modify
    covers:
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system marks a client waiting for Tax Operations as waiting in global
      search results and in the clients approval filter.
  - id: S13
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets only Tax Operations give the second approval, and only
      after the Supervising Principal has approved and while the change is
      waiting for that step, refusing anyone else, a change not waiting for that
      step, and a second approval from the person who gave the first.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system makes the proposed address the client's mailing address when
      Tax Operations approves, marks the change effective, records in the
      history who approved, their role and the time followed by that it became
      effective, and keeps the address it replaced and when it stopped being
      effective in the history.
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the Supervising Principal give the first approval,
      refusing Tax Operations and the other roles at that step.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system offers the Tax Operations approval and refusal actions to Tax
      Operations at the Tax Operations step and shows other roles a locked note
      that the change is waiting for Tax Operations.
  - id: S17
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations refuse a change at the Tax Operations step
      only with a reason of up to 200 characters, refusing a refusal with an
      empty reason or a reason longer than that.
  - id: S18
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system ends a refused request leaving the client's current address in
      effect, marks the change as refused, keeps in the history who refused,
      their role, the time and the reason together with everything before it,
      and shows the reason to the advisor on the change card and in the history.
  - id: S19
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system lets an advisor send a fresh address change for a client
      straight away after a refusal, with the refused change remaining in the
      history.
  - id: S20
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system stops counting and showing a change as waiting for approval in
      the client list data, summary, list status and approval filter, global
      search and mailing-address note once it has been approved by Tax
      Operations or refused.
  - id: S21
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
      - CAP-ADDRESS-B12
    source: ai
    text: The system shows the new mailing address as in effect on the client page
      and marks the change as effective for the advisor and the Supervising
      Principal after Tax Operations approves it.
---

# REQ-1: Tax Operations signs off on out-of-state moves

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations in the top-bar role picker alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B03

The system remembers a chosen Tax Operations role in the browser in the same way as the other roles and restores it on the next visit.

### S03 · modify · CAP-ROLES-B04

The system applies a change to Tax Operations at once, without a reload, so pages show the actions available to that role.

### S04 · modify · CAP-ROLES-B05

The system shows the acting user's name and initials in the top bar when Tax Operations is chosen.

### S05 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system treats Tax Operations as a known role for write requests and refuses, on the server as well as in the interface, any action that role may not perform.

### S06 · modify · CAP-ADDRESS-B01

The system makes a same-state address change effective at once, with no approval step, as before.

### S07 · modify · CAP-ADDRESS-B02

The system sends an out-of-state address change to the Supervising Principal first and, once that person approves it, holds it for Tax Operations instead of making it effective, leaving the client's current address in effect until then.

### S08 · modify · CAP-ADDRESS-B03

The system records the Supervising Principal's approval in the change history with who approved, their role and the time, keeps the earlier entries, and then records that the change is waiting for Tax Operations.

### S09 · modify · CAP-ADDRESS-B09

The system blocks an advisor from sending another address change for a client while a change is waiting at either the Supervising Principal or the Tax Operations step.

### S10 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows a Tax Operations approval step after the Supervising Principal approval step on the change card, says who the change is currently waiting for, and shows the flagged state tax residency certification and state withholding election form to Tax Operations at that step.

### S11 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09

The system counts a change waiting for Tax Operations as waiting for approval wherever client waiting is shown, including the client list data, summary count and note naming the role it is with, the list status and approval filter, and the mailing-address note on the client page.

### S12 · modify · CAP-SEARCH-B06, CAP-SEARCH-B12

The system marks a client waiting for Tax Operations as waiting in global search results and in the clients approval filter.

### S13 · add · CAP-ADDRESS

The system lets only Tax Operations give the second approval, and only after the Supervising Principal has approved and while the change is waiting for that step, refusing anyone else, a change not waiting for that step, and a second approval from the person who gave the first.

### S14 · add · CAP-ADDRESS

The system makes the proposed address the client's mailing address when Tax Operations approves, marks the change effective, records in the history who approved, their role and the time followed by that it became effective, and keeps the address it replaced and when it stopped being effective in the history.

### S15 · modify · CAP-ADDRESS-B05

The system lets only the Supervising Principal give the first approval, refusing Tax Operations and the other roles at that step.

### S16 · add · CAP-ADDRESS

The system offers the Tax Operations approval and refusal actions to Tax Operations at the Tax Operations step and shows other roles a locked note that the change is waiting for Tax Operations.

### S17 · add · CAP-ADDRESS

The system lets Tax Operations refuse a change at the Tax Operations step only with a reason of up to 200 characters, refusing a refusal with an empty reason or a reason longer than that.

### S18 · add · CAP-ADDRESS

The system ends a refused request leaving the client's current address in effect, marks the change as refused, keeps in the history who refused, their role, the time and the reason together with everything before it, and shows the reason to the advisor on the change card and in the history.

### S19 · modify · CAP-ADDRESS-B09

The system lets an advisor send a fresh address change for a client straight away after a refusal, with the refused change remaining in the history.

### S20 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06, CAP-SEARCH-B12

The system stops counting and showing a change as waiting for approval in the client list data, summary, list status and approval filter, global search and mailing-address note once it has been approved by Tax Operations or refused.

### S21 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10, CAP-ADDRESS-B12

The system shows the new mailing address as in effect on the client page and marks the change as effective for the advisor and the Supervising Principal after Tax Operations approves it.
