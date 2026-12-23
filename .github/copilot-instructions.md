# Team rules for new work

1. Change only the requested behavior. Keep the older teaching examples and their tests intact.
2. Use synthetic records only. Never include secrets or real member, provider or health data.
3. Log the operation or a count, not names, identifiers or request bodies. In Python use `logging`.
4. Use `/api/prior-auths` for new request routes and keep the two tracks' public JSON contracts aligned.
5. Validate transitions before writing. Use the existing 404 error for a missing request and 409 for a conflicting state.
6. Keep a status change and its history event in one transaction. Preserve earlier events.
7. Add focused success and failure tests; run the relevant checks and report the actual results.
8. Keep vendor fields in schema order. Validate feed edits against `feeds/schema/vendor-export.xsd`.
