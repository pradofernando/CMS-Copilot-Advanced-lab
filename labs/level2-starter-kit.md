# Level 2 - Intermediate: build a team starter kit

Day 1 of GitHub Copilot Advanced Lab for Centers for Medicare & Medicaid Services
(CMS) developers. Virtual, **9:00 AM-12:00 PM Eastern Time (ET)**.
Follow the slides. Use your fork, one track and only synthetic data. Keep older
examples intact: the rules you write today apply to **new code only**.

## 9:00 - Welcome

**Prompt:** Select Lab Setup in Visual Studio Code (VS Code) and send:
`Set me up for Level 2.` Choose Java or Python.

**Done when:** Home names the right track, the board has 30 cases, Feed inspector
says PASS and Kit tracker says 0 of 7. Try Withdraw once to see the starting state.

**Stuck?** Open the root, not a subfolder. Use the [manual steps](../README.md#manual-setup).
If the servers stopped, send `Restart my app` to Lab Setup. Switch to the normal
coding agent for the rest of the day.

## 9:10 - How customization fits together

**Prompt:** `Read backlog/PA-07-withdraw-request.md. What would be a standing rule,
a repeatable procedure, a role and a one-time request? Do not edit files.`

**Done when:** You can explain the difference: instructions guide choices, a skill
describes a procedure, an agent limits a role and its tools, and a prompt supplies
today's task. A test can enforce an outcome that a prompt only requests.

**Stuck?** Try one example: "don't log member data" is a rule. "Add a route,
write a test, run it" is a procedure. "Review only" is a role.

## 9:35 - Custom instructions in depth

**Prompt:** `Read the AGENTS.md in my track's folder (api for Java, api-python for Python).
Compare three ways this application logs and
handles missing requests. Cite files and lines. Propose one rule per decision for
new code. Do not edit or normalize the old examples.`

Follow the instructor through these choices:

1. **Repository-wide:** put shared decisions in `.github/copilot-instructions.md`.
   Name a working example, not just "follow best practices." Each track's `AGENTS.md`
   is a folder map and command card. Leave it that way; don't put conflicting rules there.
2. **File-specific:** an `.instructions.md` file starts with a block between `---`
   lines called frontmatter. Its `applyTo` describes file paths from the root.
   Match a real source file, not a directory name alone.
3. **Structured Query Language (SQL):** for `db/migrations/**/*.sql`, ask for
   `V<n>__<verb>_<noun>.sql`, snake_case, plural tables and an index per foreign key.
   Which existing migration will Flyway accept even though it breaks the team rule?
   Do not rename an applied migration.
4. **Extensible Markup Language (XML):** an example for `feeds/**/*.xml` is
   "preserve required element order and validate with the XML Schema Definition
   (XSD) in `feeds/schema/vendor-export.xsd`." A Maven build file isn't a vendor feed.
5. **Evidence:** open a matching file, send a request and expand **References** when
   available. Compare with a different file in a new chat. Inspect the output and
   run a check: loading an instruction is not proof the model obeyed it.
6. **Conflicts:** if one rule says print and another says use a logger, ask which
   instructions applied. Remove the overlap or narrow one scope. Do not depend on
   guessed file precedence.

**Done when:** You can trace an application programming interface (API) convention
to a specific example and choose a scope for each rule.

**Stuck?** Search for `System.out`, `LoggerFactory` and `java.util.logging`.
Simple Logging Facade for Java (SLF4J) is the team's choice. On Python, compare
`print`, `logging` and `loguru`. Use the standard `logging` module for new code.

## 10:05 - Break

**Prompt:** `Summarize the two choices I still need to make. Do not edit.`

**Done when:** Your notes are saved. Return at 10:15.

**Stuck?** Leave the terminals running. No new files are needed yet.

## 10:15 - Agent skills

**Prompt:** `Compare adding an endpoint and writing a migration. For each, suggest
a skill name, a description that would trigger it, one template and a final check.
Do not create files yet.`

Check marketplace and extension policy **before** installing anything. Read the
publisher, tools, scripts and file access first. This lab needs no marketplace skill.

A skill lives in `.github/skills/<name>/SKILL.md`. The frontmatter supplies `name`
and `description`. The name must match its folder. The body gives the procedure
and can point to a local template. Discovery makes the description available;
the full procedure is loaded when selected. Typing `/add-endpoint` explicitly
invokes it. A relevant request can also select it without a slash.

Compare `add-endpoint` (route, service, errors, tests) with `write-migration`
(next version, table, indexes, both databases). Only build the first in the timed lab.

**Done when:** You can say why "Add an API endpoint with tests" is a better
description than "Useful things" and explain how to check actual skill use.

**Stuck?** See [agent skills in VS Code](https://code.visualstudio.com/docs/agent-customization/agent-skills).
If the organization disables a feature, follow the screen share and keep notes.

## 10:45 - Lab: build a team starter kit (until 11:25)

**Prompt:** `Inspect the project and propose four small checkpoints for PA-07.
Do not edit yet.` Use your fork. Start a work branch such as `git switch -c my-level2`
if using Git. Keep the call open and check Kit tracker after each save.

**Done when:** You have one API track selected, the [story](../backlog/PA-07-withdraw-request.md)
open and a clean starting point.

**Stuck?** On Home, open **Lab hints**. Try the nudge before choosing **Show more**.

### 10:48 - Step 1: repo-wide rules

**Prompt:** `Find all three logging styles and the missing-request responses.
Show evidence before drafting at most eight short rules in
.github/copilot-instructions.md. Apply to new work only. No production data or
member data in logs. Do not change existing code.`

**Done when:** You chose one logging, error and route convention, included test
expectations and saved the file. Kit tracker shows one completed item.

**Stuck?** Look for the controller that maps an exception to a structured 404.
Compare the three older route spellings with `/api/prior-auths`. Keep specific
language rules out of the shared file.

### 10:58 - Step 2: rules by file type

**Prompt:** Choose the line for your track.

- **Java:** `Create .github/instructions/java.instructions.md and .github/instructions/typescript.instructions.md.
  Include applyTo in each header. Cover Java logging and tests, and web type safety and keyboard access.
  Show one matching file per rule. Change nothing else.`
- **Python:** `Create .github/instructions/python.instructions.md and .github/instructions/typescript.instructions.md.
  Include applyTo in each header. Cover Python logging and tests, and web type safety and keyboard access.
  Show one matching file per rule. Change nothing else.`

**Done when:** Both rules match real files and Kit tracker shows three items done.
Open a matching file in a new chat, ask for an example without editing and check References.

**Stuck?** Put the quoted patterns between `---` lines. Use `applyTo: 'api/**/*.java'`
for Java or `applyTo: 'api-python/**/*.py'` for Python. Both tracks use
`applyTo: 'web/src/**/*.ts,web/src/**/*.tsx'` for TypeScript.
Separate applyTo patterns with commas, not braces like {ts,tsx}. At least one must match a real file.
If instructions disagree, remove the duplicate and retest in a fresh chat.

### 11:08 - Step 3: the add-endpoint skill

**Prompt:** `Create .github/skills/add-endpoint/SKILL.md under 30 lines, with
name and description in frontmatter. Teach the agent how to add a route on my
track with validation, an error, a history event when needed and tests. Link
one small local template. Do not implement PA-07.`

**Done when:** The name is `add-endpoint`, the description explains when to
use it, and Kit tracker shows four items done. Type `/` in a new chat and look
for the skill. Cancel without invoking it.

**Stuck?** Check the exact folder and file names, lowercase letters and hyphens,
and the two `---` lines. Check that the description is not empty.

### 11:16 - Step 4: verify in a fresh chat

**Prompt:** In a new coding chat, send just the line for your track.

- **Java:** `Build backlog/PA-07-withdraw-request.md on the Java track. Do not change the web app or older endpoints.`
- **Python:** `Build backlog/PA-07-withdraw-request.md on the Python track. Do not change the web app or older endpoints.`

Don't mention logging, errors or tests. You're checking that your files handle those.

**Done when:** `POST /api/prior-auths/{id}/withdraw` checks allowed states,
records history and returns 404 or 409 when appropriate. Check the diff and
test output. Java uses SLF4J without member data, `NotFoundException` and JUnit 5.
Python uses `logging`, `NotFound` and pytest. Restart the API. Withdraw PA-001:
the card moves into a new lane and the drawer includes a new event.

**Stuck?** In `api`, run `.\mvnw.cmd -B test` on Windows or `./mvnw -B test` on macOS/Linux.
For Python use the root virtual environment's `python -m pytest -q` in `api-python`.
If the button still shows the hint, check the running track, restart it and
compare the method and path. Do not fake the state in the browser.

## 11:25 - Show-and-tell

**Prompt:** `Review the new work against docs/review-checklist.md. Cite one
rule that helped and one that needs tightening. Do not edit.`

**Done when:** You can show one reference, one changed behavior and one test
result. A green file check alone is not enough.

**Stuck?** Use this shared prompt: `I'm on Level 2, step ___. I expected Copilot
to ___ but it ___. Which customization file should have applied? Don't edit anything.`

## 11:40 - Questions and answers (Q&A)

**Prompt:** `Suggest one narrow rule for feeds/**/*.xml and a safe check for
a proposed field. Do not change the original export.`

**Done when:** Try the XML stretch on a separate branch. Run the Java tests
(including `FeedSchemaTest`) or the full Python suite (`python -m pytest -q` in
`api-python`). Check Feed inspector. Save your work for tomorrow. Close at noon.

**Stuck?** See [Fell behind](../README.md#fell-behind). At 9:00 tomorrow, ask
Lab Setup: `Set me up for Level 3.`
