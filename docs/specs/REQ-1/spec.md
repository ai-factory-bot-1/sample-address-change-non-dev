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
      - CAP-ADDRESS-B04
    source: ai
    text: The system lets an Advisor propose a move to another state and records,
      with the proposal, who requested it (the client or the advisor on the
      client's behalf), how the request came in (phone, signed form, client
      portal or email), and who entered it. The system shows these details on
      the client profile.
  - id: S02
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When a move to another state was requested by email only, the system
      records that the client confirmed it by phone. The move cannot take effect
      until that confirmation is recorded. The system refuses an approval that
      would make such a move effective without it.
  - id: S03
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "The system holds a move to another state until two approvals are
      recorded: first a Supervising Principal, then a Tax Operations reviewer.
      The State tax residency certification and State withholding election form
      are flagged when the move is proposed. The proposal appears on the client
      profile, and the current mailing address stays in effect until both
      approvals are recorded. A same-state change stays effective at once with
      no approval."
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: After the Supervising Principal approves, the system shows that the move
      is waiting for Tax Operations and keeps the current mailing address in
      effect. Both the Supervising Principal and the Tax Operations reviewer can
      see the two flagged tax documents while reviewing.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: The system makes the proposed address effective only when the Tax
      Operations approval is recorded after the Supervising Principal approval.
      Applying it records the old and new addresses, the time it took effect and
      who made it effective. A repeat attempt does not update the address a
      second time, and earlier history is kept.
  - id: S06
    change: modify
    covers:
      - CAP-ADDRESS-B03
      - CAP-ADDRESS-B12
    source: ai
    text: Each successful approval, from the Supervising Principal and from Tax
      Operations, is added to the client's change history with the approver's
      name, role and approval time.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system keeps the limit of one pending address change per client
      through both approval steps. A new change is refused while a move is
      waiting for either the Supervising Principal or Tax Operations.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B05
    source: ai
    text: The system checks the acting role and the approval order on the server for
      every approval. The Supervising Principal step accepts only the
      Supervising Principal role. The Tax Operations step accepts only the Tax
      Operations role. Operations, Advisor and any other role are refused at
      both steps. The page shows no approve action to a role that cannot act at
      the current step.
  - id: S09
    change: modify
    covers:
      - CAP-ADDRESS-B06
    source: ai
    text: The system refuses an approval by the same named demo user who gave the
      earlier approval on that move. It also refuses approvals out of order,
      such as Tax Operations before the Supervising Principal, and repeat
      approvals at a step already approved. It refuses approvals for a change
      that does not exist or is no longer pending. Each refusal explains why
      without exposing client personal data. It leaves the current address
      unchanged and records no approval.
  - id: S10
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: When Tax Operations cannot approve or refuses an approval, the move stays
      pending and the current mailing address stays in effect.
  - id: S11
    change: modify
    covers:
      - CAP-ADDRESS-B11
    source: ai
    text: The hint on the address form says that a move to another state needs
      approval from a Supervising Principal and then Tax Operations. The hint no
      longer mentions only the Supervising Principal.
  - id: S12
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
    source: ai
    text: The system adds Tax Operations as a separate acting role in the top-bar
      picker, alongside Advisor, Supervising Principal and Operations. It has
      its own named demo user, different from the Supervising Principal's. There
      is no sign-in. The chip shows this user when the role is chosen. Approvals
      are recorded under the named demo user of the acting role. The demo data
      uses synthetic data only.
  - id: S13
    change: modify
    covers:
      - CAP-ROLES-B07
      - CAP-ROLES-B03
      - CAP-ROLES-B06
    source: ai
    text: The system accepts the Tax Operations role as a known actor role on write
      requests, and it is saved and restored like the other roles. A
      role-restricted action refused for a wrong role names the needed role.
  - id: S14
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The Clients list marks a client as having a pending move while it waits at
      either approval stage. The status shows whether it is waiting for the
      Supervising Principal or for Tax Operations. Same-state changes never
      appear as waiting. A move shows as no longer pending once both approvals
      are recorded.
  - id: S15
    change: modify
    covers:
      - CAP-CLIENTS-B02
    source: ai
    text: The count of address changes to approve on the Clients list includes moves
      waiting at both stages. The 'Waiting for you' note appears for a reviewer
      only when that reviewer is the next approver on at least one pending move.
      Otherwise the note names the role that is next. The 'No open changes'
      count and the subtitle follow the same pending count.
  - id: S16
    change: modify
    covers:
      - CAP-CLIENTS-B04
    source: ai
    text: The existing 'To approve' filter on the Clients list shows clients with
      moves waiting at either stage, for Advisors and for both reviewers.
      Clients drop out of the filter once both approvals are recorded.
  - id: S17
    change: modify
    covers:
      - CAP-CLIENTS-B09
      - CAP-CLIENTS-B10
    source: ai
    text: The client page shows the current mailing address until both approvals are
      recorded, and shows the new address once they are. While a move is
      pending, the notice and the address change card say which reviewer it is
      waiting for, and the approval step reflects the current stage.
