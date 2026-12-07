import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { flavorList, theme } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function assertBalancedBraces(css, label) {
  let depth = 0;
  for (const ch of css) {
    if (ch === "{") depth++;
    else if (ch === "}") depth--;
    assert.ok(depth >= 0, `${label}: unmatched closing brace`);
  }
  assert.equal(depth, 0, `${label}: unclosed brace`);
}

function assertValidCssCommon(css, label) {
  assert.doesNotMatch(css, /\b(undefined|null|NaN)\b/, `${label} contains invalid literal`);
  assertBalancedBraces(css, label);

  const requiredSelectors = [
    ".hljs",
    ".hljs-comment",
    ".hljs-keyword",
    ".hljs-title.function_",
    ".hljs-params",
    ".hljs-type",
    ".hljs-built_in",
    ".hljs-string",
    ".hljs-regexp",
    ".hljs-number",
    ".hljs-property",
    ".hljs-attr",
    ".hljs-operator",
    ".hljs-punctuation",
    ".hljs-variable",
    ".hljs-name",
    ".hljs-meta",
    ".hljs-section",
    ".hljs-link",
    ".hljs-addition",
    ".hljs-deletion",
  ];
  for (const sel of requiredSelectors) {
    assert.ok(css.includes(sel), `${label}: missing selector ${sel}`);
  }

  // Every hex literal in CSS must be valid 6-digit hex
  for (const m of css.matchAll(/#[0-9a-zA-Z]+/g)) {
    assert.match(m[0], /^#[0-9a-f]{6}$/i, `${label}: invalid hex ${m[0]}`);
  }

  // Nebruma style defaults: comments italic, keywords italic, params italic, functions NOT bold
  assert.match(css, /\.hljs-comment[\s\S]*?font-style:\s*italic/);
  assert.match(css, /\.hljs-keyword[\s\S]*?font-style:\s*italic/);
  assert.match(css, /\.hljs-params\s*\{[^}]*font-style:\s*italic/);
  assert.match(css, /\.hljs-title\.function_[\s\S]*?font-weight:\s*normal/);
}

for (const f of flavorList) {
  test(`highlight.js themes/${theme.id}-${f.id}.css is valid and matches palette`, () => {
    const file = join(root, "themes", `${theme.id}-${f.id}.css`);
    const css = readFileSync(file, "utf8");
    assertValidCssCommon(css, `${theme.id}-${f.id}.css`);
    assert.ok(css.includes(f.colors.base), "missing flavour background colour");
    assert.ok(css.includes(f.colors.text), "missing flavour foreground colour");
  });
}

test(`highlight.js themes/${theme.id}.css supports auto prefers-color-scheme and data-nebruma overrides`, () => {
  const css = readFileSync(join(root, "themes", `${theme.id}.css`), "utf8");
  assertValidCssCommon(css, `${theme.id}.css`);
  assert.match(css, /@media\s*\(prefers-color-scheme:\s*light\)/);
  assert.ok(css.includes('[data-nebruma="light"]'));
  assert.ok(css.includes('[data-nebruma="dark"]'));
  for (const f of flavorList) {
    assert.ok(css.includes(f.colors.base), `auto css missing ${f.id} base`);
    assert.ok(css.includes(f.colors.text), `auto css missing ${f.id} text`);
  }
});
