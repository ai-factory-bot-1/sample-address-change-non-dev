---
requirement: REQ-1
title: Two approvals for an out-of-state address change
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
      - CAP-ROLES-B05
    source: ai
    text: The system offers Tax Operations as a choice in the Acting as picker
      alongside Advisor, Supervising Principal and Operations, with its own demo
      user name and initials shown in the top bar.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B04
    source: ai
    text: The system applies a change to Tax Operations straight away without
      reloading the page, and remembers the choice on the next visit, just as
      for the other roles.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: The system lets Tax Operations open the same pages as the other roles and
      refuse any action that role is not allowed to take.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system tells an advisor before submitting an out-of-state change that
      two approvals are needed, first the Supervising Principal and then Tax
      Operations.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system keeps the current address in effect after an out-of-state
      change is submitted, does not make the proposed address effective, and
      flags the two tax documents for review.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B13
    source: ai
    text: The system tells the advisor after submitting an out-of-state change that
      two approvals are needed and that the current address stays in effect
      until then.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows an out-of-state change as progressing through Principal
      approval, then Tax Operations approval, then In effect, with Tax
      Operations as the next step once the principal has approved.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps the old address, the new address, who requested the
      change and when in the change history for an out-of-state change.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps a same-state change effective at once with no approval
      steps.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: "The system lets a Supervising Principal approve a change waiting for
      them, and the approval does not make the new address effective: the change
      then waits for Tax Operations and the current address stays in effect."
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system appends the principal's approval to the change history, with
      the principal's name, the Supervising Principal role and the time, after
      the entries already there.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system shows Tax Operations as the next step on the change card and
      shows the change as waiting for Tax Operations in the client list, its
      summary counts, its waiting filter and search results.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only Tax Operations act on a change waiting for Tax
      Operations, and shows every other role, including the Supervising
      Principal and the advisor, no approve or refuse button and a locked note
      that it waits for Tax Operations.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system prevents an advisor from submitting another address change for
      a client while a change is waiting, whether it waits for the principal or
      for Tax Operations.
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses approval of a change that is no longer waiting for
      approval.
  - id: S16
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets a Tax Operations user approve a change waiting for them as
      the second and last approval, and the new address then becomes the
      client's mailing address and the change is shown as in effect.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system appends Tax Operations' approval to the history, with their
      name, the Tax Operations role and the time, after the principal's
      approval, keeping earlier entries.
  - id: S18
    change: modify
    covers:
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system confirms the Tax Operations approval on the client page, shows
      the new mailing address, and no longer shows the change as pending in the
      client list, its summary counts, its waiting filter or search results.
  - id: S19
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only Tax Operations give the second approval, and refuses
      approval of a change that is not waiting for Tax Operations.
  - id: S20
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a Tax Operations user refuse a change waiting for them
      only with a reason of up to 200 characters, and does not let the refusal
      go ahead without a reason.
  - id: S21
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system rejects a refused change for good, so the new address never
      takes effect and the client's address stays as it was, and the change is
      shown as refused rather than waiting or in effect.
  - id: S22
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system keeps a refused change in the history with the reason, the name
      of the person who refused, the Tax Operations role and the time, keeping
      earlier entries.
  - id: S23
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system shows the refusal reason to the advisor on the change card and
      in the history.
  - id: S24
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system lets an advisor submit a fresh address change for a client
      straight after a refusal, and keeps the refused change in the history.
  - id: S25
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system shows a refused change as not waiting in the client list, its
      summary counts, its waiting filter and search results.
  - id: S26
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets only Tax Operations refuse a change waiting for them, and
      refuses refusal of a change that is not waiting for Tax Operations.
---

# REQ-1: Two approvals for an out-of-state address change

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system offers Tax Operations as a choice in the Acting as picker alongside Advisor, Supervising Principal and Operations, with its own demo user name and initials shown in the top bar.

### S02 · modify · CAP-ROLES-B03, CAP-ROLES-B04

