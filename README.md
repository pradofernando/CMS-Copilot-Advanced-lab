# cms-copilot-advanced-lab

**GitHub Copilot Advanced Lab** is a two-day virtual course for Centers for Medicare
& Medicaid Services (CMS) developers. Both days run **9:00 AM-12:00 PM Eastern Time
(ET)**. Follow the instructor's slides and work in your own fork. No earlier lab,
external database or cloud service is needed.

| Day | Course | Hands-on time (ET) |
| --- | --- | --- |
| 1 | [Level 2 - Intermediate: team starter kit](labs/level2-starter-kit.md) | 10:45-11:25 |
| 2 | [Level 3 - Advanced: agents and pipeline](labs/level3-agents-and-pipeline.md) | 9:40-10:10 and 10:40-11:20 |

[Full course map](COURSE-MAP.md) · [Review checklist](docs/review-checklist.md)

## Training only - synthetic data

**Prior Authorization Tracker** is a local teaching app, not a medical or production
system. All cases, names, member IDs, provider numbers and service codes are fictional.
Never paste real member or provider details, personal or health information, or
credentials into the app, prompts, logs or repository.

Case desk has a status board, a case drawer with history, a vendor feed inspector
and a kit tracker. The clocks show **Illustrative turnaround target for training**:
72 hours for expedited requests and 7 calendar days for standard requests. These
are exercises, not policy. All 30 cases reset when the application programming
interface (API) restarts. Seed times are relative to the current hour.

## Before the call

- Install Git, Visual Studio Code (VS Code) with GitHub Copilot access, and Node.js
  with npm. Use a supported long-term support (LTS) line: Node 20.19+, 22.13+
  or 24+. The build tools require these minimum patch levels.
- Pick **one** API track. **Java:** Java Development Kit (JDK) 21 recommended;
  `java` and `javac` must be on your path. The Maven wrapper downloads Maven.
  **Python:** Python 3.11+ with `venv` and `pip`. You don't need Java for Python.
- Allow time for first-run package downloads. Use only approved package sources.
  The browser and both APIs run on `127.0.0.1`, not on your network.

## Fork, clone, open the root

1. On the instructor's repository page, choose **Fork** and your own account. Keep
   the repository name. **Copy the main branch only** is fine for Day 1. With that
   option selected, the catch-up branch stays on the instructor's repository.
2. Choose **Create fork**. On **your fork**, copy the clone address under **Code**.
   Replace `YOUR-FORK-URL` with that address. Never put a token in it.

   ```text
   git clone YOUR-FORK-URL
   cd cms-copilot-advanced-lab
   code .
   ```

3. Open the **root folder** in VS Code, not `web` or an API subfolder. If `code`
   isn't on your path, use **File > Open Folder**. You should see `api`, `api-python`,
   `db`, `feeds`, `labs` and `web` together. Review the files before trusting the workspace.
4. Open Chat, choose **Lab Setup** from the agent picker and send **Set me up for
   Level 2.** Tell it your track. Read each command before approving it. Use
   **Restart my app.** to restart the same track.

**Can't fork?** On the instructor's `main` branch choose **Code > Download ZIP**.
Extract the archive into a new folder and open the folder containing this README.
On macOS/Linux, if needed run `chmod +x api/mvnw scripts/format.sh` from that folder.
Use the same setup steps. Follow the instructor for GitHub-only activities.

## Manual setup

Use this if the agent isn't listed, chat is unavailable, or you want to run the
commands yourself. Start each terminal at the root. Leave both servers running.
On Windows, if PowerShell blocks `npm.ps1`, use `npm.cmd` instead of `npm`.

### Terminal 1 - Java track

Windows PowerShell:

```powershell
cd api
.\mvnw.cmd -B test
.\mvnw.cmd spring-boot:run
```

macOS/Linux:

```sh
cd api
./mvnw -B test
./mvnw spring-boot:run
```

Check [Java track](http://127.0.0.1:8080/api/lab/info) for `{"track":"java"}`.
Instead of the `spring-boot:run` command, you can select **Prior Authorization
Tracker** in VS Code's **Run and Debug** view and press Run. The [launch
configuration](.vscode/launch.json) starts Java in `api` so the shared migrations load.
One test deliberately calls a legacy route that logs a 500 error. Check the final
test count and `BUILD SUCCESS`. For the style check, use `.\mvnw.cmd -B checkstyle:check`
or `./mvnw -B checkstyle:check` in `api`.

### Terminal 1 - Python track instead

