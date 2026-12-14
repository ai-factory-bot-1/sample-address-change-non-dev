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
    text: The system offers Tax Operations as a fourth role in the "Acting as"
      picker in the top bar, next to Advisor, Supervising Principal and
      Operations, and switches to it at once when it is picked.
  - id: S02
    change: modify
    covers:
      - CAP-ROLES-B04
    source: ai
    text: The system gives Tax Operations a fixed demo person of its own, so every
      action and approval taken in that role records that person's name in the
      history.
  - id: S03
    change: modify
    covers:
      - CAP-ROLES-B07
    source: ai
    text: The system allows only Tax Operations to give the tax approval of a move
      to another state and to refuse such a change. For any other role, the
      system refuses either action every time, including when the request is
      sent directly, with a FORBIDDEN message that names the role needed and the
      action refused, and saves nothing.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: After the Supervising Principal approves a move to another state, the
      change does not take effect. It waits for Tax Operations, the client's
      current address stays in effect, and the change is no longer shown as
      waiting for the Supervising Principal.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: When Tax Operations approves a move to another state that is waiting for
      it, the proposed address becomes the client's mailing address and the
      change is shown as in effect and no longer waiting.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system never records a second approval of the same change from the
      person who already approved it. A repeat approval is not recorded as a
      second approval.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: "The history of a move to another state records, in order and each with
      name, role and time: the request, the sending for approval, the
      Supervising Principal approval, the waiting for Tax Operations, and, once
      Tax Operations approves, the approval and the address becoming effective.
      The previous and proposed addresses stay on the change."
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B07
    source: ai
    text: The approve action for a move to another state is shown only to the role
      that the change is waiting for, and the refuse action is shown only to Tax
      Operations when the change is waiting for it. A Supervising Principal
      never sees a refuse action. The locked note and the approval step caption
      name the role the change is waiting for, Supervising Principal or Tax
      Operations.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B10
    source: ai
    text: For a move to another state, the change card shows a second approval step
      named for Tax Operations, after the Supervising Principal approval step,
      which shows the same waiting states as that step. The In effect step
      follows it.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations can refuse a move to another state that is waiting for it.
      When it does, the proposed address never takes effect, the current address
      stays in effect, and the change is no longer waiting.
  - id: S11
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system requires a reason for a refusal and accepts one of up to 200
      characters. A refusal with no reason, or with a reason longer than 200
      characters, is rejected with a field error, and the change stays waiting
      and unchanged.
  - id: S12
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system rejects a refusal of a change that is not waiting for approval
      with a conflict, and the history does not change.
  - id: S13
    change: modify
    covers:
      - CAP-ADDRESS-B10
    source: ai
    text: A refused change shows the refusal reason on its card and in its history,
      with the name, role and time of the person who refused. The refused change
      stays in the client's list of address changes.
  - id: S14
    change: modify
    covers:
      - CAP-ADDRESS-B08
    source: ai
    text: Once a change is refused, no change is waiting for that client, so the
      Advisor can submit a fresh change straight away. A change still waiting
      for either approver keeps blocking new changes for that client.
  - id: S15
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: A same-state change still takes effect at once when the Advisor submits
      it, and it never waits for the Supervising Principal or Tax Operations.
  - id: S16
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before submission, the hint for a move to another state says that it needs
      Supervising Principal approval and then Tax Operations approval.
  - id: S17
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: A client whose move to another state is waiting for Tax Operations is
      marked as needing a person, and its row badge names who the change is
      waiting for, the Supervising Principal or Tax Operations. A client whose
      change was refused no longer shows a change as waiting.
  - id: S18
    change: modify
    covers:
      - CAP-CLIENTS-B03
    source: ai
    text: The summary note for address changes to approve names who the waiting
      changes are waiting for, the Supervising Principal or Tax Operations. It
      reads "Waiting for you" when the acting role is the role the changes are
      waiting for.
  - id: S19
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The page subtitle that says how many address changes need approval also
      names who they are waiting for, the Supervising Principal or Tax
      Operations.
  - id: S20
    change: modify
    covers:
      - CAP-CLIENTS-B06
    source: ai
    text: The To approve filter and its count include clients whose change is
      waiting for Tax Operations, and do not include clients whose change was
      refused.
  - id: S21
    change: modify
    covers:
      - CAP-SEARCH-B09
    source: ai
    text: The orange dot in search marks a client whose address change is waiting
      for either approver, and does not mark a client whose change was refused.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ROLES-B01

