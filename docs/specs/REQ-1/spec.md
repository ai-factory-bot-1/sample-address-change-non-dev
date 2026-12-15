---
requirement: REQ-1
title: Two approvals for out-of-state address changes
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
    text: The system offers Tax Operations as a fourth option in the Acting-as
      picker in the top bar, alongside Advisor, Supervising Principal and
      Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system shows the name and initials of the person acting as Tax
      Operations in the top bar.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B04
    source: ai
    text: The system remembers a choice of Tax Operations in the browser and
      restores it on the next visit, and pages react to that choice at once
      without a reload.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B02
    source: ai
    text: The system still starts as Advisor when no valid role has been saved in
      the browser.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts an actor acting as Tax Operations on a write request.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system still makes a same-state address change effective at once with
      no approvals and no flagged documents.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system still holds a move to another state for Supervising Principal
      approval first, with the affected tax documents flagged and the client's
      current address staying in effect.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system, when a Supervising Principal approves a pending out-of-state
      change, does not make the new address effective but instead moves the
      change to waiting for Tax Operations, keeps the client's current address
      in effect, and appends the approval and the passing to Tax Operations to
      the history with the approver's name, role and time while keeping earlier
      history.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows an out-of-state change that has passed the Supervising
      Principal stage as having a second approval step that is presented as
      needing a Tax Operations reviewer for a person acting as Tax Operations
      and as waiting for approval for everyone else.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
    source: ai
    text: The system continues to treat a change waiting for Tax Operations as a
      change waiting for approval in the client list, its summary count, its
      waiting filter, and global search results.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a person acting as Tax Operations approve a change waiting
      for Tax Operations, then makes the proposed address the client's effective
      mailing address and appends the approval to the history with the person's
      name, role and time while keeping earlier history.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses an approval of the Tax Operations step from anyone not
      acting as Tax Operations.
  - id: S13
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system requires the two approvals for an out-of-state change to come
      from two different people, so the person who gave the Supervising
      Principal approval cannot give the Tax Operations approval.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses approval of a change that is not waiting for approval,
      including a change that has already been approved at the Tax Operations
      step, and shows an error for an approval of a change that does not exist.
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The system confirms to a Tax Operations reviewer that a Tax Operations
      approval has gone through and that the new address is now in effect, and
      confirms to a Tax Operations reviewer that a refusal has gone through and
      that the request did not go through.
  - id: S16
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
    source: ai
    text: The system stops treating a change as waiting for approval in the client
      list, its summary count, its waiting filter, and global search results
      after Tax Operations approves it or after Tax Operations refuses it.
  - id: S17
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a person acting as Tax Operations refuse a change waiting
      for Tax Operations only after a reason of up to 200 characters is given.
  - id: S18
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a refusal of the Tax Operations step from anyone not
      acting as Tax Operations.
  - id: S19
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system, when Tax Operations refuses a waiting change, cancels that
      change and leaves the client's address exactly as it was.
  - id: S20
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one change waiting for approval per client at
      either approval stage, and a refused change does not block an advisor from
      proposing a fresh address change for that client straight away.
  - id: S21
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps a refused change on the client's page and in its history
      with the refusal reason and earlier history intact, so the advisor can see
      what to fix before trying again.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a fourth option in the Acting-as picker in the top bar, alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

The system shows the name and initials of the person acting as Tax Operations in the top bar.

### S03 · modify · CAP-ROLES-B03, CAP-ROLES-B04

The system remembers a choice of Tax Operations in the browser and restores it on the next visit, and pages react to that choice at once without a reload.

### S04 · modify · CAP-ROLES-B02

The system still starts as Advisor when no valid role has been saved in the browser.

### S05 · modify · CAP-ROLES-B07

The system accepts an actor acting as Tax Operations on a write request.

### S06 · modify · CAP-ADDRESS-B01

The system still makes a same-state address change effective at once with no approvals and no flagged documents.

### S07 · modify · CAP-ADDRESS-B02

The system still holds a move to another state for Supervising Principal approval first, with the affected tax documents flagged and the client's current address staying in effect.

### S08 · modify · CAP-ADDRESS-B03

The system, when a Supervising Principal approves a pending out-of-state change, does not make the new address effective but instead moves the change to waiting for Tax Operations, keeps the client's current address in effect, and appends the approval and the passing to Tax Operations to the history with the approver's name, role and time while keeping earlier history.

### S09 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows an out-of-state change that has passed the Supervising Principal stage as having a second approval step that is presented as needing a Tax Operations reviewer for a person acting as Tax Operations and as waiting for approval for everyone else.

### S10 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06

The system continues to treat a change waiting for Tax Operations as a change waiting for approval in the client list, its summary count, its waiting filter, and global search results.

### S11 · add · CAP-ADDRESS

The system lets a person acting as Tax Operations approve a change waiting for Tax Operations, then makes the proposed address the client's effective mailing address and appends the approval to the history with the person's name, role and time while keeping earlier history.

### S12 · add · CAP-ADDRESS

The system refuses an approval of the Tax Operations step from anyone not acting as Tax Operations.

### S13 · add · CAP-ADDRESS

The system requires the two approvals for an out-of-state change to come from two different people, so the person who gave the Supervising Principal approval cannot give the Tax Operations approval.

### S14 · modify · CAP-ADDRESS-B06

The system refuses approval of a change that is not waiting for approval, including a change that has already been approved at the Tax Operations step, and shows an error for an approval of a change that does not exist.

### S15 · modify · CAP-ADDRESS-B13

The system confirms to a Tax Operations reviewer that a Tax Operations approval has gone through and that the new address is now in effect, and confirms to a Tax Operations reviewer that a refusal has gone through and that the request did not go through.

### S16 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06

The system stops treating a change as waiting for approval in the client list, its summary count, its waiting filter, and global search results after Tax Operations approves it or after Tax Operations refuses it.

### S17 · add · CAP-ADDRESS

The system lets a person acting as Tax Operations refuse a change waiting for Tax Operations only after a reason of up to 200 characters is given.

### S18 · add · CAP-ADDRESS

The system refuses a refusal of the Tax Operations step from anyone not acting as Tax Operations.

### S19 · add · CAP-ADDRESS

The system, when Tax Operations refuses a waiting change, cancels that change and leaves the client's address exactly as it was.

### S20 · modify · CAP-ADDRESS-B09

The system allows only one change waiting for approval per client at either approval stage, and a refused change does not block an advisor from proposing a fresh address change for that client straight away.

### S21 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system keeps a refused change on the client's page and in its history with the refusal reason and earlier history intact, so the advisor can see what to fix before trying again.
