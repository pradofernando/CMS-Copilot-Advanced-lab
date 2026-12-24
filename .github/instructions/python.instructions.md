---
applyTo: 'api-python/**/*.py'
---

# Python

- Use the standard `logging` module as in `cases.py`. Log operations or counts, never member data.
- Raise `NotFound` for missing requests. Keep the existing handler's structured 404 response.
- Bind SQL parameters with `?` placeholders and a parameter tuple. Never interpolate values into SQL.
- Keep a status update and its history event in the same SQLite transaction.
- Add pytest cases for success and rejection. In `api-python`, run the full `python -m pytest -q`
  suite using the project virtual environment, including after vendor feed changes.
