// Generates highlight.js CSS themes (nebruma-dark.css, nebruma-light.css, and auto nebruma.css).
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { theme, flavorList, darkFlavor, lightFlavor, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

/** Map one flavour to the semantic token table used across highlight.js rules. */
function tokens(f) {
  const c = f.colors;
  const x = f.syntax;
  const s = f.state;
  const tint = (hex, ratio) => mix(c.base, hex, ratio);
  return {
    bg: c.base,
    fg: c.text,
    bright: c.bright,
    sel: c.sel,
    lineNr: f.ui.line_nr,
    comment: x.comment,
    keyword: x.keyword,
    control: x.control,
    flow: x.flow,
    exception: x.exception,
    func: x.function,
    type: x.type,
    param: x.param,
    string: x.string,
    escape: x.escape,
    number: x.number,
    constant: x.constant,
    property: x.property,
    builtin: x.builtin,
    operator: x.operator,
    punct: x.punct,
    variable: x.variable,
    tag: x.tag,
    attr: x.attr,
    meta: x.meta,
    heading: x.heading,
    link: x.link,
    code: c.flare,
    formula: c.sun,
    added: s.added,
    addedBg: tint(s.added, 0.14),
    removed: s.removed,
    removedBg: tint(s.removed, 0.15),
  };
}

/** Shared highlight.js CSS ruleset, parameterised by a lookup function `v(key)`. */
function rules(v) {
  return `pre code.hljs {
  display: block;
  overflow-x: auto;
  padding: 1em;
}

code.hljs {
  padding: 3px 5px;
}

.hljs {
  color: ${v("fg")};
  background: ${v("bg")};
}

.hljs::selection,
.hljs ::selection {
  background: ${v("sel")};
}

/* Comments (italic) */
.hljs-comment,
.hljs-quote {
  color: ${v("comment")};
  font-style: italic;
}

/* Declaration keywords (italic) */
.hljs-keyword,
.hljs-meta .hljs-keyword {
  color: ${v("keyword")};
  font-style: italic;
}

/* Functions & methods (upright, not bold) */
.hljs-title,
.hljs-title.function_,
.hljs-title.function_.invoke__,
.hljs-function .hljs-title {
  color: ${v("func")};
  font-weight: normal;
}

/* Parameters (italic) */
.hljs-params {
  color: ${v("param")};
  font-style: italic;
}

/* Types, classes & constructors */
.hljs-type,
.hljs-title.class_,
.hljs-title.class_.inherited__,
.hljs-class .hljs-title {
  color: ${v("type")};
}

/* Built-ins & language variables */
.hljs-built_in,
.hljs-variable.language_ {
  color: ${v("builtin")};
}

/* Strings */
.hljs-string,
.hljs-meta .hljs-string {
  color: ${v("string")};
}

/* Escapes, regex & template substitutions */
.hljs-char.escape_,
.hljs-regexp,
.hljs-subst {
  color: ${v("escape")};
}

/* Numbers & literals */
.hljs-number,
.hljs-literal {
  color: ${v("number")};
}

/* Constants, symbols & list bullets */
.hljs-variable.constant_,
.hljs-symbol,
.hljs-bullet {
  color: ${v("constant")};
}

/* Properties & CSS attributes */
.hljs-property,
.hljs-attribute {
  color: ${v("property")};
}

/* Tag attributes (italic) */
.hljs-attr {
  color: ${v("attr")};
  font-style: italic;
}

/* Operators & punctuation */
.hljs-operator {
  color: ${v("operator")};
}

.hljs-punctuation,
.hljs-tag {
  color: ${v("punct")};
}

/* Variables */
.hljs-variable {
  color: ${v("variable")};
}

/* HTML, XML & CSS tags */
.hljs-name,
.hljs-selector-tag {
  color: ${v("tag")};
}

/* CSS selectors */
.hljs-selector-id,
.hljs-selector-class,
.hljs-selector-attr {
  color: ${v("attr")};
}

.hljs-selector-pseudo {
  color: ${v("meta")};
}

/* Metadata, annotations, doctags & templates */
.hljs-meta,
.hljs-doctag,
.hljs-template-tag,
.hljs-template-variable {
  color: ${v("meta")};
}

/* Markup */
.hljs-section {
  color: ${v("heading")};
  font-weight: bold;
}

.hljs-link {
  color: ${v("link")};
  text-decoration: underline;
}

.hljs-code {
  color: ${v("code")};
}

.hljs-formula {
  color: ${v("formula")};
}

.hljs-emphasis {
  font-style: italic;
}

.hljs-strong {
  color: ${v("bright")};
  font-weight: bold;
}

/* Diff */
.hljs-addition {
  color: ${v("added")};
  background-color: ${v("addedBg")};
}

.hljs-deletion {
  color: ${v("removed")};
  background-color: ${v("removedBg")};
}

/* Optional line-number plugin support */
.hljs-ln-numbers {
  color: ${v("lineNr")};
}
`;
}

function buildStaticCss(f) {
  const t = tokens(f);
  return `/* ${theme.name} ${f.name} for highlight.js — generated from @nebruma/palette v${version} */\n\n${rules((k) => t[k])}`;
}

function varBlock(t, indent = "  ") {
  return Object.entries(t)
    .map(([k, val]) => `${indent}--nebruma-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}: ${val};`)
    .join("\n");
}

function buildAutoCss() {
  const darkVars = varBlock(tokens(darkFlavor));
  const lightVars = varBlock(tokens(lightFlavor));
  const lightMediaVars = varBlock(tokens(lightFlavor), "    ");
  const cssVar = (k) => `var(--nebruma-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())})`;

  return `/* ${theme.name} (auto dark/light) for highlight.js — generated from @nebruma/palette v${version} */

:root,
[data-nebruma="dark"] {
${darkVars}
}

@media (prefers-color-scheme: light) {
  :root:not([data-nebruma="dark"]) {
${lightMediaVars}
  }
}

[data-nebruma="light"] {
${lightVars}
}

${rules(cssVar)}`;
}

mkdirSync(join(root, "themes"), { recursive: true });
for (const f of flavorList) {
  const file = `${theme.id}-${f.id}.css`;
  writeFileSync(join(root, "themes", file), buildStaticCss(f));
  console.log(`highlightjs: wrote themes/${file} (palette v${version})`);
}
writeFileSync(join(root, "themes", `${theme.id}.css`), buildAutoCss());
console.log(`highlightjs: wrote themes/${theme.id}.css (auto dark/light, palette v${version})`);
