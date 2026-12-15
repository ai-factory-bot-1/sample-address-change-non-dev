---
requirement: REQ-1
title: Two approvals for out-of-state moves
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
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The system offers Tax Operations as a fourth role in the 'Acting as'
      picker, next to Advisor, Supervising Principal and Operations. Tax
      Operations is distinct from Operations. It has its own fixed fictional
      demo reviewer name, different from the Supervising Principal's. The top
      bar shows that name when the role is chosen. The write-request actor check
      accepts the new role. Existing roles and their other permissions stay as
      they are.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: When an Advisor proposes an address in another state, the system keeps the
      current mailing address in effect. It records the move as waiting for the
      Supervising Principal. It keeps flagging 'State tax residency
      certification' and 'State withholding election form', and shows both
      documents to every reviewer who views the change.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system requires two approvals, in order, for a move to another state.
      The Supervising Principal gives the first approval. The system records it
      and shows the move as now waiting for Tax Operations, and the current
      mailing address does not change. After that, the Tax Operations reviewer
      gives the second approval. Only when both approvals are recorded in that
      order does the proposed address become the effective address. The change
      is then no longer pending.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system records each approval in the change's history with the
      reviewer's name, role and time. The name is the fixed name of the acting
      demo role, not a name the reviewer enters. Earlier history entries are
      kept. The change keeps the previous address, the new address, when the new
      address took effect and who made the change.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only the Supervising Principal give the first approval,
      and only the Tax Operations reviewer give the second. The server refuses
      approval by any other role or identity. It also refuses a Tax Operations
      approval before the Supervising Principal has approved. It refuses an
      approval for a change that is not found. It refuses a repeat approval of a
      step already given or of a change that is no longer waiting. Each refusal
      explains the reason. The address, the approval stage and the history stay
      unchanged. The refusal messages and server logs carry record IDs, not
      client personal data. The UI shows the approve action only to the reviewer
      whose step it is, and shows other roles a note saying who the change is
      waiting for.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: If Tax Operations does not approve, the move stays pending and the old
      address stays in effect. While the move waits at either approval stage,
      the system allows only one open address change for the client and refuses
      a new proposal. The client page shows the form as locked and the mailing
      address card says the current address stays in effect until both approvals
      are recorded.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B01
      - CAP-ADDRESS-B11
      - CAP-ADDRESS-B12
    source: ai
    text: "The change card shows both approval steps for a move to another state:
      Supervising Principal approval, then Tax Operations approval, then in
      effect. The current step is the stage the change is waiting at. The card
      says which reviewer it is waiting for and shows the flagged documents to
      both reviewers. The pre-submit hint for a move to another state says it
      needs Supervising Principal and Tax Operations approval. Changes within
      the same state stay immediate with no approval step."
  - id: S08
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: The system keeps the address change request record separate from the
      approvals. The request retains who asked, how it was received and who
      entered it. An interstate request received only by email does not take
      effect, even after both approvals, until phone verification with the
      client is recorded.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B01
    source: ai
    text: The client list API marks a client with an address change at either
      approval stage (waiting for the Supervising Principal or waiting for Tax
      Operations) as pending, and says which stage it is at. The mark is removed
      once both approvals are recorded and the new address is in effect.
      Same-state changes never show as pending.
  - id: S10
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The Clients page counts changes at either stage in 'Address changes to
      approve' and in its subtitle. The note says 'Waiting for you' only to the
      reviewer role whose step the change is at. For other roles, including the
      reviewer who is not at that step, the note says the change is with the
      reviewer whose step it is. 'No open changes' counts only clients with no
      change at either stage.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
    source: ai
    text: Each client row in the Clients list shows whether its change is waiting
      for the Supervising Principal or for Tax Operations, so the next reviewer
      knows which client to open. The existing 'To approve' filter and its count
      include clients at either stage. The row keeps showing the current mailing
      address while either approval is outstanding.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client page keeps showing the current mailing address while either
      approval is outstanding, and the note on the card says the change is
      waiting for approval and which reviewer it is waiting for. After the
      second approval, the card shows the new address and no pending note. Each
      change card lists both approvals in its history and the step it is waiting
      at.
---

