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
      - CAP-ROLES-B05
    source: ai
    text: The system offers Tax Operations as a fourth choice in the acting-as
      picker alongside Advisor, Supervising Principal and Operations, and shows
      a fixed demo person for that role as it does for each existing role.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B03
      - CAP-ROLES-B04
    source: ai
    text: The system remembers a Tax Operations choice on the next visit and applies
      it at once, as it does for the other roles.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B04
      - CAP-ROLES-B06
    source: ai
    text: The system refuses an address-change proposal by Tax Operations and
      provides no proposal form to that role.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ROLES-B06
    source: ai
    text: The system refuses a first approval by Tax Operations and provides no
      first-approval action to that role.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system tells the advisor before submission that a move to another
      state waits for Supervising Principal approval and then Tax Operations
      approval.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system makes a same-state address change effective at once and keeps
      the Supervising Principal step for a move to another state as it does
      today.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B03
    source: ai
    text: The system does not make a move to another state effective when the
      Supervising Principal approves it; instead the change waits for Tax
      Operations, the current address stays in effect, and the two flagged tax
      documents stay flagged.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system adds a history entry when the Supervising Principal approves,
      recording the approver's name, role and time, and shows both approval
      steps on the change card with the Tax Operations step as the current one.
  - id: S09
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
    text: The system describes an open change waiting for Tax Operations as waiting
      for Tax Operations in the client list pending status, approval count, row
      status, approval filter and mailing-address note, and in the search
      waiting markings and list waiting filter.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations approve a change waiting for the Tax
      Operations step, and only then makes the proposed address effective as the
      client's address, with the flagged tax documents remaining flagged until
      that approval.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
      - CAP-ROLES-B06
    source: ai
    text: The system refuses the Tax Operations approval for any other role through
      the application itself and refuses a change that is not waiting for Tax
      Operations, without changing anything.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The system adds a history entry when Tax Operations approves, recording
      the approver's name, role and time, and shows the change as in effect with
      the new address on the client's mailing-address card.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system no longer shows the client as awaiting approval in the client
      list pending status, approval count, row status, approval filter and
      mailing-address note, or in the search waiting markings and list waiting
      filter, once Tax Operations approves.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations refuse only a change waiting for the Tax
      Operations step and only with a reason that is required and at most 200
      characters; an empty or longer reason is refused and nothing is decided.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system rejects a refused request for good so the proposed address
      never takes effect, records the refusal in history with the refuser's
      name, role and time and the reason, and keeps the refused change in the
      client's history for the advisor to read on the change card and in the
      history.
  - id: S16
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system no longer shows the client as awaiting approval in the client
      list pending status, approval count, row status, approval filter and
      mailing-address note, or in the search waiting markings and list waiting
      filter, once Tax Operations refuses.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system lets the advisor propose a fresh address change for the same
      client straight away after a refusal, because the refused change is not an
      open change.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system offers Tax Operations as a fourth choice in the acting-as picker alongside Advisor, Supervising Principal and Operations, and shows a fixed demo person for that role as it does for each existing role.

### S02 · modify · CAP-ROLES-B03, CAP-ROLES-B04

The system remembers a Tax Operations choice on the next visit and applies it at once, as it does for the other roles.

### S03 · modify · CAP-ADDRESS-B04, CAP-ROLES-B06

The system refuses an address-change proposal by Tax Operations and provides no proposal form to that role.

### S04 · modify · CAP-ADDRESS-B05, CAP-ROLES-B06

The system refuses a first approval by Tax Operations and provides no first-approval action to that role.

### S05 · modify · CAP-ADDRESS-B11

The system tells the advisor before submission that a move to another state waits for Supervising Principal approval and then Tax Operations approval.

### S06 · modify · CAP-ADDRESS-B01

The system makes a same-state address change effective at once and keeps the Supervising Principal step for a move to another state as it does today.

### S07 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B03

The system does not make a move to another state effective when the Supervising Principal approves it; instead the change waits for Tax Operations, the current address stays in effect, and the two flagged tax documents stay flagged.

### S08 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system adds a history entry when the Supervising Principal approves, recording the approver's name, role and time, and shows both approval steps on the change card with the Tax Operations step as the current one.

### S09 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06, CAP-SEARCH-B12

The system describes an open change waiting for Tax Operations as waiting for Tax Operations in the client list pending status, approval count, row status, approval filter and mailing-address note, and in the search waiting markings and list waiting filter.

### S10 · add · CAP-ADDRESS

The system lets Tax Operations approve a change waiting for the Tax Operations step, and only then makes the proposed address effective as the client's address, with the flagged tax documents remaining flagged until that approval.

### S11 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06, CAP-ROLES-B06

The system refuses the Tax Operations approval for any other role through the application itself and refuses a change that is not waiting for Tax Operations, without changing anything.

### S12 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12, CAP-CLIENTS-B09, CAP-CLIENTS-B10

The system adds a history entry when Tax Operations approves, recording the approver's name, role and time, and shows the change as in effect with the new address on the client's mailing-address card.

### S13 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06, CAP-SEARCH-B12

The system no longer shows the client as awaiting approval in the client list pending status, approval count, row status, approval filter and mailing-address note, or in the search waiting markings and list waiting filter, once Tax Operations approves.

### S14 · add · CAP-ADDRESS

The system lets Tax Operations refuse only a change waiting for the Tax Operations step and only with a reason that is required and at most 200 characters; an empty or longer reason is refused and nothing is decided.

### S15 · add · CAP-ADDRESS

The system rejects a refused request for good so the proposed address never takes effect, records the refusal in history with the refuser's name, role and time and the reason, and keeps the refused change in the client's history for the advisor to read on the change card and in the history.

### S16 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-CLIENTS-B10, CAP-SEARCH-B06, CAP-SEARCH-B12

The system no longer shows the client as awaiting approval in the client list pending status, approval count, row status, approval filter and mailing-address note, or in the search waiting markings and list waiting filter, once Tax Operations refuses.

### S17 · modify · CAP-ADDRESS-B09

The system lets the advisor propose a fresh address change for the same client straight away after a refusal, because the refused change is not an open change.
