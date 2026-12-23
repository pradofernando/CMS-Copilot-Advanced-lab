# Level 3 - Advanced: agents and pipeline

Day 2 of GitHub Copilot Advanced Lab for Centers for Medicare & Medicaid Services
(CMS) developers. Virtual, **9:00 AM-12:00 PM Eastern Time (ET)**. Use your fork
and synthetic examples only. Never send private data to a chat or workflow.

## 9:00 - Recap and catch-up

**Prompt:** Save your work, choose Lab Setup in Visual Studio Code (VS Code)
and send `Set me up for Level 3.`

**Done when:** Kit tracker shows four Level 2 items done. Withdraw works on
an open case. Stay on your own branch if you are ready.

**Stuck?** [Catch up safely](../README.md#fell-behind). Forks normally copy
only `main`; fetch the instructor's reference branch, not another attendee's work.
Switch back to the coding agent when setup finishes.

## 9:10 - Custom agents

**Prompt:** `Design three roles: a read-only reviewer, a test writer and a
documentation writer. For each, name the smallest tool set, a task and a stop
condition. Explain when to hand off rather than start a subagent. Do not edit.`

An agent file under `.github/agents/` ends in `.agent.md`. Frontmatter between
`---` lines gives the name, description and tools. The body states what to inspect,
what to return and when to stop. The reviewer reads and searches. The test writer
edits tests and runs approved checks. The documentation writer proposes or edits
documentation only; discuss this role, don't build it today.

A **handoff** lets the attendee choose a next role and carry the conversation
forward. A **subagent** does a bounded task separately and reports back to the
calling agent. Restrict the available tools; don't rely on a sentence saying
"read-only" while granting edit access.

**Done when:** You can name one tool to remove from each role. You can distinguish
the [agent file](https://code.visualstudio.com/docs/agents/reference/custom-agent-file-reference)
from the permissions and capabilities of the selected chat environment.

**Stuck?** Compare Lab Setup with the [review checklist](../docs/review-checklist.md).
The reviewer does not need a terminal.

## 9:40 - Lab: reviewer and test writer (until 10:10)

**Prompt:** `Read docs/review-checklist.md. Give me a review scope that fits one
chat and name a test file to inspect next. Do not edit.`

**Done when:** You selected one application programming interface (API) track
and one existing request lookup. Keep the agent picker and Kit tracker handy.

**Stuck?** Start with the older request controllers in Java or the lookups in
`api-python/main.py`. Leave the intentionally older code in place.

### 9:45 - Step 1: CMS Reviewer

**Prompt:** `Create .github/agents/cms-reviewer.agent.md. Name it CMS Reviewer.
Give it a short description and only read and search tools. Review against
docs/review-checklist.md. For each finding give file, line, impact and a proposed
fix. Do not edit the files you review or run commands.`

**Done when:** Save it and start a new chat with CMS Reviewer. Ask it to fix a
finding. It should explain a fix without applying it. Check the actual tools
available and confirm no edits appeared. Kit tracker shows the reviewer done.

**Stuck?** Start with `tools: ['read', 'search']`. Kit tracker also accepts a
comma-separated string. The only optional extra is `request_agent_handoff`.
Select the new workspace agent, not the default coding agent.

### 9:52 - Step 2: Test Writer and handoff

**Prompt:** Switch to the coding agent. `Create .github/agents/test-writer.agent.md,
named Test Writer. Allow reading, searching, editing tests and running approved
test commands. Never change production code.`

Add this block to **CMS Reviewer's frontmatter**, between the `---` lines:

```yaml
handoffs:
  - label: Write tests for these findings
    agent: Test Writer
    prompt: Write tests for each finding above.
```

In Copilot sessions the button needs the experimental User setting
`chat.agentHost.handoffs.enabled`. Turn it on only if your team allows it, then
start a new chat. No button? Select Test Writer and send the same prompt.

**Done when:** Both agents are selectable. You choose whether to hand off.
The reviewer still cannot edit files or run commands.

**Stuck?** Check the indentation and the exact name `Test Writer`. If switching
manually, include the review findings with the prompt.

### 10:00 - Step 3: review, hand off, test

**Prompt:** In CMS Reviewer, choose your track.

- **Java:** `Review only api/src/main/java/training/cms/LegacyController.java against docs/review-checklist.md.
  For each finding give the file, line, impact and fix. Don't edit anything.`
- **Python:** `Review only the /priorAuth and /prior-auth lookups in api-python/main.py against docs/review-checklist.md.
  For each finding give the file, line, impact and fix. Don't edit anything.`

Then choose the handoff or select Test Writer and send:
`Write tests for each finding above.`

**Done when:** You approved a specific test command, read the output and checked
that only tests changed. Separate tests documenting today's behavior from tests
for a proposed fix. Do not leave an intentionally failing test on the pipeline branch.

**Stuck?** Ask for one missing-request test, not a rewrite. Use
`git diff --stat` to check tracked changes and `git status --short` for new files.

### 10:05 - Lab check

**Prompt:** `Explain the evidence for the strongest finding and what the new test
proves. What is still unverified? Do not edit.`

**Done when:** You have a file and line, impact, suggested fix and test evidence.
Six items are complete in Kit tracker; the pipeline remains incomplete.

**Stuck?** Check that both agent files are saved under `.github/agents/`.
Select **Check files**. The tracker checks structure, not agent behavior.

## 10:10 - Break

**Prompt:** `Summarize the reviewed scope and remaining work in three lines.`

**Done when:** Save your work and return at 10:20.

**Stuck?** Use `Restart my app` with Lab Setup if either terminal stopped.

## 10:20 - Advanced agent mode

**Prompt:** `Read backlog/PA-12-decision-reasons.md. Split it into four chats:
plan, slice, build and test, review. For each, give the input, stop condition
and approval needed. No edits or commands.`

- **Approvals:** say what the command reads, changes and contacts. Approve only
  the exact command: `.\mvnw.cmd -B test` on Windows or `./mvnw -B test` on
  macOS/Linux in `api`, or `python -m pytest -q` in `api-python`. Never approve "all commands".
- **Guardrails and hooks:** instructions guide; tool limits restrict; a hook can
  run code at a defined event. Review any hook like a script. The instructor can
  demonstrate `scripts/format.sh` or `scripts/format.ps1` on a saved branch.
  These rewrite files. No hooks are installed in this lab.
- **Big tasks:** sequence the migration, API, user interface and vendor feed.
  Build one endpoint or file at a time, then test it. Stop if a decision is missing.
- **Budget:** check usage in the status bar if available. Use 1,900 credits a month
  ($19) as the course example, not a promise about your account. Check your actual
  allowance with your organization. Start a new chat when the task changes.

**Done when:** You can say which actions need approval, which check would catch
a mistake and which small slice you would build first.

**Stuck?** Ask for the storage decision only. Keep the proposed change out of
today's pipeline exercise.

## 10:40 - Pipeline: extend, require, break and fix (until 11:20)

**Prompt:** At 10:50, send `Extend .github/workflows/ci.yml. Keep the ci job, runner selection
and pull requests to main. Add Java and Python tests, web tests and lint, and
xmllint validation against the vendor schema. Run the XML check first so a bad feed fails fast.
Explain each change before editing. Do not commit or push.`

Forks have Actions disabled until you enable them on the **Actions** tab. Check
policy first. GitHub Enterprise Server (GHES) needs an administrator-approved
self-hosted Linux runner. Set the repository variable `CI_RUNNER` to its label.
The pinned action versions need GitHub Connect or a synced copy on GHES.
Use only trusted code on that runner. If you cannot run Actions or change rules,
follow the instructor's demo and use the local checks below.

1. **10:45 - See what build-only misses.** Open `.github/workflows/ci.yml` on a
   practice branch in your fork. The continuous integration (CI) job uses
   `-DskipTests`. It can package the app without testing behavior, linting the code
   or validating the feed.
2. **10:50 - Extend ci.yml and open a pull request.** Send the prompt above.
   Keep the build. On the Linux runner, add `./mvnw -B test checkstyle:check` in
   `api`, `python -m pytest -q` in `api-python`, and `npm test` plus `npm run lint`
   in `web`. At the root validate Extensible Markup Language (XML) against its XML
   Schema Definition (XSD):
   `xmllint --noout --schema feeds/schema/vendor-export.xsd feeds/vendor-export.xml`.
   Use `libxml2-utils` on a hosted Ubuntu runner if needed. Ask the administrator
   for `xmllint` on a managed runner. Review and commit the changes. Confirm
   `origin` is your fork. If allowed, push with `git push -u origin HEAD`.
   Open a pull request (PR) **to your fork's `main`**, not
   to the classroom repository. Wait for `ci` to pass. Kit tracker should show 7 of 7.
3. **11:00 - Break the feed locally.** In `feeds/vendor-export.xml`, change only
   `authStatus` on line **14** from `PENDED` to `PENDNG`. Save, select **Recheck feed**
   and run the local checks below. Expect FAIL at line 14. Keep the typo local for now.
4. **11:05 - Make ci required.** On your fork, go to **Settings > Rules > Rulesets**.
   Create a branch ruleset, target the default branch, require status checks,
   add the check named `ci`, set enforcement to **Active** and save. Do not change
   another repository. You need permission and a recent run to select the check.
5. **11:10 - Block the merge, then fix it.** Commit the typo on the same PR branch
   and, if allowed, push with `git push -u origin HEAD`. See `ci` fail and block
   merging. Do not bypass it. Restore `PENDED`, save, recheck locally, then commit
   the fix and push again with `git push -u origin HEAD`. Watch `ci` turn green.
   No merge is needed.
6. **11:15 - Who decides?** The team proposes checks, maintainers decide what
   is required, administrators govern runner and policy access, and an authorized
   person decides whether to merge. A green check is evidence, not approval.

**Done when:** You saw a real fail then pass and can distinguish a workflow that
runs from a check that blocks merging. If remote checks are unavailable, show the
two local results and identify the unverified rule.

**Stuck?** In `api`, use `.\mvnw.cmd -B test` on Windows or `./mvnw -B test`
on macOS/Linux. This includes `FeedSchemaTest`. No local `xmllint` is required.
In `api-python`, use the root virtual environment's `python -m pytest -q`.
Run the **full suite**: `tests/test_feed.py` alone uses test copies and can pass
when the real file is broken. Recheck Feed inspector. Run `npm test`, `npm run lint`
and `npm run build` in `web`. Check the PR base, Actions tab and exact job name.

## 11:20 - GitHub.com after migration

**Prompt:** `What would I still verify personally after a Copilot pull request review or a cloud agent change?`

**Done when:** You can name these two possibilities after migration: Copilot
pull request review and the cloud agent. Availability depends on plan and policy.

**Stuck?** Follow the slide. No migration or cloud access is part of this lab.

## 11:25 - Questions and answers (Q&A)

**Prompt:** `Compare my reviewer finding with the failing check. What did each
catch that the other did not? Do not edit.`

**Done when:** You can explain the role of a reviewer, a test and a merge rule.

**Stuck?** Use the file and line from the review, then the line from the schema error.

## 11:45 - Next steps

**Prompt:** `Draft a three-step adoption plan with one team rule, one owner
and one measurable check. Do not change my repository.`

**Done when:** Save your work, confirm the feed is valid and stop both servers
with Ctrl+C. Finish at noon.

**Stuck?** Start with one recurring review finding. Agree on evidence before
adding another customization.
