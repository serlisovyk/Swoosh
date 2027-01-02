# Plan: a resent invitation in the journal (MY-1091)

There is no spec: [the invitations](../specs/2026-12-31-staff-invitations-design.md) and
[the journal](../../decisions/2026-12-29-staff-journal.md) stay as they are, one more action is
written and named in the first. Resending gives a new link for 3 more days, and nobody saw who did
it.

## Files

- `apps/api`: the action `STAFF_INVITATION_RESENT` in `journal.enums.ts` and `journal.constants.ts`,
  section `STAFF`, and its migration; `toResendingEntry` in `staff.utils.ts`;
  `StaffInvitationsService.resend` takes the author and writes the entry in its transaction.
- `apps/admin`: the name "Invitation resent", and the link of the entry to the staff.

## Choices

- The entry names the person and has no changes, like a cancelled invitation: email and role stay
  what they were, and the link is a secret.

## Order of work

1. `docs:` this plan.
2. `feat:` the API with its migration and test, and the names in the panel: without them the types
   of the panel do not compile.

## Check

- Integration: one entry with the author and the person, no token in it; a refused resending writes
  nothing.
- The journal in the browser after a press on "Resend".
