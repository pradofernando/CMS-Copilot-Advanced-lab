import { useEffect, useLayoutEffect, useState } from "react";
import { Icon, preference } from "./ui";

const options = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "system", label: "System", icon: "monitor" },
] as const;

function themeChoice(value: string | null | undefined) {
  return value === "light" || value === "dark" ? value : "system";
}

export function ThemePicker() {
  const [theme, setTheme] = useState(() => themeChoice(document.documentElement.dataset.theme));

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    function sync(event: StorageEvent) {
      if ((event.key === "desk-theme" || event.key === null) && event.storageArea === localStorage) {
        setTheme(themeChoice(event.newValue));
      }
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  return (
    <fieldset className="theme-picker">
      <legend className="sr-only">Color theme</legend>
      {options.map(({ value, label, icon }) => (
        <label
          key={value}
          title={value === "system" ? "Follow your device’s color setting" : `${label} mode`}
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={theme === value}
            onChange={() => {
              setTheme(value);
              preference("desk-theme", value);
            }}
          />
          <span>
            <Icon name={icon} size={17} />
            {label}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