The system offers Tax Operations as a fourth role in the "Acting as" picker in the top bar, next to Advisor, Supervising Principal and Operations, and switches to it at once when it is picked.

### S02 · modify · CAP-ROLES-B04

The system gives Tax Operations a fixed demo person of its own, so every action and approval taken in that role records that person's name in the history.

### S03 · modify · CAP-ROLES-B07

The system allows only Tax Operations to give the tax approval of a move to another state and to refuse such a change. For any other role, the system refuses either action every time, including when the request is sent directly, with a FORBIDDEN message that names the role needed and the action refused, and saves nothing.

### S04 · modify · CAP-ADDRESS-B03

After the Supervising Principal approves a move to another state, the change does not take effect. It waits for Tax Operations, the client's current address stays in effect, and the change is no longer shown as waiting for the Supervising Principal.

### S05 · modify · CAP-ADDRESS-B03

When Tax Operations approves a move to another state that is waiting for it, the proposed address becomes the client's mailing address and the change is shown as in effect and no longer waiting.

### S06 · modify · CAP-ADDRESS-B03

The system never records a second approval of the same change from the person who already approved it. A repeat approval is not recorded as a second approval.

### S07 · modify · CAP-ADDRESS-B03

The history of a move to another state records, in order and each with name, role and time: the request, the sending for approval, the Supervising Principal approval, the waiting for Tax Operations, and, once Tax Operations approves, the approval and the address becoming effective. The previous and proposed addresses stay on the change.

### S08 · modify · CAP-ADDRESS-B07

The approve action for a move to another state is shown only to the role that the change is waiting for, and the refuse action is shown only to Tax Operations when the change is waiting for it. A Supervising Principal never sees a refuse action. The locked note and the approval step caption name the role the change is waiting for, Supervising Principal or Tax Operations.

### S09 · modify · CAP-ADDRESS-B10

For a move to another state, the change card shows a second approval step named for Tax Operations, after the Supervising Principal approval step, which shows the same waiting states as that step. The In effect step follows it.

### S10 · add · CAP-ADDRESS

Tax Operations can refuse a move to another state that is waiting for it. When it does, the proposed address never takes effect, the current address stays in effect, and the change is no longer waiting.

### S11 · add · CAP-ADDRESS

The system requires a reason for a refusal and accepts one of up to 200 characters. A refusal with no reason, or with a reason longer than 200 characters, is rejected with a field error, and the change stays waiting and unchanged.

### S12 · add · CAP-ADDRESS

The system rejects a refusal of a change that is not waiting for approval with a conflict, and the history does not change.

### S13 · modify · CAP-ADDRESS-B10

A refused change shows the refusal reason on its card and in its history, with the name, role and time of the person who refused. The refused change stays in the client's list of address changes.

### S14 · modify · CAP-ADDRESS-B08

Once a change is refused, no change is waiting for that client, so the Advisor can submit a fresh change straight away. A change still waiting for either approver keeps blocking new changes for that client.

### S15 · modify · CAP-ADDRESS-B01

A same-state change still takes effect at once when the Advisor submits it, and it never waits for the Supervising Principal or Tax Operations.

### S16 · modify · CAP-ADDRESS-B11

Before submission, the hint for a move to another state says that it needs Supervising Principal approval and then Tax Operations approval.

### S17 · modify · CAP-CLIENTS-B02

A client whose move to another state is waiting for Tax Operations is marked as needing a person, and its row badge names who the change is waiting for, the Supervising Principal or Tax Operations. A client whose change was refused no longer shows a change as waiting.

### S18 · modify · CAP-CLIENTS-B03

The summary note for address changes to approve names who the waiting changes are waiting for, the Supervising Principal or Tax Operations. It reads "Waiting for you" when the acting role is the role the changes are waiting for.

### S19 · modify · CAP-CLIENTS-B04

The page subtitle that says how many address changes need approval also names who they are waiting for, the Supervising Principal or Tax Operations.

### S20 · modify · CAP-CLIENTS-B06

The To approve filter and its count include clients whose change is waiting for Tax Operations, and do not include clients whose change was refused.

### S21 · modify · CAP-SEARCH-B09

The orange dot in search marks a client whose address change is waiting for either approver, and does not mark a client whose change was refused.
