# PA-07 - Withdraw a request

As a case coordinator, I want to withdraw a request that no longer needs review
so that the board no longer presents it as active and its history is preserved.

## Acceptance notes

- `POST /api/prior-auths/{id}/withdraw` takes no body. Only `SUBMITTED`,
  `IN_REVIEW` or `PENDED` can become `WITHDRAWN`.
- Return 200 with the updated request. Append one time-stamped `WITHDRAWN` event
  in the same transaction. Keep all earlier events. Withdrawal is not a decision.
- Return 404 with the standard `ApiError` for an unknown ID.
- Return 409 for a decided request (`APPROVED` or `DENIED`) or a repeat withdrawal.
  A rejected attempt must not change the request or append an event.
- Verify list, detail and history agree. In Case desk the new lane should appear
  without changing the web code. The external vendor status list stays unchanged.
