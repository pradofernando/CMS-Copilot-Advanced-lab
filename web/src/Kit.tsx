import { useRead } from "./api";
import { days, type Level } from "./lab/hints";
import { Icon, LoadStatus, PageTitle } from "./ui";

type Item = { path: string; present: boolean; valid: boolean };
type Step = { path: string; title: string; done: string; level: Level; time: string };

const steps: Step[] = [
  {
    path: ".github/copilot-instructions.md",
    title: "Repo-wide rules",
    done: "Write the team’s rules for new code.",
    level: 2,
    time: "10:48",
  },
  {
    path: ".github/instructions/java.instructions.md",
    title: "Java rules",
    done: "Include an applyTo pattern in the frontmatter.",
    level: 2,
    time: "10:58",
  },
  {
    path: ".github/instructions/typescript.instructions.md",
    title: "TypeScript rules",
    done: "Include an applyTo pattern in the frontmatter.",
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
    done: "List only read and search as tools.",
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
    done: "Run tests, npm run lint and xmllint with the schema.",
    level: 3,
    time: "10:40",
  },
];

const handouts = import.meta.glob<string>("../../labs/level*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

function Handout({ step }: { step: Step }) {
  const path = days[step.level].path;
  const source = handouts[`../../${path}`];
  const part = source?.split(/^#{2,3} /m).find((block) => block.startsWith(`${step.time} `));
  const [heading, ...body] = part?.trim().split("\n") ?? [];
  return (
    <article className="handout">
      <a className="text-button" href="#kit">
        <Icon name="back" />
        Kit tracker
      </a>
      <p>
        Level {step.level} · <code>{path}</code>
      </p>
      <h1>{heading ?? step.title}</h1>
      {part ? (
        <pre className="sheet">{body.join("\n").trim()}</pre>
      ) : (
        <p role="alert">Section unavailable. Open the handout at {step.time} in VS Code.</p>
      )}
    </article>
  );
}

export function Kit({ section }: { section: string | undefined }) {
  const result = useRead<Item[]>("/api/lab/kit");
  const selected = steps.find((step) => `${step.level}-${step.time}` === section);
  if (selected) return <Handout step={selected} />;
  const items = result.data;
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
