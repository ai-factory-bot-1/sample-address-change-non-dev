---
requirement: REQ-1
title: Tax Operations approves out-of-state address changes
version: 1
basedOn:
  - CAP-ACCOUNT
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
    text: The system offers Tax Operations as a fourth option in the Acting as
      picker on every page, alongside Advisor, Supervising Principal and
      Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system shows a Tax Operations acting person in the top bar by name and
      initials, separate from the three existing acting people.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B02
      - CAP-ROLES-B03
    source: ai
    text: The system saves a chosen Tax Operations role in the browser and restores
      it on the next visit, like the other roles.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a known acting role on write
      requests, with the same name checks as the other roles.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B04
    source: ai
    text: The system applies a switch to Tax Operations at once without a reload, so
      pages show the actions available to that role.
  - id: S06
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B02
      - CAP-ROLES-B03
      - CAP-ROLES-B04
      - CAP-ROLES-B05
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system keeps the three existing roles working exactly as they do now.
  - id: S07
    change: modify
    covers:
      - CAP-ACCOUNT-B04
      - CAP-ACCOUNT-B07
      - CAP-ADDRESS-B04
    source: ai
    text: The system refuses Tax Operations for actions that require Advisor,
      Supervising Principal or Operations, as it refuses other non-required
      roles.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds an out-of-state address change for Supervising Principal
      approval and then Tax Operations approval, keeps the current address in
      force, and still flags the two affected tax documents.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system tells the advisor before submitting that an out-of-state move
      waits for both the Supervising Principal and Tax Operations approvals.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one address change per client to be waiting at a
      time, as it does today.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system does not make the new address effective when the Supervising
      Principal approves, and the change continues to wait for Tax Operations
      with the current address still in force.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system makes the new address effective and updates the client's
      mailing address only when Tax Operations approves after the Supervising
      Principal approval.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only a Tax Operations person give the second approval,
      shows no approve button to other roles on a change waiting for Tax
      Operations with a note that it is waiting for Tax Operations, and refuses
      the approval from anyone else through the API every time.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a second approval from the same person who gave the
      first approval.
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system records both approvals in the change history with each person's
      name, role and time, keeps earlier entries, and keeps the old and new
      addresses.
  - id: S16
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows both approval steps on the change card with who is needed
      now, and shows the change as waiting on the client page and in the client
      list through both steps.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The system confirms a Tax Operations approval with a toast and a notice on
      the page.
  - id: S18
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses to approve an address change that is not waiting for
      Tax Operations, including an already effective or refused change.
  - id: S19
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The system marks a client as having a change waiting through either
      approval step, and no longer marks the client once the change is effective
      or refused.
  - id: S20
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
    source: ai
    text: The system counts, lists, filters and notes clients with a change waiting
      through either approval step in the summary strip, the client list rows,
      the waiting filter and the mailing address card, and stops counting them
      once the change is effective or refused.
  - id: S21
    change: modify
    covers:
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system treats clients waiting through either approval step as waiting
      in global search results and in the list waiting switches, and stops
      treating them as waiting once the change is effective or refused.
  - id: S22
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a Tax Operations person refuse a change waiting for them
      instead of approving it, requiring a reason of up to 200 characters, and
      refuses an empty or too-long reason with a message next to the field and
      nothing saved.
  - id: S23
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system keeps a refused change from ever taking effect, keeps the
      client's current address unchanged, and keeps the refused change in the
      client's history with the reason, who refused it and when.
  - id: S24
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows the refusal reason to the advisor on the change card and
      in the change history, with the old and new addresses kept.
  - id: S25
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-ADDRESS-B08
    source: ai
    text: The system lets the advisor submit a fresh address change for a client
      straight away after a refusal, even to the same new address, as the
      refused change no longer counts as waiting.
---

# REQ-1: Tax Operations approves out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a fourth option in the Acting as picker on every page, alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

The system shows a Tax Operations acting person in the top bar by name and initials, separate from the three existing acting people.

