# Jeremiah Sturdivant’s portfolio

Use Hallmark for design and review. Keep the cover playful and the writing easy to read.

## System

The cover pairs a cutout nameplate with an interactive globe. Its Denton marker leads directly to the child poverty comparison. The navigation, glass controls, red accents and dark background continue through the paper index, Data Lab, map and article pages.

- Use the red, black and white palette of Persona 5. Keep the artwork original.
- Reserve the cutout lettering for Jeremiah’s name. Use P5Hatty for display headings and prominent controls, Geist for interface text and Newsreader for sustained reading.
- Follow the personal-use terms in `fonts/persona-fonts.txt`. Keep symbols and accented letters readable with the fallback faces.
- Use real data for covers and chart graphics. Tie each example in an article to its source paragraph.

## Tokens

Edit `_src/tokens.css` to change the shared colors, typography, spacing and timings. The primary roles are shown below.

```css
:root {
  --color-paper: oklch(14.8% .006 304);
  --color-paper-2: oklch(18.3% .006 314);
  --color-paper-3: oklch(22% .007 328);
  --color-ink: oklch(98.3% .007 72);
  --color-ink-2: oklch(89% .005 18);
  --color-muted: oklch(79% .007 29);
  --color-rule: oklch(87% .01 20 / .22);
  --color-accent: oklch(58.6% .241 29);
  --color-accent-ink: var(--color-ink);
  --color-focus: oklch(96% .07 82);
  --radius-card: 24px;
  --radius-pill: 999px;
}
```

## Controls and motion

Use a deeper red behind light button labels. Use a solid dark backing behind small text near the red artwork. Keep primary and secondary controls 52px tall on desktop and 48px on phones. Support touch, keyboard and visible focus.

The cover settles once. With reduced motion, start the globe at rest and disable the entry effect, pointer reflections and click sparks. Keep the still globe and its link available when WebGL fails. Use CSS blur where browsers lack SVG backdrop filters.

## Reading and printing

Keep category labels below titles. Preserve submitted writing, figures, tables, references, data files and paired PDFs. Print on white with every original figure visible. The screen theme stays dark regardless of OS preference.

## Exports

The shared stylesheet is `_src/site.css`. The build bundles it with the tokens for every route.
