---
requirement: REQ-1
title: Two approvals for moves to another state
version: 1
basedOn:
  - CAP-ADDRESS
  - CAP-CLIENTS
  - CAP-ROLES
items:
  - id: S01
    change: modify
    covers:
      - CAP-ADDRESS-B02
    source: ai
    text: "The system holds a move to another state through two ordered approvals:
      Supervising Principal approval first, then Tax Operations approval. The
      state tax residency certification and the state withholding election form
      are flagged for review. The client's current mailing address stays in
      effect through both waiting stages. A same-state change still takes effect
      at once with no approval."
  - id: S02
    change: modify
    covers:
      - CAP-ADDRESS-B03
    source: ai
    text: A Supervising Principal's approval of a pending interstate change moves it
      to waiting for Tax Operations. It does not make the new address effective,
      and the client's mailing address stays unchanged. The approval is added to
      the change history with the approver's name, role and time, and earlier
      entries are kept.
  - id: S03
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Tax Operations can approve an interstate change only after the Supervising
      Principal has approved it. When Tax Operations approves, the proposed
      address becomes the client's effective address and the change is complete.
      The history records the Tax Operations approval with the approver's name,
      role and time. It also keeps the previous address, the new address, the
      effective time and who made the change.
  - id: S04
    change: modify
    covers:
      - CAP-ADDRESS-B05
      - CAP-ADDRESS-B06
    source: ai
    text: The system lets only a Supervising Principal give the first approval and
      only Tax Operations give the second. It refuses any other role at each
      stage. It also refuses a second approval by the same demo approver,
      approval out of order, and approval of a change that is already complete.
      Each refusal explains why and does not include client personal data in the
      message, logs, links or analytics. A refusal changes neither the current
      address nor the approval history.
  - id: S05
    change: modify
    covers:
      - CAP-ADDRESS-B09
    source: ai
    text: The system refuses a new address change request for a client while the
      change is waiting for either the Supervising Principal or Tax Operations.
      The refusal message contains no client personal data.
  - id: S06
    change: add
    covers:
      - CAP-ADDRESS
    source: ai
    text: Any interstate change already waiting for approval when this change is
      introduced is treated as waiting for the Supervising Principal's first
      approval and then needs the Tax Operations approval. Completed changes and
      their history are left intact and are not shown as having a Tax Operations
      approval. The demo and test data for waiting requests is synthetic only.
  - id: S07
    change: modify
    covers:
      - CAP-ADDRESS-B12
      - CAP-CLIENTS-B10
    source: ai
    text: The change card shows the two approval steps in order, Supervising
      Principal then Tax Operations, with the flagged documents. Each completed
      approval shows its recorded approver name, role and time. The card tells
      the selected demo role whether the next approval is theirs. A role that is
      not the next approver sees no approve action.
  - id: S08
    change: modify
    covers:
      - CAP-ADDRESS-B13
    source: ai
    text: The confirmation toast and page notice after an approval say what happens
      next. After the first approval they say the change now waits for Tax
      Operations and the current address stays in effect. After the second
      approval they say the new address is effective.
  - id: S09
    change: modify
    covers:
      - CAP-ROLES-B01
      - CAP-ROLES-B05
      - CAP-ROLES-B07
    source: ai
    text: The Acting as picker offers Tax Operations as a fourth role alongside
      Advisor, Supervising Principal and Operations. Tax Operations has its own
      fixed fictional demo approver, distinct from the Supervising Principal's
      and from ordinary Operations'. There is no sign-in or identity
      verification.
  - id: S10
    change: modify
    covers:
      - CAP-ROLES-B06
    source: ai
    text: The role check that names the required role also works for Tax Operations.
      A request from a different role to give the Tax Operations approval is
      refused with a message that names the Tax Operations role.
  - id: S11
    change: modify
    covers:
      - CAP-CLIENTS-B01
      - CAP-CLIENTS-B03
    source: ai
    text: The client list shows, for a client with a pending interstate change,
      whether it is waiting for the Supervising Principal or for Tax Operations.
      A client in either stage counts as pending, so the client list endpoint
      reports the stage-specific waiting status for it.
  - id: S12
    change: modify
    covers:
      - CAP-CLIENTS-B02
      - CAP-CLIENTS-B04
    source: ai
    text: A client whose change is in either waiting stage stays in the To approve
      filter and in the 'Address changes to approve' count and the subtitle. The
      summary note tells the selected role whether the next approval is theirs,
      whether that is the Supervising Principal or Tax Operations. Once Tax
      Operations approves, the client is removed from the pending count and the
      filter, and counted under no open changes.
  - id: S13
    change: modify
    covers:
      - CAP-CLIENTS-B09
    source: ai
    text: On the client profile, the mailing address card keeps showing the current
      address, with a note naming the stage the pending change is in, until both
      approvals are complete. After the second approval it shows the new
      address, and the history keeps the old and new addresses, the effective
      time and who made the change.
