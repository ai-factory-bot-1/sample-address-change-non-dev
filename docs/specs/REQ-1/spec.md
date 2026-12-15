---
requirement: REQ-1
title: Two approvals for moves to another state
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
      - CAP-ADDRESS-B03
    source: ai
    text: The system lets a Supervising Principal approve a proposed move to another
      state only while it is waiting for the Supervising Principal's approval. A
      first approval does not make the new address effective. The move then
      waits for Tax Operations, the client's current mailing address stays in
      effect, and the two flagged tax documents (state tax residency
      certification and state withholding election form) stay flagged for
      review.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system records the first approval in the change's history as a new
      entry with the Supervising Principal approver's name, role and approval
      time. The original request entry and the previous and proposed addresses
      are kept unchanged. The request information already recorded (who
      requested it and when) is kept.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system lets a Tax Operations reviewer approve a proposed move to
      another state only after the Supervising Principal has approved it. When
      this second approval is recorded, the new address becomes the client's
      effective mailing address. The history then shows the Tax Operations
      approver's name, role and approval time next to the Supervising
      Principal's approval, and an entry for when the address took effect. The
      previous address, the new address, and who requested the change all stay
      in the client's history.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses a first approval from any role other than Supervising
      Principal. It also refuses a repeat first approval and any approval of a
      change that is no longer waiting for the Supervising Principal. The
      refusal explains the reason and leaves the change as it was. Error
      messages contain no client personal data, such as names, addresses or
      emails.
  - id: S05
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: "The system refuses the Tax Operations approval in each of these cases:
      the actor's role is not Tax Operations (including Operations), the
      Principal has not approved yet, the Tax Operations reviewer has the same
      name as the Principal approver, or the move is already effective. The
      refusal explains the reason without client personal data in the message.
      The move stays pending and the current mailing address stays in effect."
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B01
    source: ai
    text: Within the same state, an address change still takes effect at once. It
      needs no approval, flags no documents, and does not enter the approval
      list.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B02
      - CAP-ADDRESS-B09
    source: ai
    text: A proposed move to another state starts out waiting for the Supervising
      Principal's approval, with the two tax documents flagged. The client's
      second pending change is still refused while a move waits at either
      approval stage.
  - id: S08
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B02
      - CAP-ROLES-B03
      - CAP-ROLES-B04
      - CAP-ROLES-B05
    source: ai
    text: The system offers Tax Operations as a separate role in the 'Acting as'
      picker, distinct from Operations. It has its own made-up demo reviewer
      name, different from the Supervising Principal's. There is no sign-in or
      identity verification. The chosen role is saved and restored like the
      other roles, and the user chip shows the Tax Operations reviewer's name. A
      role change applies at once, and the Tax Operations approval action then
      becomes available on a move waiting for it.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B07
    source: ai
    text: The system accepts Tax Operations as a valid actor role in write requests,
      and names the Tax Operations role in refusals for actions that require it.
      The Operations role cannot approve address changes, and Tax Operations
      cannot approve account applications.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: On the client page, a move waiting for Tax Operations shows its flagged
      tax documents to a Tax Operations user so they can review the tax impact
      before deciding. The page offers an approve action only to Tax Operations,
      and only after the Principal has approved. Other roles see that the move
      is waiting for Tax Operations, with no approve action. The system does not
      specify or require any checklist before Tax Operations approves.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-ADDRESS-B13
      - CAP-CLIENTS-B10
    source: ai
    text: The change card on the client page shows both approval steps (Supervising
      Principal, then Tax Operations). The step still outstanding is shown as
      the current one, and the card shows which approvals are recorded, each
      with the approver's name, role and time. The proposed address stays
      separate from the current mailing address, and the flagged tax documents
      stay visible until the new address takes effect. A same-state change still
      has no approval steps. The notices and toasts after an approval say that
      Tax Operations is next, or that the new address is effective once both
      approvals are recorded.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: The client's mailing address card keeps showing the current address, with
      a note that the pending change is waiting for approval, until both
      approvals are recorded. It then shows the new address.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API reports for each client with a pending move which
      approval it is waiting for, the Supervising Principal's or Tax
      Operations'. It reports no pending status once the new address has taken
      effect after both approvals, and none for same-state changes.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
    source: ai
    text: The Clients list shows, for each client with a pending move, whether it is
      waiting for the Supervising Principal or for Tax Operations. The summary
      count of changes to approve and its note include moves at either stage and
      read correctly for Advisors, Supervising Principals and Tax Operations.
      The subtitle counts moves at both stages.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
    source: ai
    text: The existing 'To approve' pending filter and its count on the Clients list
      include moves waiting at either approval stage. They stop including a
      client once the new address is effective. The pending marker in global
      search results follows the same rule.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B03