The system applies a change to Tax Operations straight away without reloading the page, and remembers the choice on the next visit, just as for the other roles.

### S03 · modify · CAP-ROLES-B06

The system lets Tax Operations open the same pages as the other roles and refuse any action that role is not allowed to take.

### S04 · modify · CAP-ADDRESS-B11

The system tells an advisor before submitting an out-of-state change that two approvals are needed, first the Supervising Principal and then Tax Operations.

### S05 · modify · CAP-ADDRESS-B02

The system keeps the current address in effect after an out-of-state change is submitted, does not make the proposed address effective, and flags the two tax documents for review.

### S06 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B13

The system tells the advisor after submitting an out-of-state change that two approvals are needed and that the current address stays in effect until then.

### S07 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows an out-of-state change as progressing through Principal approval, then Tax Operations approval, then In effect, with Tax Operations as the next step once the principal has approved.

### S08 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system keeps the old address, the new address, who requested the change and when in the change history for an out-of-state change.

### S09 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system keeps a same-state change effective at once with no approval steps.

### S10 · modify · CAP-ADDRESS-B03

The system lets a Supervising Principal approve a change waiting for them, and the approval does not make the new address effective: the change then waits for Tax Operations and the current address stays in effect.

### S11 · modify · CAP-ADDRESS-B03

The system appends the principal's approval to the change history, with the principal's name, the Supervising Principal role and the time, after the entries already there.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06, CAP-SEARCH-B12

The system shows Tax Operations as the next step on the change card and shows the change as waiting for Tax Operations in the client list, its summary counts, its waiting filter and search results.

### S13 · modify · CAP-ADDRESS-B05

The system lets only Tax Operations act on a change waiting for Tax Operations, and shows every other role, including the Supervising Principal and the advisor, no approve or refuse button and a locked note that it waits for Tax Operations.

### S14 · modify · CAP-ADDRESS-B09

The system prevents an advisor from submitting another address change for a client while a change is waiting, whether it waits for the principal or for Tax Operations.

### S15 · modify · CAP-ADDRESS-B06

The system refuses approval of a change that is no longer waiting for approval.

### S16 · modify · CAP-ADDRESS-B03

The system lets a Tax Operations user approve a change waiting for them as the second and last approval, and the new address then becomes the client's mailing address and the change is shown as in effect.

### S17 · modify · CAP-ADDRESS-B03

The system appends Tax Operations' approval to the history, with their name, the Tax Operations role and the time, after the principal's approval, keeping earlier entries.

### S18 · modify · CAP-ADDRESS-B13, CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06, CAP-SEARCH-B12

The system confirms the Tax Operations approval on the client page, shows the new mailing address, and no longer shows the change as pending in the client list, its summary counts, its waiting filter or search results.

### S19 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only Tax Operations give the second approval, and refuses approval of a change that is not waiting for Tax Operations.

### S20 · add · CAP-ADDRESS

The system lets a Tax Operations user refuse a change waiting for them only with a reason of up to 200 characters, and does not let the refusal go ahead without a reason.

### S21 · add · CAP-ADDRESS

The system rejects a refused change for good, so the new address never takes effect and the client's address stays as it was, and the change is shown as refused rather than waiting or in effect.

### S22 · add · CAP-ADDRESS

The system keeps a refused change in the history with the reason, the name of the person who refused, the Tax Operations role and the time, keeping earlier entries.

### S23 · add · CAP-ADDRESS

The system shows the refusal reason to the advisor on the change card and in the history.

### S24 · modify · CAP-ADDRESS-B09

The system lets an advisor submit a fresh address change for a client straight after a refusal, and keeps the refused change in the history.

### S25 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06, CAP-SEARCH-B12

The system shows a refused change as not waiting in the client list, its summary counts, its waiting filter and search results.

### S26 · add · CAP-ADDRESS

The system lets only Tax Operations refuse a change waiting for them, and refuses refusal of a change that is not waiting for Tax Operations.
