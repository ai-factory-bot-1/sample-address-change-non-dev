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
    text: The system offers Tax Operations as a fourth choice in the 'Acting as'
      picker in the top bar, alongside Advisor, Supervising Principal and
      Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system shows the Tax Operations user's name and initials in the top
      bar when that role is chosen.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B03
    source: ai
    text: The system saves a choice of Tax Operations in the browser and restores it
      on the next visit.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B04
    source: ai
    text: The system applies a switch to Tax Operations at once, without a reload,
      and pages show the actions and locked notes that suit that role.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: The system refuses a role-restricted action when the acting role is not
      the one the action requires, including when acting as Tax Operations, and
      the refusal is enforced by the app itself and not only by hiding the
      action.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system holds an out-of-state address change for approval, keeps the
      client's current address effective, and flags the two tax documents for
      review.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system records, when an advisor proposes an address change, who asked
      for the change and how it reached the firm, chosen from phone, signed
      form, client portal or email.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system does not send an address change that came by email alone for
      approval until the advisor has confirmed it with the client by phone, and
      the system records that phone confirmation.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The system shows the advisor before submission that an out-of-state change
      waits for both the Supervising Principal and then Tax Operations before it
      takes effect.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only the Supervising Principal approve the first approval
      for a held out-of-state change, shows the approve action only to that
      role, and shows other roles a locked note that it is waiting for the
      Supervising Principal.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system makes an out-of-state change move to waiting for Tax Operations
      when the Supervising Principal approves it, keeps the new address out of
      effect, and appends a history entry with the approver's name, role and
      time while keeping earlier entries unchanged.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows on an out-of-state change card which of the two approvals
      is the current step.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows who asked for an out-of-state change, how it reached the
      firm, and any phone confirmation for an email-sourced change, on the
      change card and in its history.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system allows only one address change waiting for approval per client
      at a time, counting a change waiting for either approval, and refuses
      another proposal while one is waiting.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
    source: ai
    text: The system treats a change awaiting either approval as waiting, and a
      change that has taken effect or been refused as no longer waiting, in the
      client list and its pending status, summary count and status, the clients
      awaiting-approval filter, and the search waiting mark.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system shows a user acting as Tax Operations, for a change waiting for
      them, the old and new address, the flagged tax documents and the history,
      and shows the approve action only to Tax Operations while other roles see
      a locked note that it is waiting for Tax Operations.
  - id: S17
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system makes the proposed address the client's effective address only
      when Tax Operations approves a change waiting for them, appends a history
      entry with the approver's name, role and time alongside the earlier
      entries, and confirms the approval on the card.
  - id: S18
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The system confirms a Tax Operations approval with a toast and a page
      notice, and shows approval errors without losing the change.
  - id: S19
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations approval from anyone not acting as Tax
      Operations and from the person who gave the Supervising Principal
      approval, keeps the change waiting, and shows the person why it was
      refused.
  - id: S20
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses to approve a change that is not waiting for Tax
      Operations, keeps the change as it was, and shows the person why it was
      refused.
  - id: S21
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations refuse a change waiting for them only with
      a reason of up to 200 characters, refuses a refusal with no reason, and
      refuses a longer reason with a message asking for a shorter one.
  - id: S22
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations refusal from anyone not acting as Tax
      Operations and for a change that is not waiting for Tax Operations, and
      keeps the change as it was.
  - id: S23
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system rejects a refused change so the new address never becomes
      effective, and keeps the refused change in the client's history with the
      reason, the refuser's name, role and time.
  - id: S24
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system shows the refusal reason to the advisor on the refused change
      card and in its history.
  - id: S25
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system leaves a client with no change waiting after a refusal, so the
      advisor can submit a fresh address change for that client straight away,
      without overwriting or removing the refused change.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a fourth choice in the 'Acting as' picker in the top bar, alongside Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

The system shows the Tax Operations user's name and initials in the top bar when that role is chosen.

### S03 · modify · CAP-ROLES-B03

The system saves a choice of Tax Operations in the browser and restores it on the next visit.

