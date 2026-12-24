import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { ThemePicker } from "./ThemePicker";

afterEach(() => vi.unstubAllGlobals());

it.each([
  ["light", "light"],
  ["dark", "dark"],
  [undefined, "system"],
  ["unrecognized", "system"],
])("uses an initial value of %s to select only the %s theme", (initial, selected) => {
  vi.stubGlobal("document", { documentElement: { dataset: { theme: initial } } });
  const html = renderToStaticMarkup(<ThemePicker />);
  const checked = html.match(/<input [^>]*\bchecked\b[^>]*>/g);
  expect(checked).toHaveLength(1);
  expect(checked?.[0]).toContain(`value="${selected}"`);
});
