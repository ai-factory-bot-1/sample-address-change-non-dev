---
requirement: REQ-1
title: Tax Operations approval for out-of-state moves
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
items:
  - id: S01
    change: modify
    covers:
      - CAP-ROLES-B01
    source: ai
    text: The system offers Tax Operations alongside Advisor, Supervising Principal
      and Operations in the Acting as selector in the top bar.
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
      - CAP-ROLES-B02
      - CAP-ROLES-B03
    source: ai
    text: The system remembers the chosen role across reloads, starts as Advisor
      when nothing valid has been chosen, and falls back to Advisor for an
      unknown role.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system refuses any action the acting role is not allowed and refuses
      an unknown role outright, on every attempt and not only by hiding a
      control.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: The system saves an out-of-state address change with the two tax documents
      flagged and keeps the client's current address in effect while it waits
      for approvals.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B05
    source: ai
    text: The system requires Supervising Principal approval first for an
      out-of-state change, and that approval alone does not make the new address
      effective; the change then waits for Tax Operations and the current
      address stays in effect.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system prevents an advisor from submitting another address change for
      a client until both approvals for a pending out-of-state change have been
      given.
  - id: S08
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The system shows on the client page who a pending address change is
      waiting for, whether the Supervising Principal or Tax Operations.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system shows a change waiting for tax approval to a user acting as Tax
      Operations, with the old and new addresses and the two flagged tax
      documents, keeping both addresses in the record.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system allows only Tax Operations to give the second approval for a
      change waiting for tax approval and refuses anyone else, and refuses a
      second approval when the change is not waiting for tax approval.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system makes the new address the client's mailing address and marks
      the change approved when Tax Operations approves it after the principal
      approval.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system appends a history entry with the tax approver's name, role and
      time after the principal's entry when Tax Operations approves, and never
      edits earlier entries.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The system confirms on the client page that the new address is effective
      after Tax Operations approval.
  - id: S14
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets Tax Operations refuse a change waiting for tax approval
      only with a reason of up to 200 characters, and refuses a refusal without
      a reason or with a longer reason.
  - id: S15
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system allows only Tax Operations to refuse a change waiting for tax
      approval and refuses anyone else on every attempt.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system ends a refused change, keeps the client's current address in
      effect, and shows the change as refused with the reason.
  - id: S17
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system appends a history entry with the refuser's name, role and time
      when Tax Operations refuses, and never edits earlier entries.
  - id: S18
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system shows the advisor on the client page that a move was refused
      and why, and allows the advisor to propose a different address after the
      refusal.
  - id: S19
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The system shows for each out-of-state address change the steps requested,
      principal approval, tax approval and in effect, with the waiting step as
      the current one worded for the role that can act on it now, completed
      steps showing who did them and when, and shows only requested and in
      effect for same-state changes.
  - id: S20
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: The system shows in the client list, its summary, row status,
      pending-change marking and waiting filter a matching status distinguishing
      a move waiting for the Supervising Principal from one waiting for Tax
      Operations.
---

# REQ-1: Tax Operations approval for out-of-state moves

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations alongside Advisor, Supervising Principal and Operations in the Acting as selector in the top bar.

### S02 · modify · CAP-ROLES-B05

The system shows the name and initials of the person acting as Tax Operations in the top bar.

### S03 · modify · CAP-ROLES-B02, CAP-ROLES-B03

The system remembers the chosen role across reloads, starts as Advisor when nothing valid has been chosen, and falls back to Advisor for an unknown role.

### S04 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system refuses any action the acting role is not allowed and refuses an unknown role outright, on every attempt and not only by hiding a control.

### S05 · modify · CAP-ADDRESS-B02

The system saves an out-of-state address change with the two tax documents flagged and keeps the client's current address in effect while it waits for approvals.

### S06 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B05

The system requires Supervising Principal approval first for an out-of-state change, and that approval alone does not make the new address effective; the change then waits for Tax Operations and the current address stays in effect.

### S07 · modify · CAP-ADDRESS-B09

The system prevents an advisor from submitting another address change for a client until both approvals for a pending out-of-state change have been given.

### S08 · modify · CAP-CLIENTS-B09

The system shows on the client page who a pending address change is waiting for, whether the Supervising Principal or Tax Operations.

### S09 · add · CAP-ADDRESS

The system shows a change waiting for tax approval to a user acting as Tax Operations, with the old and new addresses and the two flagged tax documents, keeping both addresses in the record.

### S10 · add · CAP-ADDRESS

The system allows only Tax Operations to give the second approval for a change waiting for tax approval and refuses anyone else, and refuses a second approval when the change is not waiting for tax approval.

### S11 · add · CAP-ADDRESS

The system makes the new address the client's mailing address and marks the change approved when Tax Operations approves it after the principal approval.

### S12 · add · CAP-ADDRESS

The system appends a history entry with the tax approver's name, role and time after the principal's entry when Tax Operations approves, and never edits earlier entries.

### S13 · modify · CAP-ADDRESS-B13

The system confirms on the client page that the new address is effective after Tax Operations approval.

### S14 · add · CAP-ADDRESS

The system lets Tax Operations refuse a change waiting for tax approval only with a reason of up to 200 characters, and refuses a refusal without a reason or with a longer reason.

### S15 · add · CAP-ADDRESS

The system allows only Tax Operations to refuse a change waiting for tax approval and refuses anyone else on every attempt.

### S16 · add · CAP-ADDRESS

The system ends a refused change, keeps the client's current address in effect, and shows the change as refused with the reason.

### S17 · add · CAP-ADDRESS

The system appends a history entry with the refuser's name, role and time when Tax Operations refuses, and never edits earlier entries.

### S18 · add · CAP-ADDRESS

The system shows the advisor on the client page that a move was refused and why, and allows the advisor to propose a different address after the refusal.

### S19 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The system shows for each out-of-state address change the steps requested, principal approval, tax approval and in effect, with the waiting step as the current one worded for the role that can act on it now, completed steps showing who did them and when, and shows only requested and in effect for same-state changes.

### S20 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04

The system shows in the client list, its summary, row status, pending-change marking and waiting filter a matching status distinguishing a move waiting for the Supervising Principal from one waiting for Tax Operations.
