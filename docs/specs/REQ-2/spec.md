---
requirement: REQ-2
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
    text: The top bar's "Acting as" picker offers a fourth role, Tax Operations,
      next to Advisor, Supervising Principal and Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: Each role offers two names to choose from in the top bar, and the person
      chooses which one they act as. The user chip shows the chosen name and its
      initials on every page.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B03
    source: ai
    text: The system saves the chosen role and the chosen name in the browser and
      restores both on the next visit. Advisor remains the starting role when
      nothing valid is saved.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B04
    source: ai
    text: The system applies a change of role or name at once, without a reload, and
      every page reads the new role and name from the session.
  - id: S05
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts a write request whose actor has a name of 1 to 80
      characters and one of the four roles, and rejects a request whose actor
      has any other role.
  - id: S06
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: Choosing a name or a role never gives anyone an action their role does not
      allow. An action that needs a given role is refused with the role message
      whichever name is chosen.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "When a new mailing address is in another state, the change waits for two
      approvals in order: first a Supervising Principal, then Tax Operations.
      The two tax documents that may be affected are still flagged, and the
      client's current address stays in effect until both approvals are given."
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before the advisor submits a proposed address, the hint says that a move
      to another state needs Supervising Principal approval and then Tax
      Operations approval, and that the current address stays in effect until
      both have approved. The hint for a move within the same state still says
      it takes effect as soon as the advisor submits.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B04
      - CAP-ADDRESS-B07
      - CAP-ADDRESS-B08
      - CAP-ADDRESS-B09
    source: ai
    text: A change within the same state takes effect at once, with no approvals and
      no flagged tax documents, as it does today. The advisor's role check, the
      address checks, the check that a change matches the current address, and
      the rule that a client has only one change waiting at a time all stay as
      they are.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list marks a client whose out-of-state address change is
      waiting for an approval, whichever approval it is waiting for, and shows
      the status of that waiting change.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The summary note for the address changes waiting for approval says
      'Waiting for you' for the role that must give the next approval, and
      otherwise names the role it is with, either Supervising Principal or Tax
      Operations.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: An out-of-state address change shows its steps as Requested, then
      Principal approval, then Tax Operations approval, then In effect. The
      approval step that is waiting is the current step, captioned for the
      person who can act or for the people who are waiting, and In effect is
      upcoming until Tax Operations approves. The card still lists the two tax
      documents and the old and new address.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a waiting out-of-state change, the
      change does not take effect and the client's address stays as it was. The
      change moves on to waiting for Tax Operations, and the approval is added
      to the history with the approver's name, role and time, keeping all
      earlier entries. The confirmation says the approval was given and does not
      say that the new address is effective.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: "Only the role whose approval the change is waiting for may approve it: a
      Supervising Principal for the first approval and Tax Operations for the
      second. The system refuses any other role every time, and the card for
      that change shows no approve button to other roles. Those other roles see
      that the change is waiting for the named role, a Supervising Principal or
      Tax Operations."
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: Approving a change that is not waiting for approval is refused with a
      plain message that the change is not waiting for approval, and nothing
      about the change or the client's address is altered.
  - id: S16
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations approves a change that is waiting for it, the new
      address becomes the client's effective address at once and the change
      shows as effective. The approval is added to the history next to the
      Supervising Principal's approval, with the approver's name, role and time.
      The previous address and the time the new address took effect stay visible
      on the change.
---

# REQ-2: Tax Operations approval for out-of-state moves

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The top bar's "Acting as" picker offers a fourth role, Tax Operations, next to Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

Each role offers two names to choose from in the top bar, and the person chooses which one they act as. The user chip shows the chosen name and its initials on every page.

### S03 · modify · CAP-ROLES-B03

The system saves the chosen role and the chosen name in the browser and restores both on the next visit. Advisor remains the starting role when nothing valid is saved.

### S04 · modify · CAP-ROLES-B04

The system applies a change of role or name at once, without a reload, and every page reads the new role and name from the session.

### S05 · modify · CAP-ROLES-B07

The system accepts a write request whose actor has a name of 1 to 80 characters and one of the four roles, and rejects a request whose actor has any other role.

### S06 · modify · CAP-ROLES-B06

Choosing a name or a role never gives anyone an action their role does not allow. An action that needs a given role is refused with the role message whichever name is chosen.

### S07 · modify · CAP-ADDRESS-B02

When a new mailing address is in another state, the change waits for two approvals in order: first a Supervising Principal, then Tax Operations. The two tax documents that may be affected are still flagged, and the client's current address stays in effect until both approvals are given.

### S08 · modify · CAP-ADDRESS-B11

Before the advisor submits a proposed address, the hint says that a move to another state needs Supervising Principal approval and then Tax Operations approval, and that the current address stays in effect until both have approved. The hint for a move within the same state still says it takes effect as soon as the advisor submits.

### S09 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B04, CAP-ADDRESS-B07, CAP-ADDRESS-B08, CAP-ADDRESS-B09

A change within the same state takes effect at once, with no approvals and no flagged tax documents, as it does today. The advisor's role check, the address checks, the check that a change matches the current address, and the rule that a client has only one change waiting at a time all stay as they are.

### S10 · modify · CAP-CLIENTS-B01

The client list marks a client whose out-of-state address change is waiting for an approval, whichever approval it is waiting for, and shows the status of that waiting change.

### S11 · modify · CAP-CLIENTS-B02

The summary note for the address changes waiting for approval says 'Waiting for you' for the role that must give the next approval, and otherwise names the role it is with, either Supervising Principal or Tax Operations.

### S12 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

An out-of-state address change shows its steps as Requested, then Principal approval, then Tax Operations approval, then In effect. The approval step that is waiting is the current step, captioned for the person who can act or for the people who are waiting, and In effect is upcoming until Tax Operations approves. The card still lists the two tax documents and the old and new address.

### S13 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a waiting out-of-state change, the change does not take effect and the client's address stays as it was. The change moves on to waiting for Tax Operations, and the approval is added to the history with the approver's name, role and time, keeping all earlier entries. The confirmation says the approval was given and does not say that the new address is effective.

### S14 · modify · CAP-ADDRESS-B05

Only the role whose approval the change is waiting for may approve it: a Supervising Principal for the first approval and Tax Operations for the second. The system refuses any other role every time, and the card for that change shows no approve button to other roles. Those other roles see that the change is waiting for the named role, a Supervising Principal or Tax Operations.

### S15 · modify · CAP-ADDRESS-B06

Approving a change that is not waiting for approval is refused with a plain message that the change is not waiting for approval, and nothing about the change or the client's address is altered.

### S16 · add · CAP-ADDRESS

When Tax Operations approves a change that is waiting for it, the new address becomes the client's effective address at once and the change shows as effective. The approval is added to the history next to the Supervising Principal's approval, with the approver's name, role and time. The previous address and the time the new address took effect stay visible on the change.
