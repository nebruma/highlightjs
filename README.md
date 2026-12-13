<p align="center">
  <img src="https://raw.githubusercontent.com/nebruma/.github/main/assets/logo.svg" width="96" alt="Nebruma logo" />
</p>

# Nebruma for highlight.js

A dark, vibrant space colour scheme for [highlight.js](https://highlightjs.org), generated from [`@nebruma/palette`](https://github.com/nebruma/palette). Includes standalone dark and light stylesheets plus an adaptive stylesheet that responds to `prefers-color-scheme` and `data-nebruma` overrides.

| Flavour | Appearance | Stylesheet |
| --- | --- | --- |
| **Nebruma Dark** | dark | [`themes/nebruma-dark.css`](themes/nebruma-dark.css) |
| **Nebruma Light** | light | [`themes/nebruma-light.css`](themes/nebruma-light.css) |
| **Nebruma (Auto)** | dark / light | [`themes/nebruma.css`](themes/nebruma.css) |

## Install

Install the package with npm and import the adaptive stylesheet in your bundler.

```sh
npm install @nebruma/highlightjs
```

```js
import "@nebruma/highlightjs";
```

For a fixed theme, use `@nebruma/highlightjs/dark` or `@nebruma/highlightjs/light` instead.

For plain HTML, copy the `themes/` directory and link the stylesheet in your document head.

```html
<!-- Automatic dark/light switching (respects prefers-color-scheme) -->
<link rel="stylesheet" href="themes/nebruma.css" />

<!-- Or force a single flavour -->
<!-- <link rel="stylesheet" href="themes/nebruma-dark.css" /> -->
<!-- <link rel="stylesheet" href="themes/nebruma-light.css" /> -->
```

When using `themes/nebruma.css`, you can override the active flavour on `<html>` (or any wrapper element) with `data-nebruma="dark"` or `data-nebruma="light"`.

## Develop

```sh
npm install
npm run build   # regenerate themes/*.css from @nebruma/palette
npm test        # validate CSS structure, selectors, hex colours and style defaults
```

## Licence

MIT
