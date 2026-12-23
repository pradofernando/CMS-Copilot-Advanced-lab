# Folder map

- `src/main/java/training/cms/` - application, requests and feed
- `src/main/resources/` - application settings
- `src/test/java/training/cms/` - service, HTTP and schema tests
- `../db/migrations/` - Flyway migrations and sample data
- `../feeds/` - vendor export and schema
- `.mvn/wrapper/` - Maven wrapper settings

## Commands from `api/`

| Task | Windows PowerShell | macOS / Linux |
| --- | --- | --- |
| Build | `.\mvnw.cmd -B -DskipTests package` | `./mvnw -B -DskipTests package` |
| Test | `.\mvnw.cmd -B test` | `./mvnw -B test` |
| Run | `.\mvnw.cmd spring-boot:run` | `./mvnw spring-boot:run` |
