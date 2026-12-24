# GitHub Copilot Advanced Lab

**Two virtual mornings for Centers for Medicare & Medicaid Services (CMS) developers** · **9:00 AM–12:00 PM Eastern Time (ET)** each day

You'll use GitHub Copilot to add a feature to the **Prior Authorization Tracker**.
On Day 1, teach Copilot how your team writes code. On Day 2, give a reviewer and
a test writer separate jobs, then see how a failing check can block a merge.
The app runs on your computer. You don't need a previous lab, a cloud deployment or a database server.

**First time here?** [Check your tools](#before-the-call) → [Fork and open the lab](#fork-and-open-the-lab) → [Start with Lab Setup](#start-with-lab-setup) → [Check your screen](#check-your-screen).

**Already in class?** [Day 1 handout](labs/level2-starter-kit.md) · [Day 2 handout](labs/level3-agents-and-pipeline.md) · [Course map](COURSE-MAP.md) · [Manual setup](#manual-setup) · [Fell behind](#fell-behind) · [Troubleshooting](#troubleshooting)

> **Training only - synthetic data.** All names, cases, member IDs, provider numbers
> and services are fictional. This is a public lab, not a clinical system. Never
> put real personal or health information, credentials or internal code in a prompt,
> screenshot, log, commit or pull request.

## Before the call

Start on **`main`**. The `level2-complete` branch contains Day 1 answers. Leave
it for Day 2 if you need to catch up. Allow time for downloads before the session.

### Everyone needs

- A GitHub account with access to GitHub Copilot. Sign in to the same account in
  [Visual Studio Code (VS Code)](https://code.visualstudio.com/) and on GitHub.
  Open Chat in VS Code and check that you can send a message.
- [Git](https://git-scm.com/downloads) and [Node.js](https://nodejs.org/en/download) with npm.
  Use a current long-term support release such as **Node 24**. The lab also
  supports Node 20 from 20.19 and Node 22 from 22.13.
- Permission to install dependencies from approved sources. If your organization
  manages software, use its approved installation process.

Open PowerShell on Windows or Terminal on macOS/Linux. Run each command separately.
If a command isn't found, install the tool and reopen the terminal before continuing.

```text
git --version
node --version
npm --version
```

On Windows, use `npm.cmd` instead of `npm` if PowerShell blocks `npm.ps1`.

### Choose one track

The two tracks provide the same application programming interface (API). Pick the
language you want to practice. Everyone uses the same web app and handouts.

| Track | Install | Check in your terminal | Working folder |
| --- | --- | --- | --- |
| **Java** | Java Development Kit (JDK) **21**, including the compiler. The Maven wrapper is included. | `java -version` and `javac -version` | [api](api) |
| **Python** | Python **3.11 or newer**, including `venv` and `pip`. No Java required. | Windows: `py -3 --version` · macOS/Linux: `python3 --version` | [api-python](api-python) |

## Fork and open the lab

A **fork** is your copy on GitHub. A **clone** is the copy on your computer.
Make the fork first so you can save your work to your own account.

[![Fork the course repository on GitHub, clone your fork, then open the entire project in VS Code. Send work to your fork, called origin.](docs/images/fork-and-clone.png)](docs/images/fork-and-clone.png)

1. Sign in and **[fork the course repository](https://github.com/pradofernando/CMS-Copilot-Advanced-lab/fork)**.
   Alternatively, select **Fork** near the top right of the [course page](https://github.com/pradofernando/CMS-Copilot-Advanced-lab).
2. Choose your account as **Owner**. Keep the repository name and leave **Copy the
   main branch only** selected. Choose **Create fork**. If you already have a fork,
   open it rather than creating another.
3. Check the owner above the file list. It should be **your username**, not
   `pradofernando`. Choose **Code → Local → HTTPS** and copy the address.
4. In VS Code, open the Command Palette with **Ctrl+Shift+P** (Windows/Linux)
   or **Cmd+Shift+P** (Mac). Choose **Git: Clone**, paste the address, choose a
   parent folder and select **Open** when the clone finishes.

<details>
<summary>Prefer the command line? Use this instead of step 4.</summary>

In the folder where you keep projects, replace `YOUR-USERNAME` with the owner
of your fork. Never put a password or token in the address.

```text
git clone https://github.com/YOUR-USERNAME/CMS-Copilot-Advanced-lab.git
cd CMS-Copilot-Advanced-lab
code .
```

If `code` isn't available, use **File → Open Folder** in VS Code and select the
cloned folder. If you renamed your fork, use the address from **Code** and the
folder that Git created.

</details>

<details>
<summary>Can't fork? Download a ZIP and follow along locally.</summary>

Choose **Code → Download ZIP** on the instructor's `main` branch or
[download the Day 1 ZIP](https://github.com/pradofernando/CMS-Copilot-Advanced-lab/archive/refs/heads/main.zip).
Extract it first. In VS Code, open the folder **inside** the extracted archive
that contains this README. On macOS/Linux, if you see “Permission denied” for
the wrapper or formatter, run `chmod +x api/mvnw scripts/format.sh` from that folder.

Use the setup steps below. A ZIP has no Git history or fork. Skip branch,
push and pull request steps; run the checks locally and watch the instructor's
GitHub demo. Don't extract a second download over your work.

</details>

**Check your folder.** In VS Code Explorer you should see `api`, `api-python`,
`db`, `feeds`, `labs`, `web` and this README side by side. This is the **root**.
If you see only one language's files, open the folder one level up. Review the
project before trusting the workspace.

## Start with Lab Setup

1. In VS Code, open **Chat** and start a new chat. In the agent picker, select
   **Lab Setup**. It's part of this repository; you don't need to create it.
2. For Day 1, send the following message. When asked, answer **Java** or **Python**.

   ```text
   Set me up for Level 2.
   ```

3. Read each command before approving it. Lab Setup checks your tools, installs
   the lab dependencies, runs the tests and starts the API and web app in separate
   terminals. Leave both running. It won't commit or push for you.
4. Open [Case desk at http://127.0.0.1:5173/](http://127.0.0.1:5173/) in your
   browser. This address works **only after the servers start on your computer**.

If Lab Setup isn't listed or you prefer to run your own commands, use
[manual setup](#manual-setup) instead. **Don't start a second copy** if the app is
already running. For Day 2, see [Fell behind](#fell-behind) before switching branches.

## Check your screen

### 1. Confirm your track

Home briefly says **Checking your setup**, then **You're set up · Java track** or
**You're set up · Python track**. Choose **Level 2 (Day 1)**. Open the handout
shown under **Open in VS Code**. Expand **Lab hints** only when you need a nudge.

Choose **Light**, **Dark** or **System** at the top right of any page.
**System** follows your device's color setting by default. Case desk remembers
your choice in this browser if site storage is enabled. To change it with the
keyboard, press **Tab** to reach the theme picker, then use the arrow keys.

[![Case desk Home in dark mode on the Python track. The theme picker is at the top right. The Day 1 tab shows the handout path, hands-on time, restart message and Lab hints.](docs/images/case-desk-home.png)](docs/images/case-desk-home.png)

*The example shows Python. Java participants should see Java in the heading.
Select any image in this guide to enlarge it.*

### 2. Open a case

Choose **Case board**. You should see **30 requests in five lanes**. Open
**PA-001 · Mobility assessment** under **Submitted**, then select **Withdraw**.

[![PA-001 is in Submitted. Selecting Withdraw displays Not built yet and a reminder to restart the API if the feature is already built.](docs/images/first-case.png)](docs/images/first-case.png)

**“Not built yet” means your starter is working.** You'll add this feature in
Level 2, step 4. Don't fix it during setup. Press **Escape** to close the drawer.
You can also move between cards with **Tab** or the arrow keys and open one with **Enter**.

The circular clocks show the **Illustrative turnaround target for training**:
72 hours for expedited cases and 7 calendar days for standard cases. These are
practice values, not policy. Times vary because the cases are seeded when the API starts.

### 3. Check the kit and feed

| Open | What you should see on a fresh `main` | What to do during the lab |
| --- | --- | --- |
| **Kit tracker** | **0 of 7 done**. Six files are missing; the build-only workflow is incomplete. | Select **Handout** next to a check, then **Copy** for the prompt. Save your files and choose **Check files**. |
| **Feed inspector** | **PASS** and **3** parsed records. | After saving a feed edit, choose **Recheck feed**. If it fails, read the first error and the highlighted line. |

[![Starter results: Kit tracker shows 0 of 7 and the Handout link; Feed inspector shows PASS for all three records.](docs/images/starter-checks.png)](docs/images/starter-checks.png)

**Ready for class?** If those checks match, keep the terminals open. Switch
from Lab Setup to the normal coding agent and follow the instructor's slides.

## Follow the two days

| Day | Open this handout | Hands-on time (ET) | Finish line |
| --- | --- | --- | --- |
| 1 · Intermediate | [Level 2: Team starter kit](labs/level2-starter-kit.md) | 10:45–11:25 AM | **4/7** and a working Withdraw button |
| 2 · Advanced | [Level 3: Agents and pipeline](labs/level3-agents-and-pipeline.md) | 9:40–10:10 AM and 10:40–11:20 AM | **6/7** after the agents, **7/7** after adding the workflow checks |

Each step has a **Prompt**, **Done when** and **Stuck?** section. The [course map](COURSE-MAP.md)
has the full schedule. The tracker checks file structure, not whether Copilot used
a rule or a test passed. Check the actual edits and test output too.

<details>
<summary>Day 1: Which files count for my track?</summary>

In your clone, start a practice branch with `git switch -c my-level2` when the
handout asks. If you already created it, use `git switch my-level2` from a clean
working tree. Skip Git commands if you're working from a ZIP.

| What you'll create | Path | `applyTo` when needed |
| --- | --- | --- |
| Team rules | `.github/copilot-instructions.md` | Repository-wide |
| **Java only** | `.github/instructions/java.instructions.md` | `'api/**/*.java'` |
| **Python only** | `.github/instructions/python.instructions.md` | `'api-python/**/*.py'` |
| Web rules, both tracks | `.github/instructions/typescript.instructions.md` | `'web/src/**/*.ts,web/src/**/*.tsx'` |
| Endpoint skill | `.github/skills/add-endpoint/SKILL.md` | Use the skill name and description |

Create **one** language rule, not both. Separate patterns with commas, not braces.
Each rules file must match at least one real file. Save files as UTF-8.

The existing code deliberately contains different logging, route and error
styles. Apply your rules to **new work**. Leave older examples and existing
migrations in place. After implementing [PA-07](backlog/PA-07-withdraw-request.md),
restart the API and try **Withdraw** on PA-001 again. Look for one new history
event and a **Withdrawn** lane. The kit stays at **4/7**.

</details>

<details>
<summary>Day 2: How do I hand off a review and run checks in my fork?</summary>

Use the [review checklist](docs/review-checklist.md). In Kit tracker, the **Test Writer**
handout has a second **Copy** button for the `handoffs` block. It keeps the indentation.
If allowed by your team, enable the experimental VS Code **User** setting
`chat.agentHost.handoffs.enabled` and start a new chat. No button? Select **Test Writer**
and pass along the finding with `Write tests for each finding above.`

For the pipeline, enable workflows in **your fork's Actions tab** if allowed.
Use a practice branch. Review your changes before committing. When the handout
asks you to publish a commit, confirm `origin` is your fork and run:

```text
git push -u origin HEAD
```

Open a pull request with **your fork** as the base repository and **`main`**
as the base branch. Do not send the classroom exercise to the instructor's
repository. Wait for a passing `ci` run before trying to require it.

During the feed exercise, keep the typo **local** until `ci` is required.
Restore the valid feed before finishing. A green tracker doesn't enforce a
merge rule. If you can't run Actions or edit rules, follow the screen share and
run the checks locally. GitHub Enterprise Server requires an approved self-hosted
runner and GitHub Connect or synced copies of the pinned actions.

</details>

## Manual setup

Use this **instead of** Lab Setup. In VS Code, select **Terminal → New Terminal**.
Start each terminal in the [repository root](#fork-and-open-the-lab). Run one line
at a time. Stop and read the first error if a command fails.

[![Terminal 1 runs either Java on 8080 or Python on 8000. Terminal 2 runs the website in web. Keep both open and browse to 127.0.0.1:5173.](docs/images/two-terminals.png)](docs/images/two-terminals.png)

### Terminal 1: Start one API

Expand **only your track**. Choose the commands for your operating system.
The last command keeps running; that's expected.

<details>
<summary><strong>Java</strong> · Spring Boot on port 8080</summary>

**Windows PowerShell**

```powershell
cd api
.\mvnw.cmd -B test
.\mvnw.cmd spring-boot:run
```

**macOS / Linux**

```sh
cd api
./mvnw -B test
./mvnw spring-boot:run
```

On the starter, look for **14 tests**, no failures and **BUILD SUCCESS** before
starting the server. A test deliberately triggers a legacy 500 response. Judge
the run by the final summary, not the single error log.

Open [the Java API check](http://127.0.0.1:8080/api/lab/info). Expect `{"track":"java"}`.
Leave this terminal running and open Terminal 2.

**VS Code alternative:** With the recommended Java extensions installed,
choose **Run and Debug → Prior Authorization Tracker → Run** instead of the
`spring-boot:run` command. The [launch configuration](.vscode/launch.json)
starts Java in `api` so it can find the shared data.

</details>

<details>
<summary><strong>Python</strong> · FastAPI on port 8000</summary>

The first command creates an isolated environment named `.venv` in the root.
The later commands use it directly, so you don't need to activate it.

**Windows PowerShell** · If `py -3` isn't installed, use `python` after checking
that it's version 3.11 or newer.

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r api-python\requirements.txt
cd api-python
..\.venv\Scripts\python.exe -m pytest -q
..\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

**macOS / Linux**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r api-python/requirements.txt
cd api-python
../.venv/bin/python -m pytest -q
../.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

On the starter, look for **17 passed**. Open [the Python API check](http://127.0.0.1:8000/api/lab/info).
Expect `{"track":"python"}`. Leave this terminal running and open Terminal 2.

For the feed exercise, always run the **full** `python -m pytest -q` suite
using this environment from `api-python`. The tests in `tests/test_feed.py`
use copies and can pass even when the actual export is broken.

</details>

### Terminal 2: Start the website

Open a **new terminal** at the root. Both tracks install and check the same
web app. Use `npm.cmd` in place of `npm` if PowerShell blocks the command.

```text
cd web
npm ci
npm test
npm run lint
npm run build
```

Expect **20 web tests** to pass on the starter. The build checks and bundles the
code; it doesn't start the site. In that same `web` terminal, run **one** command
from the table. `LAB_API_PORT` tells the website which API to contact.

| Your track | Windows PowerShell | macOS / Linux |
| --- | --- | --- |
| Java | `$env:LAB_API_PORT='8080'; npm.cmd run dev` | `LAB_API_PORT=8080 npm run dev` |
| Python | `$env:LAB_API_PORT='8000'; npm.cmd run dev` | `LAB_API_PORT=8000 npm run dev` |

Open **[http://127.0.0.1:5173/](http://127.0.0.1:5173/)** and [check your screen](#check-your-screen).
If you see a short line of JSON instead, you're looking at the API port, not the website.

## Stop and restart

- **Stop:** Press **Ctrl+C** in each running terminal. If you used Run and Debug,
  stop the Java session there. The 30 in-memory cases reset on restart. Your
  saved files and Git commits stay on disk.
- **Restart:** Ask Lab Setup `Restart my app.` Or repeat the last server command
  in `api` or `api-python`, then the matching `npm run dev` command in `web`.
  Reuse the Python environment. You don't need a fresh clone or install every time.
- **After edits:** Restart the API after changing API code or migrations. For
  saved kit or feed files, choose **Check files** or **Recheck feed** instead.

## Fell behind

**Save your work first.** At 9:00 ask Lab Setup `Set me up for Level 2.` or
`Set me up for Level 3.` If you already have **4/7** and working withdrawal,
keep your own branch for Day 2. On Home, choose **Level 3 (Day 2)** and open
the [agents and pipeline handout](labs/level3-agents-and-pipeline.md).

<details>
<summary>Day 2: Start from the completed Level 2 branch without replacing my work</summary>

1. Stop both servers. Save changes and commit your work on your own branch.
   Run `git status`. Continue **only if the working tree is clean**.
2. Run `git remote`. `origin` should be your fork. If you copied only `main`,
   you can fetch the instructor's other branch by adding a second remote named
   `upstream`. Run this **only if** `upstream` isn't already set:

   ```text
   git remote add upstream https://github.com/pradofernando/cms-copilot-advanced-lab.git
   ```

3. If `upstream` already exists, verify that it points to the course repository.
   Stop if it points elsewhere. Then run:

   ```text
   git fetch upstream
   git switch --no-track -c my-level3 upstream/level2-complete
   ```

   This creates a **new local branch**, not a change to your Day 1 branch.
   `--no-track` keeps it from tracking the instructor's branch. If you already
   created `my-level3`, use `git switch my-level3` instead of creating it again.
4. Restart both servers and select **Level 3 (Day 2)** on Home. Confirm the
   kit shows **4 of 7**. Try Withdraw on PA-001 and check the status history.

</details>

**Using a ZIP?** [Download the Day 2 catch-up ZIP](https://github.com/pradofernando/CMS-Copilot-Advanced-lab/archive/refs/heads/level2-complete.zip).
Extract it to a **different folder**, open that root in VS Code and repeat setup.

## Troubleshooting

| What you see | What to try first |
| --- | --- |
| **Lab Setup isn't in Chat** | Open the root, check sign-in and confirm the [agent file](.github/agents/lab-setup.agent.md) is there. Start a new chat. If policy limits agents, use [manual setup](#manual-setup). |
| **Start your API** or the wrong track | Check the link for [Java](http://127.0.0.1:8080/api/lab/info) or [Python](http://127.0.0.1:8000/api/lab/info). If it answers, restart Terminal 2 with the matching port, then select **retry**. |
| **`npm` can't find `package.json`** | Run the web commands in `web`, not the repository root. |
| **Java can't find the compiler** | Check `javac -version`. Install a JDK, not just a runtime, and reopen VS Code. |
| **Python reports a missing module** | Use the root `.venv` interpreter for both installation and startup. Check which folder your terminal is in. |
| **A kit item stays incomplete** | Save as UTF-8 and check the filename. For `applyTo`, use comma-separated patterns, not `{ts,tsx}`. Select **Check files**. |
| **Withdraw still says “Not built yet” after step 4** | Check the active branch and track. Restart the API you changed, then retry an open case. |
| **No `ci` check on the pull request** | Verify the base is **your fork's `main`**, not the course repository. Check the fork's **Actions** tab and your organization's policy. |

<details>
<summary>A port is already in use</summary>

Don't stop someone else's process. Stop your own duplicate server or use a free
port. For example, to use **18080** for the API, replace the start command in
Terminal 1 with the appropriate command below.

| Track | Windows PowerShell | macOS / Linux |
| --- | --- | --- |
| Java, from `api` | `.\mvnw.cmd spring-boot:run "-Dspring-boot.run.arguments=--server.port=18080"` | `./mvnw spring-boot:run "-Dspring-boot.run.arguments=--server.port=18080"` |
| Python, from `api-python` | `..\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 18080` | `../.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 18080` |

In Terminal 2, use `$env:LAB_API_PORT='18080'; npm.cmd run dev` on Windows or
`LAB_API_PORT=18080 npm run dev` on macOS/Linux. If only the website port is busy,
keep your API setting and append `-- --port 5174` to the web start command.
Open [http://127.0.0.1:5174/](http://127.0.0.1:5174/) instead.

</details>

**Still stuck?** Tell the instructor your day, step, track, operating system,
working folder and the first error message. Remove personal paths and secrets.
For example: “Level 2, step 2, Python on Windows. The TypeScript file is saved,
but Check files still says Incomplete.”

## Project reference

| Resource | What it's for |
| --- | --- |
| [Java commands](api/AGENTS.md) · [Python commands](api-python/AGENTS.md) | Folder maps, tests and startup. For Java style checks, use `.\mvnw.cmd -B checkstyle:check` or `./mvnw -B checkstyle:check` in `api`. |
| [Web app](web/src) · [Lab hints](web/src/lab/hints.ts) | Case desk, setup messages and track-specific hints. |
| [Shared migrations](db/migrations) | Both tracks load the same synthetic cases into H2 (Java) or SQLite (Python). |
| [Vendor export](feeds/vendor-export.xml) · [XML schema](feeds/schema/vendor-export.xsd) | The three-record feed and its validation rules. You don't need `xmllint` to run the API tests locally. |
| [PA-07: Withdraw](backlog/PA-07-withdraw-request.md) · [PA-12: Decision reasons](backlog/PA-12-decision-reasons.md) | The Day 1 feature and the Day 2 planning exercise. |
| [Build workflow](.github/workflows/ci.yml) | Starts as build-only. You'll add checks on your fork during Day 2. |

<details>
<summary>Local API routes and optional formatter demo</summary>

- `GET /api/lab/info` reports the running track.
- `GET /api/prior-auths`, `GET /api/prior-auths/{id}` and `GET /api/prior-auths/{id}/history`
  serve the board and drawer. Use `1` for PA-001.
- `GET /api/feed/summary` returns the export, parsed records and schema result.
- `GET /api/lab/kit` reads seven fixed paths. Pattern matching skips `.git`,
  `node_modules`, `.venv`, `target` and `dist`.

For the optional formatter demo, save your work first. After running `npm ci`
in `web`, run `.\scripts\format.ps1` or `./scripts/format.sh` from the root.
These scripts rewrite Java and web source, plus Python when the root environment
is available. Review the changes. No hooks are installed.

</details>
