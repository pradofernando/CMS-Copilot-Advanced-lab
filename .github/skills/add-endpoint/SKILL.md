---
name: add-endpoint
description: Add an API route or status transition for prior authorization requests with validation, history and tests.
---

1. Read the backlog item. Identify the requested track and inspect its existing read route.
2. Fill out the [endpoint template](template.md) in chat. Stop for an unclear decision.
3. Follow the team's route, error and logging rules. Bind inputs and guard writes by state.
4. For a transition, record exactly one history event atomically. Reload the request.
5. Add tests for success, an unknown ID and a conflict. Verify rejected attempts leave history intact.
6. Run the selected track's tests from the README. Show the command and actual result.
7. Check the relevant Case desk view. Do not edit older routes, commit or push.
