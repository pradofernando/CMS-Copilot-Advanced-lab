# PA-12 - Explain a decision

As a case coordinator, I want to know why a decision was made so the board,
case history and next vendor export agree. Plan the work before changing code.

- **Storage.** Add a portable migration for a small reason catalog and a reference
  from a request. Use only invented codes such as `DEMO-MATCH` and `DEMO-INCOMPLETE`.
  Index the foreign key. Decide how to display older decisions without a code.
- **Application programming interface (API).** Introduce a decision operation and
  expose a code and plain-language label on reads in both tracks. Require a known
  reason for a new approval or denial. Reject a second decision, invalid codes and
  changes to a closed case without adding a history event.
- **User interface.** Add a reason picker and show the saved label in the drawer.
  Show the label on decided cards and make incomplete historical records clear.
  Support keyboard input, validation messages and both themes.
- **Feed.** Agree on the position and compatibility of a new `decisionReason`
  field with the vendor. Change the schema, sample export, parsed display and
  validation tests together. Keep older undecided records valid.

Bring a proposed sequence, an acceptance test for each slice and a rollback plan.
Do not send data to an external service.
