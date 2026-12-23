import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { Handout } from "./Handout";

it.each(["Java", "Python"] as const)("offers one clean %s prompt for the shared rules step", (track) => {
  const html = renderToStaticMarkup(
    <Handout step={{ level: 2, time: "10:58", title: "Rules" }} track={track} />,
  );
  const prompts = [...html.matchAll(/<span>(Create [^<]+)<\/span>/g)];
  expect(prompts).toHaveLength(1);
  const line = prompts[0]?.[1];
  expect(line).toContain(`${track.toLowerCase()}.instructions.md`);
  expect(line).toContain("typescript.instructions.md");
  expect(line).not.toMatch(/[`*\n]|\s{2}|Done when/);
  expect(html).toContain('aria-label="Copy prompt"');
});

it("keeps the YAML block separate from the prompt and formats bold text and code", () => {
  const html = renderToStaticMarkup(
    <Handout step={{ level: 3, time: "9:52", title: "Handoff" }} track="Java" />,
  );
  expect(html).toContain("<strong>Prompt:</strong>");
  expect(html).toContain("<code>chat.agentHost.handoffs.enabled</code>");
  expect(html).toContain('aria-label="Copy prompt"');
  expect(html).toContain('aria-label="Copy handoffs"');
  expect(html).toContain(
    "<pre><code>handoffs:\n  - label: Write tests for these findings\n    agent: Test Writer\n    prompt: Write tests for each finding above.</code></pre>",
  );
  expect(html).not.toMatch(/\*\*|`/);
});

it("formats the pipeline schedule as six steps without copying instructions outside the prompt", () => {
  const html = renderToStaticMarkup(
    <Handout step={{ level: 3, time: "10:40", title: "Pipeline" }} track="Python" />,
  );
  expect(html.match(/<li>/g)).toHaveLength(6);
  expect(html).toContain("<strong>to your fork&#x27;s <code>main</code></strong>");
  expect(html).toMatch(
    /<span>Extend [^<\n]+Run the XML check first so a bad feed fails fast\.[^<\n]+Do not commit or push\.<\/span>/,
  );
  expect(html).not.toMatch(/\*\*|`/);
});
