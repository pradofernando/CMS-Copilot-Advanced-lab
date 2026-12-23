---
applyTo: 'web/src/**/*.ts,web/src/**/*.tsx'
---

# Case desk

- Use strict TypeScript. Narrow unknown values and model statuses as a union.
- Use relative `/api` calls. Show a loading state, a useful failure message and a retry.
- Prefer native interactive elements. Preserve keyboard operation, focus, mobile layout,
  reduced motion and contrast in both themes.
- Exercise the behavior in Vitest. Run `npm run lint`, `npm test` and `npm run build` in `web`.
