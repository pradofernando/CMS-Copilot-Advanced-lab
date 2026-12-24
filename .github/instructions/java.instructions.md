---
applyTo: 'api/**/*.java'
---

# Java

- Use SLF4J with `LoggerFactory` as in `PriorAuthService`, never console output.
- Keep HTTP mapping in controllers, use `@Transactional` on service operations that
  write related rows and bind SQL parameters in the repository.
- Raise `NotFoundException` for missing IDs. Map it to 404 `ApiError` in `ApiErrors`.
- Cover the contract with JUnit 5 and use Mockito for isolated service tests.
  In `api`, run `.\mvnw.cmd -B test checkstyle:check` on Windows or
  `./mvnw -B test checkstyle:check` on macOS/Linux.
