---
requirement: REQ-1
title: Tax Operations approval for moves to another state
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
    text: The system holds a valid mailing address in another state as pending, with
      the current address still in effect. It flags the State tax residency
      certification and the State withholding election form for review. The
      request shows that the Supervising Principal must approve first and Tax
      Operations second, and that it is waiting for the Supervising Principal.
      The new address is not applied on submission.
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: Before submitting, the advisor's hint for a move to another state says
      that the change needs approval from the Supervising Principal and then Tax
      Operations. The hint for a same-state change is unchanged. A same-state
      change still takes effect at once, with no approvals and no flagged
      documents.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: Approving a pending move, through the page or the API, is a two-step
      process. When the Supervising Principal approves a move that is waiting
      for them, the system records the approver's name, role and approval time
      as a new history entry and leaves earlier entries unchanged. The system
      confirms that the first approval was recorded. The move now waits for Tax
      Operations, the current mailing address stays in effect, and the move
      stays pending. The principal's approval alone never makes the new address
      effective.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system lets only a Supervising Principal give the first approval, and
      only a Tax Operations user give the final approval. It refuses anyone
      acting in another role, including Operations, with a message that explains
      why. A refused action leaves the request, its status and its history
      unchanged. The client page shows no approve action to roles that cannot
      approve the current step, and shows a note saying who it is waiting for.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval that does not match the step the move is
      at, with a message that explains why and no change to the request or its
      history. This covers a repeat approval by the same reviewer, a Tax
      Operations approval before the Supervising Principal has approved, a
      Supervising Principal approval when the move is waiting for Tax
      Operations, and a request that is not waiting for approval. Final approval
      is accepted only from the named demo Tax Operations reviewer, who is a
      different person from the Supervising Principal.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B09
      - CAP-CLIENTS-B09
    source: ai
    text: The system keeps a move in a pending state, and allows no second change
      request for the client, until Tax Operations gives final approval. This
      applies both while it waits for the Supervising Principal and while it
      waits for Tax Operations. The locked note on the client page and the
      pending note on the mailing address card still show while either approval
      is outstanding.
  - id: S07
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations gives valid final approval, the system makes the new
      address effective. It records the reviewer's name, role and time as a new
      history entry and keeps both approvals, the earlier history, the old and
      new addresses, who requested the change and when it took effect. The
      client page confirms that the new address is effective.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card on the client page shows the flagged tax documents for
      review, and shows the recorded Supervising Principal approval (who and
      when) once it exists. The progress steps show a Supervising Principal
      approval step and then a Tax Operations approval step, with the step that
      is waiting marked as current for the role that can act. Same-state changes
      still show no approval steps.
  - id: S09
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B03
      - CAP-CLIENTS-B04
      - CAP-SEARCH-B06
    source: ai
    text: The system treats a move waiting for Tax Operations as a pending change,
      in the same way as one waiting for the Supervising Principal. It shows the
      pending status for the client in the client list API, the Clients page
      badge, the 'To approve' filter and count, the waiting counts and subtitle,
      and the search palette's waiting marker. Each of these counts the move as
      waiting for someone until it becomes effective. The 'Waiting for you' note
      on the Clients page shows for whichever role must approve the move next.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B02
      - CAP-ROLES-B03
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The 'Acting as' picker offers Tax Operations as a fourth role, separate
      from Operations, with no sign-in. Tax Operations has its own named demo
      user, who is different from the Supervising Principal's and Operations'
      demo users and appears in the top bar user chip. The browser remembers a
      stored Tax Operations choice and restores it on the next visit. The API
      accepts Tax Operations as a valid actor role. Demo and test data stay
      synthetic.
  - id: S11
    change: modify
    covers:
      - CAP-ROLES-B06
      - CAP-ROLES-B04
    source: ai
    text: The system's role-based refusals name the required role, including Tax
      Operations, in the message. Switching to Tax Operations applies at once
      without a reload, so the final approval action is available on a move
      waiting for Tax Operations.
---

