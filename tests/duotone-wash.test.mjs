import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (p) => readFile(new URL(p, import.meta.url), "utf8");
const [indexCss, themeCss] = await Promise.all([
  read("../app/styles/index.css"),
  read("../app/styles/theme.css"),
]);

const block = indexCss.match(/\n\.page-container\s*\{([^}]+)\}/)?.[1] ?? "";

test(".page-container carries the 6% accent/accent-2 duotone wash", () => {
  assert.match(
    block,
    /background-image:\s*linear-gradient\(\s*135deg,\s*color-mix\(in srgb, var\(--accent\) 6%, transparent\),\s*color-mix\(in srgb, var\(--accent-2\) 6%, transparent\)\s*\)/,
  );
  assert.match(block, /background-color:\s*var\(--page-bg\)/);
});

// --- contrast: wash is a 6% tint over the solid bg; ink must not lose ratio.
const lin = (c) => {
  c /= 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (bg, fg, a) => bg.map((v, i) => v * (1 - a) + fg[i] * a);

function token(css, scope, name) {
  const re =
    scope === "fun"
      ? new RegExp(`:root\\s*\\{[^}]*?${name}:\\s*(#[0-9a-fA-F]{6})`)
      : new RegExp(`\\[data-theme="posh"\\]\\s*\\{[^}]*?${name}:\\s*(#[0-9a-fA-F]{6})`);
  const m = css.match(re) ?? (scope === "fun" && css.match(new RegExp(`\\[data-theme="fun"\\]\\s*\\{[^}]*?${name}:\\s*(#[0-9a-fA-F]{6})`)));
  assert.ok(m, `${scope} ${name}`);
  return hex(m[1]);
}

for (const scope of ["fun", "posh"]) {
  test(`${scope}: ink/background ratio with wash stays AAA and within 10% of un-washed`, () => {
    const bg = token(themeCss, scope, "--page-bg");
    const ink = token(themeCss, scope, "--ink");
    const a1 = token(themeCss, scope, "--accent");
    const a2 = token(themeCss, scope, "--accent-2");
    const base = ratio(ink, bg);
    // worst case over the gradient: either end of the wash
    const worst = Math.min(
      ratio(ink, mix(bg, a1, 0.06)),
      ratio(ink, mix(bg, a2, 0.06)),
    );
    // A tint necessarily moves the bg a little, so the ratio cannot stay
    // strictly >= the un-washed one. Guard: stay AAA (7:1) and lose <10%.
    assert.ok(worst >= 7, `worst ${worst.toFixed(2)} < 7 (AAA)`);
    assert.ok(worst >= base * 0.9, `worst ${worst.toFixed(2)} vs base ${base.toFixed(2)}`);
    console.log(`${scope}: base ${base.toFixed(2)}:1, worst with wash ${worst.toFixed(2)}:1`);
  });
}
