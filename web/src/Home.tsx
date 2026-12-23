import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRead } from "./api";
import { Cover } from "./Cover";
import { days, setupMessages, trackLabel, type Level } from "./lab/hints";
import { Icon, preference } from "./ui";

function CopyLine({ intro, prompt }: { intro?: string; prompt: string }) {
  const target = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const [feedback, setFeedback] = useState("");
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(prompt);
      setFeedback("✓ Copied");
      timer.current = window.setTimeout(() => setFeedback(""), 2000);
    } catch {
      const selection = window.getSelection();
      if (target.current && selection) {
        const range = document.createRange();
        range.selectNodeContents(target.current);
        selection.removeAllRanges();
        selection.addRange(range);
      }
      setFeedback("Select and copy");
    }
  }

  return (
    <div className={`copy-line ${intro ? "" : "shared"}`}>
      <p>
        {intro && <>{intro} </>}
        <span ref={target}>{prompt}</span>
      </p>
      <button className="outline" onClick={copy} aria-label={`Copy ${intro ? prompt : "shared prompt"}`}>
        {!feedback && <Icon name="copy" size={16} />}
        {feedback || "Copy"}
      </button>
      <span className="sr-only" role="status">
        {feedback}
      </span>
    </div>
  );
}

function Hint({
  id,
  heading,
  nudge,
  detail,
}: {
  id: string;
  heading: string;
  nudge: string;
  detail: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <h3>{heading}</h3>
      <p>
        <strong>Try this:</strong> {nudge}
      </p>
      <button className="text-button" aria-controls={id} aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? "Show less" : "Show more"}
        <Icon name="down" size={15} />
      </button>
      <p className="detail" id={id} hidden={!open}>
        {detail}
      </p>
    </li>
  );
}

function DayPanel({ level, selected }: { level: Level; selected: boolean }) {
  const day = days[level];
  return (
    <div
      className="day"
      role="tabpanel"
      id={`panel-${level}`}
      aria-labelledby={`tab-${level}`}
      tabIndex={0}
      hidden={!selected}
    >
      <div className="brief">
        <div>
          <Icon name="book" />
          <div>
            <h3>Open in VS Code</h3>
            <code>{day.path}</code>
          </div>
        </div>
        <div>
          <Icon name="clock" />
          <div>
            <h3>Today’s hands-on times (ET)</h3>
            {day.sessions.map((session) => (
              <p key={session}>{session}</p>
            ))}
          </div>
        </div>
      </div>
      <div className="prompts">
        {setupMessages(level).map((message) => (
          <CopyLine key={message.intro} {...message} />
        ))}
      </div>
      <details className="hints">
        <summary>
          <Icon name="bulb" /> Lab hints <span>{day.hints.length}</span>
          <Icon name="down" size={18} />
        </summary>
        <ol>
          {day.hints.map((hint, index) => (
            <Hint key={hint.heading} id={`hint-${level}-${index}`} {...hint} />
          ))}
        </ol>
      </details>
      <div className="prompt-block">
        <h3>
          <Icon name="prompt" />
          Shared prompt
        </h3>
        <CopyLine prompt={day.prompt} />
      </div>
    </div>
  );
}

export function Home() {
  const { data, error, refresh } = useRead<{ track: string }>("/api/lab/info");
  const [level, setLevel] = useState<Level>(() => (preference("lab-day") === "3" ? 3 : 2));
  const levels = [2, 3] as const;

  function select(next: Level) {
    setLevel(next);
    preference("lab-day", String(next));
    document.getElementById(`tab-${next}`)?.focus();
  }
  function keyDown(event: KeyboardEvent) {
    const { key } = event;
    if (key === "Home" || key === "End") select(key === "Home" ? 2 : 3);
    else if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) select(level === 2 ? 3 : 2);
    else return;
    event.preventDefault();
  }

  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <div className="eyebrow">
            <span className="ticks" />
            CMS developer training
          </div>
          <h1>
            GitHub Copilot
            <br />
            <span>Advanced Lab</span>
          </h1>
          <div className="metadata">
            <span>
              <Icon name="calendar" size={18} />2 days
            </span>
            <span>
              <Icon name="clock" size={18} />
              9:00 AM-12:00 PM ET
            </span>
            <span>
              <Icon name="monitor" size={18} />
              Virtual
            </span>
          </div>
        </div>
        <Cover />
      </section>
      <section className="setup sheet" aria-labelledby="setup-title">
        <div className="setup-heading">
          <h2 id="setup-title">
            <span className="ready">
              <Icon name={data ? "check" : "prompt"} size={18} />
            </span>
            You're set up · {trackLabel(data?.track)}
          </h2>
          <div role="tablist" aria-label="Course day" onKeyDown={keyDown}>
            {levels.map((id) => (
              <button
                key={id}
                role="tab"
                id={`tab-${id}`}
                aria-controls={`panel-${id}`}
                aria-selected={id === level}
                tabIndex={id === level ? 0 : -1}
                onClick={() => select(id)}
              >
                Level {id} (Day {id - 1})
              </button>
            ))}
          </div>
        </div>
        {error && (
          <p className="notice" role="status">
            The API isn’t responding. Start it, then{" "}
            <button className="text-button" onClick={refresh}>
              retry
            </button>
            .
          </p>
        )}
        {levels.map((id) => (
          <DayPanel key={id} level={id} selected={id === level} />
        ))}
      </section>
    </>
  );
}