# REQ-1: Tax Operations approval for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a valid mailing address in another state as pending, with the current address still in effect. It flags the State tax residency certification and the State withholding election form for review. The request shows that the Supervising Principal must approve first and Tax Operations second, and that it is waiting for the Supervising Principal. The new address is not applied on submission.

### S02 · modify · CAP-ADDRESS-B11

Before submitting, the advisor's hint for a move to another state says that the change needs approval from the Supervising Principal and then Tax Operations. The hint for a same-state change is unchanged. A same-state change still takes effect at once, with no approvals and no flagged documents.

### S03 · modify · CAP-ADDRESS-B03

Approving a pending move, through the page or the API, is a two-step process. When the Supervising Principal approves a move that is waiting for them, the system records the approver's name, role and approval time as a new history entry and leaves earlier entries unchanged. The system confirms that the first approval was recorded. The move now waits for Tax Operations, the current mailing address stays in effect, and the move stays pending. The principal's approval alone never makes the new address effective.

### S04 · modify · CAP-ADDRESS-B05

The system lets only a Supervising Principal give the first approval, and only a Tax Operations user give the final approval. It refuses anyone acting in another role, including Operations, with a message that explains why. A refused action leaves the request, its status and its history unchanged. The client page shows no approve action to roles that cannot approve the current step, and shows a note saying who it is waiting for.

### S05 · modify · CAP-ADDRESS-B06

The system refuses an approval that does not match the step the move is at, with a message that explains why and no change to the request or its history. This covers a repeat approval by the same reviewer, a Tax Operations approval before the Supervising Principal has approved, a Supervising Principal approval when the move is waiting for Tax Operations, and a request that is not waiting for approval. Final approval is accepted only from the named demo Tax Operations reviewer, who is a different person from the Supervising Principal.

### S06 · modify · CAP-ADDRESS-B09, CAP-CLIENTS-B09

The system keeps a move in a pending state, and allows no second change request for the client, until Tax Operations gives final approval. This applies both while it waits for the Supervising Principal and while it waits for Tax Operations. The locked note on the client page and the pending note on the mailing address card still show while either approval is outstanding.

### S07 · add · CAP-ADDRESS

When Tax Operations gives valid final approval, the system makes the new address effective. It records the reviewer's name, role and time as a new history entry and keeps both approvals, the earlier history, the old and new addresses, who requested the change and when it took effect. The client page confirms that the new address is effective.

### S08 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card on the client page shows the flagged tax documents for review, and shows the recorded Supervising Principal approval (who and when) once it exists. The progress steps show a Supervising Principal approval step and then a Tax Operations approval step, with the step that is waiting marked as current for the role that can act. Same-state changes still show no approval steps.

### S09 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B02, CAP-CLIENTS-B03, CAP-CLIENTS-B04, CAP-SEARCH-B06

The system treats a move waiting for Tax Operations as a pending change, in the same way as one waiting for the Supervising Principal. It shows the pending status for the client in the client list API, the Clients page badge, the 'To approve' filter and count, the waiting counts and subtitle, and the search palette's waiting marker. Each of these counts the move as waiting for someone until it becomes effective. The 'Waiting for you' note on the Clients page shows for whichever role must approve the move next.

### S10 · modify · CAP-ROLES-B01, CAP-ROLES-B02, CAP-ROLES-B03, CAP-ROLES-B05, CAP-ROLES-B07

The 'Acting as' picker offers Tax Operations as a fourth role, separate from Operations, with no sign-in. Tax Operations has its own named demo user, who is different from the Supervising Principal's and Operations' demo users and appears in the top bar user chip. The browser remembers a stored Tax Operations choice and restores it on the next visit. The API accepts Tax Operations as a valid actor role. Demo and test data stay synthetic.

### S11 · modify · CAP-ROLES-B06, CAP-ROLES-B04

The system's role-based refusals name the required role, including Tax Operations, in the message. Switching to Tax Operations applies at once without a reload, so the final approval action is available on a move waiting for Tax Operations.