# REQ-1: Two approvals for out-of-state moves

Spec version 1.

### S01 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The system offers Tax Operations as a fourth role in the 'Acting as' picker, next to Advisor, Supervising Principal and Operations. Tax Operations is distinct from Operations. It has its own fixed fictional demo reviewer name, different from the Supervising Principal's. The top bar shows that name when the role is chosen. The write-request actor check accepts the new role. Existing roles and their other permissions stay as they are.

### S02 · modify · CAP-ADDRESS-B02

When an Advisor proposes an address in another state, the system keeps the current mailing address in effect. It records the move as waiting for the Supervising Principal. It keeps flagging 'State tax residency certification' and 'State withholding election form', and shows both documents to every reviewer who views the change.

### S03 · modify · CAP-ADDRESS-B03

The system requires two approvals, in order, for a move to another state. The Supervising Principal gives the first approval. The system records it and shows the move as now waiting for Tax Operations, and the current mailing address does not change. After that, the Tax Operations reviewer gives the second approval. Only when both approvals are recorded in that order does the proposed address become the effective address. The change is then no longer pending.

### S04 · modify · CAP-ADDRESS-B03

The system records each approval in the change's history with the reviewer's name, role and time. The name is the fixed name of the acting demo role, not a name the reviewer enters. Earlier history entries are kept. The change keeps the previous address, the new address, when the new address took effect and who made the change.

### S05 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only the Supervising Principal give the first approval, and only the Tax Operations reviewer give the second. The server refuses approval by any other role or identity. It also refuses a Tax Operations approval before the Supervising Principal has approved. It refuses an approval for a change that is not found. It refuses a repeat approval of a step already given or of a change that is no longer waiting. Each refusal explains the reason. The address, the approval stage and the history stay unchanged. The refusal messages and server logs carry record IDs, not client personal data. The UI shows the approve action only to the reviewer whose step it is, and shows other roles a note saying who the change is waiting for.

### S06 · modify · CAP-ADDRESS-B09

If Tax Operations does not approve, the move stays pending and the old address stays in effect. While the move waits at either approval stage, the system allows only one open address change for the client and refuses a new proposal. The client page shows the form as locked and the mailing address card says the current address stays in effect until both approvals are recorded.

### S07 · modify · CAP-ADDRESS-B01, CAP-ADDRESS-B11, CAP-ADDRESS-B12

The change card shows both approval steps for a move to another state: Supervising Principal approval, then Tax Operations approval, then in effect. The current step is the stage the change is waiting at. The card says which reviewer it is waiting for and shows the flagged documents to both reviewers. The pre-submit hint for a move to another state says it needs Supervising Principal and Tax Operations approval. Changes within the same state stay immediate with no approval step.

### S08 · add · CAP-ADDRESS

The system keeps the address change request record separate from the approvals. The request retains who asked, how it was received and who entered it. An interstate request received only by email does not take effect, even after both approvals, until phone verification with the client is recorded.

### S09 · modify · CAP-CLIENTS-B01

The client list API marks a client with an address change at either approval stage (waiting for the Supervising Principal or waiting for Tax Operations) as pending, and says which stage it is at. The mark is removed once both approvals are recorded and the new address is in effect. Same-state changes never show as pending.

### S10 · modify · CAP-CLIENTS-B02

The Clients page counts changes at either stage in 'Address changes to approve' and in its subtitle. The note says 'Waiting for you' only to the reviewer role whose step the change is at. For other roles, including the reviewer who is not at that step, the note says the change is with the reviewer whose step it is. 'No open changes' counts only clients with no change at either stage.

### S11 · modify · CAP-CLIENTS-B03, CAP-CLIENTS-B04

Each client row in the Clients list shows whether its change is waiting for the Supervising Principal or for Tax Operations, so the next reviewer knows which client to open. The existing 'To approve' filter and its count include clients at either stage. The row keeps showing the current mailing address while either approval is outstanding.

### S12 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client page keeps showing the current mailing address while either approval is outstanding, and the note on the card says the change is waiting for approval and which reviewer it is waiting for. After the second approval, the card shows the new address and no pending note. Each change card lists both approvals in its history and the step it is waiting at.
