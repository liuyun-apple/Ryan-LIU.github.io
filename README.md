# Yunxiang Liu · Personal homepage, style 3

A complete one page portfolio built in the bold creative direction: warm black surfaces, a burnt orange accent, oversized display type and a layered hero composition.

## Files

- `index.html`: the homepage
- `legal.html`: privacy and terms
- `404.html`: branded not found page
- `assets/styles.css`: design tokens, components and responsive rules
- `assets/app.js`: parallax, reveals, mobile menu, scroll spy and email copy
- `assets/favicon.svg`: monochrome mark
- `assets/og-image.png`: social sharing image

## Preview

Open `index.html` in a browser. No build step and no external dependencies are required.

## Design system

The stylesheet keeps the two layer color model from the Figma designer skill:

- `Core Colors`: raw palette values
- `Color System`: semantic roles such as `Surface`, `Border`, `Text` and `Action`

Spacing uses the fixed scale 0, 2, 4, 8, 12, 16, 24, 32, 40, 48, 64, 80 and 96. Radius uses the fixed scale 0, 2, 4, 6, 8, 12, 16, 24 and full. Text styles are named `heading`, `title`, `body`, `button` and `caption` classes.

The dark mode is the shipped style. A full light mode token set is included under `[data-theme="light"]` for future use.

## Motion

- Parallax layers are moved only with `transform: translate3d(...)` and optional rotation.
- Section reveals use `opacity` and `transform` through `IntersectionObserver`.
- The tagline lights one word at a time as each word crosses a trigger line.
- The mobile menu animates with `transform` and `opacity`, then locks scroll.
- Button hover and press feedback use `transform` and color only.
- No width, height, top or left values are animated.

Under `prefers-reduced-motion: reduce`, parallax is disabled, reveals are shown immediately, tagline words are fully lit and transitions are reduced to nearly zero.

## Notes

The page uses system font fallbacks for preview. Swap `--font-display` and `--font-body` to hosted Bahnschrift licensed files and Manrope or Geist for production if needed.

The Figma MCP was not exposed in this session, so the Figma designer rules were applied to the code token layer and component styles instead of a Figma file.
