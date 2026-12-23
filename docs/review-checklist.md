# Review checklist

Apply these checks to the proposed change. Record older inconsistencies as findings,
not permission to rewrite the project.

- [ ] New Java logs use Simple Logging Facade for Java (SLF4J) without member data.
- [ ] Missing requests use `NotFoundException` and a 404 `ApiError` (Python: `NotFound` and the same body).
- [ ] New request routes use the `/api/prior-auths` collection.
- [ ] Tests cover the behavior and were run; the review names the commands and results.
- [ ] New migrations follow `V<n>__<verb>_<noun>.sql`, snake_case, plural tables and indexed foreign keys.
- [ ] No secrets, personally identifiable information (PII) or protected health information (PHI) appear in files, logs or examples.
- [ ] Inputs and allowed status changes are validated before any write.
- [ ] Feed changes pass validation against the Extensible Markup Language (XML) Schema Definition (XSD).
