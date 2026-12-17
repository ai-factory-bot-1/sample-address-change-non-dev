---
requirement: REQ-2
title: Tax Operations approval for out-of-state address changes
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
    text: The system offers Tax Operations as a fourth role in the "Acting as"
      picker in the top bar, next to Advisor, Supervising Principal and
      Operations.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B05
    source: ai
    text: The system shows a named Tax Operations user with initials in the top bar
      when Tax Operations is the acting role, in the same way it does for the
      other three roles.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B03
    source: ai
    text: The system saves a Tax Operations choice in the browser and opens the app
      with Tax Operations selected on the next visit, in the same way as the
      other roles.
  - id: S04
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a valid actor role in write requests,
      and rejects a write whose actor role is not one of the four roles.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before the advisor submits a move to another state, the system says that
      the change needs two approvals, from the Supervising Principal and then
      Tax Operations, and that the current address stays in effect until both
      have approved. The same-state hint is unchanged.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: After an advisor submits a move to another state, the system tells the
      advisor on the client page that the change must be approved by a
      Supervising Principal and then by Tax Operations, and that the current
      address stays in effect until both have approved.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Supervising Principal approves a waiting move to another state, the
      system does not make the new address effective. The change now waits for
      Tax Operations, and the page tells the user that the current address stays
      in effect until Tax Operations approves. The confirmation toast and the
      page notice for this step are shown in the same way as for any approval,
      with the wording for this step.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When a Tax Operations user approves a move to another state that is
      waiting for them, the system makes the proposed address effective and
      updates the client's mailing address. The history adds an entry for the
      Tax Operations approval, with that person's name, role and time, followed
      by an entry saying the address is effective. Every earlier entry is kept.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only a Tax Operations user approve a move to another state
      once the Supervising Principal has approved it. Any other role, including
      the Supervising Principal, is refused with an error naming the role
      needed. On the card, users other than Tax Operations see a locked note
      that the change now waits for Tax Operations, and no approve button.
  - id: S10
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval of a move to another state from the person
      or role that already approved the same change, and states that the two
      approvals must come from different people.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: For a move to another state, the card's steps are Requested, Supervising
      Principal approval, Tax Operations approval and In effect, in that order.
      The step waiting for a person is the current one, captioned 'Needs you'
      for the role that must act and 'Waiting for approval' for others.
      Same-state changes keep their steps with no approval step.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The client list shows a move to another state that has been approved by
      the Supervising Principal and waits for Tax Operations as waiting for Tax
      Operations, and it still shows a move waiting for the Supervising
      Principal as waiting for approval.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The client list summary note for address changes to approve says 'Waiting
      for you' for the role whose approval is next, and says who is holding the
      change otherwise, so that a change waiting for Tax Operations is reported
      as waiting for Tax Operations to anyone outside that role.
---

# REQ-2: Tax Operations approval for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a fourth role in the "Acting as" picker in the top bar, next to Advisor, Supervising Principal and Operations.

### S02 · modify · CAP-ROLES-B05

The system shows a named Tax Operations user with initials in the top bar when Tax Operations is the acting role, in the same way it does for the other three roles.

### S03 · modify · CAP-ROLES-B03

The system saves a Tax Operations choice in the browser and opens the app with Tax Operations selected on the next visit, in the same way as the other roles.

### S04 · modify · CAP-ROLES-B07

The system accepts Tax Operations as a valid actor role in write requests, and rejects a write whose actor role is not one of the four roles.

### S05 · modify · CAP-ADDRESS-B11

Before the advisor submits a move to another state, the system says that the change needs two approvals, from the Supervising Principal and then Tax Operations, and that the current address stays in effect until both have approved. The same-state hint is unchanged.

### S06 · modify · CAP-ADDRESS-B02

After an advisor submits a move to another state, the system tells the advisor on the client page that the change must be approved by a Supervising Principal and then by Tax Operations, and that the current address stays in effect until both have approved.

### S07 · modify · CAP-ADDRESS-B03

When a Supervising Principal approves a waiting move to another state, the system does not make the new address effective. The change now waits for Tax Operations, and the page tells the user that the current address stays in effect until Tax Operations approves. The confirmation toast and the page notice for this step are shown in the same way as for any approval, with the wording for this step.

### S08 · modify · CAP-ADDRESS-B03

When a Tax Operations user approves a move to another state that is waiting for them, the system makes the proposed address effective and updates the client's mailing address. The history adds an entry for the Tax Operations approval, with that person's name, role and time, followed by an entry saying the address is effective. Every earlier entry is kept.

### S09 · modify · CAP-ADDRESS-B05

The system lets only a Tax Operations user approve a move to another state once the Supervising Principal has approved it. Any other role, including the Supervising Principal, is refused with an error naming the role needed. On the card, users other than Tax Operations see a locked note that the change now waits for Tax Operations, and no approve button.

### S10 · modify · CAP-ADDRESS-B06

The system refuses an approval of a move to another state from the person or role that already approved the same change, and states that the two approvals must come from different people.

### S11 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

For a move to another state, the card's steps are Requested, Supervising Principal approval, Tax Operations approval and In effect, in that order. The step waiting for a person is the current one, captioned 'Needs you' for the role that must act and 'Waiting for approval' for others. Same-state changes keep their steps with no approval step.

### S12 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The client list shows a move to another state that has been approved by the Supervising Principal and waits for Tax Operations as waiting for Tax Operations, and it still shows a move waiting for the Supervising Principal as waiting for approval.

### S13 · modify · CAP-CLIENTS-B02

The client list summary note for address changes to approve says 'Waiting for you' for the role whose approval is next, and says who is holding the change otherwise, so that a change waiting for Tax Operations is reported as waiting for Tax Operations to anyone outside that role.
