import { useEffect, useState } from "react";

const STORAGE_KEY = "portfolio-theme";

type Theme = "fun" | "posh";

/**
 * Fixed, site-wide toggle between the two visual registers. The actual
 * token values live in app/styles/theme.css under [data-theme="fun"] and
 * [data-theme="posh"]; this component only sets/reads the attribute + storage.
 */
export default function ThemeToggle() {
  // Start "fun" to match SSR output; root.tsx's inline script already
  // corrected the DOM attribute pre-hydration, so read it back on mount.
  const [theme, setTheme] = useState<Theme>("fun");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "posh" ? "posh" : "fun");
  }, []);

  const toggle = () => {
    const next: Theme = theme === "posh" ? "fun" : "posh";
    setTheme(next);
    if (next === "posh") {
      document.documentElement.setAttribute("data-theme", "posh");
    } else {
      document.documentElement.setAttribute("data-theme", "fun");
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* private mode / storage disabled — theme still applies for this load */
    }
  };

  // Label names the action, not the current state: from cyber, the button
  // offers to go "Elegant"; from posh, it offers to go back to "Fun" (the
  // original vivid style).
  const label = theme === "posh" ? "Fun" : "Elegant";

  // No aria-pressed: the label already names the action ("Elegant"/"Fun"),
  // not a persisted state, so a pressed/unpressed announcement would say the
  // opposite of what the label reads.
  return (
    <button type="button" className="theme-toggle" onClick={toggle}>
      <span className="theme-toggle-dot" aria-hidden="true" />
      {label} mode
    </button>
  );
}
