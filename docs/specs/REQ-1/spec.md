---
requirement: REQ-1
title: Tax Operations second approval for out-of-state changes
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
items:
  - id: S01
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system does not make an out-of-state address change take effect when a
      Supervising Principal approves it, and the client's mailing address stays
      unchanged while the change waits for Tax Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
      - CAP-CLIENTS-B09
    source: ai
    text: The system shows a principal-approved out-of-state change with the
      principal approval as done and Tax Operations as the current waiting step,
      captioned for the person viewing it.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps a principal-approved out-of-state change in the client's
      history with the principal's name, role and time, and does not remove or
      alter earlier history.
  - id: S04
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The system continues to show a client whose out-of-state change is waiting
      for Tax Operations as waiting for approval in the client list, its summary
      counts, its row status and its waiting-only filter.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: The system still makes a same-state address change take effect at once
      with no approval step.
  - id: S06
    change: modify
    covers:
      - CAP-ROLES-B01
    source: ai
    text: The system offers Tax Operations in the acting-as picker alongside the
      existing roles.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a person acting as Tax Operations approve an out-of-state
      change waiting for Tax Operations.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B09
    source: ai
    text: The system makes the proposed address the client's mailing address when
      Tax Operations approves, and confirms with a toast and a notice that the
      new address is now effective.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system records a Tax Operations approval in the change history after
      the principal's approval, with the person's name, role and time.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations approval when the name being used is
      the same as the Supervising Principal who gave the first approval, saying
      the two approvals must come from different people.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system refuses a Tax Operations approval from anyone not acting as Tax
      Operations, and hides the approve option on the card for other roles with
      a note that it is waiting for Tax Operations.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses approval of a change that is not waiting for approval.
  - id: S13
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a person acting as Tax Operations refuse an out-of-state
      change waiting for Tax Operations instead of approving it.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system requires a refusal reason of up to 200 characters, shows a
      message next to the field and sends nothing when the reason is empty,
      refuses a reason longer than 200 characters with a message saying so, and
      keeps what was typed when a refusal fails.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system leaves the client's mailing address unchanged after a refusal,
      marks the change as refused rather than approved, and makes it no longer
      approvable.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system records a refusal in the change history after the principal's
      approval with the reason and the person's name, role and time, without
      changing anything already recorded.
  - id: S17
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows the refusal reason on the refused change card and in the
      change history, together with who refused it and when.
  - id: S18
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
    source: ai
    text: The system does not count a refused change as waiting for approval, so the
      change form is open again and an advisor can send a fresh address change
      for that client straight away while the refused change stays on the page.
  - id: S19
    change: modify
    covers:
      - CAP-ADDRESS-B10
      - CAP-CLIENTS-B07
      - CAP-CLIENTS-B10
    source: ai
    text: The system keeps a refused change in the client's address change history,
      newest first, and does not allow it to be changed afterwards.
---

# REQ-1: Tax Operations second approval for out-of-state changes

Spec version 1.

### S01 · modify · CAP-ADDRESS-B03

The system does not make an out-of-state address change take effect when a Supervising Principal approves it, and the client's mailing address stays unchanged while the change waits for Tax Operations.

### S02 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10, CAP-CLIENTS-B09

The system shows a principal-approved out-of-state change with the principal approval as done and Tax Operations as the current waiting step, captioned for the person viewing it.

### S03 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system keeps a principal-approved out-of-state change in the client's history with the principal's name, role and time, and does not remove or alter earlier history.

### S04 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The system continues to show a client whose out-of-state change is waiting for Tax Operations as waiting for approval in the client list, its summary counts, its row status and its waiting-only filter.

### S05 · modify · CAP-ADDRESS-B01

The system still makes a same-state address change take effect at once with no approval step.

### S06 · modify · CAP-ROLES-B01

The system offers Tax Operations in the acting-as picker alongside the existing roles.

### S07 · add · CAP-ADDRESS

The system lets a person acting as Tax Operations approve an out-of-state change waiting for Tax Operations.

### S08 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B13, CAP-CLIENTS-B09

The system makes the proposed address the client's mailing address when Tax Operations approves, and confirms with a toast and a notice that the new address is now effective.

### S09 · add · CAP-ADDRESS

The system records a Tax Operations approval in the change history after the principal's approval, with the person's name, role and time.

### S10 · add · CAP-ADDRESS

The system refuses a Tax Operations approval when the name being used is the same as the Supervising Principal who gave the first approval, saying the two approvals must come from different people.

### S11 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system refuses a Tax Operations approval from anyone not acting as Tax Operations, and hides the approve option on the card for other roles with a note that it is waiting for Tax Operations.

### S12 · modify · CAP-ADDRESS-B06

The system refuses approval of a change that is not waiting for approval.

### S13 · add · CAP-ADDRESS

The system lets a person acting as Tax Operations refuse an out-of-state change waiting for Tax Operations instead of approving it.

### S14 · add · CAP-ADDRESS

The system requires a refusal reason of up to 200 characters, shows a message next to the field and sends nothing when the reason is empty, refuses a reason longer than 200 characters with a message saying so, and keeps what was typed when a refusal fails.

### S15 · add · CAP-ADDRESS

The system leaves the client's mailing address unchanged after a refusal, marks the change as refused rather than approved, and makes it no longer approvable.

### S16 · add · CAP-ADDRESS

The system records a refusal in the change history after the principal's approval with the reason and the person's name, role and time, without changing anything already recorded.

### S17 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows the refusal reason on the refused change card and in the change history, together with who refused it and when.

### S18 · modify · CAP-ADDRESS-B09, CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03

The system does not count a refused change as waiting for approval, so the change form is open again and an advisor can send a fresh address change for that client straight away while the refused change stays on the page.

### S19 · modify · CAP-ADDRESS-B10, CAP-CLIENTS-B07, CAP-CLIENTS-B10

The system keeps a refused change in the client's address change history, newest first, and does not allow it to be changed afterwards.
