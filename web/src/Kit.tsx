import { useRead } from "./api";
import { Handout } from "./lab/Handout";
import type { Level } from "./lab/hints";
import { Icon, LoadStatus, PageTitle } from "./ui";

type Item = { path: string; present: boolean; valid: boolean };
type Step = { path: string; title: string; done: string; level: Level; time: string };

function stepsFor(python: boolean): Step[] {
  return [
    {
      path: ".github/copilot-instructions.md",
      title: "Repo-wide rules",
      done: "Write the team’s rules for new code.",
      level: 2,
      time: "10:48",
    },
    {
      path: `.github/instructions/${python ? "python" : "java"}.instructions.md`,
      title: python ? "Python rules" : "Java rules",
      done: "Use an applyTo pattern that matches a real file in your track.",
      level: 2,
      time: "10:58",
    },
    {
      path: ".github/instructions/typescript.instructions.md",
      title: "TypeScript rules",
      done: "Separate applyTo patterns with commas, not braces like {ts,tsx}. At least one must match a real file.",
      level: 2,
      time: "10:58",
    },
    {
      path: ".github/skills/add-endpoint/SKILL.md",
      title: "Add-endpoint skill",
      done: "Use the name add-endpoint and a description.",
      level: 2,
      time: "11:08",
    },
    {
      path: ".github/agents/cms-reviewer.agent.md",
      title: "CMS Reviewer",
      done: "Use read and search, optionally request_agent_handoff. Use a list or comma-separated string.",
      level: 3,
      time: "9:45",
    },
    {
      path: ".github/agents/test-writer.agent.md",
      title: "Test Writer",
      done: "Write the test writer’s instructions.",
      level: 3,
      time: "9:52",
    },
    {
      path: ".github/workflows/ci.yml",
      title: "Pipeline checks",
      done: "Run tests, lint (npm run lint, checkstyle:check or ruff check) and xmllint --schema.",
      level: 3,
      time: "10:40",
    },
  ];
}

export function Kit({ section }: { section: string | undefined }) {
  const result = useRead<Item[]>("/api/lab/kit");
  const items = result.data;
  const python = items?.some((item) => item.path === ".github/instructions/python.instructions.md") ?? false;
  const steps = stepsFor(python);
  const selected = steps.find((step) => `${step.level}-${step.time}` === section);
  if (selected) return <Handout step={selected} track={items ? (python ? "Python" : "Java") : undefined} />;
  const count = items?.filter((item) => item.valid).length ?? 0;
  return (
    <>
      <PageTitle title="Kit tracker" action="Check files" refresh={result.refresh} />
      {!items ? (
        <LoadStatus {...result} />
      ) : (
        <>
          <div className="kit-progress sheet" role="status">
            <strong>
              {count} of {steps.length} done
            </strong>
            <progress value={count} max={steps.length} aria-label="Kit progress" />
          </div>
          {([2, 3] as const).map((level) => (
            <section key={level} className="kit-section">
              <h2>
                Level {level} · {level === 2 ? "Team starter kit" : "Agents and pipeline"}
              </h2>
              <ul className="sheet">
                {steps
                  .filter((step) => step.level === level)
                  .map((step) => {
                    const item = items.find((item) => item.path === step.path);
                    return (
                      <li key={step.path} className={item?.valid ? "complete" : ""}>
                        <div className="box">{item?.valid && <Icon name="check" size={17} />}</div>
                        <div>
                          <h3>
                            {step.title}
                            <span>{item?.valid ? "Done" : item?.present ? "Incomplete" : "Missing"}</span>
                          </h3>
                          <code>{step.path}</code>
                          <p>{step.done}</p>
                        </div>
                        <a
                          href={`#kit/${level}-${step.time}`}
                          aria-label={`${step.title} handout at ${step.time}`}
                        >
                          Handout <Icon name="arrow" size={16} />
                        </a>
                      </li>
                    );
                  })}
              </ul>
            </section>
          ))}
        </>
      )}
    </>
  );
}
