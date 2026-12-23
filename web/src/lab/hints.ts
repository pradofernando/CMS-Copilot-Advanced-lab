export type Level = 2 | 3;
const javaTest = String.raw`.\mvnw.cmd -B test on Windows or ./mvnw -B test on macOS/Linux`;
type Detail = string | { java: string; python: string };
type Hint = { heading: string; nudge: string; detail: Detail };
type Day = {
  path: string;
  sessions: string[];
  hints: Hint[];
  prompt: string;
};

export function trackLabel(track?: string) {
  if (track === "java") return "Java track";
  if (track === "python") return "Python track";
  return "your track";
}

export function hintDetail(detail: Detail, track?: string) {
  if (typeof detail === "string") return detail;
  if (track === "java" || track === "python") return detail[track];
  return `Java: ${detail.java}\nPython: ${detail.python}`;
}

export function setupMessages(level: Level) {
  return [
    { intro: "App stopped? Ask Lab Setup:", prompt: "Restart my app" },
    {
      intro: "Fell behind? Save your work, then at 9:00 ask Lab Setup:",
      prompt: `Set me up for Level ${level}.`,
    },
  ];
}

export const days: Record<Level, Day> = {
  2: {
    path: "labs/level2-starter-kit.md",
    sessions: ["10:45-11:25 Lab: build a team starter kit."],
    hints: [
      {
        heading: "Step 1 · Repo-wide rules",
        nudge: "Find all three logging styles before you write a rule.",
        detail: {
          java: "Search api/ for System.out, LoggerFactory and java.util.logging. Pick SLF4J and name the file it came from.",
          python:
            "Search api-python/ for print(, logging.getLogger and loguru. Pick logging and name the file it came from.",
        },
      },
      {
        heading: "Step 2 · Rules by file type",
        nudge: "Check that each applyTo matches a real file.",
        detail: {
          java: "api/**/*.java and web/src/**/*.ts,web/src/**/*.tsx. Send a request, then open References to see which files loaded.",
          python:
            "api-python/**/*.py and web/src/**/*.ts,web/src/**/*.tsx, in quotes. Send a request, then open References to see which files loaded.",
        },
      },
      {
        heading: "Step 3 · The add-endpoint skill",
        nudge: "Type / in a new chat. Is your skill listed?",
        detail: "The name must match the folder exactly: lowercase letters and hyphens.",
      },
      {
        heading: "Step 4 · Verify in a fresh chat",
        nudge: "Ask for the withdraw endpoint without typing /add-endpoint.",
        detail: {
          java: `Check: SLF4J with no member data, NotFoundException -> 404, /api/prior-auths/{id}/withdraw and a JUnit 5 test. In api, run ${javaTest}. Restart the API, then try Withdraw in the Case drawer.`,
          python:
            "Check: logging with no member data, NotFound gives a 404, /api/prior-auths/{id}/withdraw, a pytest test, and python -m pytest -q was run. Restart the API, then try Withdraw in the Case drawer.",
        },
      },
      {
        heading: "Two rules disagree?",
        nudge: "Which one did Copilot follow?",
        detail: "Make the rules specific and remove the duplicate from one file.",
      },
      {
        heading: "Stretch · XML rule",
        nudge: "Add a rule for feeds/**/*.xml.",
        detail: {
          java: `Ask Copilot to add a field. In api, run ${javaTest}. Check FeedSchemaTest and the Feed inspector badge.`,
          python:
            "Ask Copilot to add a field, then run python -m pytest -q and check the Feed inspector badge.",
        },
      },
    ],
    prompt:
      "I'm on Level 2, step ___. I expected Copilot to ___ but it ___. Which customization file should have applied? Don't edit anything.",
  },
  3: {
    path: "labs/level3-agents-and-pipeline.md",
    sessions: ["9:40-10:10 Lab: reviewer and test writer", "10:40-11:20 Pipeline."],
    hints: [
      {
        heading: "Reviewer · Read-only",
        nudge: "Ask CMS Reviewer to fix something. It shouldn't be able to.",
        detail:
          "Use read and search. The only optional tool is request_agent_handoff. Remove edit and execute.",
      },
      {
        heading: "Handoff · Test Writer",
        nudge: "Look for the button after the review.",
        detail:
          "If your team allows it, enable chat.agentHost.handoffs.enabled in User settings and start a new chat. No button? Select Test Writer and send: Write tests for each finding above.",
      },
      {
        heading: "Approvals",
        nudge: "Before you approve a command, say what it will change.",
        detail: {
          java: `Approve exact commands such as ${javaTest}, never "all commands".`,
          python: 'Approve exact commands such as python -m pytest -q, never "all commands".',
        },
      },
      {
        heading: "One big ask",
        nudge: "Split the decision-reasons item into four chats.",
        detail: "Plan, slice, build and test, review. One endpoint or file per chat.",
      },
      {
        heading: "Budget",
        nudge: "Check your usage in the status bar.",
        detail: "1,900 credits a month ($19). Start a new chat when the task changes.",
      },
      {
        heading: "Pipeline · Extend the build",
        nudge: "Which checks is ci.yml missing?",
        detail: "Tests, lint and the XML check. Keep the job name ci.",
      },
      {
        heading: "Pipeline · No check showing?",
        nudge: "Which repository does your pull request point at?",
        detail:
          "The base must be main on your fork, not the instructor's repo. Then turn on workflows in your fork's Actions tab.",
      },
      {
        heading: "Pipeline · Break it on purpose",
        nudge: "Make the feed fail its schema.",
        detail: {
          java: `Change line 14 to PENDNG. In api, run ${javaTest}. Check FeedSchemaTest. Keep it local until ci is required, then push and watch it block the merge.`,
          python:
            "Change line 14 to PENDNG. Run python -m pytest -q. Keep it local until ci is required, then push and watch it block the merge.",
        },
      },
      {
        heading: "Make it required",
        nudge: "The required check must match the job name.",
        detail: "Add the check named ci in a branch ruleset on your fork's default branch.",
      },
    ],
    prompt:
      "Review only ___ against docs/review-checklist.md. For each finding give the file, line, impact and fix. Don't edit anything.",
  },
};