---

# REQ-1: Two approvals for out-of-state address changes

Spec version 1.

### S01 · modify · CAP-ADDRESS-B04

The system lets an Advisor propose a move to another state and records, with the proposal, who requested it (the client or the advisor on the client's behalf), how the request came in (phone, signed form, client portal or email), and who entered it. The system shows these details on the client profile.

### S02 · add · CAP-ADDRESS

When a move to another state was requested by email only, the system records that the client confirmed it by phone. The move cannot take effect until that confirmation is recorded. The system refuses an approval that would make such a move effective without it.

### S03 · modify · CAP-ADDRESS-B02

The system holds a move to another state until two approvals are recorded: first a Supervising Principal, then a Tax Operations reviewer. The State tax residency certification and State withholding election form are flagged when the move is proposed. The proposal appears on the client profile, and the current mailing address stays in effect until both approvals are recorded. A same-state change stays effective at once with no approval.

### S04 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

After the Supervising Principal approves, the system shows that the move is waiting for Tax Operations and keeps the current mailing address in effect. Both the Supervising Principal and the Tax Operations reviewer can see the two flagged tax documents while reviewing.

### S05 · modify · CAP-ADDRESS-B03

The system makes the proposed address effective only when the Tax Operations approval is recorded after the Supervising Principal approval. Applying it records the old and new addresses, the time it took effect and who made it effective. A repeat attempt does not update the address a second time, and earlier history is kept.

### S06 · modify · CAP-ADDRESS-B03, CAP-ADDRESS-B12

Each successful approval, from the Supervising Principal and from Tax Operations, is added to the client's change history with the approver's name, role and approval time.

### S07 · modify · CAP-ADDRESS-B09

The system keeps the limit of one pending address change per client through both approval steps. A new change is refused while a move is waiting for either the Supervising Principal or Tax Operations.

### S08 · modify · CAP-ADDRESS-B05

The system checks the acting role and the approval order on the server for every approval. The Supervising Principal step accepts only the Supervising Principal role. The Tax Operations step accepts only the Tax Operations role. Operations, Advisor and any other role are refused at both steps. The page shows no approve action to a role that cannot act at the current step.

### S09 · modify · CAP-ADDRESS-B06

The system refuses an approval by the same named demo user who gave the earlier approval on that move. It also refuses approvals out of order, such as Tax Operations before the Supervising Principal, and repeat approvals at a step already approved. It refuses approvals for a change that does not exist or is no longer pending. Each refusal explains why without exposing client personal data. It leaves the current address unchanged and records no approval.

### S10 · add · CAP-ADDRESS

When Tax Operations cannot approve or refuses an approval, the move stays pending and the current mailing address stays in effect.

### S11 · modify · CAP-ADDRESS-B11

The hint on the address form says that a move to another state needs approval from a Supervising Principal and then Tax Operations. The hint no longer mentions only the Supervising Principal.

### S12 · modify · CAP-ROLES-B01, CAP-ROLES-B05

The system adds Tax Operations as a separate acting role in the top-bar picker, alongside Advisor, Supervising Principal and Operations. It has its own named demo user, different from the Supervising Principal's. There is no sign-in. The chip shows this user when the role is chosen. Approvals are recorded under the named demo user of the acting role. The demo data uses synthetic data only.

### S13 · modify · CAP-ROLES-B07, CAP-ROLES-B03, CAP-ROLES-B06

The system accepts the Tax Operations role as a known actor role on write requests, and it is saved and restored like the other roles. A role-restricted action refused for a wrong role names the needed role.

### S14 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The Clients list marks a client as having a pending move while it waits at either approval stage. The status shows whether it is waiting for the Supervising Principal or for Tax Operations. Same-state changes never appear as waiting. A move shows as no longer pending once both approvals are recorded.

### S15 · modify · CAP-CLIENTS-B02

The count of address changes to approve on the Clients list includes moves waiting at both stages. The 'Waiting for you' note appears for a reviewer only when that reviewer is the next approver on at least one pending move. Otherwise the note names the role that is next. The 'No open changes' count and the subtitle follow the same pending count.

### S16 · modify · CAP-CLIENTS-B04

The existing 'To approve' filter on the Clients list shows clients with moves waiting at either stage, for Advisors and for both reviewers. Clients drop out of the filter once both approvals are recorded.

### S17 · modify · CAP-CLIENTS-B09, CAP-CLIENTS-B10

The client page shows the current mailing address until both approvals are recorded, and shows the new address once they are. While a move is pending, the notice and the address change card say which reviewer it is waiting for, and the approval step reflects the current stage.