The system lets a Supervising Principal approve a proposed move to another state only while it is waiting for the Supervising Principal's approval. A first approval does not make the new address effective. The move then waits for Tax Operations, the client's current mailing address stays in effect, and the two flagged tax documents (state tax residency certification and state withholding election form) stay flagged for review.

### S02 · modify · CAP-ADDRESS-B03

The system records the first approval in the change's history as a new entry with the Supervising Principal approver's name, role and approval time. The original request entry and the previous and proposed addresses are kept unchanged. The request information already recorded (who requested it and when) is kept.

### S03 · add · CAP-ADDRESS

The system lets a Tax Operations reviewer approve a proposed move to another state only after the Supervising Principal has approved it. When this second approval is recorded, the new address becomes the client's effective mailing address. The history then shows the Tax Operations approver's name, role and approval time next to the Supervising Principal's approval, and an entry for when the address took effect. The previous address, the new address, and who requested the change all stay in the client's history.

### S04 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system refuses a first approval from any role other than Supervising Principal. It also refuses a repeat first approval and any approval of a change that is no longer waiting for the Supervising Principal. The refusal explains the reason and leaves the change as it was. Error messages contain no client personal data, such as names, addresses or emails.

### S05 · add · CAP-ADDRESS

The system refuses the Tax Operations approval in each of these cases: the actor's role is not Tax Operations (including Operations), the Principal has not approved yet, the Tax Operations reviewer has the same name as the Principal approver, or the move is already effective. The refusal explains the reason without client personal data in the message. The move stays pending and the current mailing address stays in effect.

### S06 · modify · CAP-ADDRESS-B01

Within the same state, an address change still takes effect at once. It needs no approval, flags no documents, and does not enter the approval list.

### S07 · modify · CAP-ADDRESS-B02, CAP-ADDRESS-B09

A proposed move to another state starts out waiting for the Supervising Principal's approval, with the two tax documents flagged. The client's second pending change is still refused while a move waits at either approval stage.

### S08 · modify · CAP-ROLES-B01, CAP-ROLES-B02, CAP-ROLES-B03, CAP-ROLES-B04, CAP-ROLES-B05

The system offers Tax Operations as a separate role in the 'Acting as' picker, distinct from Operations. It has its own made-up demo reviewer name, different from the Supervising Principal's. There is no sign-in or identity verification. The chosen role is saved and restored like the other roles, and the user chip shows the Tax Operations reviewer's name. A role change applies at once, and the Tax Operations approval action then becomes available on a move waiting for it.

### S09 · modify · CAP-ROLES-B06, CAP-ROLES-B07

The system accepts Tax Operations as a valid actor role in write requests, and names the Tax Operations role in refusals for actions that require it. The Operations role cannot approve address changes, and Tax Operations cannot approve account applications.

### S10 · add · CAP-ADDRESS

On the client page, a move waiting for Tax Operations shows its flagged tax documents to a Tax Operations user so they can review the tax impact before deciding. The page offers an approve action only to Tax Operations, and only after the Principal has approved. Other roles see that the move is waiting for Tax Operations, with no approve action. The system does not specify or require any checklist before Tax Operations approves.

### S11 · modify · CAP-ADDRESS-B12, CAP-ADDRESS-B13, CAP-CLIENTS-B10

The change card on the client page shows both approval steps (Supervising Principal, then Tax Operations). The step still outstanding is shown as the current one, and the card shows which approvals are recorded, each with the approver's name, role and time. The proposed address stays separate from the current mailing address, and the flagged tax documents stay visible until the new address takes effect. A same-state change still has no approval steps. The notices and toasts after an approval say that Tax Operations is next, or that the new address is effective once both approvals are recorded.

### S12 · modify · CAP-CLIENTS-B09

The client's mailing address card keeps showing the current address, with a note that the pending change is waiting for approval, until both approvals are recorded. It then shows the new address.

### S13 · modify · CAP-CLIENTS-B01

The client list API reports for each client with a pending move which approval it is waiting for, the Supervising Principal's or Tax Operations'. It reports no pending status once the new address has taken effect after both approvals, and none for same-state changes.

### S14 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B03

The Clients list shows, for each client with a pending move, whether it is waiting for the Supervising Principal or for Tax Operations. The summary count of changes to approve and its note include moves at either stage and read correctly for Advisors, Supervising Principals and Tax Operations. The subtitle counts moves at both stages.

### S15 · modify · CAP-CLIENTS-B04, CAP-SEARCH-B06

The existing 'To approve' pending filter and its count on the Clients list include moves waiting at either approval stage. They stop including a client once the new address is effective. The pending marker in global search results follows the same rule.
