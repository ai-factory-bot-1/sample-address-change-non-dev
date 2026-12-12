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
      - CAP-ADDRESS-B02
    source: ai
    text: The system keeps an out-of-state address change waiting until the
      Supervising Principal and then Tax Operations have both approved it, and
      keeps the client's current mailing address in effect until the change
      takes effect. The state tax residency certification and state withholding
      election form stay flagged until the change is effective or refused.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves an out-of-state address change, the
      system records that approval in the change's history and leaves the change
      waiting for Tax Operations. The proposed address does not become effective
      at that point.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a change is waiting for Tax Operations, Tax Operations can approve
      it. Approving makes the proposed address the client's effective address,
      marks the change as effective, and adds history events naming the
      approver, their role and the time, while the previous address stays in the
      history. The card offers the approval to Tax Operations and tells everyone
      else that the change is waiting for Tax Operations.
  - id: S04
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations approval given by the same person who
      gave the Supervising Principal approval of that change.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ROLES-B10
    source: ai
    text: Only the approver for a change's current stage (the Supervising Principal
      while the change waits for them, then Tax Operations) can approve it. For
      anyone else the change shows a locked note naming that approver instead of
      the approval control, and the API refuses their approval or refusal with
      403 without changing the change.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval or refusal of an address change that is
      already effective or refused, with a conflict response, and does not apply
      it again.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a change is waiting for Tax Operations, Tax Operations can refuse it
      instead of approving it. The refusal requires a reason of up to 200
      characters, and the system does not accept a refusal without one.
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations refuses a change, the proposed address does not become
      effective, the client's current address stays in effect, the change is
      marked as refused, and its history gains an event naming the refuser,
      their role, the time and the reason, with the previous and proposed
      addresses kept.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card and the client's history show the reason given for a
      refused change to every user.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The progress steps of an out-of-state change show the request, the
      Supervising Principal approval, the Tax Operations approval and the
      address taking effect, in that order, and the change shows as waiting for
      Tax Operations once the Supervising Principal has approved. Same-state
      changes show no approval steps.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: A client can have a new address change submitted straight away after a
      previous change was refused. Only a change still waiting for approval
      prevents a new change, and the form's note about waiting for approval says
      so.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: While a client's latest change was refused, the address-change form shows
      the reason Tax Operations gave for the refusal.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The form's hint for a move to another state says that the move needs both
      Supervising Principal and Tax Operations approval.
  - id: S14
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The Acting as picker offers Tax Operations as a fifth-role choice
      alongside Advisor, Supervising Principal and Operations, and selecting it
      shows Tax Operations' own fixed demo user in the top bar.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
      - CAP-SEARCH-B06
    source: ai
    text: A client counts as having an open change while its address change is
      waiting for either the Supervising Principal or Tax Operations, and a
      refused change does not count as open; the client row and the waiting-only
      filter follow this rule. The palette's waiting marker for clients follows
      the same rule.
  - id: S16
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-ROLES-B12
    source: ai
    text: The Clients summary's waiting note says the approval count is waiting for
      the user when the user is the approver for the stage the waiting change is
      at; for any other role it names the approver for that stage instead.
---

# REQ-1: Two-step approval for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system keeps an out-of-state address change waiting until the Supervising Principal and then Tax Operations have both approved it, and keeps the client's current mailing address in effect until the change takes effect. The state tax residency certification and state withholding election form stay flagged until the change is effective or refused.

### S02 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves an out-of-state address change, the system records that approval in the change's history and leaves the change waiting for Tax Operations. The proposed address does not become effective at that point.

### S03 · add · CAP-ADDRESS

When a change is waiting for Tax Operations, Tax Operations can approve it. Approving makes the proposed address the client's effective address, marks the change as effective, and adds history events naming the approver, their role and the time, while the previous address stays in the history. The card offers the approval to Tax Operations and tells everyone else that the change is waiting for Tax Operations.

### S04 · add · CAP-ADDRESS

The system refuses a Tax Operations approval given by the same person who gave the Supervising Principal approval of that change.

### S05 · modify · CAP-ADDRESS-B05, CAP-ROLES-B10

Only the approver for a change's current stage (the Supervising Principal while the change waits for them, then Tax Operations) can approve it. For anyone else the change shows a locked note naming that approver instead of the approval control, and the API refuses their approval or refusal with 403 without changing the change.

### S06 · modify · CAP-ADDRESS-B06

The system refuses an approval or refusal of an address change that is already effective or refused, with a conflict response, and does not apply it again.

### S07 · add · CAP-ADDRESS

When a change is waiting for Tax Operations, Tax Operations can refuse it instead of approving it. The refusal requires a reason of up to 200 characters, and the system does not accept a refusal without one.

### S08 · add · CAP-ADDRESS

When Tax Operations refuses a change, the proposed address does not become effective, the client's current address stays in effect, the change is marked as refused, and its history gains an event naming the refuser, their role, the time and the reason, with the previous and proposed addresses kept.

### S09 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card and the client's history show the reason given for a refused change to every user.

### S10 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The progress steps of an out-of-state change show the request, the Supervising Principal approval, the Tax Operations approval and the address taking effect, in that order, and the change shows as waiting for Tax Operations once the Supervising Principal has approved. Same-state changes show no approval steps.

### S11 · modify · CAP-ADDRESS-B09

A client can have a new address change submitted straight away after a previous change was refused. Only a change still waiting for approval prevents a new change, and the form's note about waiting for approval says so.

### S12 · modify · CAP-ADDRESS-B09

While a client's latest change was refused, the address-change form shows the reason Tax Operations gave for the refusal.

### S13 · modify · CAP-ADDRESS-B11

The form's hint for a move to another state says that the move needs both Supervising Principal and Tax Operations approval.

### S14 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The Acting as picker offers Tax Operations as a fifth-role choice alongside Advisor, Supervising Principal and Operations, and selecting it shows Tax Operations' own fixed demo user in the top bar.

### S15 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03, CAP-SEARCH-B06

A client counts as having an open change while its address change is waiting for either the Supervising Principal or Tax Operations, and a refused change does not count as open; the client row and the waiting-only filter follow this rule. The palette's waiting marker for clients follows the same rule.

### S16 · modify · CAP-CLIENTS-B02, CAP-ROLES-B12

The Clients summary's waiting note says the approval count is waiting for the user when the user is the approver for the stage the waiting change is at; for any other role it names the approver for that stage instead.
