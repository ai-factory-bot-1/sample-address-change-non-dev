---
requirement: REQ-1
title: Two-step approval for out-of-state address changes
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
    text: The system offers Tax Operations in the Acting as picker alongside
      Advisor, Supervising Principal and Operations, remembers the choice in the
      browser like the other roles, and shows an acting user for Tax Operations
      in the top bar.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B04
      - CAP-ADDRESS-B05
    source: ai
    text: The system shows no address change form and no Supervising Principal
      approve button on a client page when the acting role is Tax Operations.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B03
    source: ai
    text: The system holds an out-of-state address change for Supervising Principal
      approval as it does today, and after the Supervising Principal approves it
      the system holds the change for Tax Operations instead of making it
      effective, leaving the client's effective mailing address unchanged.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system continues to make a same-state address change effective
      immediately with no approval step and no flagged documents.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps the old address, the new address, the flagged tax
      documents and the whole history visible on the change card while a change
      waits for Tax Operations, and the card shows whether the Supervising
      Principal approval or the Tax Operations approval is the current step.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-SEARCH-B06
      - CAP-SEARCH-B12
    source: ai
    text: The system continues to treat a change waiting for Tax Operations as a
      change waiting for approval in the address change form lock, the
      one-pending-change limit per client, the client list and its summary
      counts, filters and rows, the mailing address note on the client page, and
      the waiting mark in global search.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system makes the proposed address effective at once when Tax
      Operations approves a change waiting for tax review, adds a history entry
      with the approver's name, role and time, and confirms the approval as a
      Supervising Principal approval is confirmed today.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses Tax Operations approval to any actor without the Tax
      Operations role, refuses it when the change is not waiting for tax review,
      and refuses a second approval of the same change.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations refuse a change waiting for tax review only
      with a reason of up to 200 characters, and does not accept a refusal
      without a reason.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses Tax Operations refusal to any actor without the Tax
      Operations role and when the change is not waiting for tax review.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system marks a refused change as rejected for good so it can never
      become effective and the client keeps the old address, records the
      refusal, its reason and who refused it with role and time in the change
      history, keeps the Supervising Principal's approval visible, and never
      changes entries already recorded.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system shows the Tax Operations refusal reason to the advisor on the
      change card and in the change history.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
      - CAP-SEARCH-B06
    source: ai
    text: The system no longer counts a refused change as waiting for approval, so
      the advisor can submit a fresh address change for that client straight
      away while the refused change stays on the client page, and the refused
      change no longer appears as waiting in the client list, its summary
      counts, filters and rows, the mailing address note, or global search.
---

# REQ-1: Two-step approval for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B03, CAP-ROLES-B05

The system offers Tax Operations in the Acting as picker alongside Advisor, Supervising Principal and Operations, remembers the choice in the browser like the other roles, and shows an acting user for Tax Operations in the top bar.

### S02 · modify · CAP-ADDRESS-B04, CAP-ADDRESS-B05

The system shows no address change form and no Supervising Principal approve button on a client page when the acting role is Tax Operations.

### S03 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B03

The system holds an out-of-state address change for Supervising Principal approval as it does today, and after the Supervising Principal approves it the system holds the change for Tax Operations instead of making it effective, leaving the client's effective mailing address unchanged.

### S04 · modify · CAP-ADDRESS-B01

The system continues to make a same-state address change effective immediately with no approval step and no flagged documents.

### S05 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system keeps the old address, the new address, the flagged tax documents and the whole history visible on the change card while a change waits for Tax Operations, and the card shows whether the Supervising Principal approval or the Tax Operations approval is the current step.

### S06 · modify · CAP-ADDRESS-B09, CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-SEARCH-B06, CAP-SEARCH-B12

The system continues to treat a change waiting for Tax Operations as a change waiting for approval in the address change form lock, the one-pending-change limit per client, the client list and its summary counts, filters and rows, the mailing address note on the client page, and the waiting mark in global search.

### S07 · add · CAP-ADDRESS

The system makes the proposed address effective at once when Tax Operations approves a change waiting for tax review, adds a history entry with the approver's name, role and time, and confirms the approval as a Supervising Principal approval is confirmed today.

### S08 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses Tax Operations approval to any actor without the Tax Operations role, refuses it when the change is not waiting for tax review, and refuses a second approval of the same change.

### S09 · add · CAP-ADDRESS

The system lets Tax Operations refuse a change waiting for tax review only with a reason of up to 200 characters, and does not accept a refusal without a reason.

### S10 · add · CAP-ADDRESS

The system refuses Tax Operations refusal to any actor without the Tax Operations role and when the change is not waiting for tax review.

### S11 · add · CAP-ADDRESS

The system marks a refused change as rejected for good so it can never become effective and the client keeps the old address, records the refusal, its reason and who refused it with role and time in the change history, keeps the Supervising Principal's approval visible, and never changes entries already recorded.

### S12 · add · CAP-ADDRESS

The system shows the Tax Operations refusal reason to the advisor on the change card and in the change history.

### S13 · modify · CAP-ADDRESS-B09, CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-CLIENTS-B09, CAP-CLIENTS-B10, CAP-SEARCH-B06

The system no longer counts a refused change as waiting for approval, so the advisor can submit a fresh address change for that client straight away while the refused change stays on the client page, and the refused change no longer appears as waiting in the client list, its summary counts, filters and rows, the mailing address note, or global search.
