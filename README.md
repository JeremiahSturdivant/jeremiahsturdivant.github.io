# Jeremiah Sturdivant

[Academic site](https://jeremiahsturdivant.github.io/) · [Papers and notes](https://jeremiahsturdivant.github.io/#writing) · [Data Lab](https://jeremiahsturdivant.github.io/#lab)

## Preserve submitted work

Keep every submitted word, heading, caption, table, original figure, and reference intact. Make visual changes only. Pair each interactive chart with the paragraph that discusses those figures. A **Show original figures** control reveals the submitted charts in place. Keep the original figures visible in print and without JavaScript. Check the HTML and PDF against the submission before release.

Only include work Jeremiah has chosen to share. Keep the editable documents and complete workbooks outside the repository. Attribute the rows behind each chart in the downloadable CSV.

## Upload a finished paper

1. [Open PDF upload](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/papers) while signed in to GitHub. Drop a PDF into the uploader. Use a descriptive filename such as `Who Gets a Hearing.pdf`. The filename becomes the title.
2. Choose **Commit changes** on the main branch. The PDF and its revision history will be public. Check that the selected document is suitable for public release before committing.
3. After [GitHub Pages deploys](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/actions), the paper appears in Papers & notes. Readers can find it by title and open the PDF. To revise a paper without breaking its link, replace the file using exactly the same path.

## Publish a note or introduce a paper

[Create a Markdown file](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/new/main/_papers) named something like `who-gets-a-hearing.md`. You can also [upload an existing Markdown file](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/_papers). Start with this template and replace the example text and date.

```markdown
---
title: "Who gets a hearing?"
date: 2026-12-13
kind: Note
origin: Independent
interactive: false
topic: Public policy
summary: "How can we measure access to an appeal?"
---

Write the introduction here.

## A question for readers

What would count as evidence?
```

Choose **Commit changes**. The example filename produces `/writing/who-gets-a-hearing/`. Keep the filename when editing. Markdown posts are searchable by title, topic, summary and the opening 1,800 words. Choose the format and origin independently.

| Field | How to use it |
| --- | --- |
| `kind` | Use `Paper`, `Essay`, or `Note`. A standalone `Interactive` also works. |
| `origin` | Use `Coursework` for a class assignment or `Independent` for self-directed work. |
| `interactive` | Set to `true` to list the entry under Interactive as well as its primary format. |
| `undated` | Set to `true` and omit `date` when a source has no date. |
| `csv` | Give the public path to a credited dataset, such as `/assets/data/texas-child-poverty.csv`. |

An unaccompanied PDF is a Paper with no assigned origin. Pair it with a post to identify its origin. The filter buttons stay visible when their categories are empty.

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

## How the coursework figures work

The two submitted articles use HTML in the Jekyll collection to preserve punctuation, table structure and source links. Their front matter contains the title, submitted credit lines, an excerpt for search and sharing, and the PDF and CSV paths. Each `.visual[data-figure]` contains the original embedded PNG. To pair a chart with a passage, give its paragraph a unique `id` and a `data-example` attribute. Register that ID in `_src/Passages.tsx`. The reader adds a separate chart beside the paragraph on wide screens and directly after it below 1000 pixels. Keep the original figures in order and together in the HTML. The reader groups them under one disclosure. The Data Lab keeps broader filters and links to the matching analysis. The CSV downloads in `assets/data/` are the chart inputs at build time. Rebuild the site after updating those data files.

- [Child Poverty Across Five Texas Counties](https://jeremiahsturdivant.github.io/writing/child-poverty-across-five-texas-counties/) uses the 30 rates in Table 1 from Texas KIDS COUNT at Every Texan. 2018–2022 gaps subtract the Texas rate from each county rate in percentage points. The statewide charts use the Texas rates from that file and 39 rows from nine other cited workbooks in `assets/data/texas-indicators.csv`. The sparklines break at missing years. Published rates use the precision of the submission. The 2022 comparison includes only the three groups discussed in the text. The [US Atlas](https://github.com/topojson/us-atlas) 3.0.1 county outlines come from the U.S. Census Bureau. The Texas geometry in `_src/texas.json` was projected with D3 Albers using parallels 27° and 35° and a central meridian of 100° W. See `assets/us-atlas-LICENSE.txt`.
- [The Future of Plastic Surgery](https://jeremiahsturdivant.github.io/writing/the-future-of-plastic-surgery/) uses the American Society of Plastic Surgeons 2025 Procedural Statistics Release as transcribed in the supplied spreadsheets. Pages 9 and 32–37 provide national and age-specific procedure counts and reported changes. The age chart shows all procedures by age group. The closing chart shows the three procedures named in the paragraph across all ages. Keep the published totals and reported changes intact, including rounding. These counts measure procedures. A person can have several procedures.
- The PDFs use the reader's print stylesheet, US Letter page size and original PNGs. The original PNG files load at low priority when the article opens. Native print dialogs can omit hidden images that use lazy loading, even when a print stylesheet makes them visible. Verify every figure before exporting. Pair each print file with its matching `pdf` field to avoid duplicate entries.

## Maintaining the site

GitHub Pages builds `catalog.json` and renders the paper collection with Jekyll from the repository root. Uploading PDFs and posts requires no local software or build steps. The old [publishing link](https://jeremiahsturdivant.github.io/write.html) also offers a draft download if one is still in that browser on this domain.

For design or code changes, use the [Taste skill](https://www.tasteskill.dev/) and edit `_src/`. React and TypeScript power the site. D3 draws the charts and linework and calculates the globe’s great-circle paths. Three.js renders the globe. Drag the globe, use its arrow keys, or tap it to turn it. With reduced motion enabled it starts at rest. Without WebGL the globe uses a still image.

The sun and moon controls set the appearance for the whole site. The first visit follows the device setting. Later visits use the choice saved in the browser. The build includes `_src/theme.js` in each HTML head so the correct colors appear before React loads.

With Node 22 or newer, run `npm ci` and `npm run build` from the repository root. Commit the source and generated `index.html`, `write.html`, `_layouts/paper.html` and `assets/build/` together. The homepage is pre-rendered, and the scripts and fonts are served locally. There are no client-side tokens or analytics. The site uses Newsreader for headings and articles and Geist for the interface. Font licenses are in `fonts/`. The [Taste](https://www.tasteskill.dev/) motion layer and number animation are covered by `assets/taste-skill-LICENSE.txt`.

After a local Jekyll build, run `npm run test:papers` to check the coursework listings, paired PDFs, submitted text, paragraph associations, original images and credited CSV files. The PDF text check uses Poppler’s `pdftotext` when available. The tests ignore whitespace introduced by the layout. Resolve any differences against the private source documents before publishing.

The globe uses a local equirectangular land mask in `assets/land.png`, projected with D3 from [Natural Earth](https://www.naturalearthdata.com/) land outlines via [world-atlas](https://github.com/topojson/world-atlas) at 1:50m. The arc endpoints are illustrative. They represent no measured activity. The two `assets/earth-*.webp` images show the same globe in its initial orientation in each theme. Refresh them and the social preview `share.jpg` if the artwork changes.
