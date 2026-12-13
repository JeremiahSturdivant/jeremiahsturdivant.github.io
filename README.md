# Jeremiah Sturdivant

[Academic site](https://jeremiahsturdivant.github.io/) · [Papers and notes](https://jeremiahsturdivant.github.io/#writing) · [Election City](https://jeremiahsturdivant.github.io/#city) · [Data Lab](https://jeremiahsturdivant.github.io/#lab)

## Upload a finished paper

1. [Open PDF upload](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/papers) while signed in to GitHub. Drop a PDF into the uploader. Use a descriptive filename such as `Who Gets a Hearing.pdf`. The filename becomes the title.
2. Choose **Commit changes** on the main branch. The PDF and its revision history will be public. Remove private details before committing.
3. After [GitHub Pages deploys](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/actions), the paper appears above the examples. Readers can find it by title and open the PDF. To revise a paper without breaking its link, replace the file using exactly the same path.

## Publish a note or introduce a paper

[Create a Markdown file](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/new/main/_papers) named something like `who-gets-a-hearing.md`. You can also [upload an existing Markdown file](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/_papers). Start with this template and replace the example text and date.

```markdown
---
title: "Who gets a hearing?"
date: 2026-12-13
kind: Note
topic: Public policy
summary: "How can we measure access to an appeal?"
---

Write the introduction here.

## A question for readers

What would count as evidence?
```

Choose **Commit changes**. The example filename produces `/writing/who-gets-a-hearing/`. Keep the filename when editing. Markdown posts are searchable by title, topic, summary and the opening 1,800 words. Use `kind: Paper` or `kind: Interactive` to change the filter.

To pair a post with an uploaded PDF, add `pdf: "/papers/Who Gets a Hearing.pdf"` above the second line of dashes. Use the exact filename including spaces. The archive will show one entry, and the post will link to the full PDF. Text inside a PDF is not indexed.

## Include an interactive figure

Paste a Markdown table into a post. Leave a blank line before it and put the marker directly below the last row.

```markdown
| Group | Responses | Share |
| --- | ---: | ---: |
| A | 24 | 60% |
| B | 16 | 40% |
{: .chart}
```

The first column holds the labels. Use one unit per numeric column. Readers can select the measure, sort the bars or inspect the original table. Include your data source and assumptions in the post.

These two blocks embed the hypothetical district and backlog models. Leave a blank line above and below each block.

```html
<div data-figure="districts"></div>

<div data-figure="backlog"></div>
```

Link directly to the 3D simulation with `[Explore Election City](/#city)`. The three sample posts have `demo: true` so they carry example labels and omit personal author credit and scholarly citation metadata. Remove that field for original work.

## Maintaining the site

GitHub Pages builds `catalog.json` and renders the Markdown collection with Jekyll from the repository root. Uploading PDFs and posts requires no local software or build steps. The old [publishing link](https://jeremiahsturdivant.github.io/write.html) also offers a draft download if one is still in that browser on this domain.

For design or code changes, edit `_src/`. React and TypeScript power the site. D3 draws the charts and linework and calculates the globe’s great-circle paths. Three.js renders the globe and Election City. Drag the globe, use its arrow keys, or tap it to turn it. With reduced motion enabled it starts at rest. Without WebGL the globe uses a still image and the election uses a keyboard-accessible grid.

The sun and moon controls set the appearance for the whole site. The first visit follows the device setting. Later visits use the choice saved in the browser. The build includes `_src/theme.js` in each HTML head so the correct colors appear before React loads.

With Node 22 or newer, run `npm ci` and `npm run build` from the repository root. Commit the source and generated `index.html`, `write.html`, `_layouts/paper.html` and `assets/build/` together. The homepage is pre-rendered, and the scripts and fonts are served locally. There are no client-side tokens or analytics. The site uses Newsreader for headings and articles and Geist for the interface. Font licenses are in `fonts/`. The [Taste](https://www.tasteskill.dev/) motion layer and number animation are covered by `assets/taste-skill-LICENSE.txt`.

The globe uses a local equirectangular land mask in `assets/land.png`, projected with D3 from [Natural Earth](https://www.naturalearthdata.com/) land outlines via [world-atlas](https://github.com/topojson/world-atlas) at 1:50m. The arc endpoints are illustrative. They represent no measured activity. The two `assets/earth-*.webp` images show the same globe in its initial orientation in each theme. Refresh them and the social preview `share.jpg` if the artwork changes.