Windows PowerShell (use `python` if `py -3` isn't installed):

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r api-python\requirements.txt
cd api-python
..\.venv\Scripts\python.exe -m pytest -q
..\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000
```

macOS/Linux:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r api-python/requirements.txt
cd api-python
../.venv/bin/python -m pytest -q
../.venv/bin/python -m uvicorn main:app --host 127.0.0.1 --port 8000
```

Check [Python track](http://127.0.0.1:8000/api/lab/info) for `{"track":"python"}`.
On later runs, reuse the virtual environment. Both tracks read the same four
[migrations](db/migrations), using H2 or SQLite in memory.
For the feed demo, always run the **full** `python -m pytest -q` suite from
`api-python` using the virtual environment. The tests in `tests/test_feed.py`
use copies, so that file alone can pass with a broken vendor export.

### Terminal 2 - web, either track

```text
cd web
npm ci
npm test
npm run lint
npm run build
```

Start the web server using **one** command below. The port chooses where Vite
sends `/api` requests. Set it again if you switch tracks.

| Track | Windows PowerShell | macOS/Linux |
| --- | --- | --- |
| Java (default) | `$env:LAB_API_PORT='8080'; npm run dev` | `LAB_API_PORT=8080 npm run dev` |
| Python | `$env:LAB_API_PORT='8000'; npm run dev` | `LAB_API_PORT=8000 npm run dev` |

Open [Case desk](http://127.0.0.1:5173/). Home shows **Checking your setup**, then
**You're set up** with your track. If it says **Start your API**, check Terminal 1
and the proxy port, then select **retry**. Feed inspector should say **PASS**.

Use **Tab**, the arrow keys and **Enter** to explore the board; **Escape** closes
the drawer. Initially **Withdraw** says **Not built yet (Level 2, step 4). Already built it? Restart your API.**
After you implement withdrawal, close the drawer to focus the card in its new lane.
Cards say "of 7 days" for standard cases; the drawer and tooltip spell out "7 calendar days".

Kit tracker starts at **0 of 7**: six files are absent and the build-only workflow
doesn't have the required checks yet. Use **Handout** beside an item and **Copy**
for a single-line prompt. Save your work, then select **Check files**.

| Level 2 track | API rule in `.github/instructions/` | Both tracks |
| --- | --- | --- |
| Java | `java.instructions.md` with `applyTo: 'api/**/*.java'` | `typescript.instructions.md` |
| Python | `python.instructions.md` with `applyTo: 'api-python/**/*.py'` | `typescript.instructions.md` |

Use `applyTo: 'web/src/**/*.ts,web/src/**/*.tsx'` for TypeScript. Each rules file
must match at least one real file. With the repo rules and `add-endpoint` skill,
that's **4 of 7**. You don't need the other track's API rule.

Day 2 adds two agents and the pipeline. For a handoff button, enable the experimental
User setting `chat.agentHost.handoffs.enabled` only if allowed, then start a new chat.
Otherwise select Test Writer manually. On GitHub Enterprise Server, the pipeline
needs an approved self-hosted runner and GitHub Connect or a synced copy of the
pinned action versions. Use the local checks if you can't run Actions.

Stop the servers with Ctrl+C in their terminals. Restart the API after code or
migration edits. After changing a lab file, use **Check files** or **Recheck feed**;
no API restart is needed. If a port is busy, do not stop someone else's process.
Choose a free API port (`-Dspring-boot.run.arguments=--server.port=18080` as a single
quoted Maven argument or `--port 18080` for uvicorn) and set `LAB_API_PORT` to match.
For a busy web port, use `npm run dev -- --port 5174` and open that port.

## Fell behind

Save your work. At 9:00 ask **Lab Setup**: **Set me up for Level 2.** or **Set me
up for Level 3.** Stay on your own work if your Level 2 kit and withdrawal are ready.

To start Day 2 from the reference branch, first stop both servers. Commit your own
changes on your own branch and check `git status` is clean. Forks normally copy
only `main`. Add `upstream` only once. If it already points to the instructor's
repository below, skip the first command. If it points elsewhere, stop and check.

```text
git remote add upstream https://github.com/pradofernando/cms-copilot-advanced-lab.git
git fetch upstream
git switch --no-track -c my-level3 upstream/level2-complete
```

`--no-track` keeps the new branch from tracking the instructor's branch. If
`my-level3` already exists, use `git switch my-level3` instead of overwriting it.
Restart both terminals on that branch. When the lab calls for publishing, confirm
`origin` is your fork and run `git push -u origin HEAD` yourself.

For a ZIP, save your work, select `level2-complete` on the instructor's page
and download a **second** ZIP. Open it in a separate folder and repeat setup.

## Where to look

- [Java map and commands](api/AGENTS.md) · [Python map and commands](api-python/AGENTS.md)
- `GET /api/prior-auths`, `GET /api/prior-auths/{id}` and `GET /api/prior-auths/{id}/history`
- `GET /api/feed/summary` parses the [only XML data file](feeds/vendor-export.xml)
  against its [schema](feeds/schema/vendor-export.xsd). The Maven POM is build metadata.
- `GET /api/lab/kit` reads seven fixed paths, never paths supplied by a browser.
  For `applyTo`, it compares relative filenames, skipping `.git`, `node_modules`,
  `.venv`, `target` and `dist`. It cannot tell whether Copilot followed a rule.
- [Withdraw request](backlog/PA-07-withdraw-request.md) · [Decision reasons](backlog/PA-12-decision-reasons.md)
- Optional formatting demo after `npm ci`: run `.\scripts\format.ps1` or
  `./scripts/format.sh` at the root. These rewrite Java and web source, plus Python
  when the root virtual environment is ready. No hooks are installed.
