import { useEffect, useRef, useState } from "react";

const paths = {
  home: "M3 10 12 3l9 7v10H15v-6H9v6H3z",
  board: "M3 4h5v16H3zM11 4h4v10h-4zM18 4h3v13h-3z",
  feed: "M14 2H5v20h14V7zM14 2v5h5M10 11l-3 3 3 3M14 11l3 3-3 3",
  kit: "M9 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4M9 2h6v5H9zM7 14l3 3 6-6",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0",
  moon: "M20.5 15A9 9 0 0 1 9 3.5a9 9 0 1 0 11.5 11.5Z",
  copy: "M9 9h12v12H9zM15 6V3H3v12h3",
  check: "m4 12 5 5L20 6",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  back: "M20 12H4m6 6-6-6 6-6",
  down: "m6 9 6 6 6-6",
  close: "m5 5 14 14M5 19 19 5",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2",
  calendar: "M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M7 14h2m4 0h2m-8 3h2",
  monitor: "M2 4h20v13H2zM12 17v4m-4 0h8",
  shield: "M12 2 3 6v5c0 5 4 9 9 11 5-2 9-6 9-11V6zM8 12l3 3 5-6",
  book: "M12 6C9 4 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-7-1-10 1v14",
  bulb: "M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 22h4",
  prompt: "M3 5h18v14H3zM7 9l3 3-3 3m6 0h4",
  refresh: "M20 5v6h-6m6 0a8 8 0 1 0-1.8 6",
  bolt: "M14 2 5 14h6l-1 8 9-12h-6z",
  file: "M14 2H5v20h14V7zM14 2v5h5M9 12h6m-6 4h4",
};

export function Icon({ name, size = 20 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}

export function CopyLine({
  intro,
  prompt,
  label = "shared prompt",
  codeBlock = false,
}: {
  intro?: string;
  prompt: string;
  label?: string;
  codeBlock?: boolean;
}) {
  const target = useRef<HTMLElement>(null);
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
      {codeBlock ? (
        <pre>
          <code ref={target}>{prompt}</code>
        </pre>
      ) : (
        <p>
          {intro && <>{intro} </>}
          <span ref={target}>{prompt}</span>
        </p>
      )}
      <button className="outline" onClick={copy} aria-label={`Copy ${intro ? prompt : label}`}>
        {!feedback && <Icon name="copy" size={16} />}
        {feedback || "Copy"}
      </button>
      <span className="sr-only" role="status">
        {feedback}
      </span>
    </div>
  );
}

export function LoadStatus({ error, refresh }: { error: string; refresh: () => void }) {
  if (!error) return <p role="status">Loading…</p>;
  return (
    <div className="notice" role="alert">
      {error} Check that the API is running.
      <button className="text-button" onClick={refresh}>
        Retry
      </button>
    </div>
  );
}

export function PageTitle({
  title,
  action,
  refresh,
}: {
  title: string;
  action: string;
  refresh: () => void;
}) {
  return (
    <div className="page-title">
      <h1>{title}</h1>
      <button className="outline" onClick={refresh}>
        <Icon name="refresh" size={17} />
        {action}
      </button>
    </div>
  );
}

export function preference(key: string, value?: string) {
  try {
    if (value !== undefined) localStorage.setItem(key, value);
    return localStorage.getItem(key);
  } catch (error) {
    if (!(error instanceof DOMException)) throw error;
    console.warn("Browser storage is unavailable; preferences will only last this visit.", error);
    return null;
  }
}
