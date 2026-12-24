import { StrictMode, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Board } from "./Board";
import { Feed } from "./Feed";
import { Home } from "./Home";
import { Kit } from "./Kit";
import { ThemePicker } from "./ThemePicker";
import { Icon } from "./ui";

const pages = [
  ["home", "Home"],
  ["board", "Case board"],
  ["feed", "Feed inspector"],
  ["kit", "Kit tracker"],
] as const;

function App() {
  const [route, setRoute] = useState(location.hash);
  const main = useRef<HTMLElement>(null);
  const [path, section] = route.slice(1).split("/");
  const [page, label] = pages.find(([name]) => name === path) ?? pages[0];

  useEffect(() => {
    const change = () => {
      setRoute(location.hash);
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    document.title = `${label} | Case desk`;
  }, [label]);

  return (
    <div className="desk">
      <a
        className="skip"
        href="#content"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        Skip to content
      </a>
      <aside className="rail">
        <a className="brand" href="#home" aria-label="Case desk home">
          <svg viewBox="0 0 40 40" width="37" height="37" aria-hidden="true">
            <path
              d="M2 9 19 2l18 7-17 8zM2 15l18 8 17-8v6l-17 8-18-8zM2 26l18 8 17-8v5l-17 8-18-8z"
              fill="currentColor"
            />
          </svg>
          Case desk
        </a>
        <nav aria-label="Workspace">
          <div className="eyebrow">Workspace</div>
          {pages.map(([name, text]) => (
            <a key={name} aria-current={name === page ? "page" : undefined} href={`#${name}`}>
              <Icon name={name} />
              {text}
            </a>
          ))}
        </nav>
        <div className="training">
          <Icon name="shield" size={23} />
          <span>
            Training only<small>Synthetic data</small>
          </span>
        </div>
      </aside>
      <div className="workspace">
        <header className="mast">
          <div>
            Prior Authorization Tracker{" "}
            <span className="crumb">
              / <b>{label}</b>
            </span>
          </div>
          <ThemePicker />
        </header>
        <main ref={main} tabIndex={-1} id="content" className={`page ${page}`}>
          {page === "home" && <Home />}
          {page === "board" && <Board />}
          {page === "feed" && <Feed />}
          {page === "kit" && <Kit section={section} />}
        </main>
      </div>
    </div>
  );
}

const root = document.getElementById("root");
if (!root) throw new Error("Case desk needs a root element.");
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