### S04 · modify · CAP-ROLES-B04

The system applies a switch to Tax Operations at once, without a reload, and pages show the actions and locked notes that suit that role.

### S05 · modify · CAP-ROLES-B06

The system refuses a role-restricted action when the acting role is not the one the action requires, including when acting as Tax Operations, and the refusal is enforced by the app itself and not only by hiding the action.

### S06 · modify · CAP-ADDRESS-B02

The system holds an out-of-state address change for approval, keeps the client's current address effective, and flags the two tax documents for review.

### S07 · add · CAP-ADDRESS

The system records, when an advisor proposes an address change, who asked for the change and how it reached the firm, chosen from phone, signed form, client portal or email.

### S08 · add · CAP-ADDRESS

The system does not send an address change that came by email alone for approval until the advisor has confirmed it with the client by phone, and the system records that phone confirmation.

### S09 · modify · CAP-ADDRESS-B11

The system shows the advisor before submission that an out-of-state change waits for both the Supervising Principal and then Tax Operations before it takes effect.

### S10 · modify · CAP-ADDRESS-B05

The system lets only the Supervising Principal approve the first approval for a held out-of-state change, shows the approve action only to that role, and shows other roles a locked note that it is waiting for the Supervising Principal.

### S11 · modify · CAP-ADDRESS-B03

The system makes an out-of-state change move to waiting for Tax Operations when the Supervising Principal approves it, keeps the new address out of effect, and appends a history entry with the approver's name, role and time while keeping earlier entries unchanged.

### S12 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows on an out-of-state change card which of the two approvals is the current step.

### S13 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows who asked for an out-of-state change, how it reached the firm, and any phone confirmation for an email-sourced change, on the change card and in its history.

### S14 · modify · CAP-ADDRESS-B09

The system allows only one address change waiting for approval per client at a time, counting a change waiting for either approval, and refuses another proposal while one is waiting.

### S15 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06

The system treats a change awaiting either approval as waiting, and a change that has taken effect or been refused as no longer waiting, in the client list and its pending status, summary count and status, the clients awaiting-approval filter, and the search waiting mark.

### S16 · add · CAP-ADDRESS

The system shows a user acting as Tax Operations, for a change waiting for them, the old and new address, the flagged tax documents and the history, and shows the approve action only to Tax Operations while other roles see a locked note that it is waiting for Tax Operations.

### S17 · add · CAP-ADDRESS

The system makes the proposed address the client's effective address only when Tax Operations approves a change waiting for them, appends a history entry with the approver's name, role and time alongside the earlier entries, and confirms the approval on the card.

### S18 · modify · CAP-ADDRESS-B13

The system confirms a Tax Operations approval with a toast and a page notice, and shows approval errors without losing the change.

### S19 · add · CAP-ADDRESS

The system refuses a Tax Operations approval from anyone not acting as Tax Operations and from the person who gave the Supervising Principal approval, keeps the change waiting, and shows the person why it was refused.

### S20 · add · CAP-ADDRESS

The system refuses to approve a change that is not waiting for Tax Operations, keeps the change as it was, and shows the person why it was refused.

### S21 · add · CAP-ADDRESS

The system lets Tax Operations refuse a change waiting for them only with a reason of up to 200 characters, refuses a refusal with no reason, and refuses a longer reason with a message asking for a shorter one.

### S22 · add · CAP-ADDRESS

The system refuses a Tax Operations refusal from anyone not acting as Tax Operations and for a change that is not waiting for Tax Operations, and keeps the change as it was.

### S23 · add · CAP-ADDRESS

The system rejects a refused change so the new address never becomes effective, and keeps the refused change in the client's history with the reason, the refuser's name, role and time.

### S24 · add · CAP-ADDRESS

The system shows the refusal reason to the advisor on the refused change card and in its history.

### S25 · modify · CAP-ADDRESS-B09

The system leaves a client with no change waiting after a refusal, so the advisor can submit a fresh address change for that client straight away, without overwriting or removing the refused change.