---

# REQ-1: Two approvals for moves to another state

Spec version 1.

### S01 · modify · CAP-ADDRESS-B02

The system holds a move to another state through two ordered approvals: Supervising Principal approval first, then Tax Operations approval. The state tax residency certification and the state withholding election form are flagged for review. The client's current mailing address stays in effect through both waiting stages. A same-state change still takes effect at once with no approval.

### S02 · modify · CAP-ADDRESS-B03

A Supervising Principal's approval of a pending interstate change moves it to waiting for Tax Operations. It does not make the new address effective, and the client's mailing address stays unchanged. The approval is added to the change history with the approver's name, role and time, and earlier entries are kept.

### S03 · add · CAP-ADDRESS

Tax Operations can approve an interstate change only after the Supervising Principal has approved it. When Tax Operations approves, the proposed address becomes the client's effective address and the change is complete. The history records the Tax Operations approval with the approver's name, role and time. It also keeps the previous address, the new address, the effective time and who made the change.

### S04 · modify · CAP-ADDRESS-B05, CAP-ADDRESS-B06

The system lets only a Supervising Principal give the first approval and only Tax Operations give the second. It refuses any other role at each stage. It also refuses a second approval by the same demo approver, approval out of order, and approval of a change that is already complete. Each refusal explains why and does not include client personal data in the message, logs, links or analytics. A refusal changes neither the current address nor the approval history.

### S05 · modify · CAP-ADDRESS-B09

The system refuses a new address change request for a client while the change is waiting for either the Supervising Principal or Tax Operations. The refusal message contains no client personal data.

### S06 · add · CAP-ADDRESS

Any interstate change already waiting for approval when this change is introduced is treated as waiting for the Supervising Principal's first approval and then needs the Tax Operations approval. Completed changes and their history are left intact and are not shown as having a Tax Operations approval. The demo and test data for waiting requests is synthetic only.

### S07 · modify · CAP-ADDRESS-B12, CAP-CLIENTS-B10

The change card shows the two approval steps in order, Supervising Principal then Tax Operations, with the flagged documents. Each completed approval shows its recorded approver name, role and time. The card tells the selected demo role whether the next approval is theirs. A role that is not the next approver sees no approve action.

### S08 · modify · CAP-ADDRESS-B13

The confirmation toast and page notice after an approval say what happens next. After the first approval they say the change now waits for Tax Operations and the current address stays in effect. After the second approval they say the new address is effective.

### S09 · modify · CAP-ROLES-B01, CAP-ROLES-B05, CAP-ROLES-B07

The Acting as picker offers Tax Operations as a fourth role alongside Advisor, Supervising Principal and Operations. Tax Operations has its own fixed fictional demo approver, distinct from the Supervising Principal's and from ordinary Operations'. There is no sign-in or identity verification.

### S10 · modify · CAP-ROLES-B06

The role check that names the required role also works for Tax Operations. A request from a different role to give the Tax Operations approval is refused with a message that names the Tax Operations role.

### S11 · modify · CAP-CLIENTS-B01, CAP-CLIENTS-B03

The client list shows, for a client with a pending interstate change, whether it is waiting for the Supervising Principal or for Tax Operations. A client in either stage counts as pending, so the client list endpoint reports the stage-specific waiting status for it.

### S12 · modify · CAP-CLIENTS-B02, CAP-CLIENTS-B04

A client whose change is in either waiting stage stays in the To approve filter and in the 'Address changes to approve' count and the subtitle. The summary note tells the selected role whether the next approval is theirs, whether that is the Supervising Principal or Tax Operations. Once Tax Operations approves, the client is removed from the pending count and the filter, and counted under no open changes.

### S13 · modify · CAP-CLIENTS-B09

On the client profile, the mailing address card keeps showing the current address, with a note naming the stage the pending change is in, until both approvals are complete. After the second approval it shows the new address, and the history keeps the old and new addresses, the effective time and who made the change.
