---
name: write-migration
description: Add a portable Flyway SQL migration for a table, foreign key, column or index shared by H2 and SQLite.
---

1. Read the schema, the story and the current versions in `db/migrations`.
2. Identify the next unused version; propose a snake_case filename and a rollback plan.
3. Adapt the [relationship template](template.sql) only as needed. Do not edit applied migrations.
4. Check existing rows, nullability, constraints, plural table names and foreign-key indexes.
5. Run the Maven and pytest suites on fresh in-memory databases. Report both results.
6. Stop before committing, pushing or connecting to any external database.
