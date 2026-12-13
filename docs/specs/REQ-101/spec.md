---
requirement: REQ-101
title: Two approvals for out-of-state address changes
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
    text: "The Acting as picker offers four roles: Advisor, Supervising Principal,
      Operations and Tax Operations."
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The top bar shows the fixed demo person for the selected role, including
      Tax Operations, with that person's name and initials.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B10
    source: ai
    text: An address change waiting for its first approval shows the approval
      control only to a user acting as Supervising Principal. An address change
      waiting for its second approval shows the approval control only to a user
      acting as Tax Operations. Otherwise the page says which role the change is
      waiting for instead of offering approval.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B12
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients summary describes the count of changes awaiting approval as
      waiting for the user when the signed-in role is the approver of the step
      the changes are waiting for (Supervising Principal or Tax Operations);
      otherwise it names the role those changes are with.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "When an Advisor proposes a mailing address in a different state, the
      system keeps the current address in effect and holds the change for two
      approvals in order: first Supervising Principal, then Tax Operations. The
      affected State tax residency certification and State withholding election
      form documents are still flagged."
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The address-change form says, before submission, that a move to another
      state waits for Supervising Principal approval and then Tax Operations
      approval before it takes effect; when no state is selected, it says that a
      move to another state needs both approvals.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a Supervising Principal gives the first approval of an out-of-state
      address change, the system records the approval in the change history with
      the approver's name, role and time, passes the change on to Tax
      Operations, and does not make the proposed address effective.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When Tax Operations gives the second approval of an out-of-state address
      change, the proposed address becomes the client's effective address, the
      change is marked Effective, and the change history gets the Tax Operations
      approval with the approver's name, role and time, followed by an Address
      effective event.
  - id: S09
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system refuses a Tax Operations approval when the approver has the
      same name as the person who gave the first approval, and tells the user
      that two different people must approve; nothing is applied.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: Only a user acting as Supervising Principal can give the first approval of
      an out-of-state address change, and only a user acting as Tax Operations
      can give the second. The system refuses either approval from any other
      role every time, including when a request is made directly to the API, and
      applies nothing.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval of an address change that is not waiting
      for that approval step, including a change that is already effective, and
      applies nothing.
  - id: S12
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: After a successful Supervising Principal approval, the confirmation and
      outcome notice say the change now waits for Tax Operations, and the
      client's displayed address stays unchanged; after a successful Tax
      Operations approval, the displayed address is updated.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: An out-of-state address change card shows progress through Requested,
      Supervising Principal approval, Tax Operations approval and In effect,
      with its status saying which approval it is waiting for. Its history shows
      both approvals with the approver's name, role and time, together with the
      flagged tax documents, the previous and proposed addresses and the date
      the new address took effect.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The client list marks an address change with the approval it is waiting
      for, and the row's change status says whether it awaits Supervising
      Principal approval or Tax Operations approval.
---

# REQ-101: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The Acting as picker offers four roles: Advisor, Supervising Principal, Operations and Tax Operations.

### S02 · modify · CAP-ROLES-B05

The top bar shows the fixed demo person for the selected role, including Tax Operations, with that person's name and initials.

### S03 · modify · CAP-ROLES-B10

An address change waiting for its first approval shows the approval control only to a user acting as Supervising Principal. An address change waiting for its second approval shows the approval control only to a user acting as Tax Operations. Otherwise the page says which role the change is waiting for instead of offering approval.

### S04 · modify · CAP-ROLES-B12, CAP-CLIENTS-B02

The Clients summary describes the count of changes awaiting approval as waiting for the user when the signed-in role is the approver of the step the changes are waiting for (Supervising Principal or Tax Operations); otherwise it names the role those changes are with.

### S05 · modify · CAP-ADDRESS-B02

When an Advisor proposes a mailing address in a different state, the system keeps the current address in effect and holds the change for two approvals in order: first Supervising Principal, then Tax Operations. The affected State tax residency certification and State withholding election form documents are still flagged.

### S06 · modify · CAP-ADDRESS-B11

The address-change form says, before submission, that a move to another state waits for Supervising Principal approval and then Tax Operations approval before it takes effect; when no state is selected, it says that a move to another state needs both approvals.

### S07 · add · CAP-ADDRESS

When a Supervising Principal gives the first approval of an out-of-state address change, the system records the approval in the change history with the approver's name, role and time, passes the change on to Tax Operations, and does not make the proposed address effective.

### S08 · modify · CAP-ADDRESS-B03

When Tax Operations gives the second approval of an out-of-state address change, the proposed address becomes the client's effective address, the change is marked Effective, and the change history gets the Tax Operations approval with the approver's name, role and time, followed by an Address effective event.

### S09 · add · CAP-ADDRESS

The system refuses a Tax Operations approval when the approver has the same name as the person who gave the first approval, and tells the user that two different people must approve; nothing is applied.

### S10 · modify · CAP-ADDRESS-B05

Only a user acting as Supervising Principal can give the first approval of an out-of-state address change, and only a user acting as Tax Operations can give the second. The system refuses either approval from any other role every time, including when a request is made directly to the API, and applies nothing.

### S11 · modify · CAP-ADDRESS-B06

The system refuses an approval of an address change that is not waiting for that approval step, including a change that is already effective, and applies nothing.

### S12 · modify · CAP-ADDRESS-B13

After a successful Supervising Principal approval, the confirmation and outcome notice say the change now waits for Tax Operations, and the client's displayed address stays unchanged; after a successful Tax Operations approval, the displayed address is updated.

### S13 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

An out-of-state address change card shows progress through Requested, Supervising Principal approval, Tax Operations approval and In effect, with its status saying which approval it is waiting for. Its history shows both approvals with the approver's name, role and time, together with the flagged tax documents, the previous and proposed addresses and the date the new address took effect.

### S14 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The client list marks an address change with the approval it is waiting for, and the row's change status says whether it awaits Supervising Principal approval or Tax Operations approval.
