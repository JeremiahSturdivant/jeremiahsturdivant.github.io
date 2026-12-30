# Jeremiah Sturdivant

[Academic site](https://jeremiahsturdivant.github.io/) · [Papers and projects](https://jeremiahsturdivant.github.io/#writing) · [Data Lab](https://jeremiahsturdivant.github.io/#lab)

## Preserve submitted work

Keep every submitted word, heading, caption, table, original figure, and reference intact. Make visual changes only. Pair each interactive chart with the paragraph that discusses those figures. A **Show original figures** control reveals the submitted charts in place. Keep the original figures visible in print and without JavaScript. Check the HTML and PDF against the submission before release.

Only include work Jeremiah has chosen to share. Keep the editable documents and complete workbooks outside the repository. Attribute the rows behind each chart in the downloadable CSV.

## Upload a finished paper

1. [Open PDF upload](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/papers) while signed in to GitHub. Drop a PDF into the uploader. Use a descriptive filename such as `Who Gets a Hearing.pdf`. The filename becomes the title.
2. Choose **Commit changes** on the main branch. The PDF and its revision history will be public. Check that the selected document is suitable for public release before committing.
3. After [GitHub Pages deploys](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/actions), the paper appears in Papers & projects. Readers can find it by title and open the PDF. To revise a paper without breaking its link, replace the file using exactly the same path.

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

## Independent projects

The Data Lab and the Interactive / Independent filters share the entries in `_data/projects.json`. Each has a 480 × 336 WebP preview from the project in `assets/projects/`. Keep the author's original “Why I built this” paragraphs in the `why` field. Each project page shows this introduction before loading the app. The Open button starts the app in a frame, with controls for full screen and a separate tab. The book button returns to the introduction and keeps the current session open.

- [Live-Globe](https://jeremiahsturdivant.github.io/interactive/live-globe/) runs on [Cloudflare Workers](https://live-globe.atlas-desk.workers.dev/). The hosted app handles its own data refreshes. Keep its source and feeds out of this repository.
- [CivicLens](https://jeremiahsturdivant.github.io/interactive/civiclens/) uses the static build from [Policy-Ai-Demo](https://github.com/JeremiahSturdivant/Policy-Ai-Demo) at `ff572d0`. Its Rust simulation engine runs in the browser via WebAssembly. The separate-tab link carries over the current scenario.

To refresh CivicLens, use Node 24 and stable Rust with the `wasm32-unknown-unknown` target in a clean, separate checkout of Policy-Ai-Demo. Regular portfolio builds need no Rust toolchain.

1. Apply the [portfolio patch](_src/civiclens.patch) to the simulator source. From the portfolio root, run `git -C ../Policy-Ai-Demo apply "$PWD/_src/civiclens.patch"` (adjust the checkout path if needed). The patch adds the no-JavaScript fallback, keeps the current scenario in Policy Library and Data Explorer links, and fits the default findings table on narrow phones. Its browser tests check that opening or pasting either link restores the scenario, Back preserves comparisons between views of the same scenario, and the Change column stays visible down to 320 pixels. If the patch no longer applies, check the upstream changes and update it before rebuilding.
2. In Policy-Ai-Demo, run `npm ci`. To keep local Rust toolchain paths out of the published WebAssembly, run the following in the same shell before building. The browser tests need Chrome or Chromium. Set `CHROMIUM_PATH` to its executable if needed, including on macOS.

   ```sh
   export CARGO_TARGET_WASM32_UNKNOWN_UNKNOWN_RUSTFLAGS="--remap-path-prefix=$(rustc --print sysroot)/lib/rustlib/src/rust=/rustc/$(rustc -vV | awk '/^commit-hash:/ {print $2}')"
   npm test  # Includes the production build
   npm run test:browser
   ```

3. Replace `apps/civiclens/index.html` and `apps/civiclens/assets/` together with their counterparts in `dist/`, keeping the bundled credits intact. The gzip header in the bundled data can change the script filename across operating systems. Update the revision above and run the portfolio checks below.

## Maintaining the site

GitHub Pages builds `catalog.json` and renders the paper collection with Jekyll from the repository root. Uploading PDFs and posts requires no local software or build steps. The old [publishing link](https://jeremiahsturdivant.github.io/write.html) also offers a draft download if one is still in that browser on this domain.

For design or code changes, use [Hallmark](https://github.com/nutlope/hallmark) and edit `_src/`. React and TypeScript power the site. D3 draws the charts and locates the magnifying lens on the Denton map. Three.js renders the night globe. Drag it, use its arrow keys, or tap to turn it. The Home key and the locate control return to Denton. The Denton link opens the county comparison in the Texas paper. The street map in About supports a pointer, arrow keys, and Enter or tap to switch landmarks.

All pages use a dark glass theme on screen, including before the scripts load. Print retains a white background and the original figures. Reduced motion starts the globe at rest, keeps the map lens still until activated, and disables the nameplate animation and click effects. The site shows a still rendering when WebGL is unavailable.

With Node 22 or newer, run `npm ci` and `npm run build` from the repository root. Commit the source and generated `index.html`, `write.html`, `_layouts/paper.html`, `interactive/` and `assets/build/` together. The homepage is pre-rendered, and the portfolio's scripts and fonts are served locally. There are no client-side tokens or analytics. The two fan-made display fonts are Persona 5 Menu Font Prototype for the cover name and P5Hatty for headings and controls. FontGet lists them for personal use. Check permission before commercial reuse. Geist carries the interface and Newsreader sets the articles. Font sources and licenses are in `fonts/`.

After a local Jekyll build, run `npm test` to check the initial dark theme, project links and embeds, CivicLens engine, featured paper titles and the Denton link as well as the papers. Use `npm run test:papers` to check just the coursework listings, paired PDFs, submitted text, paragraph associations, original images and credited CSV files. The PDF text check uses Poppler’s `pdftotext` when available. The tests ignore whitespace introduced by the layout. Resolve any differences against the private source documents before publishing.

To check keyboard focus, load Data Lab (`/#lab`) at a viewport width of 720 pixels or less. Press Ctrl+K or ⌘K, then Escape. Repeat with a link in the mobile menu focused. In both cases, focus should return to Search without scrolling, and Tab should reach the menu button. When a link stays visible, the shortcut should return focus to that link.

## Design and rendering credits

- [React Bits](https://github.com/DavidHDev/react-bits/tree/c39f1f69222288986e4336c74f7e1a9b6a7060fb) by David Haz supplies the basis for GlassSurface and ClickSpark in `_src/ReactBits.tsx`. The navigation uses an SVG refraction map in Chromium and a CSS blur fallback. The small spark canvas runs only after a control is pressed. See [the React Bits license](assets/react-bits-LICENSE.txt).
- The cover takes its red, black and white palette from [Persona 5](https://persona5.jp/). The JS monogram, orbital artwork and print pattern are specific to this site. The portfolio is independent of Atlus.
- The globe uses [Solar System Scope](https://www.solarsystemscope.com/textures/) Earth textures under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The [night lights](https://threejs.org/examples/textures/planets/earth_night_4096.jpg) are saved locally as `assets/night-lights.jpg`. The [combined terrain and cloud map](https://threejs.org/examples/textures/planets/earth_bump_roughness_clouds_4096.jpg) from the [Three.js Earth demo](https://threejs.org/examples/#webgpu_tsl_earth) was reduced to 2048 × 1024 WebP. The site's shader colors the terrain, atmosphere and city lights. `assets/earth-dark.webp` is a still of the canvas at the starting position. Refresh it and the 1440 × 756 social preview `share.jpg` when changing the globe.
- `assets/denton.svg` uses U.S. Census Bureau [2024 TIGER/Line roads](https://www2.census.gov/geo/tiger/TIGER2024/ROADS/tl_2024_48121_roads.zip) and [area water](https://www2.census.gov/geo/tiger/TIGER2024/AREAWATER/tl_2024_48121_areawater.zip) for Denton County, Texas. The map uses a local equirectangular projection centered on 33.2122° N, 97.1448° W at 100 drawing units per kilometer. The 660 × 580 plate clips the roads and waterways to central Denton, with minor details simplified. The labels mark the university campus and town square. The site never requests the visitor’s location.
