import { useState, type KeyboardEvent } from "react";
import { useRead } from "./api";
import { Cover } from "./Cover";
import { days, hintDetail, setupMessages, trackLabel, type Level } from "./lab/hints";
import { CopyLine, Icon, preference } from "./ui";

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

function DayPanel({
  level,
  selected,
  track,
}: {
  level: Level;
  selected: boolean;
  track: string | undefined;
}) {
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
            <Hint
              key={hint.heading}
              id={`hint-${level}-${index}`}
              {...hint}
              detail={hintDetail(hint.detail, track)}
            />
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
  const { data, error, refresh } = useRead<{ track: string }>("/api/lab/info", 8000);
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
          <h2 id="setup-title" aria-live="polite">
            <span className="ready">
              <Icon name={data ? "check" : "prompt"} size={18} />
            </span>
            {error
              ? "Start your API"
              : data
                ? `You're set up · ${trackLabel(data.track)}`
                : "Checking your setup"}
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
          <DayPanel key={id} level={id} selected={id === level} track={data?.track} />
        ))}
      </section>
    </>
  );
}
