import { describe, expect, it } from "vitest";
import { days, hintDetail, setupMessages, trackLabel } from "./hints";

describe("setup panel", () => {
  it("keeps the two handouts' hints in teaching order", () => {
    expect(days[2].hints.map((hint) => hint.heading)).toEqual([
      "Step 1 · Repo-wide rules",
      "Step 2 · Rules by file type",
      "Step 3 · The add-endpoint skill",
      "Step 4 · Verify in a fresh chat",
      "Two rules disagree?",
      "Stretch · XML rule",
    ]);
    expect(days[3].hints.map((hint) => hint.heading)).toEqual([
      "Reviewer · Read-only",
      "Handoff · Test Writer",
      "Approvals",
      "One big ask",
      "Budget",
      "Pipeline · Extend the build",
      "Pipeline · No check showing?",
      "Pipeline · Break it on purpose",
      "Make it required",
    ]);
  });

  it.each([2, 3] as const)("copies just the commands for Level %i", (level) => {
    const lines = setupMessages(level);
    expect(lines.map(({ intro, prompt }) => `${intro} ${prompt}`)).toEqual([
      "App stopped? Ask Lab Setup: Restart my app",
      `Fell behind? Save your work, then at 9:00 ask Lab Setup: Set me up for Level ${level}.`,
    ]);
    expect(lines.map((line) => line.prompt)).toEqual(["Restart my app", `Set me up for Level ${level}.`]);
  });

  it("does not guess the track when the API is unavailable", () => {
    expect(trackLabel("java")).toBe("Java track");
    expect(trackLabel("python")).toBe("Python track");
    expect(trackLabel()).toBe("your track");
    expect(trackLabel("unknown")).toBe("your track");
  });

  it("chooses only the running track's detail and labels both when the track is unknown", () => {
    const details = [...days[2].hints, ...days[3].hints].map((hint) => hint.detail);
    const java = details.map((detail) => hintDetail(detail, "java")).join("\n");
    const python = details.map((detail) => hintDetail(detail, "python")).join("\n");
    expect(java).toContain("LoggerFactory");
    expect(java).not.toMatch(/pytest|api-python/);
    expect(python).toContain("logging.getLogger");
    expect(python).toContain("api-python/**/*.py");
    expect(python).not.toMatch(/JUnit|SLF4J|FeedSchemaTest/);
    expect(python.match(/python -m pytest -q/g)).toHaveLength(4);
    for (const detail of details) {
      const both = hintDetail(detail, "unknown");
      if (typeof detail === "string") expect(both).toBe(detail);
      else expect(both).toBe(`Java: ${detail.java}\nPython: ${detail.python}`);
    }
  });
});
