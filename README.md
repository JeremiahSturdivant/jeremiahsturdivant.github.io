# Jeremiah Sturdivant

[Academic site](https://jeremiahsturdivant.github.io/) · [Writing desk](https://jeremiahsturdivant.github.io/write.html) · [Data Lab](https://jeremiahsturdivant.github.io/#lab)

## Publish a paper

1. Open the writing desk. Start a draft or open an existing Markdown file. Enter the title, format, topic, date and summary.
2. Write in Markdown. Use **Figure** to insert an interactive chart or a model. Use the preview to check the result. On mobile, switch between **Write** and **Preview**.
3. Choose **Export**, then **Download .md**. Keep a local copy. The editor autosaves one draft in the current browser. Anyone with access to the same browser profile can open it. Drafts do not sync across devices.
4. Select [Open GitHub upload](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/upload/main/_papers). Upload the downloaded file to `_papers`. Verify the file name and select **Commit changes**. Use a unique filename for a new work. Files committed to this repository are public, including the version history.
5. After Pages finishes deploying, your paper appears under Writing and in search. For example, `_papers/my-first-paper.md` becomes `/writing/my-first-paper/`. Keep the filename when revising to preserve shared links.

For a correction, open the file under [the papers folder](https://github.com/JeremiahSturdivant/jeremiahsturdivant.github.io/tree/main/_papers) and use GitHub's pencil button, or download the raw file, open it in the writing desk, export it, and update the original file. You can paste **Copy Markdown** into GitHub’s file editor.

## Chart syntax

Use these lines in the body. Leave a blank line above the table and put the chart marker immediately under it.

```markdown
| Group | Respondents |
| ----- | ----------: |
| A     |          24 |
| B     |          16 |
| C     |           8 |
{: .chart}
```

The first column gives labels. The second column takes numbers or percentages, including negative values. Use the same unit for all rows. The reader can sort the bars and switch to the original table, including additional columns. Keep the source and methodological notes in the text. If a value cannot be plotted, the table remains available.

For voting districts or a backlog projection, leave a blank line above and below the chosen block.

```html
<div data-figure="districts"></div>

<div data-figure="backlog"></div>
```

These are hypothetical teaching models. The three opening pieces are labeled with `demo: true` so they have no personal author credit or scholarly indexing metadata. New work from the editor defaults to Jeremiah Sturdivant. Edit the homepage feature and the Data Lab links in `index.html` and `site.js` if retiring either model.

## Site files

GitHub Pages builds the Jekyll collection from the root of the main branch. The paper template and search feed live in `_layouts/paper.html` and `catalog.json`. There are no client-side GitHub credentials or external analytics. The public editor previews a subset of Markdown locally. The published version uses GitHub Pages' Markdown renderer, so check the live article after publication.

Typography uses Instrument Serif and Reddit Sans. The locally hosted fonts and editor dependencies include their license files under `fonts` and `vendor`. The sunset illustration was generated for this site.