### S03 · modify · CAP-ROLES-B02, CAP-ROLES-B03

The system saves a chosen Tax Operations role in the browser and restores it on the next visit, like the other roles.

### S04 · modify · CAP-ROLES-B07

The system accepts Tax Operations as a known acting role on write requests, with the same name checks as the other roles.

### S05 · modify · CAP-ROLES-B04

The system applies a switch to Tax Operations at once without a reload, so pages show the actions available to that role.

### S06 · modify · CAP-ROLES-B01, CAP-ROLES-B02, CAP-ROLES-B03, CAP-ROLES-B04, CAP-ROLES-B05, CAP-ROLES-B06, CAP-ROLES-B07

The system keeps the three existing roles working exactly as they do now.

### S07 · modify · CAP-ACCOUNT-B04, CAP-ACCOUNT-B07, CAP-ADDRESS-B04

The system refuses Tax Operations for actions that require Advisor, Supervising Principal or Operations, as it refuses other non-required roles.

### S08 · modify · CAP-ADDRESS-B02

The system holds an out-of-state address change for Supervising Principal approval and then Tax Operations approval, keeps the current address in force, and still flags the two affected tax documents.

### S09 · modify · CAP-ADDRESS-B11

The system tells the advisor before submitting that an out-of-state move waits for both the Supervising Principal and Tax Operations approvals.

### S10 · modify · CAP-ADDRESS-B09

The system allows only one address change per client to be waiting at a time, as it does today.

### S11 · modify · CAP-ADDRESS-B03

The system does not make the new address effective when the Supervising Principal approves, and the change continues to wait for Tax Operations with the current address still in force.

### S12 · modify · CAP-ADDRESS-B03

The system makes the new address effective and updates the client's mailing address only when Tax Operations approves after the Supervising Principal approval.

### S13 · modify · CAP-ADDRESS-B05

The system lets only a Tax Operations person give the second approval, shows no approve button to other roles on a change waiting for Tax Operations with a note that it is waiting for Tax Operations, and refuses the approval from anyone else through the API every time.

### S14 · add · CAP-ADDRESS

The system refuses a second approval from the same person who gave the first approval.

### S15 · modify · CAP-ADDRESS-B03

The system records both approvals in the change history with each person's name, role and time, keeps earlier entries, and keeps the old and new addresses.

### S16 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows both approval steps on the change card with who is needed now, and shows the change as waiting on the client page and in the client list through both steps.

### S17 · modify · CAP-ADDRESS-B13

The system confirms a Tax Operations approval with a toast and a notice on the page.

### S18 · modify · CAP-ADDRESS-B06

The system refuses to approve an address change that is not waiting for Tax Operations, including an already effective or refused change.

### S19 · modify · CAP-CLIENTS-B01

The system marks a client as having a change waiting through either approval step, and no longer marks the client once the change is effective or refused.

### S20 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09

The system counts, lists, filters and notes clients with a change waiting through either approval step in the summary strip, the client list rows, the waiting filter and the mailing address card, and stops counting them once the change is effective or refused.

### S21 · modify · CAP-SEARCH-B06, CAP-SEARCH-B12

The system treats clients waiting through either approval step as waiting in global search results and in the list waiting switches, and stops treating them as waiting once the change is effective or refused.

### S22 · add · CAP-ADDRESS

The system lets a Tax Operations person refuse a change waiting for them instead of approving it, requiring a reason of up to 200 characters, and refuses an empty or too-long reason with a message next to the field and nothing saved.

### S23 · add · CAP-ADDRESS

The system keeps a refused change from ever taking effect, keeps the client's current address unchanged, and keeps the refused change in the client's history with the reason, who refused it and when.

### S24 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows the refusal reason to the advisor on the change card and in the change history, with the old and new addresses kept.

### S25 · modify · CAP-ADDRESS-B09, CAP-ADDRESS-B08

The system lets the advisor submit a fresh address change for a client straight away after a refusal, even to the same new address, as the refused change no longer counts as waiting.
