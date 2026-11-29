import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const [themeCss, rootTsx, toggleTsx] = await Promise.all([
  readFile(new URL("../app/styles/theme.css", import.meta.url), "utf8"),
  readFile(new URL("../app/root.tsx", import.meta.url), "utf8"),
  readFile(
    new URL("../app/components/ThemeToggle.tsx", import.meta.url),
    "utf8",
  ),
]);

test("fun is an explicit register with the existing accessible cyberpunk tokens", () => {
  assert.match(themeCss, /:root,\s*\[data-theme="fun"\]\s*\{/);
  assert.match(themeCss, /--page-bg:\s*#0a0910/);
  assert.match(themeCss, /--ink:\s*#e8e8f0/);
  assert.match(themeCss, /--accent:\s*#00ffaa/);
  assert.match(themeCss, /--accent-2:\s*#ff4fd8/);
});

test("posh remains a separate override register", () => {
  const poshBlock = themeCss.match(/\[data-theme="posh"\]\s*\{([^}]+)\}/)?.[1];
  assert.ok(poshBlock, "expected a posh token block");
  assert.match(poshBlock, /--page-bg:\s*#faf7f2/);
  assert.match(poshBlock, /--accent:\s*#a68a4b/);
  assert.match(poshBlock, /--font-body:\s*"Utopia Serif"/);
});

test("prepaint and toggle explicitly stamp and persist both registers", () => {
  assert.match(rootTsx, /setAttribute\("data-theme", "fun"\)/);
  assert.match(rootTsx, /stored === "posh"/);
  assert.match(toggleTsx, /type Theme = "fun" \| "posh"/);
  assert.match(toggleTsx, /theme === "posh" \? "fun" : "posh"/);
  assert.match(toggleTsx, /setAttribute\("data-theme", "fun"\)/);
  assert.match(toggleTsx, /setItem\(STORAGE_KEY, next\)/);
  assert.doesNotMatch(toggleTsx, /removeAttribute\("data-theme"\)/);
});
