---
applyTo: 'db/migrations/**/*.sql'
---

# Database changes

- Add the next unused `V<n>__<verb>_<noun>.sql`; never rename or edit applied migrations.
- Use snake_case and plural table names. Index every foreign key.
- Use portable SQL accepted by H2 and SQLite. Check the change with both API test suites.
