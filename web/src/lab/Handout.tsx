import type { ReactNode } from "react";
import { CopyLine, Icon } from "../ui";
import { days, type Level } from "./hints";

const handouts = import.meta.glob<string>("../../../labs/level*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

type Track = "Java" | "Python" | undefined;

// Render just the markup used in the bundled lab sections. React escapes the text.
function inline(text: string): ReactNode {
  return text.split(/(`[^`]+`|\*\*.+?\*\*)/g).map((part, index) => {
    if (part.startsWith("`")) return <code key={index}>{part.slice(1, -1)}</code>;
    if (part.startsWith("**")) return <strong key={index}>{inline(part.slice(2, -2))}</strong>;
    return part;
  });
}

function paragraph(source: string) {
  const text = source.replace(/\s+/g, " ").trim();
  const prompt = /^(\*\*(?:Prompt|Java|Python):\*\*[^`]*)`([^`]+)`(.*)$/.exec(text);
  if (!prompt) return <p>{inline(text)}</p>;
  const [, intro = "", line = "", rest] = prompt;
  return (
    <div className="handout-prompt">
      <p>{inline(intro)}</p>
      <CopyLine prompt={line.trim()} label="prompt" />
      {rest && <p>{inline(rest)}</p>}
    </div>
  );
}

function Block({ text, track }: { text: string; track: Track }) {
  if (text.startsWith("```")) {
    const code = text.split("\n").slice(1, -1).join("\n");
    return (
      <CopyLine prompt={code} label={code.startsWith("handoffs:") ? "handoffs" : "code block"} codeBlock />
    );
  }
  if (/^(?:\d+\.|-) /.test(text)) {
    const List = text.startsWith("- ") ? "ul" : "ol";
    const items = text.split(/\n(?=(?:\d+\.|-) )/).map((item) => item.replace(/^(?:\d+\.|-) /, ""));
    return (
      <List>
        {items.map((item, index) => {
          const language = /^\*\*(Java|Python):\*\*/.exec(item)?.[1];
          if (track && language && language !== track) return null;
          return <li key={index}>{paragraph(item)}</li>;
        })}
      </List>
    );
  }
  return paragraph(text);
}

export function Handout({
  step,
  track,
}: {
  step: { level: Level; time: string; title: string };
  track: Track;
}) {
  const path = days[step.level].path;
  const source = handouts[`../../../${path}`];
  const part = source
    ?.replace(/\r\n/g, "\n")
    .split(/^#{2,3} /m)
    .find((block) => block.startsWith(`${step.time} `));
  const [heading, ...blocks] = part?.trim().split(/\n\n+/) ?? [];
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
        <div className="sheet handout-body">
          {blocks.map((text, index) => (
            <Block key={index} text={text} track={track} />
          ))}
        </div>
      ) : (
        <p role="alert">Section unavailable. Open the handout at {step.time} in VS Code.</p>
      )}
    </article>
  );
}
